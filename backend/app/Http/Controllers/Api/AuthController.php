<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PreferenceNotification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['Identifiants incorrects.'],
            ]);
        }

        /** @var User $user */
        $user = Auth::user();

        // Un compte désactivé (bouton "Désactiver" côté Paramètres > Utilisateurs) ne doit
        // jamais pouvoir se reconnecter, même avec des identifiants valides.
        if (! $user->actif) {
            Auth::logout();
            throw ValidationException::withMessages([
                'email' => ['Ce compte a été désactivé. Contactez un administrateur.'],
            ]);
        }

        // Le nom du jeton sert de libellé d'appareil dans "Sessions actives" — dérivé du
        // User-Agent réel plutôt qu'un texte générique, pour que la liste soit honnête.
        $token = $user->createToken($this->deviceLabel($request->userAgent()))->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'nom' => $user->nom,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'id' => $user->id,
            'nom' => $user->nom,
            'email' => $user->email,
            'telephone' => $user->telephone,
            'role' => $user->role,
        ]);
    }

    public function updateProfile(Request $request)
    {
        $data = $request->validate([
            'nom' => ['sometimes', 'string'],
            'telephone' => ['sometimes', 'nullable', 'string'],
        ]);

        $user = $request->user();
        $user->update($data);

        return response()->json([
            'id' => $user->id,
            'nom' => $user->nom,
            'email' => $user->email,
            'telephone' => $user->telephone,
            'role' => $user->role,
        ]);
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validate([
            'currentPassword' => ['required', 'string'],
            'newPassword' => ['required', 'string', 'min:8'],
        ]);

        $user = $request->user();
        if (! Hash::check($data['currentPassword'], $user->mot_de_passe)) {
            throw ValidationException::withMessages([
                'currentPassword' => ['Mot de passe actuel incorrect.'],
            ]);
        }

        $user->update(['mot_de_passe' => $data['newPassword']]);

        return response()->json(['message' => 'Mot de passe mis à jour.']);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnecté.']);
    }

    // ── Sessions actives (jetons Sanctum réels) ───────────────

    public function sessions(Request $request)
    {
        $currentId = $request->user()->currentAccessToken()->id;
        $tokens = $request->user()->tokens()->orderByDesc('last_used_at')->orderByDesc('created_at')->get();

        return response()->json([
            'data' => $tokens->map(fn ($t) => [
                'id' => (string) $t->id,
                'device' => $t->name,
                'lastUsedAt' => $t->last_used_at,
                'createdAt' => $t->created_at,
                'current' => $t->id === $currentId,
            ]),
        ]);
    }

    public function revokeSession(Request $request, string $tokenId)
    {
        $token = $request->user()->tokens()->where('id', $tokenId)->first();
        if (! $token) {
            abort(404);
        }
        if ($token->id === $request->user()->currentAccessToken()->id) {
            throw ValidationException::withMessages([
                'session' => ['Impossible de révoquer la session en cours — utilisez Déconnexion.'],
            ]);
        }
        $token->delete();

        return response()->json(['message' => 'Session révoquée.']);
    }

    private function deviceLabel(?string $userAgent): string
    {
        $ua = $userAgent ?? '';

        $browser = 'Navigateur';
        if (str_contains($ua, 'Edg/')) {
            $browser = 'Edge';
        } elseif (str_contains($ua, 'Chrome/')) {
            $browser = 'Chrome';
        } elseif (str_contains($ua, 'Firefox/')) {
            $browser = 'Firefox';
        } elseif (str_contains($ua, 'Safari/')) {
            $browser = 'Safari';
        }

        $os = 'Appareil';
        if (str_contains($ua, 'Windows')) {
            $os = 'Windows';
        } elseif (str_contains($ua, 'Mac OS X')) {
            $os = 'macOS';
        } elseif (str_contains($ua, 'Android')) {
            $os = 'Android';
        } elseif (str_contains($ua, 'iPhone') || str_contains($ua, 'iPad')) {
            $os = 'iOS';
        } elseif (str_contains($ua, 'Linux')) {
            $os = 'Linux';
        }

        return "$browser / $os";
    }

    // ── Préférences de notification ───────────────────────────

    public function notificationPreferences(Request $request)
    {
        // firstOrCreate() ne relit pas les valeurs DEFAULT posées côté colonne Postgres :
        // sans ça, un premier appel renverrait des booléens null au lieu des vrais défauts.
        $pref = PreferenceNotification::firstOrCreate(
            ['utilisateur_id' => $request->user()->id],
            [
                'nouvelle_mission' => true,
                'rapport_valider' => true,
                'passation' => true,
                'dialogue' => false,
                'rappel_echeance' => true,
                'recap_hebdo' => false,
                'updated_at' => now(),
            ]
        );

        return response()->json(['data' => $this->prefToArray($pref)]);
    }

    public function updateNotificationPreferences(Request $request)
    {
        $data = $request->validate([
            'nouvelleMission' => ['sometimes', 'boolean'],
            'rapportValider' => ['sometimes', 'boolean'],
            'passation' => ['sometimes', 'boolean'],
            'dialogue' => ['sometimes', 'boolean'],
            'rappelEcheance' => ['sometimes', 'boolean'],
            'recapHebdo' => ['sometimes', 'boolean'],
        ]);

        $map = [
            'nouvelleMission' => 'nouvelle_mission',
            'rapportValider' => 'rapport_valider',
            'passation' => 'passation',
            'dialogue' => 'dialogue',
            'rappelEcheance' => 'rappel_echeance',
            'recapHebdo' => 'recap_hebdo',
        ];
        $updates = ['updated_at' => now()];
        foreach ($map as $camel => $col) {
            if (array_key_exists($camel, $data)) {
                $updates[$col] = $data[$camel];
            }
        }

        $pref = PreferenceNotification::updateOrCreate(['utilisateur_id' => $request->user()->id], $updates);

        return response()->json(['data' => $this->prefToArray($pref)]);
    }

    private function prefToArray(PreferenceNotification $p): array
    {
        return [
            'nouvelleMission' => $p->nouvelle_mission,
            'rapportValider' => $p->rapport_valider,
            'passation' => $p->passation,
            'dialogue' => $p->dialogue,
            'rappelEcheance' => $p->rappel_echeance,
            'recapHebdo' => $p->recap_hebdo,
        ];
    }
}
