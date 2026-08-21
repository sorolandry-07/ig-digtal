<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PassationPreparationFichier extends Model
{
    protected $table = 'passation_preparation_fichiers';
    public $timestamps = false;

    protected $fillable = ['preparation_id', 'fichier_id'];

    public function preparation()
    {
        return $this->belongsTo(PassationPreparation::class, 'preparation_id');
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }
}
