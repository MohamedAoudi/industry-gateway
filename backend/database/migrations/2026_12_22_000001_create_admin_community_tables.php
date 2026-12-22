<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users', 'idUtilisateur')->cascadeOnDelete();
            $table->text('body')->nullable();
            $table->string('image')->nullable();
            $table->timestamps();
        });
        Schema::create('admin_post_likes', function (Blueprint $table) {
            $table->foreignId('post_id')->constrained('admin_posts')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users', 'idUtilisateur')->cascadeOnDelete();
            $table->primary(['post_id', 'user_id']);
        });
        Schema::create('admin_comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained('admin_posts')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users', 'idUtilisateur')->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('admin_comments')->cascadeOnDelete();
            $table->text('body');
            $table->timestamps();
            $table->index(['post_id', 'parent_id', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_comments');
        Schema::dropIfExists('admin_post_likes');
        Schema::dropIfExists('admin_posts');
    }
};
