<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MissionNoteTerrain */
class FieldNoteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'missionRef' => $this->mission?->ref,
            'text' => $this->texte,
            'createdAt' => $this->created_at,
        ];
    }
}
