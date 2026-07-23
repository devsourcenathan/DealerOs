<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Activitylog\Models\Activity;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $organizationId = $request->user()->organization_id;
        
        $logs = Activity::with('causer')
            ->where('organization_id', $organizationId)
            ->latest()
            ->paginate(50);
            
        return response()->json($logs);
    }
}
