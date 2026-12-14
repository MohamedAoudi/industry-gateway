<?php

use App\Models\GoogleDriveConnection;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    config([
        'services.google.client_id' => 'client', 'services.google.client_secret' => 'secret',
        'services.google_drive.client_id' => null, 'services.google_drive.client_secret' => null,
        'services.google_drive.refresh_token' => null,
    ]);
    Http::preventStrayRequests();
    $this->admin = User::create([
        'prenomUtilisateur' => 'Drive', 'nomUtilisateur' => 'Admin',
        'email' => 'drive-admin@example.test', 'password' => bcrypt('password'), 'role' => 'superviseur',
    ]);
    Sanctum::actingAs($this->admin);
});

it('uploads multiple PDFs with environment credentials without a database connection record', function () {
    Storage::fake('public');
    config([
        'services.google.client_id' => null, 'services.google.client_secret' => null,
        'services.google_drive.client_id' => 'drive-client',
        'services.google_drive.client_secret' => 'drive-secret',
        'services.google_drive.refresh_token' => 'drive-refresh',
        'services.google.drive_folder_id' => 'release-folder',
    ]);
    Http::fake([
        'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'access']),
        'https://www.googleapis.com/upload/drive/v3/files?*' => Http::sequence()
            ->push([], 200, ['Location' => 'https://www.googleapis.com/upload/drive/v3/files?session=first'])
            ->push(['id' => 'first-file'])
            ->push([], 200, ['Location' => 'https://www.googleapis.com/upload/drive/v3/files?session=second'])
            ->push(['id' => 'second-file']),
        'https://www.googleapis.com/drive/v3/files/*/permissions?*' => Http::response(['id' => 'permission']),
    ]);
    DB::enableQueryLog();
    $this->getJson('/api/google-drive/status')->assertOk()->assertJson(['configured' => true, 'connected' => true]);
    foreach (['first-file', 'second-file'] as $id) {
        $this->postJson('/api/media-items', [
            'category' => 'releases', 'title_ar' => $id, 'is_published' => true,
            'pdf' => UploadedFile::fake()->create($id.'.pdf', 100, 'application/pdf'),
        ])->assertCreated()->assertJsonPath('data.pdf', "https://drive.google.com/file/d/{$id}/view");
    }
    expect(collect(DB::getQueryLog())->contains(fn ($query) => str_contains($query['query'], 'google_drive_connections')))->toBeFalse();
    DB::disableQueryLog();
    expect(Storage::disk('public')->allFiles())->toBe([]);
    Http::assertSent(fn ($request) => $request->url() === 'https://oauth2.googleapis.com/token'
        && $request['client_id'] === 'drive-client'
        && $request['client_secret'] === 'drive-secret'
        && $request['refresh_token'] === 'drive-refresh');
    Http::assertSent(fn ($request) => $request->method() === 'POST'
        && str_contains($request->url(), '/upload/drive/')
        && $request['parents'] === ['release-folder']);
    Http::assertSentCount(8);
});

it('connects Drive through a one-use state and encrypts the refresh token', function () {
    Http::fake(['https://oauth2.googleapis.com/token' => Http::response(['refresh_token' => 'private-refresh-token'])]);
    $url = $this->postJson('/api/google-drive/connect')->assertOk()->json('url');
    parse_str(parse_url($url, PHP_URL_QUERY), $query);
    expect($query['scope'])->toBe('https://www.googleapis.com/auth/drive.file');
    $callback = '/api/google-drive/callback?'.http_build_query(['state' => $query['state'], 'code' => 'code']);
    $this->get($callback)->assertRedirect(rtrim(config('services.google.frontend_url'), '/').'/admin/media-center/releases?drive=connected');
    expect(GoogleDriveConnection::find(1)->refresh_token)->toBe('private-refresh-token');
    expect(DB::table('google_drive_connections')->value('refresh_token'))->not->toBe('private-refresh-token');
    expect(GoogleDriveConnection::find(1)->toArray())->not->toHaveKey('refresh_token');
    $this->get($callback)->assertForbidden();
    Http::assertSentCount(1);
    $this->getJson('/api/google-drive/status')->assertOk()->assertJson(['connected' => true]);
});

it('rejects unknown callback state without calling Google', function () {
    $this->get('/api/google-drive/callback?state='.str_repeat('x', 64).'&code=code')->assertForbidden();
    Http::assertNothingSent();
});

it('allows canceling Drive consent without changing the connection', function () {
    GoogleDriveConnection::create(['id' => 1, 'refresh_token' => 'existing']);
    $state = str_repeat('a', 64);
    Cache::put('drive-oauth:'.$state, $this->admin->getKey(), 60);
    $this->get('/api/google-drive/callback?state='.$state.'&error=access_denied')
        ->assertRedirect(rtrim(config('services.google.frontend_url'), '/').'/admin/media-center/releases?drive=error');
    expect(GoogleDriveConnection::find(1)->refresh_token)->toBe('existing');
    Http::assertNothingSent();
});

it('limits Drive configuration to administrators', function () {
    $this->admin->update(['role' => 'user']);
    $this->getJson('/api/google-drive/status')->assertForbidden();
    $this->postJson('/api/google-drive/connect')->assertForbidden();
});

it('does not save a release or PDF locally when Drive is disconnected', function () {
    Storage::fake('public');
    $count = MediaItem::count();
    $this->postJson('/api/media-items', [
        'category' => 'releases', 'title_ar' => 'Release', 'is_published' => true,
        'pdf' => UploadedFile::fake()->create('release.pdf', 100, 'application/pdf'),
    ])->assertUnprocessable()->assertJsonValidationErrors('pdf');
    expect(MediaItem::count())->toBe($count);
    expect(Storage::disk('public')->allFiles())->toBe([]);
    Http::assertNothingSent();
});

it('keeps the previous release when Drive upload fails', function () {
    Storage::fake('public');
    GoogleDriveConnection::create(['id' => 1, 'refresh_token' => 'refresh']);
    Http::fake(['https://oauth2.googleapis.com/token' => Http::response(['error' => 'invalid_grant'], 400)]);
    $release = MediaItem::create(['category' => 'releases', 'title_ar' => 'Original', 'is_published' => true, 'pdf' => 'https://drive.google.com/file/d/original/view']);
    $this->postJson('/api/media-items/'.$release->id, [
        'category' => 'releases', 'title_ar' => 'Changed', 'is_published' => true,
        'pdf' => UploadedFile::fake()->create('replacement.pdf', 100, 'application/pdf'),
    ])->assertUnprocessable()->assertJsonValidationErrors('pdf');
    expect($release->fresh()->title_ar)->toBe('Original');
    expect($release->fresh()->pdf)->toBe('https://drive.google.com/file/d/original/view');
    expect(Storage::disk('public')->allFiles())->toBe([]);
});

it('cleans up a new Drive file if public sharing fails', function () {
    Storage::fake('public');
    $count = MediaItem::count();
    GoogleDriveConnection::create(['id' => 1, 'refresh_token' => 'refresh']);
    Http::fake([
        'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'access']),
        'https://www.googleapis.com/upload/drive/v3/files?*' => Http::sequence()
            ->push([], 200, ['Location' => 'https://www.googleapis.com/upload/drive/v3/files?session=123'])
            ->push(['id' => 'new-file']),
        'https://www.googleapis.com/drive/v3/files/new-file/permissions?*' => Http::response([], 403),
        'https://www.googleapis.com/drive/v3/files/new-file?*' => Http::response([], 204),
    ]);
    $this->postJson('/api/media-items', [
        'category' => 'releases', 'title_ar' => 'Release', 'is_published' => true,
        'pdf' => UploadedFile::fake()->create('release.pdf', 100, 'application/pdf'),
    ])->assertUnprocessable()->assertJsonValidationErrors('pdf');
    Http::assertSent(fn ($request) => $request->method() === 'DELETE' && str_contains($request->url(), '/new-file?'));
    expect(MediaItem::count())->toBe($count);
    expect(Storage::disk('public')->allFiles())->toBe([]);
});
