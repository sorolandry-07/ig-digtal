<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fichier extends Model
{
    protected $table = 'fichiers';
    public $timestamps = false;

    protected $fillable = ['nom_fichier', 'type_mime', 'taille_octets', 'contenu_base64', 'televerse_par'];

    /**
     * Crée un fichier à partir d'un nom + d'un contenu base64 (data URL ou base64 brut)
     * envoyé par le frontend, et renvoie son id. Retourne null si aucun contenu fourni.
     */
    public static function creerDepuisBase64(?string $nomFichier, ?string $dataUrl, ?int $televersePar = null): ?int
    {
        if (!$nomFichier || !$dataUrl) {
            return null;
        }

        $typeMime = null;
        if (preg_match('/^data:([^;]+);base64,/', $dataUrl, $m)) {
            $typeMime = $m[1];
        }

        $fichier = self::create([
            'nom_fichier' => $nomFichier,
            'type_mime' => $typeMime,
            'contenu_base64' => $dataUrl,
            'televerse_par' => $televersePar,
        ]);

        return $fichier->id;
    }
}
