<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MissionRapport */
class MissionReportResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'missionRef' => $this->mission?->ref,
            'structure' => $this->mission?->structure?->nom ?? 'Structure à définir',
            'content' => $this->contenu,
            'fileName' => $this->fichier?->nom_fichier,
            'fileDataUrl' => $this->fichier?->contenu_base64,
            'status' => $this->statut,
            'updatedAt' => $this->updated_at,
            'submittedAt' => $this->submitted_at,
            'correctionNote' => $this->note_correction,
            'signatureDataUrl' => $this->signature?->fichier?->contenu_base64,
            'signedAt' => $this->signature?->signe_le,
            'sentToStructureAt' => $this->envoye_structure_le,
        ];
    }
}
