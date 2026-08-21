<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ModeleDocument extends Model
{
    protected $table = 'modeles_documents';

    protected $fillable = ['nom', 'categorie', 'fichier_id', 'cree_par'];

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }

    public function creePar()
    {
        return $this->belongsTo(User::class, 'cree_par');
    }
}
