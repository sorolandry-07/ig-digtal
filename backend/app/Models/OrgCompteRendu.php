<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrgCompteRendu extends Model
{
    protected $table = 'org_comptes_rendus';
    public $timestamps = false;

    protected $fillable = [
        'demande_id', 'contenu', 'fichier_id', 'statut', 'signature_id', 'submitted_at', 'transmis_le', 'updated_at',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'transmis_le' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function demande()
    {
        return $this->belongsTo(DemandeAudience::class, 'demande_id');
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
