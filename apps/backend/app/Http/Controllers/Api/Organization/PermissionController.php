<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use Spatie\Permission\Models\Permission;

class PermissionController extends Controller
{
    public function index()
    {
        return response()->json(Permission::orderBy('name')->get(['id', 'name']));
    }
}
