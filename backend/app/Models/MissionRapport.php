<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionRapport extends Model
{
    protected $table = 'mission_rapports';
    public $timestamps = false;

    protected $fillable = [
        'mission_id', 'contenu', 'fichier_id', 'statut', 'note_correction',
        'signature_id', 'submitted_at', 'envoye_structure_le', 'updated_at',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'envoye_structure_le' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }

    public function signature()
    {
        return $this->belongsTo(Signature::class);
    }
}
