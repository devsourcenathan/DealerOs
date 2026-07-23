<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller
{
    public function index(Request $request)
    {
        $organizationId = $request->user()->organization_id;
        
        return response()->json(
            Role::where('organization_id', $organizationId)->with('permissions')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,name',
        ]);

        $organizationId = $request->user()->organization_id;

        $role = Role::create([
            'name' => $request->name,
            'organization_id' => $organizationId,
            'guard_name' => 'web',
        ]);

        if ($request->has('permissions')) {
            $role->syncPermissions($request->permissions);
        }

        return response()->json($role->load('permissions'), 201);
    }

    public function update(Request $request, Role $role)
    {
        if ($role->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        // Prevent modifying default core roles too much, but allow permission changes
        if (in_array($role->name, ['owner', 'admin'])) {
            // maybe we restrict this, but let's allow it for now.
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,name',
        ]);

        if ($request->has('name')) {
            $role->update(['name' => $request->name]);
        }

        if ($request->has('permissions')) {
            $role->syncPermissions($request->permissions);
        }

        return response()->json($role->load('permissions'));
    }

    public function destroy(Request $request, Role $role)
    {
        if ($role->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        if (in_array($role->name, ['owner', 'admin', 'member'])) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer les rôles par défaut.'], 400);
        }

        $role->delete();

        return response()->noContent();
    }
}
