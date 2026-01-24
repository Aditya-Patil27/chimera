import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth, setError } = useAuthStore();
  const [status, setStatus] = useState('Processing...');

  useEffect(() => {
    const processAuth = async () => {
      // Log everything about the current page
      console.log('=== AuthCallback Debug ===');
      console.log('Full URL:', window.location.href);
      console.log('Pathname:', window.location.pathname);
      console.log('Search:', window.location.search);
      console.log('Hash:', window.location.hash);
      
      const token = searchParams.get('token');
      const userParam = searchParams.get('user');
      const error = searchParams.get('error');

      console.log('Extracted params:', { 
        hasToken: !!token, 
        tokenLength: token?.length,
        hasUser: !!userParam,
        userLength: userParam?.length,
        error 
      });
      console.log('===========================');

      if (error) {
        setStatus('Authentication failed');
        setError('Authentication failed. Please try again.');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
        return;
      }

      if (token && userParam) {
        try {
          setStatus('Parsing user data...');
          const user = JSON.parse(decodeURIComponent(userParam));
          console.log('Parsed user:', user);
          
          setStatus('Setting authentication...');
          
          // Manually save to localStorage to ensure it's persisted
          const authData = {
            state: {
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            },
            version: 0,
          };
          localStorage.setItem('chimera-auth', JSON.stringify(authData));
          console.log('Auth saved to localStorage');
          
          // Also set in Zustand store
          setAuth(user, token);
          
          // Wait a bit to ensure localStorage write completes
          await new Promise(resolve => setTimeout(resolve, 100));
          
          // Verify it was saved
          const saved = localStorage.getItem('chimera-auth');
          console.log('Verified localStorage has auth:', !!saved);
          
          setStatus('Redirecting to inbox...');
          console.log('Redirecting via window.location');
          
          // Force a full page reload to /inbox
          window.location.href = '/inbox';
        } catch (e) {
          console.error('Auth callback error:', e);
          setStatus('Failed to parse user data');
          setError('Failed to parse user data.');
          setTimeout(() => navigate('/login', { replace: true }), 2000);
        }
      } else {
        setStatus('Missing authentication data');
        console.error('Missing token or user:', { hasToken: !!token, hasUser: !!userParam });
        setError('Missing authentication data.');
        setTimeout(() => navigate('/login', { replace: true }), 2000);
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
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-cyan to-cyber-violet mb-6 shadow-glow-cyan"
        >
          <Sparkles className="w-8 h-8 text-cyber-void" />
        </motion.div>
        <p className="text-cyber-text-secondary font-mono">
          {status.toUpperCase()}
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
