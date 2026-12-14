<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('google-drive:connect {--admin= : Administrator user ID}', function () {
    $drive = app(\App\Services\GoogleDriveService::class);
    if (! $drive->configured()) {
        $this->error('Set GOOGLE_DRIVE_CLIENT_ID and GOOGLE_DRIVE_CLIENT_SECRET in backend/.env first.');

        return 1;
    }
    $query = \App\Models\User::where('role', 'superviseur')
        ->where('registration_status', '!=', 'pending')
        ->where(fn ($query) => $query->where('is_active', true)->orWhereNull('is_active'));
    if ($id = $this->option('admin')) {
        $query->whereKey($id);
    }
    $admin = $query->orderBy('idUtilisateur')->first();
    if (! $admin) {
        $this->error('No active administrator found.');

        return 1;
    }
    $this->info('Open this URL within 10 minutes and authorize the central storage account once:');
    $this->line($drive->authorizationUrl($admin->getKey()));

    return 0;
})->purpose('Authorize the central Drive account without adding connection steps to the admin interface');
