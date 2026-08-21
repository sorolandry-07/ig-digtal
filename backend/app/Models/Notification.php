<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $table = 'notifications';
    public $timestamps = false;

    protected $fillable = [
        'destinataire_role', 'destinataire_id', 'message',
        'mission_id', 'demande_id', 'passation_id', 'lue', 'created_at',
    ];

    protected $casts = [
        'lue' => 'boolean',
        'created_at' => 'datetime',
    ];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function demande()
    {
        return $this->belongsTo(DemandeAudience::class);
    }

    public function passation()
    {
        return $this->belongsTo(Passation::class);
    }
}
