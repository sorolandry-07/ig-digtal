<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\StructureResource;
use App\Models\Structure;

class StructureController extends Controller
{
    public function index()
    {
        return StructureResource::collection(Structure::orderBy('nom')->get());
    }
}
