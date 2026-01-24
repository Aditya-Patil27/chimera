import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth, setError } = useAuthStore();

  useEffect(() => {
    const processAuth = async () => {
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

          // 1. Save to Store
          setAuth(user, token);

          // 2. FIX: Wait 100ms to ensure LocalStorage is written before redirecting
          setTimeout(() => {
            navigate('/inbox', { replace: true });
          }, 100);

        } catch (e) {
          setError('Failed to parse user data.');
          navigate('/login', { replace: true });
        }
      } else {
        setError('Missing authentication data.');
        navigate('/login', { replace: true });
      }
    };

    processAuth();
  }, [searchParams, setAuth, setError, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-void grid-pattern">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <Sparkles className="w-12 h-12 text-cyber-cyan mx-auto mb-4" />
        <p className="text-cyber-text-secondary font-mono">
          AUTHENTICATING...
        </p>
      </motion.div>
    </div>
  );
};

export default AuthCallback;
