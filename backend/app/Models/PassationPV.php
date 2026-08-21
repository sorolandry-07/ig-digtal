<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PassationPV extends Model
{
    protected $table = 'passation_pv';
    public $timestamps = false;

    protected $fillable = [
        'passation_id', 'contenu', 'fichier_id', 'statut', 'submitted_at',
        'fichier_final_id', 'signature_id', 'signe_le', 'transmis_le',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'signe_le' => 'datetime',
        'transmis_le' => 'datetime',
    ];

    public function passation()
    {
        return $this->belongsTo(Passation::class);
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class, 'fichier_id');
    }

    public function fichierFinal()
    {
        return $this->belongsTo(Fichier::class, 'fichier_final_id');
    }

    public function signature()
    {
        return $this->belongsTo(Signature::class);
    }
}
