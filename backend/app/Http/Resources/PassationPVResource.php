<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PassationPV */
class PassationPVResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'passationRef' => $this->passation?->ref,
            'content' => $this->contenu,
            'fileName' => $this->fichier?->nom_fichier,
            'fileDataUrl' => $this->fichier?->contenu_base64,
            'status' => $this->statut,
            'submittedAt' => $this->submitted_at,
            'finalFileName' => $this->fichierFinal?->nom_fichier,
            'finalFileDataUrl' => $this->fichierFinal?->contenu_base64,
            'igSignatureDataUrl' => $this->signature?->fichier?->contenu_base64,
            'signedByIGAt' => $this->signe_le,
            'transmittedAt' => $this->transmis_le,
        ];
    }
}
