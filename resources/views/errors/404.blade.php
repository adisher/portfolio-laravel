@extends('layouts.app')

@section('title', 'Page Not Found')
@section('description', 'The page you were looking for does not exist or has moved.')
@section('robots', 'noindex, follow')

@section('content')
<section class="relative min-h-[70vh] flex items-center justify-center bg-soft-light dark:bg-midnight px-4 sm:px-6 py-20 overflow-hidden">
    <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div class="absolute top-10 right-10 w-72 h-72 bg-teal/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-10 left-10 w-64 h-64 bg-sunset/10 rounded-full blur-3xl"></div>
    </div>

    <div class="relative max-w-lg w-full text-center">
        <span class="badge badge-teal mb-6">Error 404</span>

        <h1 class="text-4xl sm:text-5xl font-black text-midnight dark:text-soft-light mb-4">
            Page not <span class="text-gradient">found</span>
        </h1>
        <p class="text-lg text-soft-dark dark:text-soft mb-10 leading-relaxed">
            The page you were looking for does not exist or has moved. Try one of these instead.
        </p>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="{{ route('home') }}" class="btn-primary w-full sm:w-auto">Back to Home</a>
            <a href="{{ route('blog.index') }}" class="btn-secondary w-full sm:w-auto">Read the Blog</a>
        </div>

        <form method="GET" action="{{ route('blog.search') }}" class="mt-10" role="search">
            <label for="notfound-search" class="sr-only">Search articles</label>
            <div class="flex gap-2">
                <input type="search" id="notfound-search" name="q" placeholder="Search articles..."
                    class="flex-1 min-w-0 px-4 py-3 border border-soft dark:border-ocean-light rounded-lg bg-white dark:bg-ocean text-midnight dark:text-soft-light placeholder-soft-dark dark:placeholder-soft/60 focus:ring-2 focus:ring-teal focus:border-transparent">
                <button type="submit" class="px-5 py-3 rounded-lg font-semibold bg-midnight dark:bg-teal text-soft-light dark:text-midnight hover:opacity-90 transition-opacity">
                    Search
                </button>
            </div>
        </form>
    </div>
</section>
@endsection
