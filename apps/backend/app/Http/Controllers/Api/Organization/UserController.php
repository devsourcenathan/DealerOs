<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $organizationId = $request->user()->organization_id;
        return response()->json(
            User::with('roles')->where('organization_id', $organizationId)->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'role' => 'required|string|exists:roles,name',
            // if password is provided, use it, else generate a random one
            'password' => ['nullable', Password::defaults()],
        ]);

        $organizationId = $request->user()->organization_id;
        $password = $request->password ?: \Illuminate\Support\Str::random(12);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($password),
            'organization_id' => $organizationId,
        ]);

        setPermissionsTeamId($organizationId);
        $user->assignRole($request->role);

        // TODO: Send invitation email with $password if generated

        return response()->json($user->load('roles'), 201);
    }

    public function update(Request $request, User $user)
    {
        if ($user->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'role' => 'sometimes|required|string|exists:roles,name',
        ]);

        if ($request->has('name')) {
            $user->update(['name' => $request->name]);
        }

        if ($request->has('role')) {
            setPermissionsTeamId($user->organization_id);
            $user->syncRoles([$request->role]);
        }

        return response()->json($user->load('roles'));
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 400);
        }

        $user->delete();

        return response()->noContent();
    }
}
