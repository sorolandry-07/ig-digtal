<?php

namespace App\Http\Resources;

use App\Support\FrenchDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Mission */
class MissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'ref' => $this->ref,
            'structure' => $this->structure?->nom ?? 'Structure à définir',
            'intitule' => $this->intitule,
            'type' => $this->type,
            'origine' => $this->origine,
            'caractere' => $this->caractere,
            'priorite' => $this->priorite,
            'objectifs' => $this->objectifs,
            'team' => $this->equipe_libelle,
            'inspectorIds' => $this->inspecteurs->pluck('id'),
            'chefId' => $this->chef_mission_id,
            'chefNom' => $this->chefMission?->nom,
            'status' => $this->statut,
            'debut' => FrenchDate::short($this->date_debut),
            'fin' => FrenchDate::short($this->date_fin),
            'progress' => $this->progression,
            'structureAddress' => $this->structure_adresse,
            'structureResponsable' => $this->structure_responsable,
            // Format Y-m-d strict : c'est ce qu'attend un <input type="date"> côté frontend.
            'structureVisitDate' => $this->structure_date_visite?->format('Y-m-d'),
        ];
    }
}
