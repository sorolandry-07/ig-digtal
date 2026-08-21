<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrgPlanification extends Model
{
    protected $table = 'org_planifications';
    public $timestamps = false;

    protected $fillable = ['demande_id', 'date_reunion', 'heure', 'salle', 'ordre_du_jour'];

    protected $casts = ['date_reunion' => 'date'];

    public function demande()
    {
        return $this->belongsTo(DemandeAudience::class, 'demande_id');
    }
}
