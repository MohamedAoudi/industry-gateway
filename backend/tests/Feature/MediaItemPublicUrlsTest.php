<?php

use App\Models\MediaItem;
use Illuminate\Support\Facades\URL;

it('uses the public app URL for PDF assets behind the internal proxy', function () {
    config(['app.url' => 'https://airip.aidsmo.org/']);
    URL::forceRootUrl('http://127.0.0.1:8004');

    $item = (new MediaItem)->forceFill([
        'id' => 143,
        'pdf' => 'media-center/releases/document.pdf',
        'pdf_thumbnail' => 'media-center/release-covers/cover.jpg',
    ]);

    expect($item->toArray())
        ->pdf_url->toBe('https://airip.aidsmo.org/api/media-items/143/pdf')
        ->pdf_thumbnail_url->toBe('https://airip.aidsmo.org/api/media-items/143/pdf-thumbnail');
});

it('preserves external PDFs and absent assets', function () {
    $item = new MediaItem;
    expect($item->pdf_url)->toBeNull()
        ->and($item->pdf_thumbnail_url)->toBeNull();

    $item->pdf = 'https://example.org/publication.pdf';
    expect($item->pdf_url)->toBe('https://example.org/publication.pdf');
});
