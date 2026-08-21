<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PassationPreparation */
class PassationPreparationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'passationRef' => $this->passation?->ref,
            'files' => $this->fichiers->map(fn ($f) => [
                'id' => (string) $f->id,
                'fileName' => $f->fichier?->nom_fichier,
                'dataUrl' => $f->fichier?->contenu_base64,
            ]),
            'completedAt' => $this->complete_le,
        ];
    }
}
