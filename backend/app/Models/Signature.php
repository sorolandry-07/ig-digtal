<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Signature extends Model
{
    protected $table = 'signatures';
    public $timestamps = false;

    protected $fillable = ['fichier_id', 'signataire_id', 'role_signataire', 'signe_le'];
    protected $casts = ['signe_le' => 'datetime'];

    /**
     * Crée une signature à partir d'une image (dessinée ou téléversée, en data URL)
     * envoyée par le frontend, et renvoie son id. Retourne null si aucune signature fournie.
     */
    public static function creerDepuisDataUrl(?string $dataUrl, ?int $signataireId, ?string $roleSignataire): ?int
    {
        if (!$dataUrl) {
            return null;
        }

        $fichierId = Fichier::creerDepuisBase64('signature.png', $dataUrl, $signataireId);

        $signature = self::create([
            'fichier_id' => $fichierId,
            'signataire_id' => $signataireId,
            'role_signataire' => $roleSignataire,
            'signe_le' => now(),
        ]);

        return $signature->id;
    }

    public function fichier()
    {
        return $this->belongsTo(Fichier::class);
    }

    public function signataire()
    {
        return $this->belongsTo(User::class, 'signataire_id');
    }
}
