import type { Movie } from "@/data/movies";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_CACHE_KEY = "dwme_tmdb_catalog_v1";

type TmdbResult = {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  vote_average: number;
  original_language: string;
  first_air_date?: string;
  release_date?: string;
  poster_path?: string;
};

async function fetchTmdbPage(path: string, params: Record<string, string | number>): Promise<TmdbResult[]> {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY;
  if (!apiKey) return [];

  const usp = new URLSearchParams({ api_key: apiKey, ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const url = `${TMDB_BASE_URL}${path}?${usp.toString()}`;

  const res = await fetch(url);
  if (!res.ok) {
    console.error("TMDb request failed", await res.text());
    return [];
  }
  const data = await res.json();
  return data.results || [];
}

function mapTmdbToMovie(results: TmdbResult[], type: "movie" | "tv", startId: number, region: string): Movie[] {
  return results.map((r, idx) => {
    const yearStr = (r.release_date || r.first_air_date || "").slice(0, 4);
    const year = yearStr ? Number(yearStr) : 0;
    const title = type === "movie" ? r.title || r.name || "Untitled" : r.name || r.title || "Untitled";
    return {
      id: startId + idx,
      title,
      genre: [], // can be enriched later with genre_ids
      language: r.original_language === "hi" ? "Hindi" : r.original_language === "te" ? "Telugu" : r.original_language === "ta" ? "Tamil" : "English",
      region,
      mood: [],
      rating: r.vote_average || 0,
      year,
      director: type === "movie" ? "TMDb Movie" : "TMDb Series",
      actors: [],
      poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : "",
      description: r.overview || "",
    };
  });
}

export async function loadTmdbCatalog(): Promise<Movie[]> {
  try {
    const cachedRaw = localStorage.getItem(TMDB_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as { movies: Movie[]; timestamp: number };
      const ageHours = (Date.now() - cached.timestamp) / (1000 * 60 * 60);
      if (ageHours < 24 && cached.movies.length > 0) {
        return cached.movies;
      }
    }
  } catch {
    // ignore cache errors
  }

  // Netflix watch provider id is 8 on TMDb. Region IN for India.
  const [moviesPage1, moviesPage2, tvPage1, tvPage2] = await Promise.all([
    fetchTmdbPage("/discover/movie", {
      sort_by: "popularity.desc",
      with_watch_providers: 8,
      watch_region: "IN",
      page: 1,
    }),
    fetchTmdbPage("/discover/movie", {
      sort_by: "popularity.desc",
      with_watch_providers: 8,
      watch_region: "IN",
      page: 2,
    }),
    fetchTmdbPage("/discover/tv", {
      sort_by: "popularity.desc",
      with_watch_providers: 8,
      watch_region: "IN",
      page: 1,
    }),
    fetchTmdbPage("/discover/tv", {
      sort_by: "popularity.desc",
      with_watch_providers: 8,
      watch_region: "IN",
      page: 2,
    }),
  ]);

  const movies = [
    ...mapTmdbToMovie(moviesPage1, "movie", 100000, "India"),
    ...mapTmdbToMovie(moviesPage2, "movie", 101000, "India"),
    ...mapTmdbToMovie(tvPage1, "tv", 102000, "India"),
    ...mapTmdbToMovie(tvPage2, "tv", 103000, "India"),
  ];

  try {
    localStorage.setItem(TMDB_CACHE_KEY, JSON.stringify({ movies, timestamp: Date.now() }));
  } catch {
    // ignore cache writes
  }

  return movies;
}

