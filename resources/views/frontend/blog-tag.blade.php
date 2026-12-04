@extends('layouts.app')

@section('title', $tag->name . ' Articles - Blog')
@section('description', 'Read articles tagged ' . $tag->name . ' on the blog: ' . $posts->total() . ' ' . Str::plural('article', $posts->total()) . '.')

@push('schema')
<x-schema.collection-page
    :title="$tag->name . ' Articles - Blog'"
    :description="'Read articles tagged ' . $tag->name . ' on the blog: ' . $posts->total() . ' ' . Str::plural('article', $posts->total()) . '.'"
    :url="route('blog.tag', $tag->slug)"
    :posts="$posts" />
<x-schema.breadcrumb :items="[
    ['name' => 'Home', 'url' => route('home')],
    ['name' => 'Blog', 'url' => route('blog.index')],
    ['name' => 'Tag: ' . $tag->name],
]" />
@endpush

@section('content')
<!-- Page Header -->
<section class="relative bg-midnight dark:bg-midnight-dark text-soft-light section-padding overflow-hidden">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div class="mb-4">
            <span class="badge badge-teal">
                {{ $posts->total() }} {{ Str::plural('Article', $posts->total()) }}
            </span>
        </div>
        <h1 class="text-4xl lg:text-5xl font-bold mb-4">
            Tag: {{ $tag->name }}
        </h1>
    </div>
</section>

<!-- Breadcrumb -->
<section class="bg-soft-light dark:bg-midnight py-4 border-b border-soft dark:border-ocean">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav class="flex" aria-label="Breadcrumb">
            <ol class="inline-flex items-center space-x-1 md:space-x-3">
                <li class="inline-flex items-center">
                    <a href="{{ route('home') }}" class="inline-flex items-center min-h-[44px] text-soft-dark dark:text-soft hover:text-teal transition-colors">Home</a>
                </li>
                <li>
                    <div class="flex items-center">
                        <svg class="w-6 h-6 text-soft-dark/60 dark:text-soft/50" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd"
                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                clip-rule="evenodd"></path>
                        </svg>
                        <a href="{{ route('blog.index') }}" class="inline-flex items-center min-h-[44px] text-soft-dark dark:text-soft hover:text-teal transition-colors">Blog</a>
                    </div>
                </li>
                <li>
                    <div class="flex items-center">
                        <svg class="w-6 h-6 text-soft-dark/60 dark:text-soft/50" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd"
                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                clip-rule="evenodd"></path>
                        </svg>
                        <span class="text-midnight dark:text-soft-light font-medium" aria-current="page">{{ $tag->name }}</span>
                    </div>
                </li>
            </ol>
        </nav>
    </div>
</section>

<!-- Blog Content -->
<section class="section-padding bg-soft-light dark:bg-midnight">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        @if($posts->count())
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @foreach($posts as $post)
            <article class="card card-hover overflow-hidden flex flex-col">
                @if($post->featured_image)
                <a href="{{ route('blog.show', $post->slug) }}" class="block overflow-hidden">
                    <img src="{{ Storage::url($post->featured_image) }}" alt="{{ $post->title }}"
                        class="w-full aspect-video object-cover img-zoom" loading="lazy">
                </a>
                @endif

                <div class="p-6 flex flex-col flex-1">
                    <div class="flex items-center flex-wrap gap-2 mb-3">
                        <span class="inline-block px-3 py-1 text-xs font-medium rounded-full border text-midnight dark:text-soft-light"
                            style="background-color: {{ $post->category->color }}20; border-color: {{ $post->category->color }}66">
                            {{ $post->category->name }}
                        </span>
                        <time class="text-sm text-soft-dark dark:text-soft">
                            {{ $post->published_at->format('M j, Y') }}
                        </time>
                        <span class="text-soft/30">•</span>
                        <span class="text-sm text-soft-dark dark:text-soft">
                            {{ $post->reading_time }} min read
                        </span>
                    </div>

                    <h2 class="text-xl font-bold text-midnight dark:text-soft-light mb-3 leading-snug">
                        <a href="{{ route('blog.show', $post->slug) }}"
                            class="hover:text-teal dark:hover:text-teal transition-colors">
                            {{ $post->title }}
                        </a>
                    </h2>

                    <p class="text-soft-dark dark:text-soft text-sm mb-4 line-clamp-3 flex-1">
                        {{ $post->excerpt }}
                    </p>

                    <div class="flex items-center justify-between mt-auto pt-2">
                        <a href="{{ route('blog.show', $post->slug) }}"
                            class="inline-flex items-center min-h-[44px] text-teal hover:text-teal-dark font-medium text-sm transition-colors">
                            Read More →
                        </a>

                        @if($post->tags->count())
                        <div class="flex flex-wrap gap-1">
                            @foreach($post->tags->take(2) as $t)
                            <a href="{{ route('blog.tag', $t->slug) }}" class="text-xs px-3 py-1 rounded-full border text-midnight dark:text-soft-light inline-flex items-center min-h-[36px] lg:min-h-[32px]"
                                style="background-color: {{ $t->color }}20; border-color: {{ $t->color }}66">
                                {{ $t->name }}
                            </a>
                            @endforeach
                        </div>
                        @endif
                    </div>
                </div>
            </article>
            @endforeach
        </div>

        <!-- Pagination -->
        @if($posts->hasPages())
        <div class="mt-12">
            {{ $posts->links() }}
        </div>
        @endif
        @else
        <!-- Empty State -->
        <div class="text-center py-12">
            <svg class="mx-auto h-12 w-12 text-soft-dark/60 dark:text-soft/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
                </path>
            </svg>
            <h3 class="mt-2 text-lg font-medium text-midnight dark:text-soft-light">No articles tagged {{ $tag->name }}</h3>
            <div class="mt-6">
                <a href="{{ route('blog.index') }}" class="btn-primary">
                    View All Articles
                </a>
            </div>
        </div>
        @endif
    </div>
</section>
@endsection
