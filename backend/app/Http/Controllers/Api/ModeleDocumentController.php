<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ModeleDocumentResource;
use App\Models\Fichier;
use App\Models\ModeleDocument;
use Illuminate\Http\Request;

class ModeleDocumentController extends Controller
{
    private const AVEC = ['fichier', 'creePar'];

    public function index()
    {
        return ModeleDocumentResource::collection(ModeleDocument::with(self::AVEC)->orderBy('nom')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string'],
            'categorie' => ['required', 'string'],
            'fileName' => ['required', 'string'],
            'fileDataUrl' => ['required', 'string'],
        ]);

        $fichierId = Fichier::creerDepuisBase64($data['fileName'], $data['fileDataUrl'], $request->user()->id);

        $modele = ModeleDocument::create([
            'nom' => $data['nom'],
            'categorie' => $data['categorie'],
            'fichier_id' => $fichierId,
            'cree_par' => $request->user()->id,
        ]);

        return new ModeleDocumentResource($modele->load(self::AVEC));
    }

    public function update(Request $request, ModeleDocument $modele)
    {
        $data = $request->validate([
            'nom' => ['sometimes', 'string'],
            'categorie' => ['sometimes', 'string'],
            'fileName' => ['sometimes', 'nullable', 'string'],
            'fileDataUrl' => ['sometimes', 'nullable', 'string'],
        ]);

        $updates = [];
        if (array_key_exists('nom', $data)) {
            $updates['nom'] = $data['nom'];
        }
        if (array_key_exists('categorie', $data)) {
            $updates['categorie'] = $data['categorie'];
        }
        // Remplacer le fichier est optionnel : modifier juste le nom/la catégorie ne doit
        // pas exiger de reteléverser le document.
        if (!empty($data['fileDataUrl'])) {
            $updates['fichier_id'] = Fichier::creerDepuisBase64(
                $data['fileName'] ?? $modele->fichier?->nom_fichier,
                $data['fileDataUrl'],
                $request->user()->id
            );
        }

        $modele->update($updates);

        return new ModeleDocumentResource($modele->fresh(self::AVEC));
    }

    public function destroy(ModeleDocument $modele)
    {
        $modele->delete();

        return response()->noContent();
    }
}
