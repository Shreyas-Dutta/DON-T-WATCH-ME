import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GENRES, LANGUAGES, MOODS, REGIONS } from "@/data/movies";
import { UserProfile } from "@/lib/recommendationEngine";
import { ChevronRight, ChevronLeft, Sparkles, SkipForward } from "lucide-react";

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const steps = ["Genres", "Languages", "Mood", "Region"];

function ChipSelect({ items, selected, onToggle }: {
  items: string[];
  selected: string[];
  onToggle: (item: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3 justify-center max-w-2xl mx-auto">
      {items.map((item) => {
        const active = selected.includes(item);
        return (
          <motion.button
            key={item}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onToggle(item)}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
              active
                ? "bg-primary text-primary-foreground glow-border"
                : "glass-card text-secondary-foreground hover:border-primary/40"
            }`}
          >
            {item}
          </motion.button>
        );
      })}
    </div>
  );
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [genres, setGenres] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [mood, setMood] = useState("");
  const [regions, setRegions] = useState<string[]>([]);

  const toggle = (arr: string[], setArr: (v: string[]) => void, item: string) => {
    setArr(arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item]);
  };

  const canProceed = () => {
    if (step === 0) return genres.length > 0;
    if (step === 1) return languages.length > 0;
    if (step === 2) return mood !== "";
    if (step === 3) return true; // region is optional
    return false;
  };

  const handleFinish = () => {
    onComplete({ genres, languages, mood, regions });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent/5 rounded-full blur-3xl animate-pulse-glow" />

      <div className="relative z-10 w-full max-w-3xl">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold gradient-text mb-2">
            DON'T WATCH ME
          </h1>
          <p className="text-muted-foreground text-sm">Personalized for you. Powered by AI.</p>
        </motion.div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i <= step ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
              }`}>
                {i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-8 h-0.5 ${i < step ? "bg-primary" : "bg-secondary"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {step === 0 && (
              <>
                <h2 className="text-2xl font-display font-semibold mb-2">Pick your favorite genres</h2>
                <p className="text-muted-foreground mb-8 text-sm">Select at least one to continue</p>
                <ChipSelect items={GENRES} selected={genres} onToggle={(g) => toggle(genres, setGenres, g)} />
              </>
            )}
            {step === 1 && (
              <>
                <h2 className="text-2xl font-display font-semibold mb-2">Preferred languages</h2>
                <p className="text-muted-foreground mb-8 text-sm">What languages do you enjoy watching?</p>
                <ChipSelect items={LANGUAGES} selected={languages} onToggle={(l) => toggle(languages, setLanguages, l)} />
              </>
            )}
            {step === 2 && (
              <>
                <h2 className="text-2xl font-display font-semibold mb-2">How are you feeling?</h2>
                <p className="text-muted-foreground mb-8 text-sm">We'll match your mood to the perfect content</p>
                <div className="flex flex-wrap gap-4 justify-center max-w-xl mx-auto">
                  {MOODS.map((m) => (
                    <motion.button
                      key={m.value}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setMood(m.value)}
                      className={`flex flex-col items-center gap-2 px-6 py-4 rounded-2xl transition-all ${
                        mood === m.value
                          ? "bg-primary text-primary-foreground glow-border"
                          : "glass-card text-secondary-foreground hover:border-primary/40"
                      }`}
                    >
                      <span className="text-2xl">{m.emoji}</span>
                      <span className="text-xs font-medium">{m.label}</span>
                    </motion.button>
                  ))}
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <h2 className="text-2xl font-display font-semibold mb-2">Select your region(s)</h2>
                <p className="text-muted-foreground mb-8 text-sm">
                  Optional — boosts regional content. Skip for general India trending.
                </p>
                <ChipSelect items={REGIONS} selected={regions} onToggle={(r) => toggle(regions, setRegions, r)} />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-center gap-4 mt-12">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1 px-6 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground transition-colors glass-card"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className="flex items-center gap-1 px-8 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex gap-3">
              {regions.length === 0 && (
                <button
                  onClick={handleFinish}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground transition-colors glass-card"
                >
                  <SkipForward className="w-4 h-4" /> Skip
                </button>
              )}
              <button
                onClick={handleFinish}
                className="flex items-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                <Sparkles className="w-4 h-4" /> Get Recommendations
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
