import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Search, Bell, Menu, X, Wallet, User as UserIcon, LogOut, ShieldAlert, BookOpen, Layers } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  // Popover Toggles
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch unread count & recent notification alerts
  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      try {
        const count = await notificationsAPI.getUnreadCount();
        setUnreadCount(count);
        const list = await notificationsAPI.get();
        setNotifications(list.slice(0, 5)); // get recent 5
      } catch (err) {
        console.error(err);
      }
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const isActive = (path) => location.pathname === path;

  // Custom slide-up variants
  const dropdownVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25 } },
    exit: { opacity: 0, y: 10, scale: 0.95, transition: { duration: 0.15 } }
  };

  const menuItems = [
    { label: 'Marketplace', path: '/marketplace', icon: <Layers className="h-4 w-4" /> },
    { label: 'Auctions', path: '/auctions', icon: <BookOpen className="h-4 w-4" /> },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#070708]/65 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          
          {/* 1. BRAND LOGO */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <div className="rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 p-2 shadow-lg shadow-purple-500/10 group-hover:shadow-cyan-500/20 transition-all">
              <Palette className="h-5 w-5 text-white" />
            </div>
            <span className="font-sans text-xl font-extrabold tracking-tight text-white">
              Art<span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Verse</span>
            </span>
          </Link>

          {/* 2. NAVIGATION LINKS (DESKTOP) */}
          <div className="hidden md:flex items-center gap-1.5">
            {menuItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                className="relative px-3.5 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors text-slate-400 hover:text-white"
              >
                {item.label}
                {isActive(item.path) && (
                  <motion.div 
                    layoutId="activeNavIndicator"
                    className="absolute bottom-[-18px] left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 to-cyan-400"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* 3. SEARCH BAR */}
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex flex-1 max-w-xs relative items-center">
            <div className="relative w-full rounded-xl border border-white/5 bg-[#0c0c0e]/60 px-3.5 py-2 flex items-center focus-within:border-purple-500/50 transition-all">
              <Search className="h-4 w-4 text-slate-500 mr-2 shrink-0" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search premium art..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-600 outline-none"
              />
            </div>
          </form>

          {/* 4. UTILITIES (NOTIFICATIONS, WALLET, AUTH) */}
          <div className="flex items-center gap-3">
            
            {/* Authenticated Controls */}
            {user ? (
              <>
                {/* Wallet Balance widget */}
                <div className="hidden sm:flex items-center gap-2 rounded-xl border border-white/5 bg-purple-500/5 px-3 py-1.5 text-xs font-bold text-purple-400">
                  <Wallet className="h-3.5 w-3.5" />
                  <span>₹{Number(user.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Notifications Bell */}
                <div className="relative">
                  <button 
                    onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                    className="rounded-xl border border-white/5 bg-[#0c0c0e]/60 p-2.5 text-slate-400 hover:text-white transition-all relative"
                  >
                    <Bell className="h-4.5 w-4.5" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 animate-pulse" />
                    )}
                  </button>

                  {/* Notifications Popover */}
                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div 
                        variants={dropdownVariants}
                        initial="hidden" animate="visible" exit="exit"
                        className="absolute right-0 mt-3.5 w-80 rounded-2xl border border-white/5 bg-[#0b0b0d] p-4 shadow-2xl z-50 space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alert Center</span>
                          {unreadCount > 0 && (
                            <button onClick={handleMarkAllRead} className="text-[9px] font-bold text-purple-400 hover:underline">
                              Mark all read
                            </button>
                          )}
                        </div>

                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {notifications.length === 0 ? (
                            <p className="text-[10px] text-slate-600 text-center py-6">No recent updates.</p>
                          ) : (
                            notifications.map((n) => (
                              <div key={n.id} className={`rounded-xl border p-2.5 space-y-1 transition-all ${n.read ? 'border-white/5 bg-transparent opacity-65' : 'border-purple-500/10 bg-purple-500/5'}`}>
                                <p className="text-[10px] text-slate-300 leading-normal">{n.message}</p>
                                <span className="text-[8px] text-slate-600 font-semibold block">{new Date(n.createdAt).toLocaleDateString()}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile droptrigger */}
                <div className="relative">
                  <button 
                    onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                    className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-[#0c0c0e]/60 p-1.5 pr-2.5 hover:border-purple-500/30 transition-all"
                  >
                    <img 
                      src={user.profilePicture || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.username}`} 
                      alt={user.username} 
                      className="h-7 w-7 rounded-lg bg-white/5 border border-white/5 object-cover"
                    />
                    <span className="text-xs font-bold text-slate-300 hidden sm:inline">@{user.username}</span>
                  </button>

                  {/* Profile Dropdown Drawer */}
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div 
                        variants={dropdownVariants}
                        initial="hidden" animate="visible" exit="exit"
                        className="absolute right-0 mt-3.5 w-60 rounded-2xl border border-white/5 bg-[#0b0b0d] p-4 shadow-2xl z-50 space-y-3"
                      >
                        <div className="border-b border-white/5 pb-2">
                          <p className="text-xs font-bold text-white truncate">{user.firstName} {user.lastName}</p>
                          <p className="text-[9px] font-bold text-slate-500 tracking-wide mt-0.5">{user.roles.includes('ROLE_ADMIN') ? 'VERIFIED MODERATOR' : 'VERIFIED COLLECTOR'}</p>
                        </div>

                        <div className="space-y-1">
                          {user.roles.includes('ROLE_ADMIN') ? (
                            <Link 
                              to="/admin-dashboard" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-purple-500/10 hover:text-purple-400 transition-all"
                            >
                              <ShieldAlert className="h-4 w-4" />
                              <span>Admin Panel</span>
                            </Link>
                          ) : (
                            <Link 
                              to="/profile" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-purple-500/10 hover:text-purple-400 transition-all"
                            >
                              <UserIcon className="h-4 w-4" />
                              <span>User Dashboard</span>
                            </Link>
                          )}
                          <Link 
                            to="/chat" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-purple-500/10 hover:text-purple-400 transition-all"
                          >
                            <UserIcon className="h-4 w-4" />
                            <span>Private Messages</span>
                          </Link>
                        </div>

                        <button 
                          onClick={() => { setProfileOpen(false); logout(); navigate('/'); }}
                          className="w-full inline-flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3 py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-500 hover:text-white transition-all"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Disconnect Wallet</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="rounded-xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white transition-all">
                  Sign In
                </Link>
                <Link to="/register" className="rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-purple-500/15 hover:shadow-cyan-500/20 transition-all">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Hamburger menu */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden rounded-xl border border-white/5 bg-[#0c0c0e]/60 p-2 text-slate-400 hover:text-white transition-all"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

          </div>

        </div>
      </div>

      {/* MOBILE DRAWER OVERLAY */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 200 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 200 }}
            transition={{ type: "spring", damping: 20, stiffness: 150 }}
            className="fixed inset-y-0 right-0 z-40 w-64 bg-[#08080a] border-l border-white/5 p-6 shadow-2xl md:hidden flex flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Navigation</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {menuItems.map((item) => (
                <Link 
                  key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all ${isActive(item.path) ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {user && (
              <div className="mt-auto border-t border-white/5 pt-4 space-y-3">
                <div className="flex items-center gap-2 rounded-xl bg-purple-500/5 border border-purple-500/10 px-4 py-3 text-xs font-bold text-purple-400">
                  <Wallet className="h-4.5 w-4.5" />
                  <span>Wallet: ₹{Number(user.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <button 
                  onClick={() => { setMobileMenuOpen(false); logout(); navigate('/'); }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 py-3 text-xs font-bold text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Disconnect</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </nav>
  );
}
