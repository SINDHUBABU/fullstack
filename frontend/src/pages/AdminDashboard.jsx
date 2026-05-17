import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Users, Layers, ShieldCheck, CheckCircle2, XCircle, Plus, Eye, BarChart, Settings, Activity } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);

  // Tabs: ANALYTICS, USERS, APPROVALS, CATEGORIES
  const [activeTab, setActiveTab] = useState('ANALYTICS');

  // State caches
  const [users, setUsers] = useState([]);
  const [pendingArtworks, setPendingArtworks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);

  // Category Fields
  const [categoryName, setCategoryName] = useState('');
  const [categoryDesc, setCategoryDesc] = useState('');
  const [categorySuccess, setCategorySuccess] = useState('');

  // Fetch Admin Data
  useEffect(() => {
    if (!user) return;
    const fetchAdminLogs = async () => {
      try {
        const userList = await adminAPI.getUsers();
        setUsers(userList);

        try {
          const actList = await adminAPI.getActivities();
          setActivities(actList);
        } catch (actErr) {
          console.error("Failed to load user activities:", actErr);
        }

        // Fetch pending artworks by checking all artworks
        // Seed database initializer seeds unapproved ones or we can check marketplace
        const stats = await adminAPI.getAnalytics();
        setAnalytics(stats);

        // Populate approvals grid
        const allArt = stats.totalArtworksList || [];
        const pending = allArt.filter(a => !a.approved);
        setPendingArtworks(pending);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAdminLogs();
  }, [user]);

  const handleToggleBlock = async (userId) => {
    try {
      const updated = await adminAPI.toggleUserBlock(userId);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, blocked: updated.blocked } : u));
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveArtwork = async (artId, approve) => {
    try {
      await adminAPI.approveArtwork(artId, approve);
      setPendingArtworks(prev => prev.filter(a => a.id !== artId));
      
      // Refresh analytics
      const stats = await adminAPI.getAnalytics();
      setAnalytics(stats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!categoryName || !categoryDesc) return;

    try {
      await adminAPI.createCategory({ name: categoryName, description: categoryDesc });
      setCategorySuccess(`Succesfully built! Category "${categoryName}" registered.`);
      setCategoryName('');
      setCategoryDesc('');
      setTimeout(() => setCategorySuccess(''), 5000);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || !user.roles.includes('ROLE_ADMIN')) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center space-y-4">
        <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto" />
        <h2 className="font-sans text-xl font-extrabold text-white">Unauthorized Access</h2>
        <p className="text-xs text-slate-500 font-medium">Administrator credentials required to view page.</p>
      </div>
    );
  }

  const sidebarItems = [
    { id: 'ANALYTICS', label: 'Platform Metrics', icon: <BarChart className="h-4.5 w-4.5" /> },
    { id: 'USERS', label: 'User Account Control', icon: <Users className="h-4.5 w-4.5" /> },
    { id: 'APPROVALS', label: 'Art Approval Queue', icon: <CheckCircle2 className="h-4.5 w-4.5" /> },
    { id: 'CATEGORIES', label: 'Category Register', icon: <Layers className="h-4.5 w-4.5" /> },
    { id: 'ACTIVITIES', label: 'User Activity Logs', icon: <Activity className="h-4.5 w-4.5" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 relative">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0" />
      <div className="ambient-light-cyan top-[30%] right-[-15%] z-0" />

      {/* Header */}
      <div className="space-y-1 z-10 relative">
        <h1 className="font-sans text-3xl font-extrabold text-white tracking-tight">System Moderator Deck</h1>
        <p className="text-slate-400 text-xs">Verify pending artist uploads, execute block parameters, and compile database categories.</p>
      </div>

      {/* 2. DUAL PANEL LAYOUT */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 items-start z-10 relative">
        
        {/* Left Side Sidebar */}
        <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-4 space-y-2 shadow-2xl">
          <div className="px-3.5 py-2.5 border-b border-white/5 mb-2">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Admin Control</span>
          </div>

          {sidebarItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-xs font-bold transition-all text-left ${activeTab === item.id ? 'bg-gradient-to-r from-purple-950/30 to-cyan-950/20 border border-purple-500/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Right Side Workspaces content */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: PLATFORM METRICS */}
            {activeTab === 'ANALYTICS' && analytics && (
              <motion.div 
                key="analytics-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Visual stats cards grid */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-2 shadow-2xl">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Total Volume Shares</span>
                    <p className="font-sans text-2xl font-extrabold text-white">₹ {Number(analytics.totalRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-2 shadow-2xl">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Catalog Masterpieces</span>
                    <p className="font-sans text-2xl font-extrabold text-white">{analytics.totalArtworks}</p>
                  </div>
                  <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-2 shadow-2xl">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Total Bids Escrowed</span>
                    <p className="font-sans text-2xl font-extrabold text-white">{analytics.totalBidsCount}</p>
                  </div>
                </div>

                {/* Audit summary deck */}
                <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-4 shadow-2xl">
                  <h3 className="font-sans text-base font-extrabold text-white">System Security Status</h3>
                  <div className="h-[1px] bg-white/5 w-full" />
                  <p className="text-xs text-slate-400 leading-normal leading-relaxed">ArtVerse core operations are running smoothly. WebSocket multicasters are broadcasting live bid adjustments under channel `/ws`, and H2 relational models are backing atomic order checkouts securely.</p>
                </div>
              </motion.div>
            )}

            {/* TAB 2: USER ACCOUNT CONTROL */}
            {activeTab === 'USERS' && (
              <motion.div 
                key="users-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="border-b border-white/5 pb-2">
                  <h3 className="font-sans text-lg font-bold text-white">User Accounts Control</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Toggle blocking parameters to temporarily revoke credentials for non-compliant collectors.</p>
                </div>

                <div className="overflow-hidden rounded-3xl border border-white/5 bg-[#0c0c0e]/80 shadow-2xl">
                  <table className="w-full text-left text-xs text-slate-400">
                    <thead className="bg-[#050506] text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Username ID</th>
                        <th className="px-6 py-4">Verified Name</th>
                        <th className="px-6 py-4">Wallet Balance</th>
                        <th className="px-6 py-4 text-center">Safety Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-white/1">
                          <td className="px-6 py-4.5 font-bold text-white">@{u.username}</td>
                          <td className="px-6 py-4.5">{u.firstName} {u.lastName}</td>
                          <td className="px-6 py-4.5 text-purple-400 font-bold">₹{Number(u.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td className="px-6 py-4.5 text-center">
                            <button 
                              onClick={() => handleToggleBlock(u.id)}
                              className={`rounded-xl px-4 py-2 text-[10px] font-extrabold tracking-wide uppercase transition-all border ${u.blocked ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500 hover:text-white' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/30'}`}
                            >
                              {u.blocked ? 'UNBLOCK ACCOUNT' : 'BLOCK USER'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* TAB 3: ART APPROVAL QUEUE */}
            {activeTab === 'APPROVALS' && (
              <motion.div 
                key="approvals-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="border-b border-white/5 pb-2">
                  <h3 className="font-sans text-lg font-bold text-white">Artwork Approval Queue</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Verify and approve user submitted contemporary art covers to publish them live.</p>
                </div>

                {pendingArtworks.length === 0 ? (
                  <p className="text-xs text-slate-600 italic py-12 text-center">Approval queue is currently empty.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {pendingArtworks.map((art) => (
                      <div key={art.id} className="premium-card rounded-2xl p-5 flex flex-col gap-4">
                        
                        <div className="flex gap-4 items-center">
                          <img 
                            src={art.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300"} 
                            alt={art.title} 
                            className="h-16 w-16 rounded-xl border border-white/5 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-white truncate">{art.title}</h4>
                            <p className="text-[10px] text-slate-500 font-semibold mt-0.5">By @{art.artist.username}</p>
                          </div>
                          <span className="text-xs font-bold text-purple-400 shrink-0">₹{Number(art.price).toLocaleString('en-IN')}</span>
                        </div>

                        <div className="h-[1px] bg-white/5 w-full" />

                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleApproveArtwork(art.id, true)}
                            className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 py-2.5 text-[10px] font-bold text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>APPROVE</span>
                          </button>
                          <button 
                            onClick={() => handleApproveArtwork(art.id, false)}
                            className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 py-2.5 text-[10px] font-bold text-rose-400 hover:bg-rose-500 hover:text-white transition-all"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>REJECT</span>
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 4: CATEGORY REGISTER */}
            {activeTab === 'CATEGORIES' && (
              <motion.form 
                key="categories-tab"
                onSubmit={handleCreateCategory}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-6 shadow-2xl"
              >
                <div>
                  <h3 className="font-sans text-lg font-bold text-white">Category Register Builder</h3>
                  <p className="text-slate-400 text-xs mt-0.5">Compile and register fresh creative categories into database tables.</p>
                </div>

                <AnimatePresence>
                  {categorySuccess && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs font-bold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="h-4.5 w-4.5" />
                      <span>{categorySuccess}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-500 tracking-wider">CATEGORY LABEL NAME</label>
                  <input 
                    type="text" required placeholder="e.g. Sculptures"
                    value={categoryName} onChange={(e) => setCategoryName(e.target.value)}
                    className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-500 tracking-wider">CATEGORY SCOPE DESCRIPTION</label>
                  <textarea 
                    rows="3" required placeholder="Specify descriptive attributes of artworks classified under this segment..."
                    value={categoryDesc} onChange={(e) => setCategoryDesc(e.target.value)}
                    className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full inline-flex justify-center items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-4 text-xs font-bold text-white shadow-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Build Category Asset</span>
                </button>
              </motion.form>
            )}

            {/* TAB 5: USER ACTIVITY LOGS */}
            {activeTab === 'ACTIVITIES' && (
              <motion.div 
                key="activities-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="border-b border-white/5 pb-2">
                  <h3 className="font-sans text-lg font-bold text-white">User Activity Trail</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Chronological system audit logs tracking user registrations, logins, artwork uploads, and platform sales.</p>
                </div>

                <div className="overflow-hidden rounded-3xl border border-white/5 bg-[#0c0c0e]/80 shadow-2xl">
                  {activities.length === 0 ? (
                    <p className="text-xs text-slate-600 italic py-12 text-center">No platform activities recorded yet.</p>
                  ) : (
                    <table className="w-full text-left text-xs text-slate-400">
                      <thead className="bg-[#050506] text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-4">User</th>
                          <th className="px-6 py-4">Event Type</th>
                          <th className="px-6 py-4">Description</th>
                          <th className="px-6 py-4">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {activities.map((act) => (
                          <tr key={act.id} className="hover:bg-white/1">
                            <td className="px-6 py-4.5 font-bold text-white">@{act.username}</td>
                            <td className="px-6 py-4.5">
                              <span className={`inline-block text-[8px] font-bold px-2 py-0.5 rounded-full ${
                                act.activityType === 'USER_REGISTER' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                act.activityType === 'USER_LOGIN' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                                act.activityType === 'UPLOAD_ARTWORK' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                                act.activityType === 'BUY_ARTWORK' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                              }`}>
                                {act.activityType}
                              </span>
                            </td>
                            <td className="px-6 py-4.5 text-slate-300 font-medium">{act.details}</td>
                            <td className="px-6 py-4.5 text-[10px] text-slate-500">
                              {new Date(act.timestamp).toLocaleString('en-IN', {
                                dateStyle: 'short',
                                timeStyle: 'short'
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
