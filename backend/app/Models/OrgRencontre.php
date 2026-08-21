<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrgRencontre extends Model
{
    protected $table = 'org_rencontres';
    public $timestamps = false;

    protected $fillable = [
        'demande_id', 'engagements', 'ig_present', 'inspecteurs_presents', 'syndicat_presents', 'notes', 'cloture_le',
    ];

    protected $casts = [
        'engagements' => 'array',
        'ig_present' => 'boolean',
        'inspecteurs_presents' => 'array',
        'syndicat_presents' => 'array',
        'cloture_le' => 'datetime',
    ];

    public function demande()
    {
        return $this->belongsTo(DemandeAudience::class, 'demande_id');
    }

    public function photos()
    {
        return $this->hasMany(OrgRencontrePhoto::class, 'demande_id', 'demande_id');
    }
}
