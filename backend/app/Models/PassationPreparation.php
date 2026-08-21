<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PassationPreparation extends Model
{
    protected $table = 'passation_preparations';
    public $timestamps = false;

    protected $fillable = ['passation_id', 'complete_le'];
    protected $casts = ['complete_le' => 'datetime'];

    public function passation()
    {
        return $this->belongsTo(Passation::class);
    }

    public function fichiers()
    {
        return $this->hasMany(PassationPreparationFichier::class, 'preparation_id');
    }
}
