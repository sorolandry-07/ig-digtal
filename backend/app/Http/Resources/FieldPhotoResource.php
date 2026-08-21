<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MissionPhotoTerrain */
class FieldPhotoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'missionRef' => $this->mission?->ref,
            'fileName' => $this->fichier?->nom_fichier,
            'dataUrl' => $this->fichier?->contenu_base64,
            'caption' => $this->legende,
            'createdAt' => $this->created_at,
        ];
    }
}
