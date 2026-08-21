<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Syndicat extends Model
{
    protected $table = 'syndicats';
    public $timestamps = false;

    protected $fillable = ['nom', 'secteur_activite'];

    public function demandes()
    {
        return $this->hasMany(DemandeAudience::class);
    }
}
