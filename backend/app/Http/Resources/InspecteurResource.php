<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Inspecteur */
class InspecteurResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'initials' => $this->initiales,
            'nom' => $this->nom,
            'grade' => $this->grade,
            'specialite' => $this->specialite,
            'status' => $this->statutDynamique(),
            'missions' => $this->missions_count ?? $this->nb_missions,
            'region' => $this->region,
        ];
    }
}
