<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\StructureAvis */
class StructureAvisResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'missionRef' => $this->mission?->ref,
            'structure' => $this->mission?->structure?->nom ?? 'Structure à définir',
            'fileName' => $this->fichier?->nom_fichier,
            'fileDataUrl' => $this->fichier?->contenu_base64,
            'uploadedAt' => $this->televerse_le,
            'sentAt' => $this->envoye_le,
            'archived' => $this->archive,
            'archivedAt' => $this->archive_le,
        ];
    }
}
