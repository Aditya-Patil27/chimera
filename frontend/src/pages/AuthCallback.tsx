import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth, setError, setLoading } = useAuthStore();

  useEffect(() => {
    const token = searchParams.get('token');
    const userParam = searchParams.get('user');
    const error = searchParams.get('error');

    if (error) {
      setError('Authentication failed. Please try again.');
      navigate('/login', { replace: true });
      return;
    }

    if (token && userParam) {
      try {
        const user = JSON.parse(decodeURIComponent(userParam));
        setAuth(user, token);
        navigate('/inbox', { replace: true });
      } catch (e) {
        setError('Failed to parse user data.');
        navigate('/login', { replace: true });
      }
    } else {
      setError('Missing authentication data.');
      navigate('/login', { replace: true });
    }
  }, [searchParams, setAuth, setError, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-void grid-pattern">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-cyan to-cyber-violet mb-6 shadow-glow-cyan"
        >
          <Sparkles className="w-8 h-8 text-cyber-void" />
        </motion.div>
        <p className="text-cyber-text-secondary font-mono">
          AUTHENTICATING...
        </p>
        <div className="mt-4 flex justify-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
              className="w-2 h-2 rounded-full bg-cyber-cyan"
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default AuthCallback;
