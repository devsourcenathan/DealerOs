<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Canaux de publication sociale
    |--------------------------------------------------------------------------
    |
    | Chaque canal est désactivé par défaut (aucun compte développeur/business
    | configuré). Voir App\Services\Social\NullSocialPublisher pour le comportement
    | par défaut, et App\Providers\AppServiceProvider pour le point de branchement
    | d'une implémentation réelle.
    |
    */

    'channels' => [
        'facebook' => env('SOCIAL_FACEBOOK_ENABLED', false),
        'instagram' => env('SOCIAL_INSTAGRAM_ENABLED', false),
        'whatsapp' => env('SOCIAL_WHATSAPP_ENABLED', false),
        'telegram' => env('SOCIAL_TELEGRAM_ENABLED', false),
    ],

];
