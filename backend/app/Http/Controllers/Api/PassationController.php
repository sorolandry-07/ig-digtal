<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PassationAttachmentResource;
use App\Http\Resources\PassationPreparationResource;
use App\Http\Resources\PassationProgrammationResource;
use App\Http\Resources\PassationPVResource;
use App\Http\Resources\PassationRealisationResource;
use App\Http\Resources\PassationResource;
use App\Models\Fichier;
use App\Models\Passation;
use App\Models\PassationPieceJointe;
use App\Models\PassationPreparation;
use App\Models\PassationPreparationFichier;
use App\Models\PassationProgrammation;
use App\Models\PassationPV;
use App\Models\PassationRealisation;
use App\Models\Signature;
use Illuminate\Http\Request;

class PassationController extends Controller
{
    private const AVEC = ['fichierSaisine', 'inspecteurs'];

    // ── Saisine ────────────────────────────────────────────────

    public function index()
    {
        return PassationResource::collection(Passation::with(self::AVEC)->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'sortant' => ['required', 'string'],
            'entrant' => ['required', 'string'],
            'saisineFileName' => ['nullable', 'string'],
            'saisineFileDataUrl' => ['nullable', 'string'],
        ]);

        $year = now()->year;
        $prefix = "PC-$year-";
        // MAX(numéro existant) + 1, pas count()+1 : robuste après une suppression (voir MissionController::store).
        $seq = (Passation::where('ref', 'like', "$prefix%")
            ->get(['ref'])
            ->map(fn ($p) => (int) substr($p->ref, strlen($prefix)))
            ->max() ?? 0) + 1;

        $passation = Passation::create([
            'ref' => sprintf('PC-%d-%03d', $year, $seq),
            'sortant_nom' => $data['sortant'],
            'entrant_nom' => $data['entrant'],
            'date_saisine' => now(),
            'statut' => 'En cours',
            'alerte' => false,
            'fichier_saisine_id' => Fichier::creerDepuisBase64($data['saisineFileName'] ?? null, $data['saisineFileDataUrl'] ?? null, $request->user()->id),
        ]);

        return new PassationResource($passation->load(self::AVEC));
    }

    public function destroy(Passation $passation)
    {
        // Préparation, programmation, réalisation, pièces jointes et PV référencent
        // passations.id en ON DELETE CASCADE : la suppression est propagée par la BDD.
        $passation->delete();
        return response()->noContent();
    }

    public function traiter(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'sortantFonction' => ['nullable', 'string'],
            'entrantFonction' => ['nullable', 'string'],
            'motif' => ['nullable', 'string'],
            'dateSouhaitee' => ['nullable', 'date'],
            'observationsIG' => ['nullable', 'string'],
        ]);

        $passation->update([
            'statut' => 'Traitée',
            'sortant_fonction' => $data['sortantFonction'] ?? null,
            'entrant_fonction' => $data['entrantFonction'] ?? null,
            'motif' => $data['motif'] ?? null,
            'date_souhaitee' => $data['dateSouhaitee'] ?? null,
            'observations_ig' => $data['observationsIG'] ?? null,
            'traitee_le' => now(),
        ]);

        return new PassationResource($passation->load(self::AVEC));
    }

    // ── Préparation du dossier ────────────────────────────────

    private function preparationPour(Passation $passation): PassationPreparation
    {
        return PassationPreparation::firstOrCreate(['passation_id' => $passation->id]);
    }

    public function preparations()
    {
        return PassationPreparationResource::collection(
            PassationPreparation::with(['passation', 'fichiers.fichier'])->orderByDesc('id')->get()
        );
    }

    public function savePreparation(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'files' => ['required', 'array'],
            'files.*.fileName' => ['required', 'string'],
            'files.*.dataUrl' => ['nullable', 'string'],
        ]);

        $preparation = $this->preparationPour($passation);
        $preparation->fichiers()->delete();
        foreach ($data['files'] as $f) {
            PassationPreparationFichier::create([
                'preparation_id' => $preparation->id,
                'fichier_id' => Fichier::creerDepuisBase64($f['fileName'], $f['dataUrl'] ?? null, $request->user()->id),
            ]);
        }
        $preparation->update(['complete_le' => now()]);

        return new PassationPreparationResource($preparation->load(['passation', 'fichiers.fichier']));
    }

    // ── Programmation ──────────────────────────────────────────

    private function programmationPour(Passation $passation): PassationProgrammation
    {
        return PassationProgrammation::firstOrCreate(['passation_id' => $passation->id]);
    }

    public function programmations()
    {
        return PassationProgrammationResource::collection(
            PassationProgrammation::with('passation')->orderByDesc('id')->get()
        );
    }

    public function saveProgrammation(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'date' => ['sometimes', 'nullable', 'date'],
            'heure' => ['sometimes', 'nullable', 'string'],
            'lieu' => ['sometimes', 'nullable', 'string'],
            'inspectorIds' => ['sometimes', 'array'],
            'inspectorIds.*' => ['integer'],
        ]);

        $programmation = $this->programmationPour($passation);
        $programmation->update([
            'date_passation' => array_key_exists('date', $data) ? $data['date'] : $programmation->date_passation,
            'heure' => array_key_exists('heure', $data) ? $data['heure'] : $programmation->heure,
            'lieu' => array_key_exists('lieu', $data) ? $data['lieu'] : $programmation->lieu,
        ]);

        if (array_key_exists('inspectorIds', $data)) {
            $passation->inspecteurs()->sync($data['inspectorIds']);
        }

        return new PassationProgrammationResource($programmation->load('passation'));
    }

    public function sendProgrammationNote(Passation $passation)
    {
        $programmation = $this->programmationPour($passation);
        $programmation->update(['note_envoyee_le' => now()]);
        $passation->update(['statut' => 'Programmée']);

        return new PassationProgrammationResource($programmation->load('passation'));
    }

    // ── Réalisation ────────────────────────────────────────────

    private function realisationPour(Passation $passation): PassationRealisation
    {
        return PassationRealisation::firstOrCreate(
            ['passation_id' => $passation->id],
            ['participants' => [], 'etapes' => []]
        );
    }

    public function realisations()
    {
        return PassationRealisationResource::collection(
            PassationRealisation::with('passation')->orderByDesc('id')->get()
        );
    }

    public function saveRealisation(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'participants' => ['sometimes', 'array'],
            'steps' => ['sometimes', 'array'],
            'notes' => ['sometimes', 'nullable', 'string'],
        ]);

        $realisation = $this->realisationPour($passation);
        $updates = [];
        if (array_key_exists('participants', $data)) $updates['participants'] = $data['participants'];
        if (array_key_exists('steps', $data)) $updates['etapes'] = $data['steps'];
        if (array_key_exists('notes', $data)) $updates['notes'] = $data['notes'];
        $realisation->update($updates);

        return new PassationRealisationResource($realisation->load('passation'));
    }

    public function closeRealisation(Passation $passation)
    {
        $realisation = $this->realisationPour($passation);
        $realisation->update(['cloture_le' => now()]);
        $passation->update(['statut' => 'Réalisée']);

        return new PassationRealisationResource($realisation->load('passation'));
    }

    // ── Pièces jointes ─────────────────────────────────────────

    public function attachments()
    {
        return PassationAttachmentResource::collection(
            PassationPieceJointe::with(['passation', 'fichier'])->orderByDesc('id')->get()
        );
    }

    public function storeAttachment(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'fileName' => ['required', 'string'],
            'dataUrl' => ['required', 'string'],
            'caption' => ['nullable', 'string'],
            'isPhoto' => ['sometimes', 'boolean'],
        ]);

        $attachment = PassationPieceJointe::create([
            'passation_id' => $passation->id,
            'fichier_id' => Fichier::creerDepuisBase64($data['fileName'], $data['dataUrl'], $request->user()->id),
            'legende' => $data['caption'] ?? null,
            'est_photo' => $data['isPhoto'] ?? false,
            'created_at' => now(),
        ]);

        return new PassationAttachmentResource($attachment->load(['passation', 'fichier']));
    }

    // ── Procès-verbal ──────────────────────────────────────────

    private function pvPour(Passation $passation): PassationPV
    {
        return PassationPV::firstOrCreate(['passation_id' => $passation->id], ['statut' => 'brouillon']);
    }

    public function pvs()
    {
        return PassationPVResource::collection(
            PassationPV::with(['passation', 'fichier', 'fichierFinal', 'signature.fichier'])->orderByDesc('id')->get()
        );
    }

    public function savePVDraft(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'content' => ['nullable', 'string'],
            'fileName' => ['nullable', 'string'],
            'fileDataUrl' => ['nullable', 'string'],
        ]);

        $pv = $this->pvPour($passation);
        $fichierId = $pv->fichier_id;
        if (!empty($data['fileDataUrl'])) {
            $fichierId = Fichier::creerDepuisBase64($data['fileName'] ?? 'pv', $data['fileDataUrl'], $request->user()->id);
        }
        $pv->update([
            'contenu' => $data['content'] ?? $pv->contenu,
            'fichier_id' => $fichierId,
        ]);

        return new PassationPVResource($pv->load(['passation', 'fichier', 'fichierFinal', 'signature.fichier']));
    }

    public function submitPVToIG(Passation $passation)
    {
        $pv = $this->pvPour($passation);
        $pv->update(['statut' => 'soumis_ig', 'submitted_at' => now()]);

        return new PassationPVResource($pv->load(['passation', 'fichier', 'fichierFinal', 'signature.fichier']));
    }

    public function signPV(Request $request, Passation $passation)
    {
        $data = $request->validate([
            'finalFileName' => ['required', 'string'],
            'finalFileDataUrl' => ['nullable', 'string'],
            'signatureDataUrl' => ['required', 'string'],
        ]);

        $pv = $this->pvPour($passation);
        $signatureId = Signature::creerDepuisDataUrl($data['signatureDataUrl'], $request->user()->id, $request->user()->role);
        $pv->update([
            'statut' => 'signe_ig',
            'fichier_final_id' => Fichier::creerDepuisBase64($data['finalFileName'], $data['finalFileDataUrl'] ?? null, $request->user()->id),
            'signature_id' => $signatureId,
            'signe_le' => now(),
        ]);

        return new PassationPVResource($pv->load(['passation', 'fichier', 'fichierFinal', 'signature.fichier']));
    }

    public function transmitPVToDircab(Passation $passation)
    {
        $pv = $this->pvPour($passation);
        $pv->update(['statut' => 'transmis', 'transmis_le' => now()]);
        $passation->update(['statut' => 'Archivée']);

        return new PassationPVResource($pv->load(['passation', 'fichier', 'fichierFinal', 'signature.fichier']));
    }
}
