<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PassationRealisation */
class PassationRealisationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'passationRef' => $this->passation?->ref,
            'participants' => $this->participants,
            'steps' => $this->etapes,
            'notes' => $this->notes,
            'closedAt' => $this->cloture_le,
        ];
    }
}
