<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Fournisseur IA
    |--------------------------------------------------------------------------
    |
    | Pilote la génération de contenu produit (descriptions, titres, hashtags).
    | Par défaut ("null"), aucun fournisseur n'est branché et la fonctionnalité
    | reste explicitement désactivée (voir App\Services\AI\NullAIProvider).
    |
    | Pour brancher un fournisseur réel : implémenter
    | App\Services\AI\AIContentGeneratorInterface, puis résoudre le binding
    | dans AppServiceProvider::register() selon la valeur de 'driver' ci-dessous.
    |
    */

    'driver' => env('AI_PROVIDER', 'null'),

];
