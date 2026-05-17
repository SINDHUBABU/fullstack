import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { artworksAPI, auctionsAPI } from '../services/api';
import ArtworkCard from '../components/ArtworkCard';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, ShieldCheck, Sparkles, Award, Globe, Users, Coins } from 'lucide-react';

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [liveAuctions, setLiveAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const trendingList = await artworksAPI.getTrending();
        setTrending(trendingList.slice(0, 3)); // show top 3
        
        const activeAuctions = await auctionsAPI.getAuctions(true);
        setLiveAuctions(activeAuctions.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const heroItemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 20 } }
  };

  return (
    <div className="relative w-full overflow-hidden pb-24">
      
      {/* BACKGROUND GLOW LIGHTS */}
      <div className="ambient-light-purple top-[5%] left-[-10%] z-0" />
      <div className="ambient-light-cyan top-[20%] right-[-10%] z-0" />

      {/* 1. CINEMATIC HERO SECTION */}
      <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 lg:px-8 z-10">
        <motion.div 
          variants={containerVariants}
          initial="hidden" animate="show"
          className="text-center space-y-8 max-w-3xl mx-auto"
        >
          {/* Tagline Badge */}
          <motion.div 
            variants={heroItemVariants}
            className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/5 px-4 py-1.5 text-xs font-bold text-purple-400 uppercase tracking-widest"
          >
            <Sparkles className="h-4 w-4" />
            <span>Digital Art &amp; Live Escrow Bids</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 
            variants={heroItemVariants}
            className="font-sans text-5xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl leading-tight"
          >
            Discover and Bid on{' '}
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              Visionary Art
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p 
            variants={heroItemVariants}
            className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed"
          >
            ArtVerse is a premium modern marketplace dedicated to connecting visionary contemporary creators with passionate collectors worldwide via secure direct purchases and live, audited bidding auctions.
          </motion.p>

          {/* Action CTAs */}
          <motion.div 
            variants={heroItemVariants}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <Link 
              to="/marketplace"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 px-7 py-4 text-xs font-bold text-white shadow-xl shadow-purple-500/10 hover:shadow-cyan-500/25 transition-all"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link 
              to="/auctions"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/5 bg-[#0c0c0e]/60 px-7 py-4 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
            >
              <span>View Auctions</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* 2. DYNAMIC LIVE BID TICKER */}
      {liveAuctions.length > 0 && (
        <div className="relative bg-gradient-to-r from-purple-950/20 via-black/40 to-cyan-950/20 border-y border-white/5 py-4 overflow-hidden z-10">
          <div className="flex whitespace-nowrap gap-10 items-center justify-center animate-pulse">
            <span className="inline-flex items-center gap-1.5 text-rose-400 text-xs font-bold uppercase tracking-widest"><Flame className="h-4 w-4" /> ACTIVE AUCTIONS LIVE NOW &bull;</span>
            <span className="text-slate-500 text-xs tracking-wider">Place competitive secure escrow deposits to secure exclusive contemporary masterworks.</span>
          </div>
        </div>
      )}

      {/* 3. TRENDING MASTERPIECES */}
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 z-10 space-y-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-sans text-3xl font-extrabold text-white sm:text-4xl">Trending Masterpieces</h2>
            <p className="text-slate-400 text-xs mt-1">Smart suggestions curated by art historians and modern platform algorithms.</p>
          </div>
          <Link to="/marketplace" className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:underline">
            <span>Explore full catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 w-full animate-pulse rounded-3xl bg-zinc-900 border border-white/5" />
            ))}
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden" whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
          >
            {trending.map((art) => (
              <ArtworkCard key={art.id} artwork={art} />
            ))}
          </motion.div>
        )}
      </div>

      {/* 4. STATISTICS */}
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 z-10">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {[
            { label: "Total Volume", value: "₹4.2Cr+", icon: <Coins className="h-5 w-5 text-purple-400" /> },
            { label: "Active Bid Users", value: "85K+", icon: <Users className="h-5 w-5 text-cyan-400" /> },
            { label: "Creative Galleries", value: "1,200+", icon: <Award className="h-5 w-5 text-yellow-500" /> },
            { label: "Supported Regions", value: "120+", icon: <Globe className="h-5 w-5 text-purple-400" /> }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel rounded-2xl p-6 border-l-2 border-l-purple-500 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{stat.label}</span>
                {stat.icon}
              </div>
              <p className="font-sans text-2xl font-extrabold text-white">{stat.value}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 5. PLATFORM VALUE PROPOSITION */}
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 z-10 grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
        <div className="space-y-6">
          <span className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-400 uppercase tracking-wider">Secure Escrow Model</span>
          <h2 className="font-sans text-3xl font-extrabold text-white sm:text-4xl">Frictionless Bid Guarantees</h2>
          <p className="text-slate-400 text-xs leading-relaxed max-w-md">
            ArtVerse operates on a unique virtual currency ledger. Active bidder sums are held securely within a programmatic smart escrow. If outbid, balances are instantly refunded back to the user wallet instantly.
          </p>

          <div className="space-y-3 pt-2">
            {[
              "programmatic instant outbid refund triggers",
              "automatic certificate of authenticity generations",
              "verified direct artist profiles audits"
            ].map((prop, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                <ShieldCheck className="h-4.5 w-4.5 text-cyan-400" />
                <span className="capitalize">{prop}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic decorative illustration box */}
        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/5 bg-[#0c0c0e]/80 p-8 flex flex-col justify-center gap-4 glow-purple">
          <Sparkles className="h-10 w-10 text-purple-400" />
          <h3 className="font-sans text-xl font-bold text-white leading-tight">"Securing physical art with cryptographic transaction trust."</h3>
          <p className="text-xs text-slate-500">Every bid, payment invoice, and user block moderation trigger undergoes immediate verification via the MVC REST framework and Spring Security protocols.</p>
        </div>
      </div>

    </div>
  );
}
