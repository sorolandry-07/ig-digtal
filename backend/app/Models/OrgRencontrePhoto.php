<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrgRencontrePhoto extends Model
{
    protected $table = 'org_rencontre_photos';
    public $timestamps = false;

    protected $fillable = ['demande_id', 'fichier_id', 'legende', 'created_at'];
    protected $casts = ['created_at' => 'datetime'];

    public function demande()
    {
        return $this->belongsTo(DemandeAudience::class, 'demande_id');
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }
}
