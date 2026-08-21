<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PassationRealisation extends Model
{
    protected $table = 'passation_realisations';
    public $timestamps = false;

    protected $fillable = ['passation_id', 'participants', 'etapes', 'notes', 'cloture_le'];
    protected $casts = [
        'participants' => 'array',
        'etapes' => 'array',
        'cloture_le' => 'datetime',
    ];

    public function passation()
    {
        return $this->belongsTo(Passation::class);
    }
}
