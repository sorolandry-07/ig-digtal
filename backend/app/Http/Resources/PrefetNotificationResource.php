<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MissionPrefetAvis */
class PrefetNotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'missionRef' => $this->mission?->ref,
            'structure' => $this->mission?->structure?->nom,
            'prefetNom' => $this->prefet?->nom,
            'notifiedAt' => $this->notifie_le,
            // Déclenchement (saisi à la création de la mission)
            'intitule' => $this->mission?->intitule,
            'type' => $this->mission?->type,
            'origine' => $this->mission?->origine,
            'caractere' => $this->mission?->caractere,
            'priorite' => $this->mission?->priorite,
            'objectifs' => $this->mission?->objectifs,
            'dateDebut' => $this->mission?->date_debut?->format('Y-m-d'),
            'dateFin' => $this->mission?->date_fin?->format('Y-m-d'),
            // Planification (saisi à l'étape suivante)
            'visitDate' => $this->mission?->structure_date_visite?->format('Y-m-d'),
            'visitAddress' => $this->mission?->structure_adresse,
            'team' => $this->mission?->equipe_libelle,
            'avisFileName' => $this->fichierAvis?->nom_fichier,
            'avisFileDataUrl' => $this->fichierAvis?->contenu_base64,
            'avisSentAt' => $this->avis_envoye_le,
        ];
    }
}
