import { ScoredMovie } from "@/lib/recommendationEngine";
import { motion } from "framer-motion";
import { Star, Sparkles, TrendingUp, ThumbsUp, ThumbsDown } from "lucide-react";

interface Props {
  movie: ScoredMovie;
  index: number;
  onSelect?: (movie: ScoredMovie) => void;
  onFeedback?: (movie: ScoredMovie, type: "liked" | "dismissed") => void;
  feedbackState?: "liked" | "dismissed" | null;
}

const genreColors: Record<string, string> = {
  Action: "bg-primary/20 text-primary",
  Drama: "bg-info/20 text-info",
  Comedy: "bg-warning/20 text-warning",
  Thriller: "bg-destructive/20 text-destructive",
  Romance: "bg-accent/20 text-accent",
  Horror: "bg-destructive/20 text-destructive",
  "Sci-Fi": "bg-info/20 text-info",
  Crime: "bg-muted text-muted-foreground",
  Mystery: "bg-accent/20 text-accent",
  Fantasy: "bg-success/20 text-success",
  Musical: "bg-warning/20 text-warning",
  Documentary: "bg-success/20 text-success",
  Animation: "bg-warning/20 text-warning",
  Historical: "bg-muted text-muted-foreground",
};

export default function RecommendationCard({ movie, index, onSelect, onFeedback, feedbackState }: Props) {
  const isLiked = feedbackState === "liked";
  const isDisliked = feedbackState === "dismissed";
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="glass-card rounded-2xl p-5 hover:border-primary/30 transition-all duration-300 group card-shadow cursor-pointer"
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(movie)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(movie);
        }
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {movie.isExploration && (
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-accent">
                <Sparkles className="w-3 h-3" /> Explore
              </span>
            )}
          </div>
          <h3 className="text-lg font-display font-semibold text-foreground group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {movie.year} · {movie.language} · {movie.director}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1 text-warning text-sm font-bold">
            <Star className="w-3.5 h-3.5 fill-current" />
            {movie.rating}
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-primary">
            <TrendingUp className="w-3 h-3" />
            {movie.score}%
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{movie.description}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {movie.genre.map((g) => (
          <span key={g} className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${genreColors[g] || "bg-secondary text-secondary-foreground"}`}>
            {g}
          </span>
        ))}
      </div>

      {/* Score breakdown */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Genre", val: movie.breakdown.genre },
          { label: "Language", val: movie.breakdown.language },
          { label: "Mood", val: movie.breakdown.mood },
          { label: "Regional", val: movie.breakdown.regional },
          { label: "Time", val: movie.breakdown.timeOfDay },
        ].map(({ label, val }) => (
          <div key={label} className="text-center">
            <div className="text-[10px] text-muted-foreground mb-0.5">{label}</div>
            <div className="h-1 bg-secondary rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(val * 3.3, 100)}%` }}
                transition={{ delay: index * 0.08 + 0.3, duration: 0.5 }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </div>
        ))}
      </div>

      {onFeedback && (
        <div className="mt-4 flex items-center justify-between gap-2">
          {feedbackState && (
            <span className="text-[11px] px-2 py-1 rounded-full bg-muted text-muted-foreground">
              {feedbackState === "liked" ? "You liked this" : "You disliked this"}
            </span>
          )}
          <button
            type="button"
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] ${
              isLiked ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary hover:bg-primary/20"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onFeedback(movie, "liked");
            }}
          >
            <ThumbsUp className="w-3 h-3" />
            Like
          </button>
          <button
            type="button"
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] ${
              isDisliked
                ? "bg-destructive text-destructive-foreground"
                : "bg-destructive/10 text-destructive hover:bg-destructive/20"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onFeedback(movie, "dismissed");
            }}
          >
            <ThumbsDown className="w-3 h-3" />
            Dislike
          </button>
        </div>
      )}
    </motion.div>
  );
}
