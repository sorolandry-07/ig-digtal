<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\InspecteurResource;
use App\Models\Inspecteur;

class InspecteurController extends Controller
{
    public function index()
    {
        return InspecteurResource::collection(
            Inspecteur::with('activeMissions')->withCount('missions')->orderBy('nom')->get()
        );
    }
}
