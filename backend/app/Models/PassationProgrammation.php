<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PassationProgrammation extends Model
{
    protected $table = 'passation_programmations';
    public $timestamps = false;

    protected $fillable = ['passation_id', 'date_passation', 'heure', 'lieu', 'note_envoyee_le'];
    protected $casts = ['date_passation' => 'date', 'note_envoyee_le' => 'datetime'];

    public function passation()
    {
        return $this->belongsTo(Passation::class);
    }
}
