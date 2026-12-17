<?php

use App\Models\MediaItem;
use App\Models\User;
use App\Services\GoogleDriveService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    Storage::fake('public');
    $admin = User::create([
        'prenomUtilisateur' => 'Cover', 'nomUtilisateur' => 'Admin', 'email' => 'cover-admin@example.test',
        'password' => bcrypt('password'), 'role' => 'superviseur',
    ]);
    Sanctum::actingAs($admin);
});

it('prioritizes an optional cover image over the PDF first page', function (bool $custom) {
    $this->mock(GoogleDriveService::class, function ($mock) {
        $mock->shouldReceive('upload')->once()->andReturn('https://drive.google.com/file/d/cover-test/view');
    });
    $firstPage = UploadedFile::fake()->image('first-page.jpg', 100, 150);
    $image = UploadedFile::fake()->image('chosen-cover.png', 200, 300);
    $expected = file_get_contents(($custom ? $image : $firstPage)->getRealPath());
    $payload = [
        'category' => 'releases', 'title_ar' => 'Cover test', 'is_published' => true,
        'pdf' => UploadedFile::fake()->create('publication.pdf', 50, 'application/pdf'),
        'pdf_thumbnail' => $firstPage,
    ];
    if ($custom) {
        $payload['image'] = $image;
    }
    $response = $this->postJson('/api/media-items', $payload)->assertCreated();
    $id = $response->json('data.id');
    expect((bool) $response->json('data.image_url'))->toBe($custom);
    $this->get("/api/media-items/{$id}/pdf-thumbnail")->assertOk()->assertStreamedContent($expected);
    $this->get("/api/media-items/{$id}/pdf-thumbnail/admin")->assertOk()->assertStreamedContent($expected);
    expect(Storage::disk('public')->allFiles('media-center/releases'))->toBe([]);
})->with([true, false]);

it('preserves a custom cover on normal edits and falls back to the saved first page when removed', function () {
    $disk = Storage::disk('public');
    $image = UploadedFile::fake()->image('cover.png');
    $firstPage = UploadedFile::fake()->image('first-page.jpg');
    $coverPath = $image->store('media-center', 'public');
    $firstPagePath = $firstPage->store('media-center/release-covers', 'public');
    $release = MediaItem::create([
        'category' => 'releases', 'title_ar' => 'Original', 'is_published' => true,
        'pdf' => 'https://drive.google.com/file/d/saved-file/view', 'image' => $coverPath, 'pdf_thumbnail' => $firstPagePath,
    ]);
    $payload = ['category' => 'releases', 'title_ar' => 'Edited', 'is_published' => true];
    $this->postJson('/api/media-items/'.$release->id, $payload)->assertOk();
    expect($release->fresh()->image)->toBe($coverPath);
    $disk->assertExists($coverPath);
    $this->postJson('/api/media-items/'.$release->id, $payload + ['remove_image' => true])->assertOk()->assertJsonPath('data.image', null);
    $disk->assertMissing($coverPath);
    $disk->assertExists($firstPagePath);
    $this->get('/api/media-items/'.$release->id.'/pdf-thumbnail')->assertOk()->assertStreamedContent($disk->get($firstPagePath));
});

it('keeps the previous cover if replacing the PDF fails', function () {
    $this->mock(GoogleDriveService::class, function ($mock) {
        $mock->shouldReceive('upload')->once()->andThrow(\Illuminate\Validation\ValidationException::withMessages(['pdf' => 'Upload failed']));
    });
    $coverPath = UploadedFile::fake()->image('existing-cover.png')->store('media-center', 'public');
    $release = MediaItem::create([
        'category' => 'releases', 'title_ar' => 'Original', 'is_published' => true,
        'pdf' => 'https://drive.google.com/file/d/saved-file/view', 'image' => $coverPath,
    ]);
    $this->postJson('/api/media-items/'.$release->id, [
        'category' => 'releases', 'title_ar' => 'Changed', 'is_published' => true, 'remove_image' => true,
        'pdf' => UploadedFile::fake()->create('replacement.pdf', 50, 'application/pdf'),
    ])->assertUnprocessable()->assertJsonValidationErrors('pdf');
    expect($release->fresh()->image)->toBe($coverPath);
    Storage::disk('public')->assertExists($coverPath);
});


it('requires a website for other sources and removes PDF data when switching types', function () {
    $payload = ['category' => 'releases', 'release_type' => 'other', 'title_ar' => 'Source', 'is_published' => true];
    $this->postJson('/api/media-items', $payload)->assertUnprocessable()->assertJsonValidationErrors('external_url');
    $this->postJson('/api/media-items', $payload + ['external_url' => 'https://example.com'])
        ->assertCreated()->assertJsonPath('data.release_type', 'other')->assertJsonPath('data.pdf', null);
    $release = MediaItem::create(['category' => 'releases', 'title_ar' => 'PDF source', 'pdf' => 'https://example.com/file.pdf', 'is_published' => true]);
    $this->postJson('/api/media-items/'.$release->id, $payload + ['external_url' => 'https://example.com'])
        ->assertOk()->assertJsonPath('data.pdf', null)->assertJsonPath('data.pdf_thumbnail', null);
    $payload['release_type'] = 'organization';
    $this->postJson('/api/media-items/'.$release->id, $payload)
        ->assertUnprocessable()->assertJsonValidationErrors('pdf');
});
