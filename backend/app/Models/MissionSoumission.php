<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionSoumission extends Model
{
    protected $table = 'mission_soumissions';
    public $timestamps = false;

    protected $fillable = ['mission_id', 'envoye_le', 'transmis', 'transmis_le'];

    protected $casts = ['transmis' => 'boolean', 'envoye_le' => 'datetime', 'transmis_le' => 'datetime'];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function fichiers()
    {
        return $this->hasMany(MissionSoumissionFichier::class, 'soumission_id');
    }
}
