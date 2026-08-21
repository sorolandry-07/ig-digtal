<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ModeleDocument */
class ModeleDocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'nom' => $this->nom,
            'categorie' => $this->categorie,
            'fileName' => $this->fichier?->nom_fichier,
            'dataUrl' => $this->fichier?->contenu_base64,
            'mimeType' => $this->fichier?->type_mime,
            'creeParNom' => $this->creePar?->nom,
            'updatedAt' => $this->updated_at,
        ];
    }
}
