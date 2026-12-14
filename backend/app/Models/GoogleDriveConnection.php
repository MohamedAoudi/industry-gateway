<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GoogleDriveConnection extends Model
{
    protected $guarded = [];

    protected $hidden = ['refresh_token'];

    protected $casts = ['refresh_token' => 'encrypted'];
}
