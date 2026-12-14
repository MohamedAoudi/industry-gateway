<?php

require '/home/aoudi/industry-gateway/backend/vendor/autoload.php';
$app = require '/home/aoudi/industry-gateway/backend/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\MediaItem;
use App\Models\User;
use App\Services\GoogleDriveService;
use Illuminate\Support\Facades\Http;

$drive = app(GoogleDriveService::class);
$admin = User::where('role', 'superviseur')->where('registration_status', '!=', 'pending')
    ->where(fn ($query) => $query->where('is_active', true)->orWhereNull('is_active'))->firstOrFail();
$createdToken = $admin->createToken('temporary-drive-deployment-check', ['*'], now()->addMinutes(5));
$apiToken = $createdToken->plainTextToken;
$temp = tempnam(sys_get_temp_dir(), 'drive-deploy-');
$id = null;
$fileId = null;
$exit = 0;
function testPng(string $rgb): string
{
    $chunk = fn (string $type, string $data) => pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));
    return "\x89PNG\r\n\x1a\n".$chunk('IHDR', pack('NNCCCCC', 2, 3, 8, 2, 0, 0, 0))
        .$chunk('IDAT', gzcompress(str_repeat("\0".str_repeat($rgb, 2), 3))).$chunk('IEND', '');
}
$customPng = testPng("\xff\0\0");
$firstPagePng = testPng("\0\0\xff");

$count = MediaItem::count();

try {
    $stream = 'BT /F1 12 Tf 30 100 Td (Temporary deployment check) Tj ET';
    $objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 150] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        '<< /Length '.strlen($stream).' >>'."\nstream\n".$stream."\nendstream",
    ];
    $pdf = "%PDF-1.4\n";
    $offsets = [];
    foreach ($objects as $index => $object) {
        $offsets[] = strlen($pdf);
        $pdf .= ($index + 1)." 0 obj\n".$object."\nendobj\n";
    }
    $xref = strlen($pdf);
    $pdf .= "xref\n0 6\n0000000000 65535 f \n";
    foreach ($offsets as $offset) {
        $pdf .= sprintf('%010d 00000 n ', $offset)."\n";
    }
    $pdf .= "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n".$xref."\n%%EOF\n";
    file_put_contents($temp, $pdf);
    $api = fn () => Http::acceptJson()->withToken($apiToken)->connectTimeout(15)->timeout(120);
    $status = $api()->get('http://127.0.0.1:8004/api/google-drive/status');
    echo json_encode(['drive_status_http' => $status->status(), 'configured' => $status->json('configured'), 'connected' => $status->json('connected')]).PHP_EOL;
    $response = $api()->attach('pdf', fopen($temp, 'rb'), 'temporary-deployment-check.pdf')
        ->attach('image', $customPng, 'custom-cover.png')
        ->attach('pdf_thumbnail', $firstPagePng, 'first-page.png')
        ->post('http://127.0.0.1:8004/api/media-items', [
            'category' => 'releases', 'title_ar' => 'Temporary unpublished deployment check', 'is_published' => '0',
        ]);
    echo json_encode(['upload_http' => $response->status(), 'validation_fields' => array_keys($response->json('errors') ?? [])]).PHP_EOL;
    if ($response->status() !== 201) {
        throw new RuntimeException('Production upload did not return 201');
    }
    $id = $response->json('data.id');
    $url = $response->json('data.pdf');
    if (! is_string($url) || ! preg_match('~/file/d/([a-zA-Z0-9_-]+)/view$~', $url, $match)) {
        throw new RuntimeException('Expected Drive URL in release response');
    }
    $fileId = $match[1];
    $view = $api()->withoutRedirecting()->get("http://127.0.0.1:8004/api/media-items/{$id}/pdf/admin");
    echo json_encode(['admin_view_http' => $view->status(), 'redirects_to_drive' => $view->header('Location') === $url]).PHP_EOL;
    if ($view->status() !== 302 || $view->header('Location') !== $url) {
        throw new RuntimeException('Admin PDF view failed');
    }
    $cover = $api()->get("http://127.0.0.1:8004/api/media-items/{$id}/pdf-thumbnail/admin");
    $customShown = $cover->successful() && hash_equals(hash('sha256', $customPng), hash('sha256', $cover->body()));
    echo json_encode(['custom_cover_has_priority' => $customShown]).PHP_EOL;
    if (! $customShown) { throw new RuntimeException('Custom cover mismatch'); }
    $updated = $api()->post("http://127.0.0.1:8004/api/media-items/{$id}", [
        'category' => 'releases', 'title_ar' => 'Temporary unpublished deployment check', 'is_published' => '0', 'remove_image' => '1',
    ]);
    $fallback = $api()->get("http://127.0.0.1:8004/api/media-items/{$id}/pdf-thumbnail/admin");
    $fallbackShown = $updated->successful() && $updated->json('data.image') === null
        && $fallback->successful() && hash_equals(hash('sha256', $firstPagePng), hash('sha256', $fallback->body()));
    echo json_encode(['removing_custom_cover_uses_first_page' => $fallbackShown]).PHP_EOL;
    if (! $fallbackShown) { throw new RuntimeException('First page fallback mismatch'); }
    $private = Http::get("http://127.0.0.1:8004/api/media-items/{$id}/pdf");
    echo json_encode(['draft_hidden' => $private->status() === 404]).PHP_EOL;
    if ($private->status() !== 404) {
        throw new RuntimeException('Draft was not hidden');
    }
} catch (Throwable $exception) {
    // Avoid printing HTTP exceptions, which can include request credentials.
    echo json_encode(['verification_failed' => get_class($exception)]).PHP_EOL;
    $exit = 1;
} finally {
    if ($id) {
        try {
            $delete = Http::acceptJson()->withToken($apiToken)->timeout(30)->delete("http://127.0.0.1:8004/api/media-items/{$id}");
            echo json_encode(['temporary_release_deleted' => $delete->successful() && ! MediaItem::whereKey($id)->exists()]).PHP_EOL;
            if (! $delete->successful()) {
                $exit = 1;
            }
        } catch (Throwable) {
            echo json_encode(['temporary_release_deleted' => false]).PHP_EOL;
            $exit = 1;
        }
    }
    if ($fileId) {
        try {
            $accessToken = $drive->client()->asForm()->post('https://oauth2.googleapis.com/token', [
                'client_id' => $drive->clientId(), 'client_secret' => $drive->clientSecret(),
                'refresh_token' => config('services.google_drive.refresh_token'), 'grant_type' => 'refresh_token',
            ])->throw()->json('access_token');
            $delete = $drive->client()->withToken($accessToken)->delete("https://www.googleapis.com/drive/v3/files/{$fileId}?supportsAllDrives=true");
            echo json_encode(['temporary_drive_file_deleted' => $delete->status() === 204]).PHP_EOL;
            if ($delete->status() !== 204) {
                $exit = 1;
            }
        } catch (Throwable) {
            echo json_encode(['temporary_drive_file_deleted' => false]).PHP_EOL;
            $exit = 1;
        }
    }
    $createdToken->accessToken->delete();
    if (is_file($temp)) {
        unlink($temp);
    }
    echo json_encode(['release_count_unchanged' => MediaItem::count() === $count, 'temporary_api_token_deleted' => true]).PHP_EOL;
}

exit($exit);
