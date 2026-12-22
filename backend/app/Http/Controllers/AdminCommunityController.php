<?php

namespace App\Http\Controllers;

use App\Models\AdminComment;
use App\Models\AdminPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AdminCommunityController extends Controller
{
    private function postData(AdminPost $post, Request $request): array
    {
        $post->loadMissing('author:idUtilisateur,prenomUtilisateur,nomUtilisateur');
        if (! isset($post->likes_count, $post->comments_count)) $post->loadCount(['likes', 'comments']);

        return [
            'id' => $post->id, 'body' => $post->body,
            'has_image' => (bool) $post->image,
            'author' => $post->author?->only(['idUtilisateur', 'prenomUtilisateur', 'nomUtilisateur']),
            'created_at' => $post->created_at, 'updated_at' => $post->updated_at,
            'likes_count' => $post->likes_count, 'comments_count' => $post->comments_count,
            'liked' => isset($post->current_user_liked) ? (bool) $post->current_user_liked : $post->likes()->where('users.idUtilisateur', $request->user()->getKey())->exists(),
            'can_manage' => $post->user_id === $request->user()->getKey(),
        ];
    }

    private function commentData(AdminComment $comment, Request $request): array
    {
        $comment->loadMissing('author:idUtilisateur,prenomUtilisateur,nomUtilisateur');

        return [
            'id' => $comment->id, 'parent_id' => $comment->parent_id, 'body' => $comment->body,
            'author' => $comment->author?->only(['idUtilisateur', 'prenomUtilisateur', 'nomUtilisateur']),
            'created_at' => $comment->created_at,
            'replies_count' => $comment->replies_count ?? $comment->replies()->count(),
            'can_manage' => $comment->user_id === $request->user()->getKey(),
        ];
    }

    public function index(Request $request)
    {
        $posts = AdminPost::with('author:idUtilisateur,prenomUtilisateur,nomUtilisateur')
            ->withCount(['likes', 'comments'])
            ->withExists(['likes as current_user_liked' => fn ($query) => $query->where('users.idUtilisateur', $request->user()->getKey())])
            ->orderByDesc('id')->paginate(10);
        $posts->getCollection()->transform(fn ($post) => $this->postData($post, $request));

        return response()->json($posts)->header('Cache-Control', 'private, no-store');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'body' => ['nullable', 'string', 'max:10000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
        if (trim($data['body'] ?? '') === '' && ! $request->hasFile('image')) {
            throw ValidationException::withMessages(['body' => 'A post needs text or an image.']);
        }
        $path = $request->file('image')?->store('admin-community', 'local');
        try {
            $post = AdminPost::create([
                'user_id' => $request->user()->getKey(), 'body' => trim($data['body'] ?? ''), 'image' => $path,
            ]);
        } catch (\Throwable $error) {
            if ($path) Storage::disk('local')->delete($path);
            throw $error;
        }

        return response()->json($this->postData($post, $request), 201);
    }

    public function update(Request $request, AdminPost $post)
    {
        abort_unless($post->user_id === $request->user()->getKey(), 403);
        $data = $request->validate(['body' => ['present', 'nullable', 'string', 'max:10000']]);
        if (trim($data['body'] ?? '') === '' && ! $post->image) {
            throw ValidationException::withMessages(['body' => 'A post needs text or an image.']);
        }
        $post->update(['body' => trim($data['body'] ?? '')]);

        return $this->postData($post, $request);
    }

    public function destroy(Request $request, AdminPost $post)
    {
        abort_unless($post->user_id === $request->user()->getKey(), 403);
        $post->delete();

        return response()->noContent();
    }

    public function image(AdminPost $post)
    {
        abort_unless($post->image && Storage::disk('local')->exists($post->image), 404);

        return Storage::disk('local')->response($post->image, null, [
            'Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function like(Request $request, AdminPost $post)
    {
        // Explicit PUT/DELETE makes retries idempotent; a unique key prevents duplicate likes.
        DB::table('admin_post_likes')->insertOrIgnore(['post_id' => $post->id, 'user_id' => $request->user()->getKey()]);

        return $this->postData($post, $request);
    }

    public function unlike(Request $request, AdminPost $post)
    {
        DB::table('admin_post_likes')->where('post_id', $post->id)->where('user_id', $request->user()->getKey())->delete();

        return $this->postData($post, $request);
    }

    public function comments(Request $request, AdminPost $post)
    {
        $data = $request->validate(['parent_id' => ['nullable', 'integer', 'min:1']]);
        $parent = $data['parent_id'] ?? null;
        if ($parent) $post->comments()->whereNull('parent_id')->findOrFail($parent);
        $comments = $post->comments()->where('parent_id', $parent)
            ->with('author:idUtilisateur,prenomUtilisateur,nomUtilisateur')->withCount('replies')
            ->orderBy('id')->paginate(20);
        $comments->getCollection()->transform(fn ($comment) => $this->commentData($comment, $request));
        $payload = $comments->toArray();
        $payload['comments_count'] = $post->comments()->count();

        return response()->json($payload)->header('Cache-Control', 'private, no-store');
    }

    public function storeComment(Request $request, AdminPost $post)
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'max:2000'], 'parent_id' => ['nullable', 'integer', 'min:1'],
        ]);
        if (trim($data['body']) === '') throw ValidationException::withMessages(['body' => 'A comment needs text.']);
        if (! empty($data['parent_id'])) $post->comments()->whereNull('parent_id')->findOrFail($data['parent_id']);
        $comment = $post->comments()->create([
            'body' => trim($data['body']), 'user_id' => $request->user()->getKey(), 'parent_id' => $data['parent_id'] ?? null,
        ]);

        return response()->json($this->commentData($comment, $request), 201);
    }

    public function destroyComment(Request $request, AdminPost $post, AdminComment $comment)
    {
        abort_unless($comment->post_id === $post->id, 404);
        abort_unless($comment->user_id === $request->user()->getKey(), 403);
        $comment->delete();

        return response()->noContent();
    }
}
