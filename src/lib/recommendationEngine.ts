import { Movie, MOVIES } from "@/data/movies";

export interface UserProfile {
  genres: string[];
  languages: string[];
  mood: string;
  regions: string[];
}

export interface ScoredMovie extends Movie {
  score: number;
  breakdown: {
    genre: number;
    language: number;
    mood: number;
    regional: number;
    timeOfDay: number;
    exploration: number;
  };
  isExploration: boolean;
}

function getTimeOfDayBoost(mood: string): Record<string, number> {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return { happy: 1.2, excited: 1.1, adventurous: 1.1 };
  if (hour >= 12 && hour < 17) return { thoughtful: 1.2, adventurous: 1.1 };
  if (hour >= 17 && hour < 21) return { romantic: 1.3, emotional: 1.2, happy: 1.1 };
  return { tired: 1.4, nostalgic: 1.3, emotional: 1.2 };
}

export function calculateRecommendations(profile: UserProfile, movies: Movie[] = MOVIES): ScoredMovie[] {
  const EXPLORATION_FACTOR = 0.15;
  const timeBoosts = getTimeOfDayBoost(profile.mood);

  const scored = movies.map((movie) => {
    const genreOverlap = movie.genre.filter((g) => profile.genres.includes(g)).length;
    const genreScore = profile.genres.length > 0 ? (genreOverlap / Math.max(movie.genre.length, 1)) * 35 : 10;

    const langScore = profile.languages.includes(movie.language) ? 30 : 0;

    const moodOverlap = movie.mood.filter((m) => m === profile.mood).length;
    const moodScore = moodOverlap > 0 ? 20 : 0;

    const regionMap: Record<string, string[]> = {
      "North India": ["Hindi", "Punjabi"],
      "South India": ["Tamil", "Telugu", "Malayalam", "Kannada"],
      "West India": ["Marathi", "Gujarati", "Hindi"],
      "East India": ["Bengali", "Hindi"],
      "Northeast India": ["Hindi", "English"],
    };
    let regionalScore = 0;
    if (profile.regions.length > 0) {
      const regionLangs = new Set(profile.regions.flatMap((r) => regionMap[r] || []));
      regionalScore = regionLangs.has(movie.language) ? 15 : 0;
    }

    const todBoost = timeBoosts[profile.mood] || 1;
    const timeScore = (todBoost - 1) * 20;

    const isExploration = Math.random() < EXPLORATION_FACTOR && genreScore === 0;
    const explorationScore = isExploration ? 20 : 0;

    const total = genreScore + langScore + moodScore + regionalScore + timeScore + explorationScore;

    return {
      ...movie,
      score: Math.min(Math.round(total), 100),
      breakdown: {
        genre: Math.round(genreScore),
        language: Math.round(langScore),
        mood: Math.round(moodScore),
        regional: Math.round(regionalScore),
        timeOfDay: Math.round(timeScore),
        exploration: Math.round(explorationScore),
      },
      isExploration,
    };
  });

  return scored.sort((a, b) => b.score - a.score);
}

export function calculateEngagementScore(recommendations: ScoredMovie[]): number {
  const top5 = recommendations.slice(0, 5);
  const avg = top5.reduce((s, m) => s + m.score, 0) / top5.length;
  return Math.round(avg);
}

export function calculateDiversityIndex(recommendations: ScoredMovie[]): number {
  const top10 = recommendations.slice(0, 10);
  const genres = new Set(top10.flatMap((m) => m.genre));
  const langs = new Set(top10.map((m) => m.language));
  return Math.round(((genres.size + langs.size) / 20) * 100);
}

export function calculateChurnRisk(engagementScore: number, diversityIndex: number): { level: "Low" | "Medium" | "High"; score: number } {
  const combined = engagementScore * 0.6 + diversityIndex * 0.4;
  if (combined >= 60) return { level: "Low", score: Math.round(100 - combined) };
  if (combined >= 35) return { level: "Medium", score: Math.round(100 - combined) };
  return { level: "High", score: Math.round(100 - combined) };
}
