<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\OrgPlanification */
class OrgPlanningResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'demandRef' => $this->demande?->ref,
            'date' => $this->date_reunion?->format('Y-m-d'),
            // TIME arrive de Postgres avec les secondes ("09:30:00") ; un <input type="time">
            // du frontend envoie/attend "HH:MM".
            'heure' => $this->heure ? substr($this->heure, 0, 5) : null,
            'room' => $this->salle,
            'orderOfDay' => $this->ordre_du_jour,
        ];
    }
}
