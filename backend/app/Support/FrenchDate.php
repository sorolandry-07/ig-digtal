<?php

namespace App\Support;

use Carbon\Carbon;

/**
 * Formate une date au même format que `toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })`
 * côté frontend (ex: "02 mai 2026"), pour les champs affichés tels quels sans re-parsing JS (Mission.debut, etc.).
 */
class FrenchDate
{
    private const MOIS_ABREGES = [
        1 => 'janv.', 2 => 'févr.', 3 => 'mars', 4 => 'avr.', 5 => 'mai', 6 => 'juin',
        7 => 'juil.', 8 => 'août', 9 => 'sept.', 10 => 'oct.', 11 => 'nov.', 12 => 'déc.',
    ];

    private const MOIS_LONGS = [
        1 => 'janvier', 2 => 'février', 3 => 'mars', 4 => 'avril', 5 => 'mai', 6 => 'juin',
        7 => 'juillet', 8 => 'août', 9 => 'septembre', 10 => 'octobre', 11 => 'novembre', 12 => 'décembre',
    ];

    public static function short(?string $date): ?string
    {
        if (!$date) {
            return null;
        }

        $carbon = Carbon::parse($date);

        return sprintf('%02d %s %d', $carbon->day, self::MOIS_ABREGES[$carbon->month], $carbon->year);
    }

    /**
     * Format long ("17 août 2026") — utilisé partout où le frontend affiche la date
     * telle quelle sans re-formatage (ex: Passation::date).
     */
    public static function long(?string $date): ?string
    {
        if (!$date) {
            return null;
        }

        $carbon = Carbon::parse($date);

        return sprintf('%02d %s %d', $carbon->day, self::MOIS_LONGS[$carbon->month], $carbon->year);
    }
}
