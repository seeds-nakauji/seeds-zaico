<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Location;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::factory()->create([
            'name' => '管理者',
            'email' => 'admin@example.com',
        ]);

        foreach (['ノートPC', 'デスクトップ', 'モニタ', '周辺機器'] as $name) {
            Category::query()->create([
                'name' => $name,
                'slug' => Str::slug($name).'-'.Str::random(4),
            ]);
        }

        foreach (['本社倉庫', '開発フロア', '貸出中（仮）'] as $i => $name) {
            Location::query()->create([
                'name' => $name,
                'code' => 'LOC-'.($i + 1),
            ]);
        }
    }
}
