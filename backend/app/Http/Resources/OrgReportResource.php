<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\OrgCompteRendu */
class OrgReportResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'demandRef' => $this->demande?->ref,
            'content' => $this->contenu,
            'fileName' => $this->fichier?->nom_fichier,
            'fileDataUrl' => $this->fichier?->contenu_base64,
            'status' => $this->statut,
            'updatedAt' => $this->updated_at,
            'submittedAt' => $this->submitted_at,
            'signatureDataUrl' => $this->signature?->fichier?->contenu_base64,
            'signedAt' => $this->signature?->signe_le,
            'transmittedAt' => $this->transmis_le,
        ];
    }
}
