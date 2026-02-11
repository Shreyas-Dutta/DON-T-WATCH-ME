import type { ScoredMovie, UserProfile } from "@/lib/recommendationEngine";

type MovieEventType = "opened" | "liked" | "dismissed";

type MovieEvent = {
  movieId: number;
  event: MovieEventType;
  timestamp: number;
  mood?: string;
  genres?: string[];
  languages?: string[];
};

const MOVIE_STORAGE_KEY = "dwme_movie_events";
const SEARCH_STORAGE_KEY = "dwme_search_history";

export function recordMovieEvent(movie: ScoredMovie, profile: UserProfile | null, event: MovieEventType) {
  try {
    const raw = localStorage.getItem(MOVIE_STORAGE_KEY);
    const existing: MovieEvent[] = raw ? JSON.parse(raw) : [];

    const entry: MovieEvent = {
      movieId: movie.id,
      event,
      timestamp: Date.now(),
      mood: profile?.mood,
      genres: profile?.genres,
      languages: profile?.languages,
    };

    const updated = [...existing, entry].slice(-1000); // keep last 1000 events
    localStorage.setItem(MOVIE_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // best-effort only
  }
}

export function getMovieFeedbackBoosts(): Record<number, number> {
  try {
    const raw = localStorage.getItem(MOVIE_STORAGE_KEY);
    if (!raw) return {};
    const events: MovieEvent[] = JSON.parse(raw);

    const boosts: Record<number, number> = {};
    for (const ev of events) {
      if (!boosts[ev.movieId]) boosts[ev.movieId] = 0;
      if (ev.event === "liked") boosts[ev.movieId] += 6;
      if (ev.event === "dismissed") boosts[ev.movieId] -= 8;
    }
    return boosts;
  } catch {
    return {};
  }
}

type SearchEntry = {
  query: string;
  timestamp: number;
};

export function recordSearchQuery(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return;
  try {
    const raw = localStorage.getItem(SEARCH_STORAGE_KEY);
    const existing: SearchEntry[] = raw ? JSON.parse(raw) : [];
    const withoutDup = existing.filter((e) => e.query.toLowerCase() !== trimmed.toLowerCase());
    const updated: SearchEntry[] = [{ query: trimmed, timestamp: Date.now() }, ...withoutDup].slice(0, 20);
    localStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

export function getSearchSuggestions(prefix: string): string[] {
  try {
    const raw = localStorage.getItem(SEARCH_STORAGE_KEY);
    if (!raw) return [];
    const entries: SearchEntry[] = JSON.parse(raw);
    const p = prefix.trim().toLowerCase();
    if (!p) return entries.slice(0, 6).map((e) => e.query);
    return entries.filter((e) => e.query.toLowerCase().startsWith(p)).slice(0, 6).map((e) => e.query);
  } catch {
    return [];
  }
}

export function getMovieLastFeedback(movieId: number): "liked" | "dismissed" | null {
  try {
    const raw = localStorage.getItem(MOVIE_STORAGE_KEY);
    if (!raw) return null;
    const events: MovieEvent[] = JSON.parse(raw);
    const filtered = events.filter((e) => e.movieId === movieId && e.event !== "opened");
    if (filtered.length === 0) return null;
    const latest = filtered.reduce((a, b) => (a.timestamp > b.timestamp ? a : b));
    return latest.event === "liked" || latest.event === "dismissed" ? latest.event : null;
  } catch {
    return null;
  }
}



