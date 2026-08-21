<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrgDemandResource;
use App\Http\Resources\OrgMeetingPhotoResource;
use App\Http\Resources\OrgMeetingRecordResource;
use App\Http\Resources\OrgPlanningResource;
use App\Http\Resources\OrgReportResource;
use App\Models\DemandeAudience;
use App\Models\Fichier;
use App\Models\Inspecteur;
use App\Models\OrgCompteRendu;
use App\Models\OrgPlanification;
use App\Models\OrgRencontre;
use App\Models\OrgRencontrePhoto;
use App\Models\Signature;
use App\Models\Syndicat;
use Illuminate\Http\Request;

class OrgController extends Controller
{
    private const AVEC = ['syndicat', 'fichierDemande', 'inspecteurs'];

    // ── Demandes d'audience ───────────────────────────────────

    public function index()
    {
        return OrgDemandResource::collection(DemandeAudience::with(self::AVEC)->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'org' => ['required', 'string'],
            'objet' => ['required', 'string'],
            'date' => ['required', 'string'],
            'requestFileName' => ['nullable', 'string'],
            'requestFileDataUrl' => ['nullable', 'string'],
        ]);

        $syndicat = Syndicat::firstOrCreate(['nom' => $data['org']]);

        $year = now()->year;
        $prefix = "DA-$year-";
        // MAX(numéro existant) + 1, pas count()+1 : robuste après une suppression (voir MissionController::store).
        $seq = (DemandeAudience::where('ref', 'like', "$prefix%")
            ->get(['ref'])
            ->map(fn ($d) => (int) substr($d->ref, strlen($prefix)))
            ->max() ?? 0) + 1;

        $demande = DemandeAudience::create([
            'ref' => sprintf('DA-%d-%03d', $year, $seq),
            'syndicat_id' => $syndicat->id,
            'date_demande' => $data['date'],
            'objet' => $data['objet'],
            'statut' => 'Reçue',
            'inspecteurs_libelle' => '—',
            'accuse_reception_auto' => true,
            'fichier_demande_id' => Fichier::creerDepuisBase64($data['requestFileName'] ?? null, $data['requestFileDataUrl'] ?? null, $request->user()->id),
            'created_at' => now(),
        ]);

        return new OrgDemandResource($demande->load(self::AVEC));
    }

    public function destroy(DemandeAudience $demande)
    {
        // Planification, rencontre, photos et compte rendu référencent demandes_audience.id
        // en ON DELETE CASCADE : la suppression est propagée par la BDD.
        $demande->delete();
        return response()->noContent();
    }

    public function attribuer(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate([
            'service' => ['required', 'string'],
            'comment' => ['nullable', 'string'],
        ]);

        $demande->update([
            'statut' => 'Attribuée',
            'service' => $data['service'],
            'commentaire_attribution' => $data['comment'] ?? null,
            'attribue_le' => now(),
        ]);

        return new OrgDemandResource($demande->load(self::AVEC));
    }

    public function setMode(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate([
            'mode' => ['required', 'in:ig,designe'],
            'inspectorIds' => ['sometimes', 'array'],
            'inspectorIds.*' => ['integer'],
        ]);

        $ids = $data['mode'] === 'designe' ? ($data['inspectorIds'] ?? []) : [];
        $demande->inspecteurs()->sync($ids);

        $libelle = $data['mode'] === 'ig'
            ? 'IG'
            : Inspecteur::whereIn('id', $ids)->pluck('nom')->implode(' / ');

        $demande->update(['mode' => $data['mode'], 'inspecteurs_libelle' => $libelle]);

        return new OrgDemandResource($demande->load(self::AVEC));
    }

    // ── Planification de la rencontre ────────────────────────

    private function planificationPourDemande(DemandeAudience $demande): OrgPlanification
    {
        return OrgPlanification::firstOrCreate(['demande_id' => $demande->id]);
    }

    public function savePlanning(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate([
            'date' => ['sometimes', 'nullable', 'date'],
            'heure' => ['sometimes', 'nullable', 'string'],
            'room' => ['sometimes', 'nullable', 'string'],
            'orderOfDay' => ['sometimes', 'nullable', 'string'],
        ]);

        $planning = $this->planificationPourDemande($demande);
        $planning->update([
            'date_reunion' => array_key_exists('date', $data) ? $data['date'] : $planning->date_reunion,
            'heure' => array_key_exists('heure', $data) ? $data['heure'] : $planning->heure,
            'salle' => array_key_exists('room', $data) ? $data['room'] : $planning->salle,
            'ordre_du_jour' => array_key_exists('orderOfDay', $data) ? $data['orderOfDay'] : $planning->ordre_du_jour,
        ]);

        // Même règle que le mock : ne fait avancer le statut que depuis "Attribuée".
        if ($demande->statut === 'Attribuée') {
            $demande->update(['statut' => 'Planifiée']);
        }

        return new OrgPlanningResource($planning->load('demande'));
    }

    public function plannings()
    {
        return OrgPlanningResource::collection(OrgPlanification::with('demande')->orderByDesc('id')->get());
    }

    // ── Conduite de la rencontre ──────────────────────────────

    private function rencontrePourDemande(DemandeAudience $demande): OrgRencontre
    {
        return OrgRencontre::firstOrCreate(
            ['demande_id' => $demande->id],
            ['ig_present' => true, 'engagements' => [], 'inspecteurs_presents' => [], 'syndicat_presents' => []]
        );
    }

    public function saveMeetingRecord(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate([
            'engagements' => ['sometimes', 'array'],
            'presentIG' => ['sometimes', 'boolean'],
            'presentInspectors' => ['sometimes', 'array'],
            'presentSyndicat' => ['sometimes', 'array'],
            'notes' => ['sometimes', 'nullable', 'string'],
        ]);

        $record = $this->rencontrePourDemande($demande);
        $updates = [];
        if (array_key_exists('engagements', $data)) $updates['engagements'] = $data['engagements'];
        if (array_key_exists('presentIG', $data)) $updates['ig_present'] = $data['presentIG'];
        if (array_key_exists('presentInspectors', $data)) $updates['inspecteurs_presents'] = $data['presentInspectors'];
        if (array_key_exists('presentSyndicat', $data)) $updates['syndicat_presents'] = $data['presentSyndicat'];
        if (array_key_exists('notes', $data)) $updates['notes'] = $data['notes'];
        $record->update($updates);

        return new OrgMeetingRecordResource($record->load('demande'));
    }

    public function closeMeeting(DemandeAudience $demande)
    {
        $record = $this->rencontrePourDemande($demande);
        $record->update(['cloture_le' => now()]);
        $demande->update(['statut' => 'En cours']);

        return new OrgMeetingRecordResource($record->load('demande'));
    }

    public function meetingRecords()
    {
        return OrgMeetingRecordResource::collection(OrgRencontre::with('demande')->orderByDesc('id')->get());
    }

    public function storeMeetingPhoto(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate([
            'fileName' => ['required', 'string'],
            'dataUrl' => ['required', 'string'],
            'caption' => ['nullable', 'string'],
        ]);

        $photo = OrgRencontrePhoto::create([
            'demande_id' => $demande->id,
            'fichier_id' => Fichier::creerDepuisBase64($data['fileName'], $data['dataUrl'], $request->user()->id),
            'legende' => $data['caption'] ?? null,
            'created_at' => now(),
        ]);

        return new OrgMeetingPhotoResource($photo->load(['demande', 'fichier']));
    }

    public function meetingPhotos()
    {
        return OrgMeetingPhotoResource::collection(OrgRencontrePhoto::with(['demande', 'fichier'])->orderByDesc('id')->get());
    }

    // ── Compte rendu ───────────────────────────────────────────

    private function compteRenduPourDemande(DemandeAudience $demande): OrgCompteRendu
    {
        return OrgCompteRendu::firstOrCreate(['demande_id' => $demande->id], ['statut' => 'brouillon']);
    }

    public function saveReportDraft(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate([
            'content' => ['nullable', 'string'],
            'fileName' => ['nullable', 'string'],
            'fileDataUrl' => ['nullable', 'string'],
        ]);

        $report = $this->compteRenduPourDemande($demande);
        $fichierId = $report->fichier_id;
        if (!empty($data['fileDataUrl'])) {
            $fichierId = Fichier::creerDepuisBase64($data['fileName'] ?? 'compte-rendu', $data['fileDataUrl'], $request->user()->id);
        }
        $report->update([
            'contenu' => $data['content'] ?? $report->contenu,
            'fichier_id' => $fichierId,
            'updated_at' => now(),
        ]);

        return new OrgReportResource($report->load(['demande', 'fichier', 'signature.fichier']));
    }

    public function submitReportToIG(DemandeAudience $demande)
    {
        $report = $this->compteRenduPourDemande($demande);
        $report->update(['statut' => 'soumis_ig', 'submitted_at' => now(), 'updated_at' => now()]);

        return new OrgReportResource($report->load(['demande', 'fichier', 'signature.fichier']));
    }

    public function signReport(Request $request, DemandeAudience $demande)
    {
        $data = $request->validate(['signatureDataUrl' => ['required', 'string']]);
        $report = $this->compteRenduPourDemande($demande);
        $signatureId = Signature::creerDepuisDataUrl($data['signatureDataUrl'], $request->user()->id, $request->user()->role);
        $report->update(['signature_id' => $signatureId, 'updated_at' => now()]);

        return new OrgReportResource($report->load(['demande', 'fichier', 'signature.fichier']));
    }

    public function transmitReport(DemandeAudience $demande)
    {
        $report = $this->compteRenduPourDemande($demande);
        $report->update(['statut' => 'signe_transmis', 'transmis_le' => now(), 'updated_at' => now()]);
        $demande->update(['statut' => 'Traitée']);

        return new OrgReportResource($report->load(['demande', 'fichier', 'signature.fichier']));
    }

    public function reports()
    {
        return OrgReportResource::collection(OrgCompteRendu::with(['demande', 'fichier', 'signature.fichier'])->orderByDesc('id')->get());
    }
}
