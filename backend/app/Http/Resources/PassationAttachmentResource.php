<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PassationPieceJointe */
class PassationAttachmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'passationRef' => $this->passation?->ref,
            'fileName' => $this->fichier?->nom_fichier,
            'dataUrl' => $this->fichier?->contenu_base64,
            'caption' => $this->legende,
            'isPhoto' => $this->est_photo,
            'createdAt' => $this->created_at,
        ];
    }
}
