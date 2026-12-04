{{-- Rendered on the dark search hero, so it is styled for a dark surface in both themes. --}}
<form method="GET" action="{{ route('blog.search') }}" class="relative surface-dark" role="search">
    <div class="relative">
        <label for="blog-search-q" class="sr-only">Search articles</label>
        <input type="search" id="blog-search-q" name="q" value="{{ request('q') }}" placeholder="Search articles..."
            class="w-full pl-10 pr-12 py-3 border border-ocean-light rounded-lg bg-ocean text-soft-light placeholder-soft/60 focus:ring-2 focus:ring-teal focus:border-transparent"
            autocomplete="off">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="h-5 w-5 text-soft/60" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
        </div>
        @if(request('q'))
        <button type="button" onclick="clearSearch()" aria-label="Clear search"
            class="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-soft/70 hover:text-teal transition-colors">
            <svg class="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
        </button>
        @endif
    </div>

    @if(request('q'))
    <div class="mt-2 text-sm text-soft">
        {{ $posts->total() ?? 0 }} result{{ ($posts->total() ?? 0) !== 1 ? 's' : '' }} for "{{ request('q') }}"
        <button type="button" onclick="clearSearch()" class="ml-2 py-2 text-teal hover:underline">
            Clear search
        </button>
    </div>
    @endif
</form>

<script>
    function clearSearch() {
        window.location.href = '{{ route('blog.index') }}';
    }
</script>
