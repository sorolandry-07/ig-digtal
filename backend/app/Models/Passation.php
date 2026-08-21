<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Passation extends Model
{
    protected $table = 'passations';
    public $timestamps = false;

    protected $fillable = [
        'ref', 'sortant_nom', 'sortant_fonction', 'entrant_nom', 'entrant_fonction',
        'date_saisine', 'statut', 'alerte', 'motif', 'objet', 'fichier_saisine_id',
        'date_souhaitee', 'observations_ig', 'traitee_le', 'created_at',
    ];

    protected $casts = [
        'alerte' => 'boolean',
        'date_saisine' => 'date',
        'date_souhaitee' => 'date',
        'traitee_le' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function fichierSaisine()
    {
        return $this->belongsTo(Fichier::class, 'fichier_saisine_id');
    }

    public function inspecteurs()
    {
        return $this->belongsToMany(Inspecteur::class, 'passation_inspecteurs');
    }

    public function preparation()
    {
        return $this->hasOne(PassationPreparation::class);
    }

    public function programmation()
    {
        return $this->hasOne(PassationProgrammation::class);
    }

    public function realisation()
    {
        return $this->hasOne(PassationRealisation::class);
    }

    public function piecesJointes()
    {
        return $this->hasMany(PassationPieceJointe::class);
    }

    public function pv()
    {
        return $this->hasOne(PassationPV::class);
    }
}
