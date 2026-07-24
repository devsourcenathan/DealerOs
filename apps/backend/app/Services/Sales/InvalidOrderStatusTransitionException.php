<?php

namespace App\Services\Sales;

use RuntimeException;

class InvalidOrderStatusTransitionException extends RuntimeException
{
    public function __construct(string $from, string $to)
    {
        parent::__construct("Transition invalide : impossible de passer de \"{$from}\" à \"{$to}\".");
    }
}
