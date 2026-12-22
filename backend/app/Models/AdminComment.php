<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdminComment extends Model
{
    protected $fillable = ['post_id', 'user_id', 'parent_id', 'body'];
    protected $casts = ['post_id' => 'integer', 'user_id' => 'integer', 'parent_id' => 'integer'];

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id', 'idUtilisateur');
    }

    public function replies()
    {
        return $this->hasMany(self::class, 'parent_id');
    }
}
