<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Inspecteur extends Model
{
    protected $table = 'inspecteurs';
    public $timestamps = false;

    protected $fillable = [
        'utilisateur_id', 'initiales', 'nom', 'grade', 'specialite', 'statut', 'region', 'nb_missions',
    ];

    public function missions()
    {
        return $this->belongsToMany(Mission::class, 'mission_inspecteurs');
    }

    // Missions en cours (ni validées ni archivées) : sert à calculer le statut "En mission" dynamiquement.
    public function activeMissions()
    {
        return $this->missions()->whereNotIn('statut', ['Validée', 'Archivée']);
    }

    // "En congé" reste une déclaration manuelle ; "En mission"/"Disponible" se déduisent des vraies
    // affectations pour ne jamais désynchroniser l'affichage de la réalité des missions en cours.
    public function statutDynamique(): string
    {
        if ($this->statut === 'En congé') {
            return 'En congé';
        }

        return $this->activeMissions->isNotEmpty() ? 'En mission' : 'Disponible';
    }
}
