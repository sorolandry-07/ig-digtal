<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index()
    {
        return UserResource::collection(User::orderBy('nom')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string'],
            'email' => ['required', 'email', 'unique:utilisateurs,email'],
            'telephone' => ['nullable', 'string'],
            'role' => ['required', 'in:ig,inspector,structure,syndicat,dircab,prefet'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::create([
            'nom' => $data['nom'],
            'email' => $data['email'],
            'telephone' => $data['telephone'] ?? null,
            'role' => $data['role'],
            'mot_de_passe' => $data['password'],
            'actif' => true,
        ]);

        return new UserResource($user);
    }

    public function toggleActif(User $user)
    {
        $nowActif = ! $user->actif;
        $user->update(['actif' => $nowActif]);

        // Désactiver un compte doit couper l'accès immédiatement, pas seulement bloquer
        // la prochaine connexion : on révoque les sessions (tokens Sanctum) déjà ouvertes.
        if (! $nowActif) {
            $user->tokens()->delete();
        }

        return new UserResource($user);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'nom' => ['sometimes', 'string'],
            'telephone' => ['sometimes', 'nullable', 'string'],
            'role' => ['sometimes', 'in:ig,inspector,structure,syndicat,dircab,prefet'],
        ]);

        $user->update($data);

        return new UserResource($user);
    }
}
