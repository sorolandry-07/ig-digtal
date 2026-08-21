<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Prefet extends Model
{
    protected $table = 'prefets';
    public $timestamps = false;

    protected $fillable = ['structure_id', 'nom', 'fonction'];

    public function structure()
    {
        return $this->belongsTo(Structure::class);
    }
}
