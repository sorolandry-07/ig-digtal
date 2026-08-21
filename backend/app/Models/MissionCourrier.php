<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionCourrier extends Model
{
    protected $table = 'mission_courriers';
    public $timestamps = false;

    protected $fillable = [
        'mission_id', 'destinataire', 'type_mission', 'date_visite_prevue', 'reference_instruction',
        'nb_inspecteurs', 'delai_jours', 'date_limite', 'documents_demandes', 'signature_id', 'envoye_le',
    ];

    // date_visite_prevue / date_limite sont du texte libre pré-formaté par le frontend
    // (ex: "13 août 2026", ou "À définir") — jamais des dates ISO, donc pas de cast 'date'.
    protected $casts = [
        'documents_demandes' => 'array',
        'envoye_le' => 'datetime',
    ];

    public function mission()
    {
        return $this->belongsTo(Mission::class);
    }

    public function signature()
    {
        return $this->belongsTo(Signature::class);
    }
}
