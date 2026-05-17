import React, { useEffect, useState } from 'react';
import { auctionsAPI } from '../services/api';
import ArtworkCard from '../components/ArtworkCard';
import { motion } from 'framer-motion';
import { Flame, Clock, Calendar, Sparkles } from 'lucide-react';

export default function AuctionPage() {
  const [activeAuctions, setActiveAuctions] = useState([]);
  const [upcomingAuctions, setUpcomingAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      setLoading(true);
      try {
        const list = await auctionsAPI.getAuctions();
        
        // Active auctions: current status is ACTIVE
        const active = list.filter(a => a.status === 'ACTIVE');
        setActiveAuctions(active);

        // Upcoming auctions: current status is SCHEDULED
        const upcoming = list.filter(a => a.status === 'SCHEDULED');
        setUpcomingAuctions(upcoming);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16 relative">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[5%] left-[-10%] z-0" />
      <div className="ambient-light-cyan top-[30%] right-[-10%] z-0" />

      {/* 1. HEADER SECTION */}
      <div className="space-y-1.5 z-10 relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 px-3.5 py-1 text-[10px] font-bold text-rose-400 uppercase tracking-widest animate-pulse">
          <Flame className="h-3.5 w-3.5" />
          Escrow Audited Bids
        </span>
        <h1 className="font-sans text-4xl font-extrabold text-white">Live Bidding Lobby</h1>
        <p className="text-slate-400 text-xs">Place competitive escrow deposits in real-time to secure premier creative assets.</p>
      </div>

      {/* 2. ACTIVE LIVE AUCTIONS */}
      <div className="space-y-8 z-10 relative">
        <div className="flex items-center gap-2.5 border-b border-white/5 pb-3">
          <div className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
          <h2 className="font-sans text-xl font-extrabold text-white">Active Live Auctions</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[3/4] w-full animate-pulse rounded-3xl bg-[#0c0c0e]/85 border border-white/5" />
            ))}
          </div>
        ) : activeAuctions.length === 0 ? (
          <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/40 p-12 text-center text-slate-500">
            <Sparkles className="h-8 w-8 mx-auto text-slate-600 mb-3" />
            <p className="text-xs">No active auctions live right now. Check upcoming listings below!</p>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden" animate="show"
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
          >
            {activeAuctions.map((auc) => (
              <ArtworkCard key={auc.artwork.id} artwork={auc.artwork} />
            ))}
          </motion.div>
        )}
      </div>

      {/* 3. UPCOMING SCHEDULED AUCTIONS */}
      <div className="space-y-8 z-10 relative">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
          <Calendar className="h-4.5 w-4.5 text-purple-400" />
          <h2 className="font-sans text-xl font-extrabold text-white">Upcoming Collections Scheduled</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[3/4] w-full animate-pulse rounded-3xl bg-[#0c0c0e]/85 border border-white/5" />
            ))}
          </div>
        ) : upcomingAuctions.length === 0 ? (
          <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/40 p-12 text-center text-slate-500">
            <Clock className="h-8 w-8 mx-auto text-slate-600 mb-3" />
            <p className="text-xs">No upcoming collections scheduled. Check back shortly!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingAuctions.map((auc) => (
              <div key={auc.id} className="premium-card rounded-3xl p-5 flex flex-col gap-4">
                
                {/* Artwork Title details */}
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-3 py-1 text-[9px] font-bold text-purple-400 uppercase tracking-widest">{auc.artwork.category.name}</span>
                  <div className="flex items-center gap-1 text-slate-500 text-[9px] font-mono font-bold">
                    <Clock className="h-3 w-3" />
                    <span>Scheduled</span>
                  </div>
                </div>

                <h3 className="font-sans text-lg font-extrabold text-white truncate">{auc.artwork.title}</h3>
                
                <div className="h-[1px] bg-white/5 w-full" />

                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Opening Bid Base</span>
                    <p className="font-sans text-xl font-extrabold text-white mt-0.5">₹{Number(auc.artwork.price).toLocaleString('en-IN')}</p>
                  </div>
                  
                  <span className="rounded-xl border border-white/5 bg-[#0c0c0e]/80 px-3.5 py-2 text-[10px] font-bold text-slate-400">
                    Starts Shortly
                  </span>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
