import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const Login = () => {
  const { signInWithGoogle, loading } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
      <div className="relative z-10 max-w-md w-full px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-8 card-shadow text-center"
        >
          <div className="flex flex-col items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl" aria-hidden="true">
                {/* Closed eye emoji as a simple brand mark */}
                😑
              </span>
            </div>
            <h1 className="text-2xl font-display font-bold gradient-text">DON&apos;T WATCH ME</h1>
            <p className="text-xs text-muted-foreground max-w-xs">
              Sign in with your Google (Gmail) account to start getting personalized recommendations.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full flex items-center justify-center gap-2 bg-background hover:bg-accent/40"
            disabled={loading}
            onClick={signInWithGoogle}
          >
            <span className="w-5 h-5 inline-flex items-center justify-center rounded-full bg-white">
              {/* Simple G glyph */}
              <span className="text-xs font-bold text-[#4285F4]">G</span>
            </span>
            <span className="text-sm font-medium">
              {loading ? "Signing in..." : "Sign in with Google"}
            </span>
          </Button>

          <p className="mt-4 text-[11px] text-muted-foreground">
            This uses real Google sign-in via Firebase Authentication.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;

