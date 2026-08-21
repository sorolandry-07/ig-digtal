<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Models\DemandeAudience;
use App\Models\Mission;
use App\Models\Notification;
use App\Models\Passation;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    private const AVEC = ['mission', 'demande', 'passation'];

    public function index()
    {
        return NotificationResource::collection(Notification::with(self::AVEC)->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'role' => ['required', 'in:ig,inspector,structure,syndicat,dircab,prefet'],
            'message' => ['required', 'string'],
            'demandRef' => ['nullable', 'string'],
            'passationRef' => ['nullable', 'string'],
            'missionRef' => ['nullable', 'string'],
        ]);

        $notification = Notification::create([
            'destinataire_role' => $data['role'],
            'message' => $data['message'],
            'demande_id' => !empty($data['demandRef']) ? DemandeAudience::where('ref', $data['demandRef'])->value('id') : null,
            'passation_id' => !empty($data['passationRef']) ? Passation::where('ref', $data['passationRef'])->value('id') : null,
            'mission_id' => !empty($data['missionRef']) ? Mission::where('ref', $data['missionRef'])->value('id') : null,
            'lue' => false,
            'created_at' => now(),
        ]);

        return new NotificationResource($notification->load(self::AVEC));
    }

    public function markRead(Notification $notification)
    {
        $notification->update(['lue' => true]);

        return new NotificationResource($notification->load(self::AVEC));
    }

    public function markAllRead(Request $request)
    {
        $data = $request->validate(['role' => ['required', 'string']]);
        Notification::where('destinataire_role', $data['role'])->update(['lue' => true]);

        return response()->json(['message' => 'OK']);
    }
}
