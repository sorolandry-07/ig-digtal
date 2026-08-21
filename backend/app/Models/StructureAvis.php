<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StructureAvis extends Model
{
    protected $table = 'structure_avis';
    public $timestamps = false;

    protected $fillable = ['mission_id', 'fichier_id', 'televerse_le', 'envoye_le', 'archive', 'archive_le'];

    protected $casts = [
        'archive' => 'boolean',
        'televerse_le' => 'datetime',
        'envoye_le' => 'datetime',
        'archive_le' => 'datetime',
    ];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }
}
