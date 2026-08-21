<?php

namespace App\Http\Resources;

use App\Support\FrenchDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Passation */
class PassationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'ref' => $this->ref,
            'sortant' => $this->sortant_nom,
            'entrant' => $this->entrant_nom,
            'date' => FrenchDate::long($this->date_saisine),
            'status' => $this->statut,
            'alerte' => $this->alerte,
            'motif' => $this->motif,
            'objet' => $this->objet,
            'saisineFileName' => $this->fichierSaisine?->nom_fichier,
            'saisineFileDataUrl' => $this->fichierSaisine?->contenu_base64,
            'sortantFonction' => $this->sortant_fonction,
            'entrantFonction' => $this->entrant_fonction,
            'dateSouhaitee' => $this->date_souhaitee?->format('Y-m-d'),
            'observationsIG' => $this->observations_ig,
            'traiteeAt' => $this->traitee_le,
            'inspectorIds' => $this->inspecteurs->pluck('id'),
        ];
    }
}
