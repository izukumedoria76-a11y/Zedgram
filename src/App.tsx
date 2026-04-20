import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Home, Search, PlusSquare, Compass, User, MessageCircle, Heart, Grid, LogOut, Settings, Shield } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

// Pages
const Feed = React.lazy(() => import('./pages/Feed'));
const SearchPage = React.lazy(() => import('./pages/Search'));
const ProfilePage = React.lazy(() => import('./pages/Profile'));
const ChatPage = React.lazy(() => import('./pages/Chat'));
const CreatePost = React.lazy(() => import('./pages/CreatePost'));
const AuthPage = React.lazy(() => import('./pages/Auth'));
const AdminPage = React.lazy(() => import('./pages/Admin'));

export default function App() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-8 w-8 border-t-2 border-white rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const navItems = [
    { icon: Home, path: '/', label: 'Home' },
    { icon: Search, path: '/search', label: 'Search' },
    { icon: PlusSquare, path: '/create', label: 'Create' },
    { icon: MessageCircle, path: '/messages', label: 'Messages' },
    { icon: User, path: `/profile/${user.uid}`, label: 'Profile' },
  ];

  if (profile?.isAdmin) {
    navItems.push({ icon: Shield, path: '/admin', label: 'Admin' });
  }

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-fuchsia-500/30">
      {/* Header for Mobile */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-[#262626] bg-black/80 px-4 backdrop-blur-md lg:hidden">
        <h1 className="text-xl font-bold tracking-tighter text-brand italic">LUMINA</h1>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/notifications')} className="relative">
            <Heart size={24} />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">3</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-16 md:pb-0 md:pl-16 lg:pl-[244px] lg:pr-[320px]">
        <React.Suspense fallback={null}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mx-auto max-w-2xl px-4 py-6"
            >
              <Routes location={location}>
                <Route path="/" element={<Feed />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/create" element={<CreatePost />} />
                <Route path="/messages" element={<ChatPage />} />
                <Route path="/profile/:uid" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </React.Suspense>
      </main>

      {/* Navigation - Sidebar for Desktop, Bottom Bar for Mobile */}
      <nav className="fixed bottom-0 left-0 z-50 flex w-full h-16 items-center justify-around border-t border-[#262626] bg-black px-2 sm:px-6 md:top-0 md:h-screen md:w-16 md:flex-col md:justify-center md:gap-8 md:border-r md:border-t-0 lg:w-[244px] lg:items-start lg:p-5 lg:gap-2">
        <div className="hidden lg:mb-12 lg:block px-3 py-4">
          <h1 className="text-2xl font-bold tracking-tighter text-brand italic">LUMINA</h1>
        </div>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all hover:scale-105 md:flex-row md:gap-4 lg:w-full lg:p-3 rounded-xl",
                isActive ? "bg-[#1A1A1A] text-white" : "text-gray-400 hover:text-white"
              )}
            >
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className={cn("text-[10px] md:hidden lg:block lg:text-sm", isActive ? "font-bold" : "font-medium")}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Right Suggestions Rail - Visible only on Desktop */}
      <aside className="fixed top-0 right-0 z-40 hidden h-screen w-[320px] bg-black p-8 lg:flex flex-col space-y-6 border-l border-[#262626]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 overflow-hidden">
               {profile?.avatarUrl ? (
                 <img src={profile.avatarUrl} className="h-full w-full object-cover" alt="" />
               ) : null}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">{profile?.username || 'current_user'}</span>
              <span className="text-xs text-gray-500">{profile?.displayName || 'Product Designer'}</span>
            </div>
          </div>
          <button className="text-blue-500 text-xs font-semibold">Switch</button>
        </div>

        <div className="space-y-4 pt-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider text-[10px]">Suggested for you</span>
            <button className="text-[10px] font-semibold text-white">See All</button>
          </div>
          
          <div className="space-y-4">
            {[
              { id: 'd1', name: 'design_daily', sub: 'Followed by alex_dev', color: 'bg-teal-600' },
              { id: 'r2', name: 'react_masters', sub: 'New to Lumina', color: 'bg-rose-600' },
              { id: 'm3', name: 'motion_guru', sub: 'Suggested for you', color: 'bg-orange-600' }
            ].map(suggest => (
              <div key={suggest.id} className="flex items-center justify-between group">
                <div className="flex items-center space-x-3">
                  <div className={cn("w-8 h-8 rounded-full", suggest.color)}></div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold group-hover:text-blue-400 transition-colors">{suggest.name}</span>
                    <span className="text-[10px] text-gray-500 truncate w-24">{suggest.sub}</span>
                  </div>
                </div>
                <button className="text-blue-500 text-[10px] font-bold uppercase transition-transform active:scale-90">Follow</button>
              </div>
            ))}
          </div>
        </div>

        <footer className="pt-12 text-[10px] text-gray-600 space-y-4 mt-auto">
          <div className="flex flex-wrap gap-x-2">
            {['About', 'Help', 'Press', 'API', 'Jobs', 'Privacy', 'Terms'].map(link => (
              <React.Fragment key={link}>
                <span className="hover:text-gray-400 cursor-pointer">{link}</span>
                {link !== 'Terms' && <span>•</span>}
              </React.Fragment>
            ))}
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 border border-gray-800 rounded uppercase font-bold text-[8px] tracking-wider">Admin Panel</span>
            <span>© 2024 LUMINA ARTIFICIALS</span>
          </div>
        </footer>
      </aside>
    </div>
  );
}
