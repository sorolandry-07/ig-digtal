<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\DemandeAudience */
class OrgDemandResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'ref' => $this->ref,
            'org' => $this->syndicat?->nom,
            'date' => $this->date_demande,
            'objet' => $this->objet,
            'status' => $this->statut,
            'inspectors' => $this->inspecteurs_libelle,
            'autoAck' => $this->accuse_reception_auto,
            'requestFileName' => $this->fichierDemande?->nom_fichier,
            'requestFileDataUrl' => $this->fichierDemande?->contenu_base64,
            'service' => $this->service,
            'attributionComment' => $this->commentaire_attribution,
            'attributedAt' => $this->attribue_le,
            'mode' => $this->mode,
            'designatedInspectorIds' => $this->inspecteurs->pluck('id'),
        ];
    }
}
