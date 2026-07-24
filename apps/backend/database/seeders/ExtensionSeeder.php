<?php

namespace Database\Seeders;

use App\Models\Extension;
use Illuminate\Database\Seeder;

class ExtensionSeeder extends Seeder
{
    public function run(): void
    {
        $extensions = [
            [
                'key' => 'ai-content-generator',
                'name' => 'Générateur de contenu IA',
                'description' => 'Génère automatiquement descriptions, titres et hashtags pour vos produits.',
                'category' => 'catalog',
            ],
            [
                'key' => 'social-publishing',
                'name' => 'Publication réseaux sociaux',
                'description' => 'Publie automatiquement vos produits sur Facebook, Instagram, WhatsApp et Telegram.',
                'category' => 'distribution',
            ],
        ];

        foreach ($extensions as $extension) {
            Extension::updateOrCreate(['key' => $extension['key']], array_merge($extension, ['is_active' => true]));
        }
    }
}
