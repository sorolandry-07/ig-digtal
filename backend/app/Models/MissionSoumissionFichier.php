<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionSoumissionFichier extends Model
{
    protected $table = 'mission_soumission_fichiers';
    public $timestamps = false;

    protected $fillable = ['soumission_id', 'label', 'fichier_id'];

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }
}
