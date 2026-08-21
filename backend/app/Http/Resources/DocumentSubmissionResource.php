<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MissionSoumission */
class DocumentSubmissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'missionRef' => $this->mission?->ref,
            'structure' => $this->mission?->structure?->nom ?? 'Structure à définir',
            'sentAt' => $this->envoye_le,
            'files' => $this->fichiers->map(fn ($f) => [
                'label' => $f->label,
                'fileName' => $f->fichier?->nom_fichier,
                'dataUrl' => $f->fichier?->contenu_base64,
            ]),
            'forwarded' => $this->transmis,
            'forwardedAt' => $this->transmis_le,
        ];
    }
}
