import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Onboarding from "@/components/Onboarding";
import Dashboard from "@/components/Dashboard";
import RecommendationCard from "@/components/RecommendationCard";
import Login from "@/components/Login";
import { useAuth } from "@/context/AuthContext";
import {
  UserProfile,
  ScoredMovie,
  calculateRecommendations,
  calculateEngagementScore,
  calculateDiversityIndex,
  calculateChurnRisk,
} from "@/lib/recommendationEngine";
import {
  recordMovieEvent,
  getMovieFeedbackBoosts,
  recordSearchQuery,
  getSearchSuggestions,
  getMovieLastFeedback,
} from "@/lib/engagement";
import { loadTmdbCatalog } from "@/lib/tmdb";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RotateCcw, Brain, EyeOff, Sparkles, Search, ThumbsUp, ThumbsDown } from "lucide-react";

const Index = () => {
  const { user, loading, signOutUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recommendations, setRecommendations] = useState<ScoredMovie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<ScoredMovie | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [catalog, setCatalog] = useState<ScoredMovie[] | null>(null);

  const applyFeedbackBoosts = (recs: ScoredMovie[]): ScoredMovie[] => {
    const boosts = getMovieFeedbackBoosts();
    const adjusted = recs.map((m) => {
      const boost = boosts[m.id] ?? 0;
      const score = Math.max(0, Math.min(100, m.score + boost));
      return { ...m, score };
    });
    return adjusted.sort((a, b) => b.score - a.score);
  };

  useEffect(() => {
    // Load profile from local storage if it exists
    try {
      const stored = localStorage.getItem("dwme_profile");
      if (stored) {
        const parsed: UserProfile = JSON.parse(stored);
        setProfile(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    // Load TMDb catalog when we have a profile so we can personalize
    const apiKey = import.meta.env.VITE_TMDB_API_KEY;
    if (!profile || !apiKey) {
      // fall back to local demo catalog
      if (profile) {
        const recs = calculateRecommendations(profile);
        setCatalog(recs);
        setRecommendations(applyFeedbackBoosts(recs));
      }
      return;
    }

    let cancelled = false;
    (async () => {
      const movies = await loadTmdbCatalog();
      if (cancelled) return;
      const scored = calculateRecommendations(profile, movies);
      setCatalog(scored);
      setRecommendations(applyFeedbackBoosts(scored));
    })();

    return () => {
      cancelled = true;
    };
  }, [profile]);

  const handleOnboardingComplete = (p: UserProfile) => {
    setProfile(p);
    localStorage.setItem("dwme_profile", JSON.stringify(p));
    const base = catalog ?? calculateRecommendations(p);
    setRecommendations(applyFeedbackBoosts(base));
  };

  const handleReset = () => {
    setProfile(null);
    setRecommendations([]);
    setSelectedMovie(null);
    localStorage.removeItem("dwme_profile");
  };

  const handleMovieSelect = (movie: ScoredMovie) => {
    if (profile) {
      recordMovieEvent(movie, profile, "opened");
    }
    setSelectedMovie(movie);
  };

  const handleMovieFeedback = (movie: ScoredMovie, type: "liked" | "dismissed") => {
    if (profile) {
      recordMovieEvent(movie, profile, type);
    }
    // Recompute recommendations so likes/dislikes affect scores immediately
    if (profile) {
      const base = catalog ?? calculateRecommendations(profile);
      setRecommendations(applyFeedbackBoosts(base));
    }
  };

  const runSearch = (value: string) => {
    setSearchQuery(value);
    recordSearchQuery(value);
    setSearchSuggestions(getSearchSuggestions(value));
    setShowSuggestions(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background relative">
        {/* Background effects */}
        <div className="fixed inset-0 bg-gradient-to-br from-primary/3 via-background to-accent/3 pointer-events-none" />

        {/* Header with user profile */}
        <header className="relative z-10 border-b border-border/50">
          <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <EyeOff className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-display font-bold gradient-text">DON&apos;T WATCH ME</h1>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass-card">
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border border-primary/40">
                  <img
                    src={user.photoURL || "/placeholder.svg"}
                    alt={user.displayName || user.email || "Profile"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-medium text-foreground truncate max-w-[120px] sm:max-w-[180px]">
                    {user.displayName || user.email}
                  </span>
                  <span className="text-[10px] text-muted-foreground">Let&apos;s set up your profile</span>
                </div>
              </div>
              <button
                onClick={signOutUser}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-card text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>Log out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 container max-w-6xl mx-auto px-4 py-8">
          <Onboarding onComplete={handleOnboardingComplete} />
        </main>
      </div>
    );
  }

  const engagement = calculateEngagementScore(recommendations);
  const diversity = calculateDiversityIndex(recommendations);
  const churn = calculateChurnRisk(engagement, diversity);

  const timeOfDayCards = [
    {
      id: "morning",
      label: "Morning",
      emoji: "⏰",
      description: "Light, uplifting stories and fresh-start narratives to ease into your day.",
      hint: "We prioritize happy, thoughtful moods and shorter runtimes.",
    },
    {
      id: "evening",
      label: "Evening",
      emoji: "🌆",
      description: "High-engagement thrillers, dramas and comfort rewatches after work.",
      hint: "We lean on your favourite genres and languages with stronger mood matching.",
    },
    {
      id: "night",
      label: "Night",
      emoji: "🌙",
      description: "Slow-burn, atmospheric picks for late-night deep dives or background watching.",
      hint: "We gently boost nostalgic and tired moods with lower churn-risk titles.",
    },
  ] as const;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const fuzzyMatch = (source: string, query: string) => {
    if (!query) return true;
    const s = source.toLowerCase();
    if (s.includes(query)) return true;
    // Very simple "similar spelling" check: allow one character off for queries >= 4 chars
    if (query.length < 4) return false;
    let mismatches = 0;
    let i = 0;
    let j = 0;
    while (i < s.length && j < query.length) {
      if (s[i] === query[j]) {
        i++;
        j++;
      } else {
        mismatches++;
        if (mismatches > 2) return false;
        j++; // skip one character in query
      }
    }
    return true;
  };
  const filteredRecommendations =
    normalizedQuery.length === 0
      ? recommendations
      : recommendations.filter((movie) => {
          const inTitle = fuzzyMatch(movie.title, normalizedQuery);
          const inActors = movie.actors.some((a) => fuzzyMatch(a, normalizedQuery));
          const inGenres = movie.genre.some((g) => fuzzyMatch(g, normalizedQuery));
          return inTitle || inActors || inGenres;
        });

  const specialForYou = filteredRecommendations.slice(0, 3);

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-primary/3 via-background to-accent/3 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 border-b border-border/50">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <EyeOff className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-display font-bold gradient-text">DON'T WATCH ME</h1>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass-card">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border border-primary/40">
                <img
                  src={user.photoURL || "/placeholder.svg"}
                  alt={user.displayName || user.email || "Profile"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-medium text-foreground truncate max-w-[120px] sm:max-w-[180px]">
                  {user.displayName || user.email}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {profile.mood} · {profile.regions.length > 0 ? profile.regions.join(", ") : "All India"}
                </span>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-card text-muted-foreground hover:text-foreground transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
            <button
              onClick={signOutUser}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-card text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 container max-w-6xl mx-auto px-4 py-8 space-y-10">
        {/* Search */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            <div className="flex-1 relative">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  <Search className="w-4 h-4" />
                </span>
                <Input
                  placeholder="Search by title, actor or genre..."
                  value={searchInput}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSearchInput(v);
                    setSearchSuggestions(getSearchSuggestions(v));
                    setShowSuggestions(true);
                  }}
                  onFocus={() => {
                    setSearchSuggestions(getSearchSuggestions(searchInput));
                    setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      runSearch(searchInput);
                    }
                  }}
                />
              </div>
              {showSuggestions && searchSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 z-20 rounded-xl border bg-background/95 shadow-lg max-h-72 overflow-y-auto">
                  {searchSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent/60"
                      onClick={() => {
                        setSearchInput(s);
                        runSearch(s);
                      }}
                    >
                      <Search className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => runSearch(searchInput)}
              >
                Search
              </Button>
              <p className="text-[11px] text-muted-foreground">
                Your likes and skips quietly tune future recommendations.
              </p>
            </div>
          </div>
        </section>
        {/* Dashboard */}
        <section>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center gap-2 mb-6">
              <Brain className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-display font-semibold">Retention Analytics</h2>
            </div>
            <Dashboard engagementScore={engagement} diversityIndex={diversity} churnRisk={churn} />
          </motion.div>
        </section>

        {/* Time-of-Day Taste Mapping */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <EyeOff className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-semibold">Time-of-Day Taste Mapping</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            We subtly change your recommendations based on when you&apos;re watching and how you feel right now.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {timeOfDayCards.map((card, i) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="rounded-2xl glass-card p-4 card-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{card.emoji}</span>
                    <span className="text-sm font-display font-semibold">{card.label}</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Smart scheduling
                  </span>
                </div>
                <p className="text-xs text-foreground mb-2">{card.description}</p>
                <p className="text-[11px] text-muted-foreground">{card.hint}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Special For You */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-semibold">Special For You</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Hand-picked highlights with the strongest match to your current mood, genres and region.
          </p>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {specialForYou.map((movie, i) => (
              <div key={movie.id} className="min-w-[260px] max-w-xs flex-shrink-0">
                <RecommendationCard
                  movie={movie}
                  index={i}
                  onSelect={handleMovieSelect}
                  onFeedback={handleMovieFeedback}
                  feedbackState={getMovieLastFeedback(movie.id)}
                />
              </div>
            ))}
          </div>
        </section>

        {/* All Recommendations */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <EyeOff className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-semibold">All Recommendations</h2>
            <span className="text-xs text-muted-foreground ml-2">
              {filteredRecommendations.length} titles scored
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRecommendations.slice(0, 12).map((movie, i) => (
              <RecommendationCard
                key={movie.id}
                movie={movie}
                index={i}
                onSelect={handleMovieSelect}
                onFeedback={handleMovieFeedback}
                feedbackState={getMovieLastFeedback(movie.id)}
              />
            ))}
          </div>
        </section>

        {/* AI Explainability */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mt-4 glass-card rounded-2xl p-6 card-shadow"
          >
            <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              How Our AI Works
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-muted-foreground">
              <div>
                <span className="text-foreground font-medium block mb-1">Genre Match (30%)</span>
                Overlaps your selected genres with movie tags for relevance scoring.
              </div>
              <div>
                <span className="text-foreground font-medium block mb-1">Language Fit (25%)</span>
                Prioritizes your preferred languages with regional boosts.
              </div>
              <div>
                <span className="text-foreground font-medium block mb-1">Mood Sync (20%)</span>
                Matches content tone to your current mood with time-of-day adjustments.
              </div>
              <div>
                <span className="text-foreground font-medium block mb-1">Exploration (15%)</span>
                Introduces serendipitous picks outside your comfort zone to reduce fatigue.
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Movie detail dialog */}
      <Dialog open={!!selectedMovie} onOpenChange={(open) => !open && setSelectedMovie(null)}>
        <DialogContent className="max-w-2xl">
          {selectedMovie && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedMovie.title}</DialogTitle>
                <DialogDescription>
                  {selectedMovie.year} · {selectedMovie.language} · {selectedMovie.director}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-[160px,1fr] gap-4 mt-2">
                <div className="rounded-xl bg-muted overflow-hidden aspect-[2/3] flex items-center justify-center text-xs text-muted-foreground">
                  {/* Poster placeholder; you can wire real images later */}
                  <span>Poster coming soon</span>
                </div>
                <div className="space-y-3 text-sm">
                  <p className="text-muted-foreground">{selectedMovie.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMovie.genre.map((g) => (
                      <span key={g} className="px-2 py-0.5 rounded-full bg-secondary text-[10px] font-medium">
                        {g}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <div>
                      <span className="font-semibold text-foreground">Cast:</span>{" "}
                      {selectedMovie.actors.join(", ")}
                    </div>
                    <div>
                      <span className="font-semibold text-foreground">Rating:</span> {selectedMovie.rating} ·{" "}
                      Match score {selectedMovie.score}%
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        handleMovieFeedback(selectedMovie, "liked");
                        setSelectedMovie(null);
                      }}
                    >
                      <ThumbsUp className="w-3 h-3 mr-1" />
                      Like
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        handleMovieFeedback(selectedMovie, "dismissed");
                        setSelectedMovie(null);
                      }}
                    >
                      <ThumbsDown className="w-3 h-3 mr-1" />
                      Dislike
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
