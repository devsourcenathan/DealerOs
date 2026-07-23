<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class CorrelationIdMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $correlationId = $request->header('X-Correlation-ID', Str::uuid()->toString());

        // Share it with Laravel's logger (Pino/Monolog context)
        Log::shareContext([
            'correlation_id' => $correlationId,
        ]);

        // Put it in the request so controllers can use it if needed
        $request->attributes->set('correlation_id', $correlationId);

        $response = $next($request);

        // Inject into response header
        if (method_exists($response, 'header')) {
            $response->header('X-Correlation-ID', $correlationId);
        }

        return $response;
    }
}
