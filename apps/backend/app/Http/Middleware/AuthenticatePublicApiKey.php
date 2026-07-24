<?php

namespace App\Http\Middleware;

use App\Models\ApiKey;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticatePublicApiKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $rawKey = $request->header('X-Api-Key');

        if (!$rawKey) {
            return response()->json(['message' => 'Clé API manquante (en-tête X-Api-Key).'], 401);
        }

        $apiKey = ApiKey::findByRawKey($rawKey);

        if (!$apiKey) {
            return response()->json(['message' => 'Clé API invalide.'], 401);
        }

        $apiKey->update(['last_used_at' => now()]);
        $request->attributes->set('api_key_organization_id', $apiKey->organization_id);

        return $next($request);
    }
}
