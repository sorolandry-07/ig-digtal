<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Notification */
class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'role' => $this->destinataire_role,
            'userId' => $this->destinataire_id,
            'message' => $this->message,
            'createdAt' => $this->created_at,
            'read' => $this->lue,
            'demandRef' => $this->demande?->ref,
            'passationRef' => $this->passation?->ref,
            'missionRef' => $this->mission?->ref,
        ];
    }
}
