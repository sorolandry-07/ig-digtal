<?php

namespace App\Http\Resources;

use App\Support\FrenchDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Structure */
class StructureResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'type' => $this->type,
            'responsable' => $this->responsable,
            'region' => $this->region,
            'derniereInsp' => FrenchDate::short($this->derniere_inspection) ?? '—',
            'prochaineInsp' => FrenchDate::short($this->prochaine_inspection) ?? '—',
            'status' => $this->statut,
            'alerte' => $this->alerte,
        ];
    }
}
