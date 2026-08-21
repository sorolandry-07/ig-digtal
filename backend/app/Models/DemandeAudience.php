<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DemandeAudience extends Model
{
    protected $table = 'demandes_audience';
    public $timestamps = false;

    protected $fillable = [
        'ref', 'syndicat_id', 'date_demande', 'objet', 'statut', 'inspecteurs_libelle',
        'accuse_reception_auto', 'fichier_demande_id', 'service', 'commentaire_attribution',
        'attribue_le', 'mode', 'created_at',
    ];

    protected $casts = [
        'accuse_reception_auto' => 'boolean',
        'attribue_le' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function syndicat()
    {
        return $this->belongsTo(Syndicat::class);
    }

    public function fichierDemande()
    {
        return $this->belongsTo(Fichier::class, 'fichier_demande_id');
    }

    public function inspecteurs()
    {
        return $this->belongsToMany(Inspecteur::class, 'demande_inspecteurs', 'demande_id', 'inspecteur_id');
    }

    public function planification()
    {
        return $this->hasOne(OrgPlanification::class, 'demande_id');
    }

    public function rencontre()
    {
        return $this->hasOne(OrgRencontre::class, 'demande_id');
    }

    public function compteRendu()
    {
        return $this->hasOne(OrgCompteRendu::class, 'demande_id');
    }
}
