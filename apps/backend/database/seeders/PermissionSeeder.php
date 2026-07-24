<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

class PermissionSeeder extends Seeder
{
    public static array $permissions = [
        'organization.settings.manage',
        'organization.users.view',
        'organization.users.manage',
        'organization.roles.manage',
        'organization.activity.view',
        'organization.media.manage',
        'admin.storage.manage',
    ];

    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (self::$permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }
    }
}
