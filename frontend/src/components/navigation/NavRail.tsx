import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Inbox,
  Sunrise,
  BarChart3,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react';

interface NavRailProps {
  onSearchClick?: () => void;
}

const NavRail = ({ onSearchClick }: NavRailProps) => {
  const location = useLocation();

  const navItems = [
    { icon: Inbox, path: '/inbox', label: 'Inbox', badge: null },
    { icon: Sunrise, path: '/morning-brief', label: 'Morning Brief', badge: null },
    { icon: BarChart3, path: '/analytics', label: 'Analytics', badge: null },
  ];

  return (
    <motion.nav
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="w-16 h-full bg-cyber-dark border-r border-cyber-border/30 flex flex-col items-center py-4"
    >
      {/* Logo */}
      <Link to="/inbox" className="mb-8">
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyber-cyan to-cyber-violet flex items-center justify-center"
        >
          <Sparkles className="w-5 h-5 text-cyber-void" />
        </motion.div>
      </Link>

      {/* Main Nav Items */}
      <div className="flex flex-col items-center space-y-2 flex-grow">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`nav-icon relative ${isActive ? 'active' : ''}`}
                title={item.label}
              >
                <Icon className="w-5 h-5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-urgency-critical text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 rounded-xl neon-border -z-10"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}

        {/* Search Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onSearchClick}
          className="nav-icon"
          title="Semantic Search"
        >
          <Search className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Bottom Items */}
      <div className="flex flex-col items-center space-y-2">
        <Link to="/settings">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`nav-icon ${location.pathname === '/settings' ? 'active' : ''}`}
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </motion.div>
        </Link>
      </div>
    </motion.nav>
  );
};

export default NavRail;
