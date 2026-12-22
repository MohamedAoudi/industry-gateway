<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class AdminPost extends Model
{
    protected $fillable = ['user_id', 'body', 'image'];
    protected $casts = ['user_id' => 'integer'];

    protected static function booted(): void
    {
        static::deleted(function (self $post) {
            if ($post->image) {
                Storage::disk('local')->delete($post->image);
            }
        });
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id', 'idUtilisateur');
    }

    public function likes()
    {
        return $this->belongsToMany(User::class, 'admin_post_likes', 'post_id', 'user_id', 'id', 'idUtilisateur');
    }

    public function comments()
    {
        return $this->hasMany(AdminComment::class, 'post_id');
    }
}
