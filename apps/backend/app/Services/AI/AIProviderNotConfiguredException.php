<?php

namespace App\Services\AI;

use RuntimeException;

class AIProviderNotConfiguredException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct("Aucun fournisseur IA n'est configuré. Définissez AI_PROVIDER dans .env pour activer cette fonctionnalité.");
    }
}
