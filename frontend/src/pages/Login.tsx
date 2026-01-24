import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Zap, Search, Shield } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import GlassCard from '../components/ui/GlassCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Login = () => {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already has token
  useEffect(() => {
    // Check store token
    let hasToken = !!token;

    // Also check localStorage directly as fallback
    if (!hasToken) {
      try {
        const authStorage = localStorage.getItem('chimera-auth');
        if (authStorage) {
          const parsed = JSON.parse(authStorage);
          hasToken = !!parsed?.state?.token;
        }
      } catch (e) {}
    }

    if (hasToken) {
      const from = (location.state as any)?.from?.pathname || '/inbox';
      navigate(from, { replace: true });
    }
  }, [token, navigate, location]);

  const handleGoogleLogin = () => {
    // Redirect to backend OAuth endpoint (with /api prefix)
    window.location.href = `${API_URL}/api/auth/google`;
  };

  // DEV ONLY: Bypass login for testing
  const handleDevBypass = () => {
    const { setAuth } = useAuthStore.getState();
    setAuth(
      {
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        picture: 'https://via.placeholder.com/150'
      },
      'test-token-12345'
    );
    navigate('/inbox', { replace: true });
  };

  const features = [
    {
      icon: Zap,
      title: 'Fast TL;DR Summaries',
      description: '2-second AI summaries for every email',
    },
    {
      icon: Shield,
      title: 'LLM Council Analysis',
      description: 'Deep analysis with 3-agent verification',
    },
    {
      icon: Search,
      title: 'Semantic Search',
      description: 'Ask questions about your email history',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-void grid-pattern overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-cyan/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            opacity: [0.2, 0.4, 0.2],
            scale: [1.1, 1, 1.1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-violet/10 rounded-full blur-3xl"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-lg w-full mx-4"
      >
        <GlassCard variant="elevated" glow="cyan" className="p-8">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-cyan to-cyber-violet mb-4 shadow-glow-cyan">
              <Sparkles className="w-8 h-8 text-cyber-void" />
            </div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Chimera</h1>
            <p className="text-cyber-text-secondary font-mono text-sm uppercase tracking-wider">
              AI-Powered Email Intelligence
            </p>
          </motion.div>

          {/* Description */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-8"
          >
            <p className="text-cyber-text-secondary">
              Your intelligent inbox that reads, critiques, and summarizes
              emails using an advanced multi-agent AI council.
            </p>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-8 space-y-3"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-lg bg-cyber-surface/50 border border-cyber-border/30"
              >
                <div className="p-2 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/20">
                  <feature.icon className="w-4 h-4 text-cyber-cyan" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-cyber-text-primary">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-cyber-text-muted">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Google Sign In Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center px-4 py-3 rounded-xl bg-white hover:bg-gray-50 transition-colors shadow-lg"
          >
            <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-gray-700 font-medium">
              Continue with Google
            </span>
          </motion.button>

          {/* DEV ONLY: Bypass button */}
          {import.meta.env.DEV && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={handleDevBypass}
              className="mt-4 w-full px-4 py-2 text-xs rounded-lg bg-cyber-surface border border-cyber-border text-cyber-text-muted hover:text-cyber-cyan transition-colors"
            >
              [DEV] Bypass Login
            </motion.button>
          )}

          {/* Privacy Note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-6 text-center text-xs text-cyber-text-muted"
          >
            By signing in, you agree to let Chimera read your Gmail.
            <br />
            <span className="text-cyber-cyan/70">
              We analyze emails securely and never store raw content.
            </span>
          </motion.p>
        </GlassCard>

        {/* Version badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-4"
        >
          <span className="text-[10px] text-cyber-text-muted font-mono">
            v1.0.0 • CYBERPUNK EDITION
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
