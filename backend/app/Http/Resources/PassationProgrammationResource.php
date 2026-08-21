<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PassationProgrammation */
class PassationProgrammationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'passationRef' => $this->passation?->ref,
            'date' => $this->date_passation?->format('Y-m-d'),
            'heure' => $this->heure ? substr($this->heure, 0, 5) : null,
            'lieu' => $this->lieu,
            'noteSentAt' => $this->note_envoyee_le,
        ];
    }
}
