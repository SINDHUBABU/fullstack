import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { wishlistAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Clock, ArrowUpRight, Flame, Layers } from 'lucide-react';

export default function ArtworkCard({ artwork, isWishlisted = false, onWishlistToggle }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [wish, setWish] = useState(isWishlisted);
  const [loadingWish, setLoadingWish] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  // Calculate random end times for seed auctions or mock dates
  useEffect(() => {
    if (artwork.status !== 'AUCTION') return;
    
    // Simulate end time 2 hours from now or a fixed mock
    const end = new Date(artwork.createdAt).getTime() + (4 * 60 * 60 * 1000);
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft('Ended');
        clearInterval(interval);
      } else {
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [artwork]);

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      navigate('/login');
      return;
    }

    setLoadingWish(true);
    try {
      if (wish) {
        await wishlistAPI.remove(artwork.id);
        setWish(false);
        if (onWishlistToggle) onWishlistToggle(artwork.id);
      } else {
        await wishlistAPI.add(artwork.id);
        setWish(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWish(false);
    }
  };

  const imageSrc = artwork.images && artwork.images.length > 0 
    ? artwork.images[0].imageUrl 
    : "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, type: "spring", stiffness: 100, damping: 20 }}
      className="premium-card rounded-3xl group"
    >
      
      {/* 1. IMAGE CONTAINER WITH ANIMATED ZOOM */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950">
        <img 
          src={imageSrc} 
          alt={artwork.title} 
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Dense gradient top/bottom overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 opacity-60" />

        {/* Live Auction Pulsing badge */}
        {artwork.status === 'AUCTION' && (
          <div className="absolute left-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 px-3 py-1 text-[9px] font-bold text-rose-400 tracking-wider uppercase animate-pulse">
            <Flame className="h-3 w-3 text-rose-500" />
            <span>Live Bid</span>
          </div>
        )}

        {/* Instant Buy Tag */}
        {artwork.status === 'AVAILABLE' && (
          <div className="absolute left-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[9px] font-bold text-emerald-400 tracking-wider uppercase">
            <Layers className="h-3 w-3 text-emerald-500" />
            <span>Instant</span>
          </div>
        )}

        {/* Wishlist Heart Button */}
        <button 
          onClick={handleWishlistClick}
          disabled={loadingWish}
          className="absolute right-4 top-4 z-10 rounded-full border border-white/5 bg-black/45 backdrop-blur-md p-2.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-400 transition-all active:scale-90"
        >
          <motion.div animate={wish ? { scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.3 }}>
            <Heart className={`h-4.5 w-4.5 ${wish ? 'fill-rose-500 text-rose-500' : ''}`} />
          </motion.div>
        </button>

        {/* Countdown Floating Ticker */}
        {artwork.status === 'AUCTION' && timeLeft && (
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md px-3 py-1 text-[9px] font-mono font-bold text-slate-200 border border-white/5">
            <Clock className="h-3 w-3 text-purple-400" />
            <span>{timeLeft}</span>
          </div>
        )}
      </div>

      {/* 2. CARD METRICS & OVERVIEWS */}
      <div className="p-5 flex flex-col gap-4 relative">
        
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold tracking-widest text-slate-500 uppercase">{artwork.category.name}</span>
            {artwork.size && (
              <span className="text-[8px] font-bold text-slate-400 bg-white/5 border border-white/5 rounded px-1.5 py-0.5">{artwork.size}</span>
            )}
          </div>
          
          <h3 className="font-sans text-base font-extrabold text-white mt-1 group-hover:text-purple-400 transition-colors leading-snug truncate">
            {artwork.title}
          </h3>
          
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">By {artwork.artist.firstName} {artwork.artist.lastName}</p>
        </div>

        {/* Border separator */}
        <div className="h-[1px] bg-white/5 w-full" />

        {/* Bid values / direct prices */}
        <div className="flex items-end justify-between">
          <div>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
              {artwork.status === 'AUCTION' ? 'Highest Bid' : 'Valuation'}
            </span>
            <p className="font-sans text-lg font-extrabold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mt-0.5">
              ₹{Number(artwork.price).toLocaleString('en-IN')}
            </p>
          </div>

          <Link 
            to={`/artwork/${artwork.id}`}
            className="rounded-xl border border-white/5 bg-[#0c0c0e]/80 p-2.5 text-slate-400 hover:border-purple-500/30 hover:text-white transition-all shadow-md group-hover:bg-purple-500/10"
          >
            <ArrowUpRight className="h-4.5 w-4.5" />
          </Link>
        </div>

      </div>

    </motion.div>
  );
}
