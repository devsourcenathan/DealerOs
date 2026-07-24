<?php

namespace App\Services\Social;

use RuntimeException;

class SocialProviderNotConfiguredException extends RuntimeException
{
    public function __construct(string $channel)
    {
        parent::__construct("Le canal \"{$channel}\" n'est pas configuré. Définissez les identifiants correspondants dans .env pour l'activer.");
    }
}
