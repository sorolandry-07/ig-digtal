<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PreferenceNotification extends Model
{
    protected $table = 'preferences_notifications';
    protected $primaryKey = 'utilisateur_id';
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = [
        'utilisateur_id', 'nouvelle_mission', 'rapport_valider', 'passation',
        'dialogue', 'rappel_echeance', 'recap_hebdo', 'updated_at',
    ];

    protected $casts = [
        'nouvelle_mission' => 'boolean',
        'rapport_valider' => 'boolean',
        'passation' => 'boolean',
        'dialogue' => 'boolean',
        'rappel_echeance' => 'boolean',
        'recap_hebdo' => 'boolean',
        'updated_at' => 'datetime',
    ];
}
