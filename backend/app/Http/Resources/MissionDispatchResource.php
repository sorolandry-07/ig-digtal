<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\MissionCourrier */
class MissionDispatchResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'missionRef' => $this->mission?->ref,
            'structure' => $this->mission?->structure?->nom ?? 'Structure à définir',
            'recipient' => $this->destinataire,
            'sentAt' => $this->envoye_le,
            'signatureName' => $this->signature?->signataire?->nom,
            'signatureDataUrl' => $this->signature?->fichier?->contenu_base64,
            'letterContent' => $this->type_mission ? [
                'missionType' => $this->type_mission,
                'missionVisitDate' => $this->date_visite_prevue,
                'instructionRef' => $this->reference_instruction,
                'nbInspectors' => $this->nb_inspecteurs,
                'delayDays' => $this->delai_jours,
                'deadlineDate' => $this->date_limite,
                'requestedDocs' => collect($this->documents_demandes ?? [])->map(fn ($d) => ['label' => $d['label'] ?? $d]),
            ] : null,
        ];
    }
}
