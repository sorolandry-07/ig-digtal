<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\OrgRencontre */
class OrgMeetingRecordResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'demandRef' => $this->demande?->ref,
            'engagements' => $this->engagements,
            'presentIG' => $this->ig_present,
            'presentInspectors' => $this->inspecteurs_presents,
            'presentSyndicat' => $this->syndicat_presents,
            'notes' => $this->notes,
            'closedAt' => $this->cloture_le,
        ];
    }
}
