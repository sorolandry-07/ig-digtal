<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DocumentSubmissionResource;
use App\Http\Resources\FieldNoteResource;
use App\Http\Resources\FieldPhotoResource;
use App\Http\Resources\MissionDispatchResource;
use App\Http\Resources\MissionReportResource;
use App\Http\Resources\MissionResource;
use App\Http\Resources\PrefetNotificationResource;
use App\Http\Resources\StructureAvisResource;
use App\Models\Fichier;
use App\Models\Inspecteur;
use App\Models\Mission;
use App\Models\MissionCourrier;
use App\Models\MissionNoteTerrain;
use App\Models\MissionPhotoTerrain;
use App\Models\MissionPrefetAvis;
use App\Models\MissionRapport;
use App\Models\MissionSoumission;
use App\Models\MissionSoumissionFichier;
use App\Models\Notification;
use App\Models\Signature;
use App\Models\Structure;
use App\Models\StructureAvis;
use Illuminate\Http\Request;

class MissionController extends Controller
{
    // ── Missions ──────────────────────────────────────────────

    public function index()
    {
        return MissionResource::collection(Mission::with(['structure', 'inspecteurs', 'chefMission'])->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'structure' => ['nullable', 'string'],
            'intitule' => ['nullable', 'string'],
            'type' => ['required', 'string'],
            'origine' => ['nullable', 'string'],
            'caractere' => ['nullable', 'string'],
            'priorite' => ['nullable', 'string'],
            'objectifs' => ['nullable', 'string'],
            'team' => ['nullable', 'string'],
            'status' => ['nullable', 'string'],
            'debut' => ['nullable', 'date'],
            'fin' => ['nullable', 'date'],
        ]);

        // La structure est souvent choisie plus tard (étape Planification) : on ne
        // résout l'id que si un nom correspond réellement à une structure existante.
        $structureId = !empty($data['structure']) ? Structure::where('nom', $data['structure'])->value('id') : null;

        $year = now()->year;
        $prefix = "MSN-$year-";
        // MAX(numéro existant) + 1, pas count()+1 : après une suppression, le compte baisse
        // mais les références déjà attribuées restent en base, donc count()+1 peut retomber
        // sur un numéro toujours pris (violation de contrainte unique).
        $seq = (Mission::where('ref', 'like', "$prefix%")
            ->get(['ref'])
            ->map(fn ($m) => (int) substr($m->ref, strlen($prefix)))
            ->max() ?? 0) + 1;

        $statut = $data['status'] ?? 'Créée';

        $mission = Mission::create([
            'ref' => sprintf('MSN-%d-%03d', $year, $seq),
            'structure_id' => $structureId,
            'intitule' => $data['intitule'] ?? null,
            'type' => $data['type'],
            'origine' => $data['origine'] ?? null,
            'caractere' => $data['caractere'] ?? null,
            'priorite' => $data['priorite'] ?? null,
            'objectifs' => $data['objectifs'] ?? null,
            'statut' => $statut,
            'equipe_libelle' => $data['team'] ?? null,
            'date_debut' => $data['debut'] ?? null,
            'date_fin' => $data['fin'] ?? null,
            'progression' => $statut === 'Créée' ? 0 : ($statut === 'En préparation' ? 25 : 50),
        ]);

        return new MissionResource($mission->load('structure'));
    }

    public function destroy(Mission $mission)
    {
        // Toutes les tables liées (courriers, soumissions, photos, notes, rapport, avis...)
        // référencent missions.id en ON DELETE CASCADE : la suppression est propagée par la BDD.
        $mission->delete();
        return response()->noContent();
    }

    public function update(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'structure' => ['sometimes', 'string'],
            'intitule' => ['sometimes', 'nullable', 'string'],
            'type' => ['sometimes', 'string'],
            'origine' => ['sometimes', 'nullable', 'string'],
            'caractere' => ['sometimes', 'nullable', 'string'],
            'priorite' => ['sometimes', 'nullable', 'string'],
            'objectifs' => ['sometimes', 'nullable', 'string'],
            'team' => ['sometimes', 'nullable', 'string'],
            'inspectorIds' => ['sometimes', 'array'],
            'inspectorIds.*' => ['integer'],
            'chefId' => ['sometimes', 'nullable', 'integer'],
            'status' => ['sometimes', 'string'],
            'debut' => ['sometimes', 'nullable', 'date'],
            'fin' => ['sometimes', 'nullable', 'date'],
            'progress' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'structureAddress' => ['sometimes', 'nullable', 'string'],
            'structureResponsable' => ['sometimes', 'nullable', 'string'],
            'structureVisitDate' => ['sometimes', 'nullable', 'date'],
        ]);

        $updates = [];
        if (array_key_exists('structure', $data)) {
            $updates['structure_id'] = Structure::where('nom', $data['structure'])->value('id');
        }
        if (array_key_exists('intitule', $data)) $updates['intitule'] = $data['intitule'];
        if (array_key_exists('type', $data)) $updates['type'] = $data['type'];
        if (array_key_exists('origine', $data)) $updates['origine'] = $data['origine'];
        if (array_key_exists('caractere', $data)) $updates['caractere'] = $data['caractere'];
        if (array_key_exists('priorite', $data)) $updates['priorite'] = $data['priorite'];
        if (array_key_exists('objectifs', $data)) $updates['objectifs'] = $data['objectifs'];
        if (array_key_exists('team', $data) && !array_key_exists('inspectorIds', $data)) $updates['equipe_libelle'] = $data['team'];
        if (array_key_exists('status', $data)) $updates['statut'] = $data['status'];
        if (array_key_exists('debut', $data)) $updates['date_debut'] = $data['debut'];
        if (array_key_exists('fin', $data)) $updates['date_fin'] = $data['fin'];
        if (array_key_exists('progress', $data)) $updates['progression'] = $data['progress'];
        if (array_key_exists('structureAddress', $data)) $updates['structure_adresse'] = $data['structureAddress'];
        if (array_key_exists('structureResponsable', $data)) $updates['structure_responsable'] = $data['structureResponsable'];
        if (array_key_exists('structureVisitDate', $data)) $updates['structure_date_visite'] = $data['structureVisitDate'];

        // L'équipe et le chef de mission sont une vraie relation (mission_inspecteurs), pas juste un
        // texte libre : ça permet de déduire dynamiquement qui est "En mission" côté annuaire inspecteurs.
        if (array_key_exists('inspectorIds', $data)) {
            $ids = $data['inspectorIds'];
            $chefId = array_key_exists('chefId', $data) && in_array($data['chefId'], $ids, true) ? $data['chefId'] : null;

            $mission->inspecteurs()->sync($ids);
            $updates['chef_mission_id'] = $chefId;

            $noms = Inspecteur::whereIn('id', $ids)->pluck('initiales', 'id');
            $updates['equipe_libelle'] = collect($ids)
                ->map(fn ($id) => $noms[$id] . ($id === $chefId ? ' (Chef)' : ''))
                ->implode(' / ');
        }

        $mission->update($updates);

        return new MissionResource($mission->fresh(['structure', 'inspecteurs', 'chefMission']));
    }

    // ── Courrier de notification ─────────────────────────────

    public function storeCourrier(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'recipient' => ['nullable', 'string'],
            'signatureDataUrl' => ['nullable', 'string'],
            'letterContent' => ['nullable', 'array'],
        ]);

        $lc = $data['letterContent'] ?? [];
        $signatureId = Signature::creerDepuisDataUrl($data['signatureDataUrl'] ?? null, $request->user()->id, $request->user()->role);

        $courrier = MissionCourrier::create([
            'mission_id' => $mission->id,
            'destinataire' => $data['recipient'] ?? null,
            'type_mission' => $lc['missionType'] ?? null,
            'date_visite_prevue' => $lc['missionVisitDate'] ?? null,
            'reference_instruction' => $lc['instructionRef'] ?? null,
            'nb_inspecteurs' => $lc['nbInspectors'] ?? null,
            'delai_jours' => $lc['delayDays'] ?? null,
            'date_limite' => $lc['deadlineDate'] ?? null,
            'documents_demandes' => $lc['requestedDocs'] ?? [],
            'signature_id' => $signatureId,
            'envoye_le' => now(),
        ]);

        return new MissionDispatchResource($courrier->load(['mission.structure', 'signature.fichier', 'signature.signataire']));
    }

    public function dispatches()
    {
        return MissionDispatchResource::collection(
            MissionCourrier::with(['mission.structure', 'signature.fichier', 'signature.signataire'])->orderByDesc('id')->get()
        );
    }

    // ── Soumissions de documents (structure -> IG) ───────────

    public function storeSoumission(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'files' => ['required', 'array', 'min:1'],
            'files.*.label' => ['nullable', 'string'],
            'files.*.fileName' => ['required', 'string'],
            'files.*.dataUrl' => ['nullable', 'string'],
        ]);

        $soumission = MissionSoumission::create([
            'mission_id' => $mission->id,
            'envoye_le' => now(),
            'transmis' => false,
        ]);

        foreach ($data['files'] as $f) {
            MissionSoumissionFichier::create([
                'soumission_id' => $soumission->id,
                'label' => $f['label'] ?? null,
                'fichier_id' => Fichier::creerDepuisBase64($f['fileName'], $f['dataUrl'] ?? null, $request->user()->id),
            ]);
        }

        return new DocumentSubmissionResource($soumission->load(['mission.structure', 'fichiers.fichier']));
    }

    public function forwardSoumission(Request $request, MissionSoumission $soumission)
    {
        $soumission->update(['transmis' => true, 'transmis_le' => now()]);
        return new DocumentSubmissionResource($soumission->load(['mission.structure', 'fichiers.fichier']));
    }

    public function soumissions()
    {
        return DocumentSubmissionResource::collection(
            MissionSoumission::with(['mission.structure', 'fichiers.fichier'])->orderByDesc('id')->get()
        );
    }

    // ── Collecte terrain (photos + notes) ────────────────────

    public function storePhoto(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'fileName' => ['required', 'string'],
            'dataUrl' => ['required', 'string'],
            'caption' => ['nullable', 'string'],
        ]);

        $photo = MissionPhotoTerrain::create([
            'mission_id' => $mission->id,
            'fichier_id' => Fichier::creerDepuisBase64($data['fileName'], $data['dataUrl'], $request->user()->id),
            'legende' => $data['caption'] ?? null,
            'created_at' => now(),
        ]);

        return new FieldPhotoResource($photo->load(['mission', 'fichier']));
    }

    public function photos()
    {
        return FieldPhotoResource::collection(MissionPhotoTerrain::with(['mission', 'fichier'])->orderByDesc('id')->get());
    }

    public function storeNote(Request $request, Mission $mission)
    {
        $data = $request->validate(['text' => ['required', 'string']]);

        $note = MissionNoteTerrain::create([
            'mission_id' => $mission->id,
            'texte' => $data['text'],
            'created_at' => now(),
        ]);

        return new FieldNoteResource($note->load('mission'));
    }

    public function notes()
    {
        return FieldNoteResource::collection(MissionNoteTerrain::with('mission')->orderByDesc('id')->get());
    }

    // ── Rapport de mission ────────────────────────────────────

    private function rapportPourMission(Mission $mission): MissionRapport
    {
        return MissionRapport::firstOrCreate(['mission_id' => $mission->id], ['statut' => 'brouillon']);
    }

    public function saveRapport(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'content' => ['nullable', 'string'],
            'fileName' => ['nullable', 'string'],
            'fileDataUrl' => ['nullable', 'string'],
        ]);

        $rapport = $this->rapportPourMission($mission);

        $fichierId = $rapport->fichier_id;
        if (!empty($data['fileDataUrl'])) {
            $fichierId = Fichier::creerDepuisBase64($data['fileName'] ?? 'rapport', $data['fileDataUrl'], $request->user()->id);
        }

        $rapport->update([
            'contenu' => $data['content'] ?? $rapport->contenu,
            'fichier_id' => $fichierId,
            // Réenregistrer un brouillon après une demande de corrections relance le circuit.
            'statut' => $rapport->statut === 'corrections_demandees' ? 'brouillon' : $rapport->statut,
            'updated_at' => now(),
        ]);

        return new MissionReportResource($rapport->load(['mission.structure', 'fichier', 'signature.fichier']));
    }

    public function submitRapport(Request $request, Mission $mission)
    {
        $rapport = $this->rapportPourMission($mission);
        $rapport->update(['statut' => 'soumis', 'submitted_at' => now(), 'updated_at' => now()]);
        $mission->update(['statut' => 'Rapport en attente', 'progression' => max($mission->progression, 85)]);

        return new MissionReportResource($rapport->load(['mission.structure', 'fichier', 'signature.fichier']));
    }

    public function correctionRapport(Request $request, Mission $mission)
    {
        $data = $request->validate(['note' => ['required', 'string']]);
        $rapport = $this->rapportPourMission($mission);
        $rapport->update(['statut' => 'corrections_demandees', 'note_correction' => $data['note'], 'updated_at' => now()]);

        return new MissionReportResource($rapport->load(['mission.structure', 'fichier', 'signature.fichier']));
    }

    public function signerRapport(Request $request, Mission $mission)
    {
        $data = $request->validate(['signatureDataUrl' => ['required', 'string']]);
        $rapport = $this->rapportPourMission($mission);
        $signatureId = Signature::creerDepuisDataUrl($data['signatureDataUrl'], $request->user()->id, $request->user()->role);

        $rapport->update([
            'statut' => 'envoye_structure',
            'signature_id' => $signatureId,
            'envoye_structure_le' => now(),
            'updated_at' => now(),
        ]);
        $mission->update(['statut' => 'Validée', 'progression' => 95]);

        return new MissionReportResource($rapport->load(['mission.structure', 'fichier', 'signature.fichier']));
    }

    public function rapports()
    {
        return MissionReportResource::collection(
            MissionRapport::with(['mission.structure', 'fichier', 'signature.fichier'])->orderByDesc('id')->get()
        );
    }

    // ── Avis de la structure ──────────────────────────────────

    private function avisPourMission(Mission $mission): StructureAvis
    {
        return StructureAvis::firstOrCreate(['mission_id' => $mission->id], ['televerse_le' => now(), 'archive' => false]);
    }

    public function saveAvis(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'fileName' => ['required', 'string'],
            'fileDataUrl' => ['required', 'string'],
        ]);

        // fichier_id est NOT NULL sur structure_avis : on ne peut pas passer par
        // avisPourMission() (qui crée la ligne sans fichier) pour ce premier upload.
        $fichierId = Fichier::creerDepuisBase64($data['fileName'], $data['fileDataUrl'], $request->user()->id);
        $avis = StructureAvis::updateOrCreate(
            ['mission_id' => $mission->id],
            ['fichier_id' => $fichierId, 'televerse_le' => now(), 'archive' => false]
        );

        return new StructureAvisResource($avis->load(['mission.structure', 'fichier']));
    }

    public function sendAvis(Mission $mission)
    {
        $avis = $this->avisPourMission($mission);
        $avis->update(['envoye_le' => now()]);

        return new StructureAvisResource($avis->load(['mission.structure', 'fichier']));
    }

    public function archiveAvis(Mission $mission)
    {
        $avis = $this->avisPourMission($mission);
        $avis->update(['archive' => true, 'archive_le' => now()]);
        $mission->update(['statut' => 'Archivée', 'progression' => 100]);

        return new StructureAvisResource($avis->load(['mission.structure', 'fichier']));
    }

    public function avisList()
    {
        return StructureAvisResource::collection(StructureAvis::with(['mission.structure', 'fichier'])->orderByDesc('id')->get());
    }

    // ── Préfet (information passive uniquement, aucun impact sur la mission) ──

    public function notifyPrefet(Mission $mission)
    {
        $prefetId = $mission->structure?->prefet?->id;

        $avis = MissionPrefetAvis::updateOrCreate(
            ['mission_id' => $mission->id],
            ['prefet_id' => $prefetId, 'notifie_le' => now()]
        );

        return new PrefetNotificationResource($avis->load(['mission.structure', 'prefet', 'fichierAvis']));
    }

    public function prefetNotifications()
    {
        return PrefetNotificationResource::collection(
            MissionPrefetAvis::with(['mission.structure', 'prefet', 'fichierAvis'])->orderByDesc('id')->get()
        );
    }

    // Dépose (ou remplace) le fichier de l'avis — étape de préparation, encore modifiable.
    // Ne notifie personne : tant que le préfet n'a pas cliqué "Envoyer", l'avis reste privé.
    public function savePrefetAvis(Request $request, Mission $mission)
    {
        $data = $request->validate([
            'fileName' => ['required', 'string'],
            'fileDataUrl' => ['required', 'string'],
        ]);

        $fichierId = Fichier::creerDepuisBase64($data['fileName'], $data['fileDataUrl'], $request->user()->id);
        $avis = MissionPrefetAvis::updateOrCreate(
            ['mission_id' => $mission->id],
            ['fichier_avis_id' => $fichierId]
        );

        return new PrefetNotificationResource($avis->load(['mission.structure', 'prefet', 'fichierAvis']));
    }

    // Envoi explicite : l'avis doit réellement parvenir à l'IG et aux inspecteurs qui ont
    // conduit cette mission — pas seulement rester déposé sur le tableau de bord du préfet.
    public function sendPrefetAvis(Mission $mission)
    {
        $avis = MissionPrefetAvis::where('mission_id', $mission->id)->first();
        if (! $avis || ! $avis->fichier_avis_id) {
            abort(422, "Aucun avis déposé pour cette mission.");
        }

        $avis->update(['avis_envoye_le' => now()]);

        $message = "Avis du préfet reçu pour la mission {$mission->ref} — {$mission->structure?->nom}";
        Notification::create([
            'destinataire_role' => 'ig',
            'message' => $message,
            'mission_id' => $mission->id,
            'lue' => false,
            'created_at' => now(),
        ]);
        $inspecteurUserIds = $mission->inspecteurs()->whereNotNull('utilisateur_id')->pluck('utilisateur_id');
        foreach ($inspecteurUserIds as $utilisateurId) {
            Notification::create([
                'destinataire_role' => 'inspector',
                'destinataire_id' => $utilisateurId,
                'message' => $message,
                'mission_id' => $mission->id,
                'lue' => false,
                'created_at' => now(),
            ]);
        }

        return new PrefetNotificationResource($avis->load(['mission.structure', 'prefet', 'fichierAvis']));
    }
}
