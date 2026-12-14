<?php

namespace App\Services;

use App\Models\GoogleDriveConnection;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class GoogleDriveService
{
    public function configured(): bool
    {
        return (bool) ($this->clientId() && $this->clientSecret());
    }

    public function clientId(): ?string
    {
        return config('services.google_drive.client_id') ?: config('services.google.client_id');
    }

    public function clientSecret(): ?string
    {
        return config('services.google_drive.client_secret') ?: config('services.google.client_secret');
    }

    public function hasConfiguredRefreshToken(): bool
    {
        return (bool) config('services.google_drive.refresh_token');
    }

    public function client(): PendingRequest
    {
        return Http::acceptJson()->connectTimeout(15)->timeout(120)
            ->withOptions(['verify' => config('services.google.ca_bundle') ?: true]);
    }

    public function authorizationUrl(int $administratorId): string
    {
        $state = Str::random(64);
        Cache::put('drive-oauth:'.$state, $administratorId, now()->addMinutes(10));

        return 'https://accounts.google.com/o/oauth2/v2/auth?'.http_build_query([
            'client_id' => $this->clientId(),
            'redirect_uri' => config('services.google.drive_redirect'),
            'response_type' => 'code',
            'scope' => 'https://www.googleapis.com/auth/drive.file',
            'access_type' => 'offline',
            'prompt' => 'consent',
            'state' => $state,
        ]);
    }

    public function upload(UploadedFile $file): string
    {
        if (! $this->configured()) {
            throw ValidationException::withMessages(['pdf' => 'تخزين الإصدارات غير مفعّل حالياً. يرجى التواصل مع مسؤول الموقع لإتمام إعداد التخزين.']);
        }
        // Environment credentials take precedence and do not require an OAuth database record.
        $refreshToken = config('services.google_drive.refresh_token') ?: GoogleDriveConnection::find(1)?->refresh_token;
        if (! $refreshToken) {
            throw ValidationException::withMessages(['pdf' => 'تخزين الإصدارات غير مفعّل حالياً. يرجى التواصل مع مسؤول الموقع لإتمام إعداد التخزين.']);
        }

        $token = null;
        $fileId = null;
        try {
            $token = $this->client()->asForm()->post('https://oauth2.googleapis.com/token', [
                'client_id' => $this->clientId(),
                'client_secret' => $this->clientSecret(),
                'refresh_token' => $refreshToken,
                'grant_type' => 'refresh_token',
            ])->throw()->json('access_token');
            if (! is_string($token) || $token === '') {
                throw new \RuntimeException('Missing Drive access token');
            }

            $metadata = ['name' => $file->getClientOriginalName(), 'mimeType' => 'application/pdf'];
            if ($folder = config('services.google.drive_folder_id')) {
                $metadata['parents'] = [$folder];
            }
            $session = $this->client()->withToken($token)->withHeaders([
                'X-Upload-Content-Type' => 'application/pdf',
                'X-Upload-Content-Length' => (string) $file->getSize(),
            ])->post('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id&supportsAllDrives=true', $metadata)->throw();
            $uploadUrl = $session->header('Location');
            if (! is_string($uploadUrl) || ! str_starts_with($uploadUrl, 'https://www.googleapis.com/')) {
                throw new \RuntimeException('Invalid Drive upload session');
            }

            // Stream PHP's temporary upload; do not store the PDF on the application disk.
            $stream = fopen($file->getRealPath(), 'rb');
            try {
                $fileId = $this->client()->withToken($token)->withBody($stream, 'application/pdf')
                    ->withHeaders(['Content-Length' => (string) $file->getSize()])
                    ->put($uploadUrl)->throw()->json('id');
            } finally {
                if (is_resource($stream)) {
                    fclose($stream);
                }
            }
            if (! is_string($fileId) || ! preg_match('/^[a-zA-Z0-9_-]+$/', $fileId)) {
                throw new \RuntimeException('Missing Drive file ID');
            }
            $this->client()->withToken($token)->post("https://www.googleapis.com/drive/v3/files/{$fileId}/permissions?supportsAllDrives=true", [
                'type' => 'anyone', 'role' => 'reader', 'allowFileDiscovery' => false,
            ])->throw();

            return "https://drive.google.com/file/d/{$fileId}/view";
        } catch (Throwable $exception) {
            // Do not persist Google responses: they can contain credentials or upload URLs.
            if ($token && $fileId) {
                try {
                    $this->client()->withToken($token)->delete("https://www.googleapis.com/drive/v3/files/{$fileId}?supportsAllDrives=true");
                } catch (Throwable) {
                    // Best effort cleanup of an incomplete publication.
                }
            }
            throw ValidationException::withMessages(['pdf' => 'تعذر رفع PDF إلى Google Drive. تحقق من الربط والمساحة وصلاحيات المشاركة ثم أعد المحاولة.']);
        }
    }
}
