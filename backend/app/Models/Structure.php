<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Structure extends Model
{
    protected $table = 'structures';
    public $timestamps = false;

    protected $fillable = [
        'utilisateur_id', 'nom', 'type', 'responsable', 'region',
        'derniere_inspection', 'prochaine_inspection', 'statut', 'alerte',
    ];

    protected $casts = ['alerte' => 'boolean'];

    public function missions()
    {
        return $this->hasMany(Mission::class);
    }

    public function prefet()
    {
        return $this->hasOne(Prefet::class);
    }
}
