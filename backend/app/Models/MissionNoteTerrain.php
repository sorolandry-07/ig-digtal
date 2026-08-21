<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionNoteTerrain extends Model
{
    protected $table = 'mission_notes_terrain';
    public $timestamps = false;

    protected $fillable = ['mission_id', 'texte', 'created_at'];
    protected $casts = ['created_at' => 'datetime'];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }
}
