<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mission extends Model
{
    protected $table = 'missions';

    protected $fillable = [
        'ref', 'structure_id', 'intitule', 'type', 'origine', 'caractere', 'priorite', 'objectifs',
        'equipe_libelle', 'chef_mission_id', 'statut', 'date_debut', 'date_fin',
        'progression', 'structure_adresse', 'structure_responsable', 'structure_date_visite',
    ];

    protected $casts = [
        'progression' => 'integer',
        'date_debut' => 'date',
        'date_fin' => 'date',
        'structure_date_visite' => 'date',
    ];

    public function structure()
    {
        return $this->belongsTo(Structure::class);
    }

    public function inspecteurs()
    {
        return $this->belongsToMany(Inspecteur::class, 'mission_inspecteurs');
    }

    public function chefMission()
    {
        return $this->belongsTo(Inspecteur::class, 'chef_mission_id');
    }

    public function courriers()
    {
        return $this->hasMany(MissionCourrier::class);
    }

    public function soumissions()
    {
        return $this->hasMany(MissionSoumission::class);
    }

    public function photos()
    {
        return $this->hasMany(MissionPhotoTerrain::class);
    }

    public function notes()
    {
        return $this->hasMany(MissionNoteTerrain::class);
    }

    public function rapport()
    {
        return $this->hasOne(MissionRapport::class);
    }

    public function avis()
    {
        return $this->hasOne(StructureAvis::class);
    }

    public function prefetAvis()
    {
        return $this->hasOne(MissionPrefetAvis::class);
    }
}
