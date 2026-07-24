<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;

class RegisteredUserController extends Controller
{
    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): Response
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $organization = \App\Models\Organization::create([
            'name' => 'Entreprise de ' . $request->name,
            'currency_id' => \App\Models\Currency::orderBy('code')->value('id'),
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->string('password')),
            'organization_id' => $organization->id,
        ]);

        // Configure spatie permission team id for this request
        setPermissionsTeamId($organization->id);

        $ownerRole = \Spatie\Permission\Models\Role::firstOrCreate([
            'name' => 'owner',
            'organization_id' => $organization->id,
            'guard_name' => 'web',
        ]);
        
        // Let's also create default roles for the organization
        \Spatie\Permission\Models\Role::firstOrCreate([
            'name' => 'admin',
            'organization_id' => $organization->id,
            'guard_name' => 'web',
        ]);
        \Spatie\Permission\Models\Role::firstOrCreate([
            'name' => 'member',
            'organization_id' => $organization->id,
            'guard_name' => 'web',
        ]);

        $ownerRole->syncPermissions(\Spatie\Permission\Models\Permission::all());

        $user->assignRole($ownerRole);

        event(new Registered($user));

        Auth::login($user);

        return response()->noContent();
    }
}
