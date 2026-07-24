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
        'catalog.categories.view',
        'catalog.categories.manage',
        'catalog.products.view',
        'catalog.products.manage',
        'catalog.suppliers.view',
        'catalog.suppliers.manage',
        'catalog.duplicates.view',
        'catalog.ai.use',
        'catalog.social.publish',
        'organization.api_keys.manage',
        'dashboard.view',
        'clients.view',
        'clients.manage',
        'orders.view',
        'orders.manage',
        'expenses.view',
        'expenses.manage',
        'reports.view',
    ];

    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (self::$permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }
    }
}
