<?php

use App\Models\MediaItem;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    Sanctum::actingAs(User::create([
        'prenomUtilisateur' => 'Pagination', 'nomUtilisateur' => 'Admin',
        'email' => 'pagination@example.test', 'password' => bcrypt('password'), 'role' => 'superviseur',
    ]));
});

it('paginates every media category including unpublished records beyond the first hundred', function (string $category) {
    MediaItem::query()->delete();
    $ids = [];
    for ($index = 0; $index < 103; $index++) {
        $ids[] = MediaItem::create([
            'category' => $category, 'title_ar' => 'Release '.$index,
            'is_published' => $index % 2 === 0,
            'created_at' => '2026-01-01 00:00:00',
        ])->id;
    }
    MediaItem::create(['category' => $category === 'news' ? 'events' : 'news', 'title_ar' => 'Other category', 'is_published' => true]);
    $this->getJson('/api/media-items/admin?category='.$category.'&per_page=6&page=1')
        ->assertOk()->assertJsonPath('total', 103)->assertJsonPath('last_page', 18)
        ->assertJsonCount(6, 'data')->assertJsonPath('data.0.id', $ids[102]);
    $this->getJson('/api/media-items/admin?category='.$category.'&per_page=6&page=18')
        ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $ids[0]);
    MediaItem::findOrFail($ids[0])->delete();
    $this->getJson('/api/media-items/admin?category='.$category.'&per_page=6&page=18')
        ->assertOk()->assertJsonPath('last_page', 17)->assertJsonCount(0, 'data');
})->with(['news', 'events', 'releases', 'competitions', 'stories']);

it('rejects invalid page sizes', function ($size) {
    $this->getJson('/api/media-items/admin?category=releases&per_page='.$size)
        ->assertUnprocessable()->assertJsonValidationErrors('per_page');
})->with([0, 101, 'invalid']);
