<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionPhotoTerrain extends Model
{
    protected $table = 'mission_photos_terrain';
    public $timestamps = false;

    protected $fillable = ['mission_id', 'fichier_id', 'legende', 'created_at'];
    protected $casts = ['created_at' => 'datetime'];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }
}
