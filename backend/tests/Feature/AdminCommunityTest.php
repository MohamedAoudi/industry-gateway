<?php

use App\Models\AdminComment;
use App\Models\AdminPost;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

function communityUser(string $name, string $role = 'superviseur', bool $active = true): User
{
    return User::create([
        'prenomUtilisateur' => $name, 'nomUtilisateur' => 'Member', 'email' => $name.'@community.test',
        'password' => bcrypt('password'), 'role' => $role, 'is_active' => $active,
    ]);
}

beforeEach(function () {
    Storage::fake('local');
});

it('denies guests and regular users every community endpoint including images', function () {
    $admin = communityUser('private-admin');
    $post = AdminPost::create(['user_id' => $admin->getKey(), 'body' => 'Private content']);
    $comment = $post->comments()->create(['user_id' => $admin->getKey(), 'body' => 'Private comment']);
    $endpoints = [
        ['GET', '/posts'], ['POST', '/posts'], ['PATCH', '/posts/'.$post->id], ['DELETE', '/posts/'.$post->id],
        ['GET', '/posts/'.$post->id.'/image'], ['PUT', '/posts/'.$post->id.'/like'], ['DELETE', '/posts/'.$post->id.'/like'],
        ['GET', '/posts/'.$post->id.'/comments'], ['POST', '/posts/'.$post->id.'/comments'],
        ['DELETE', '/posts/'.$post->id.'/comments/'.$comment->id],
    ];
    foreach ($endpoints as [$method, $path]) $this->json($method, '/api/admin-community'.$path)->assertUnauthorized();
    Sanctum::actingAs(communityUser('regular-member', 'user'));
    foreach ($endpoints as [$method, $path]) $this->json($method, '/api/admin-community'.$path)->assertForbidden();
    expect(AdminPost::count())->toBe(1)->and(AdminComment::count())->toBe(1);
});

it('denies inactive and pending administrators', function () {
    $admin = communityUser('inactive-admin', 'superviseur', false);
    Sanctum::actingAs($admin);
    $this->getJson('/api/admin-community/posts')->assertForbidden();
    $admin->update(['is_active' => true, 'registration_status' => 'pending']);
    $this->getJson('/api/admin-community/posts')->assertForbidden();
});

it('creates text and private image posts and exposes only author display fields', function () {
    $admin = communityUser('posting-admin');
    Sanctum::actingAs($admin);
    $response = $this->postJson('/api/admin-community/posts', [
        'body' => 'Hello team', 'image' => UploadedFile::fake()->image('photo.png'), 'user_id' => 9999,
    ])->assertCreated()->assertJsonPath('body', 'Hello team')->assertJsonPath('can_manage', true)
        ->assertJsonPath('has_image', true)->assertJsonMissingPath('image')->assertJsonMissingPath('author.email');
    $id = $response->json('id');
    $post = AdminPost::findOrFail($id);
    expect($post->user_id)->toBe($admin->getKey());
    Storage::disk('local')->assertExists($post->image);
    $this->get('/api/admin-community/posts/'.$id.'/image')->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
    $this->postJson('/api/admin-community/posts', ['image' => UploadedFile::fake()->image('only-photo.jpg')])->assertCreated();
    $this->getJson('/api/admin-community/posts')->assertOk()->assertJsonCount(2, 'data')
        ->assertJsonMissingPath('data.0.author.email')->assertHeader('Cache-Control', 'no-store, private');
});

it('validates empty posts, image type and comment text', function () {
    $admin = communityUser('validation-admin');
    Sanctum::actingAs($admin);
    $this->postJson('/api/admin-community/posts', ['body' => '   '])->assertUnprocessable();
    $this->postJson('/api/admin-community/posts', ['body' => str_repeat('x', 10001)])->assertUnprocessable();
    $this->postJson('/api/admin-community/posts', ['image' => UploadedFile::fake()->create('document.pdf', 10, 'application/pdf')])->assertUnprocessable();
    $post = AdminPost::create(['user_id' => $admin->getKey(), 'body' => 'Post']);
    $this->postJson('/api/admin-community/posts/'.$post->id.'/comments', ['body' => ' '])->assertUnprocessable();
    $this->postJson('/api/admin-community/posts/'.$post->id.'/comments', ['body' => str_repeat('x', 2001)])->assertUnprocessable();
    $this->patchJson('/api/admin-community/posts/'.$post->id, ['body' => ''])->assertUnprocessable();
});

it('allows only authors to edit or delete their own posts and cleans up files and discussions', function () {
    $admin = communityUser('owner-admin');
    Sanctum::actingAs($admin);
    $id = $this->postJson('/api/admin-community/posts', ['body' => 'Original', 'image' => UploadedFile::fake()->image('cover.jpg')])->json('id');
    $post = AdminPost::findOrFail($id);
    $this->patchJson('/api/admin-community/posts/'.$id, ['body' => 'Edited'])->assertOk()->assertJsonPath('body', 'Edited');
    $other = communityUser('other-admin');
    Sanctum::actingAs($other);
    $this->patchJson('/api/admin-community/posts/'.$id, ['body' => 'Hijacked'])->assertForbidden();
    $this->deleteJson('/api/admin-community/posts/'.$id)->assertForbidden();
    $this->getJson('/api/admin-community/posts')->assertJsonPath('data.0.can_manage', false);
    $this->postJson('/api/admin-community/posts/'.$id.'/comments', ['body' => 'Comment'])->assertCreated();
    $this->putJson('/api/admin-community/posts/'.$id.'/like')->assertOk();
    Sanctum::actingAs($admin);
    $this->deleteJson('/api/admin-community/posts/'.$id)->assertNoContent();
    Storage::disk('local')->assertMissing($post->image);
    $this->assertDatabaseCount('admin_comments', 0);
    $this->assertDatabaseCount('admin_post_likes', 0);
});

it('keeps likes idempotent and counts each administrator once', function () {
    $admin = communityUser('liking-admin');
    $post = AdminPost::create(['user_id' => $admin->getKey(), 'body' => 'Post']);
    Sanctum::actingAs($admin);
    $endpoint = '/api/admin-community/posts/'.$post->id.'/like';
    $this->putJson($endpoint)->assertOk()->assertJsonPath('likes_count', 1)->assertJsonPath('liked', true);
    $this->putJson($endpoint)->assertJsonPath('likes_count', 1);
    Sanctum::actingAs(communityUser('second-liking-admin'));
    $this->putJson($endpoint)->assertJsonPath('likes_count', 2);
    $this->deleteJson($endpoint)->assertJsonPath('likes_count', 1)->assertJsonPath('liked', false);
    $this->deleteJson($endpoint)->assertJsonPath('likes_count', 1);
});

it('supports replies only to comments on the same post and enforces comment ownership', function () {
    $admin = communityUser('commenting-admin');
    Sanctum::actingAs($admin);
    $post = AdminPost::create(['user_id' => $admin->getKey(), 'body' => 'Post']);
    $otherPost = AdminPost::create(['user_id' => $admin->getKey(), 'body' => 'Other post']);
    $endpoint = '/api/admin-community/posts/'.$post->id.'/comments';
    $root = $this->postJson($endpoint, ['body' => 'Root'])->assertCreated()->json('id');
    $reply = $this->postJson($endpoint, ['body' => 'Reply', 'parent_id' => $root])->assertCreated()->json('id');
    $this->postJson('/api/admin-community/posts/'.$otherPost->id.'/comments', ['body' => 'Invalid', 'parent_id' => $root])->assertNotFound();
    $this->postJson($endpoint, ['body' => 'Too deep', 'parent_id' => $reply])->assertNotFound();
    $this->getJson($endpoint)->assertJsonCount(1, 'data')->assertJsonPath('data.0.replies_count', 1)->assertJsonPath('comments_count', 2);
    $this->getJson($endpoint.'?parent_id='.$root)->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $reply);
    Sanctum::actingAs(communityUser('non-owner-admin'));
    $this->deleteJson($endpoint.'/'.$root)->assertForbidden();
    Sanctum::actingAs($admin);
    $this->deleteJson('/api/admin-community/posts/'.$otherPost->id.'/comments/'.$root)->assertNotFound();
    $this->deleteJson($endpoint.'/'.$root)->assertNoContent();
    $this->assertDatabaseCount('admin_comments', 0);
});

it('paginates the feed and comments without dropping older content', function () {
    $admin = communityUser('pagination-admin');
    Sanctum::actingAs($admin);
    for ($index = 0; $index < 11; $index++) $post = AdminPost::create(['user_id' => $admin->getKey(), 'body' => 'Post '.$index]);
    $this->getJson('/api/admin-community/posts')->assertJsonCount(10, 'data')->assertJsonPath('last_page', 2)->assertJsonPath('data.0.id', $post->id);
    $this->getJson('/api/admin-community/posts?page=2')->assertJsonCount(1, 'data');
    for ($index = 0; $index < 21; $index++) $post->comments()->create(['user_id' => $admin->getKey(), 'body' => 'Comment '.$index]);
    $this->getJson('/api/admin-community/posts/'.$post->id.'/comments')->assertJsonCount(20, 'data')->assertJsonPath('last_page', 2);
    $this->getJson('/api/admin-community/posts/'.$post->id.'/comments?page=2')->assertJsonCount(1, 'data');
});
