<?php

namespace App\Http\Controllers;

use App\Models\GoogleDriveConnection;
use App\Models\User;
use App\Services\GoogleDriveService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Throwable;

class GoogleDriveController extends Controller
{
    public function status(Request $request, GoogleDriveService $drive)
    {
        abort_unless($request->user()?->role === 'superviseur', 403);

        return response()->json(['configured' => $drive->configured(), 'connected' => $drive->hasConfiguredRefreshToken() || GoogleDriveConnection::whereKey(1)->exists()]);
    }

    public function connect(Request $request, GoogleDriveService $drive)
    {
        abort_unless($request->user()?->role === 'superviseur', 403);
        abort_unless($drive->configured(), 503, 'يرجى ضبط GOOGLE_DRIVE_CLIENT_ID وGOOGLE_DRIVE_CLIENT_SECRET أولاً.');

        return response()->json(['url' => $drive->authorizationUrl($request->user()->getKey())]);
    }

    public function callback(Request $request, GoogleDriveService $drive)
    {
        $data = $request->validate(['state' => ['required', 'string', 'size:64'], 'code' => ['nullable', 'string']]);
        $userId = Cache::pull('drive-oauth:'.$data['state']);
        $user = $userId ? User::find($userId) : null;
        abort_unless($user && $user->role === 'superviseur' && $user->is_active !== false && $user->registration_status !== 'pending', 403);
        $result = 'error';
        if ($data['code'] ?? null) {
            try {
                $token = $drive->client()->asForm()->post('https://oauth2.googleapis.com/token', [
                    'client_id' => $drive->clientId(),
                    'client_secret' => $drive->clientSecret(),
                    'redirect_uri' => config('services.google.drive_redirect'),
                    'grant_type' => 'authorization_code', 'code' => $data['code'],
                ])->throw()->json('refresh_token');
                if (is_string($token) && $token !== '') {
                    GoogleDriveConnection::updateOrCreate(['id' => 1], ['refresh_token' => $token]);
                    $result = 'connected';
                }
            } catch (Throwable) {
                // Show a fixed error without exposing OAuth responses.
            }
        }

        return redirect()->away(rtrim(config('services.google.frontend_url'), '/').'/admin/media-center/releases?drive='.$result);
    }
}
