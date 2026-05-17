import React, { useContext, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { artworksAPI, auctionsAPI, paymentAPI, chatAPI } from '../services/api';
import ArtworkCard from '../components/ArtworkCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Clock, Heart, Award, ShieldAlert, Star, Send, Wallet, ShoppingCart, MessageSquare, AlertCircle } from 'lucide-react';

export default function ArtworkDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setBalance } = useContext(AuthContext);
  const { addListener, removeListener, subscribeToAuction, unsubscribeFromAuction } = useContext(SocketContext);

  const [artwork, setArtwork] = useState(null);
  const [auction, setAuction] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Bidding & Order States
  const [bidAmount, setBidAmount] = useState('');
  const [biddingError, setBiddingError] = useState('');
  const [biddingSuccess, setBiddingSuccess] = useState('');
  const [submittingBid, setSubmittingBid] = useState(false);

  // Timer Countdown
  const [timeLeft, setTimeLeft] = useState('');

  // Fetch Page Data
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const art = await artworksAPI.getById(id);
        setArtwork(art);

        const recs = await artworksAPI.getRecommendations(id);
        setRecommendations(recs.slice(0, 3));

        const revs = await artworksAPI.getReviews(id);
        setReviews(revs);

        if (art.status === 'AUCTION') {
          const aucList = await auctionsAPI.getAuctions();
          const activeAuc = aucList.find(a => a.artwork.id === Number(id));
          if (activeAuc) {
            setAuction(activeAuc);
            subscribeToAuction(activeAuc.id);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();

    return () => {
      if (auction) {
        unsubscribeFromAuction(auction.id);
      }
    };
  }, [id, subscribeToAuction, unsubscribeFromAuction]);

  // Live WebSocket Bid updates
  useEffect(() => {
    const handleBidUpdate = (payload) => {
      if (auction && payload.auctionId === auction.id) {
        setAuction(prev => ({
          ...prev,
          currentBid: payload.newBidAmount,
          bids: [{ amount: payload.newBidAmount, bidderName: payload.bidderName, createdAt: new Date() }, ...(prev?.bids || [])]
        }));
        setArtwork(prev => ({ ...prev, price: payload.newBidAmount }));
        setBiddingSuccess(`A higher bid of ₹${Number(payload.newBidAmount).toLocaleString('en-IN')} was placed by @${payload.bidderName}!`);
        setTimeout(() => setBiddingSuccess(''), 5000);
      }
    };

    addListener('BID_UPDATE', handleBidUpdate);
    return () => removeListener('BID_UPDATE', handleBidUpdate);
  }, [auction, addListener, removeListener]);

  // Handle Auction count downs
  useEffect(() => {
    if (!artwork || artwork.status !== 'AUCTION') return;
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

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!auction) return;

    setBiddingError('');
    setBiddingSuccess('');
    setSubmittingBid(true);

    const numericAmount = Number(bidAmount);
    if (isNaN(numericAmount) || numericAmount <= auction.currentBid) {
      setBiddingError(`Bid must be greater than ₹${Number(auction.currentBid).toLocaleString('en-IN')}`);
      setSubmittingBid(false);
      return;
    }

    if (Number(user.balance) < numericAmount) {
      setBiddingError(`Insufficient wallet balance. You need ₹${(numericAmount - Number(user.balance)).toLocaleString('en-IN')} more!`);
      setSubmittingBid(false);
      return;
    }

    try {
      const updated = await auctionsAPI.placeBid(auction.id, numericAmount);
      setAuction(prev => ({
        ...prev,
        currentBid: updated.currentBid,
        bids: [{ amount: updated.currentBid, bidderName: user.username, createdAt: new Date() }, ...(prev?.bids || [])]
      }));
      setArtwork(prev => ({ ...prev, price: updated.currentBid }));
      setBiddingSuccess(`Congratulations! Your bid of ₹${numericAmount.toLocaleString('en-IN')} was successfully placed.`);
      setBidAmount('');
      
      // Update global context wallet balance
      const newBal = Number(user.balance) - numericAmount;
      setBalance(newBal);
    } catch (err) {
      setBiddingError(err.response?.data?.message || "Failed to place bid. Please try again.");
    } finally {
      setSubmittingBid(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user) { navigate('/login'); return; }
    if (Number(user.balance) < Number(artwork.price)) {
      setBiddingError(`Insufficient wallet balance. Valuation: ₹${Number(artwork.price).toLocaleString('en-IN')}.`);
      return;
    }
    navigate(`/payment?artworkId=${artwork.id}&type=direct`);
  };

  const handleStartChat = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      await chatAPI.sendMessage(artwork.artist.id, `Hello, I am interested in your artwork: "${artwork.title}"`);
      navigate('/chat');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const newRev = await artworksAPI.addReview(artwork.id, { rating, comment });
      setReviews([newRev, ...reviews]);
      setComment('');
      setRating(5);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 space-y-8 animate-pulse">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-3xl bg-zinc-900 border border-white/5" />
          <div className="space-y-6">
            <div className="h-10 w-2/3 bg-zinc-900 rounded-xl" />
            <div className="h-6 w-1/3 bg-zinc-900 rounded-xl" />
            <div className="h-24 w-full bg-zinc-900 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!artwork) {
    return (
      <div className="py-24 text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-rose-500 mx-auto" />
        <p className="text-sm text-slate-500">Artwork not found.</p>
        <Link to="/marketplace" className="rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-2.5 text-xs font-bold text-white shadow-lg">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const imageSrc = artwork.images && artwork.images.length > 0 
    ? artwork.images[0].imageUrl 
    : "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80";

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0" />
      <div className="ambient-light-cyan top-[30%] right-[-15%] z-0" />

      {/* 1. PRIMARY GRID SECTION */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 z-10 relative items-start">
        
        {/* Left Side: Dynamic Scaling Image Box */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-zinc-950 border border-white/5 shadow-2xl group glow-purple"
        >
          <img 
            src={imageSrc} 
            alt={artwork.title} 
            className="h-full w-full object-cover group-hover:scale-102 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
        </motion.div>

        {/* Right Side: Bid board & pricing details */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-3.5 py-1 text-[10px] font-bold text-purple-400 uppercase tracking-widest">{artwork.category.name}</span>
              {artwork.status === 'AUCTION' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/20 px-3.5 py-1 text-[10px] font-bold text-rose-400 uppercase tracking-wider animate-pulse">
                  <Flame className="h-3 w-3 text-rose-500" />
                  <span>Live Bidding Active</span>
                </span>
              )}
            </div>

            <h1 className="font-sans text-3xl font-extrabold text-white sm:text-4xl md:text-5xl leading-tight tracking-tight">
              {artwork.title}
            </h1>
            
            <p className="text-sm font-bold text-slate-400 mt-1">
              Created by <span className="text-purple-400">@{artwork.artist.username}</span> ({artwork.artist.firstName} {artwork.artist.lastName})
            </p>
          </div>

          <p className="text-slate-400 text-xs leading-relaxed leading-normal">{artwork.description}</p>

          {/* Specifications List */}
          <div className="rounded-2xl border border-white/5 bg-[#050506]/80 p-4.5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Art Type / Category</span>
              <span className="text-white font-bold">{artwork.category.name}</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2.5">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Dimensions / Size</span>
              <span className="text-purple-400 font-extrabold font-mono text-[11px]">{artwork.size || 'Custom Canvas Size'}</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2.5">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Artist Handle</span>
              <span className="text-cyan-400 font-bold text-[11px]">@{artwork.artist.username}</span>
            </div>
          </div>

          {/* Pricing board */}
          <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-6 shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  {artwork.status === 'AUCTION' ? 'Current Escrow High Bid' : 'Direct Valuation Price'}
                </span>
                <p className="font-sans text-3xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent mt-1">
                  ₹{Number(artwork.price).toLocaleString('en-IN')}
                </p>
              </div>

              {artwork.status === 'AUCTION' && timeLeft && (
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Time Remaining</span>
                  <div className="flex items-center gap-1.5 text-rose-400 font-mono text-base font-bold uppercase mt-1">
                    <Clock className="h-4.5 w-4.5" />
                    <span>{timeLeft}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Error/Success Feedbacks */}
            <AnimatePresence>
              {biddingError && (
                <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs font-bold text-rose-400">
                  <ShieldAlert className="h-4.5 w-4.5" />
                  <span>{biddingError}</span>
                </motion.div>
              )}
              {biddingSuccess && (
                <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs font-bold text-emerald-400">
                  <Award className="h-4.5 w-4.5" />
                  <span>{biddingSuccess}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form actions */}
            {artwork.status === 'AUCTION' ? (
              <form onSubmit={handlePlaceBid} className="space-y-4">
                <div className="flex gap-2.5">
                  <div className="relative flex-1 rounded-2xl border border-white/5 bg-[#050506] px-4 py-3.5 flex items-center focus-within:border-purple-500/40">
                    <span className="text-slate-600 font-bold text-xs mr-1">₹</span>
                    <input 
                      type="number" 
                      step="0.01"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={`Enter ₹${(Number(artwork.price) + 500).toLocaleString('en-IN')} or more`}
                      className="w-full bg-transparent text-xs text-white placeholder-slate-700 outline-none"
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    disabled={submittingBid || timeLeft === 'Ended'}
                    className="rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 text-xs font-bold text-white shadow-lg shadow-purple-500/15 disabled:opacity-30 shrink-0"
                  >
                    {submittingBid ? 'Validating...' : 'Place Secure Bid'}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">Virtual balance will be debited from wallet and held securely in escrow.</p>
              </form>
            ) : artwork.status === 'AVAILABLE' ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={handleBuyNow}
                  className="flex-1 inline-flex justify-center items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-4 text-xs font-bold text-white shadow-lg shadow-purple-500/10 hover:shadow-cyan-500/20 transition-all"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Acquire Masterpiece</span>
                </button>
                
                <button 
                  onClick={handleStartChat}
                  className="rounded-2xl border border-white/5 bg-[#0c0c0e]/60 px-6 py-4 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="h-4 w-4 text-purple-400" />
                  <span>Chat with Artist</span>
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-zinc-950 border border-white/5 p-4 text-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Masterpiece Sold Out</span>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* 2. REVIEWS & RATINGS BOARD */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 z-10 relative border-t border-white/5 pt-16">
        
        {/* Rating stars review generator form */}
        <div className="space-y-4">
          <h2 className="font-sans text-xl font-extrabold text-white">Collector Feedback</h2>
          <p className="text-slate-400 text-xs leading-relaxed leading-normal">Submit authenticated platform ratings and critiques directly visible to collectors.</p>

          <form onSubmit={handleAddReview} className="glass-panel rounded-3xl p-6 border border-white/5 space-y-4">
            
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 tracking-wider">RATING SCORE</label>
              <div className="flex gap-1.5 items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} type="button"
                    onClick={() => setRating(star)}
                    className="text-slate-600 hover:text-yellow-500 transition-colors"
                  >
                    <Star className={`h-5 w-5 ${star <= rating ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-500 tracking-wider">CRITIQUE DETAILS</label>
              <textarea 
                rows="3"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your technical or emotional perspective on this art..."
                className="w-full rounded-xl border border-white/5 bg-[#050506] px-3.5 py-3 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
              />
            </div>

            <button 
              type="submit"
              disabled={submittingReview}
              className="w-full inline-flex justify-center items-center gap-1.5 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-3 text-xs font-bold text-white shadow-lg"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit Critique</span>
            </button>

          </form>
        </div>

        {/* Reviews Feed list */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-sans text-lg font-bold text-white tracking-tight">Recent Critiques ({reviews.length})</h3>

          <div className="space-y-3.5 max-h-96 overflow-y-auto pr-2">
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-600 italic py-12 text-center">No critiques submitted yet.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-white/5 bg-[#0c0c0e]/40 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300">@{rev.reviewer.username}</span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`h-3 w-3 ${s <= rev.rating ? 'fill-yellow-500 text-yellow-500' : 'text-slate-700'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-normal leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 3. RECOMMENDATIONS CAROUSEL */}
      {recommendations.length > 0 && (
        <div className="space-y-8 border-t border-white/5 pt-16 z-10 relative">
          <div>
            <h2 className="font-sans text-2xl font-extrabold text-white">Recommended For You</h2>
            <p className="text-slate-400 text-xs mt-1">Based on matching contemporary category attributes and price matrices.</p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((rec) => (
              <ArtworkCard key={rec.id} artwork={rec} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
