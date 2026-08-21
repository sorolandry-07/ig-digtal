<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PassationPieceJointe extends Model
{
    protected $table = 'passation_pieces_jointes';
    public $timestamps = false;

    protected $fillable = ['passation_id', 'fichier_id', 'legende', 'est_photo', 'created_at'];
    protected $casts = ['est_photo' => 'boolean', 'created_at' => 'datetime'];

    public function passation()
    {
        return $this->belongsTo(Passation::class);
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }
}
