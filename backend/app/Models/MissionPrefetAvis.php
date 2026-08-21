<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionPrefetAvis extends Model
{
    protected $table = 'mission_prefet_avis';
    public $timestamps = false;

    protected $fillable = ['mission_id', 'prefet_id', 'notifie_le', 'fichier_avis_id', 'avis_envoye_le'];

    protected $casts = [
        'notifie_le' => 'datetime',
        'avis_envoye_le' => 'datetime',
    ];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function prefet()
    {
        return $this->belongsTo(Prefet::class);
    }

    public function fichierAvis()
    {
        return $this->belongsTo(Fichier::class, 'fichier_avis_id');
    }
}
