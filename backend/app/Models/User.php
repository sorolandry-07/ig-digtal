<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['nom', 'email', 'mot_de_passe', 'telephone', 'role', 'actif'])]
#[Hidden(['mot_de_passe'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    // Table réelle définie par database/schema.sql (pas de `users` Laravel par défaut).
    protected $table = 'utilisateurs';

    // `utilisateurs` n'a qu'une colonne `created_at` (avec DEFAULT now() côté SQL), pas `updated_at`.
    public $timestamps = false;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'mot_de_passe' => 'hashed',
            'actif' => 'boolean',
        ];
    }

    // La colonne mot de passe s'appelle `mot_de_passe`, pas `password`.
    public function getAuthPasswordName(): string
    {
        return 'mot_de_passe';
    }

    // `utilisateurs` n'a pas de colonne remember_token (pas de "se souvenir de moi").
    public function getRememberTokenName(): string
    {
        return '';
    }
}
