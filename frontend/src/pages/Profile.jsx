import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { artworksAPI, cartAPI, wishlistAPI, paymentAPI } from '../services/api';
import ArtworkCard from '../components/ArtworkCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, Plus, Heart, List, History, User as UserIcon, Coins, Layers, ArrowUpRight } from 'lucide-react';

export default function Profile() {
  const { user, setBalance } = useContext(AuthContext);

  // Dashboard Sub-navigation tabs: WALLET, UPLOAD, MY_UPLOADS, ORDERS, WISHLIST
  const [activeTab, setActiveTab] = useState('WALLET');

  // State caches
  const [myArtworks, setMyArtworks] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);

  // Upload Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [size, setSize] = useState('');
  const [categoryId, setCategoryId] = useState(1);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');

  // Wallet Deposit fields
  const [depositAmount, setDepositAmount] = useState('');
  const [depositSuccess, setDepositSuccess] = useState('');

  // Categories cache
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (!user) return;
    const fetchUserData = async () => {
      try {
        const cats = await artworksAPI.getCategories();
        setCategories(cats);

        // Fetch my uploaded artworks
        const list = await artworksAPI.getMarketplace({ page: 0, size: 50 });
        const owned = list.content.filter(a => a.artist.id === user.id);
        setMyArtworks(owned);

        // Fetch wishlist
        const wish = await wishlistAPI.get();
        setWishlist(wish);

        // Fetch order history log
        setOrders([]);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUserData();
  }, [user]);

  const handleWalletDeposit = async (e) => {
    e.preventDefault();
    const numericAmount = Number(depositAmount);
    if (isNaN(numericAmount) || numericAmount <= 0) return;

    // Simulate instant secure deposit
    const updatedBal = Number(user.balance) + numericAmount;
    setBalance(updatedBal);
    setDepositSuccess(`Secured! Deposit of ₹${numericAmount.toLocaleString('en-IN')} verified and reflected.`);
    setDepositAmount('');
    setTimeout(() => setDepositSuccess(''), 5000);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Generate local preview instantly
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Trigger instant upload to backend
    setUploadingImage(true);
    try {
      const data = await artworksAPI.uploadImage(file);
      setImageUrl(data.url);
    } catch (err) {
      console.error(err);
      alert("Failed to upload image to server.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleArtworkUpload = async (e) => {
    e.preventDefault();
    if (!title || !description || !price || !imageUrl || !size) {
      alert("Please upload a file and wait for it to finish processing.");
      return;
    }

    const payload = {
      title,
      description,
      price: Number(price),
      categoryId: Number(categoryId),
      imageUrls: [imageUrl],
      size
    };

    try {
      const art = await artworksAPI.upload(payload);
      setMyArtworks([art, ...myArtworks]);
      setUploadSuccess(`Succesfully created! Artwork "${title}" has been uploaded and queued for admin validation.`);
      
      // Clear form
      setTitle('');
      setDescription('');
      setPrice('');
      setSize('');
      setImageUrl('');
      setImagePreview('');
      setTimeout(() => setUploadSuccess(''), 5000);
    } catch (err) {
      console.error(err);
      alert("Failed to submit artwork. Please verify categories exist.");
    }
  };

  const handleWishlistToggle = (removedId) => {
    setWishlist(prev => prev.filter(a => a.id !== removedId));
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-slate-500">Sign in to view your dashboard profile.</p>
      </div>
    );
  }

  const sidebarItems = [
    { id: 'WALLET', label: 'Wallet & Overview', icon: <Wallet className="h-4.5 w-4.5" /> },
    { id: 'UPLOAD', label: 'Upload New Artwork', icon: <Plus className="h-4.5 w-4.5" /> },
    { id: 'MY_UPLOADS', label: 'My Uploads Catalog', icon: <List className="h-4.5 w-4.5" /> },
    { id: 'WISHLIST', label: 'Bookmark Wishlist', icon: <Heart className="h-4.5 w-4.5" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 relative">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0" />
      <div className="ambient-light-cyan top-[30%] right-[-15%] z-0" />

      {/* Header */}
      <div className="space-y-1 z-10 relative">
        <h1 className="font-sans text-3xl font-extrabold text-white tracking-tight">Collector Space Dashboard</h1>
        <p className="text-slate-400 text-xs">Coordinate your personal virtual currency wallet, custom artwork uploads, and wishlist bookmarks.</p>
      </div>

      {/* 2. DUAL PANEL VIEWPORT */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 items-start z-10 relative">
        
        {/* Left Side Sidebar Navigation */}
        <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-4 space-y-2 shadow-2xl">
          <div className="px-3.5 py-2.5 border-b border-white/5 mb-2">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Dashboard Panel</span>
          </div>

          {sidebarItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-xs font-bold transition-all text-left ${activeTab === item.id ? 'bg-gradient-to-r from-purple-650/30 to-cyan-950/20 border border-purple-500/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Right Side Workspaces content */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: WALLET & OVERVIEW */}
            {activeTab === 'WALLET' && (
              <motion.div 
                key="wallet-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Stats cards Grid */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Balance Widget */}
                  <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 flex flex-col gap-3 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Virtual Balance (INR)</span>
                      <Coins className="h-5 w-5 text-yellow-500 animate-pulse" />
                    </div>
                    <p className="font-sans text-3xl font-extrabold text-white">₹ {Number(user.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                    <span className="text-[9px] text-slate-500">Programmatic simulation wallet balance in Indian Rupees</span>
                  </div>

                  {/* Seed Account Summary widget */}
                  <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 flex flex-col gap-3 shadow-2xl">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Account Credentials</span>
                      <UserIcon className="h-5 w-5 text-purple-400" />
                    </div>
                    <h4 className="text-xs font-bold text-white leading-snug">@{user.username}</h4>
                    <p className="text-[9px] text-slate-500 font-semibold">{user.firstName} {user.lastName} &bull; {user.email}</p>
                  </div>
                </div>

                {/* Simulated Deposit forms */}
                <form onSubmit={handleWalletDeposit} className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-6 shadow-2xl">
                  <div>
                    <h3 className="font-sans text-lg font-bold text-white">Deposit Virtual Funds</h3>
                    <p className="text-slate-400 text-xs mt-0.5">Top up your platform wallet instantly in Indian Rupees to prepare for competitive live auctions.</p>
                  </div>

                  <AnimatePresence>
                    {depositSuccess && (
                      <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs font-bold text-emerald-400 flex items-center gap-2">
                        <Coins className="h-4.5 w-4.5" />
                        <span>{depositSuccess}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex gap-2.5">
                    <div className="relative flex-1 rounded-2xl border border-white/5 bg-[#050506] px-4 py-3.5 flex items-center focus-within:border-purple-500/50">
                      <span className="text-slate-600 font-bold text-xs mr-1">₹</span>
                      <input 
                        type="number" required min="1"
                        value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder="Enter simulated deposit amount in ₹ (e.g. 50000)"
                        className="w-full bg-transparent text-xs text-white placeholder-slate-700 outline-none"
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      className="rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 text-xs font-bold text-white shadow-lg shrink-0"
                    >
                      Instant Deposit
                    </button>
                  </div>
                </form>

              </motion.div>
            )}

            {/* TAB 2: UPLOAD ARTWORK FORM */}
            {activeTab === 'UPLOAD' && (
              <motion.form 
                key="upload-tab"
                onSubmit={handleArtworkUpload}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 space-y-6 shadow-2xl"
              >
                <div>
                  <h3 className="font-sans text-lg font-bold text-white">Register Contemporary Artwork</h3>
                  <p className="text-slate-400 text-xs mt-0.5">Submit cover coordinates, artwork size dimensions, and pricing parameters for validation review.</p>
                </div>

                <AnimatePresence>
                  {uploadSuccess && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs font-bold text-emerald-400 flex items-center gap-2">
                      <Layers className="h-4.5 w-4.5" />
                      <span>{uploadSuccess}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 tracking-wider">ARTWORK TITLE</label>
                    <input 
                      type="text" required placeholder="e.g. Celestial Harmony"
                      value={title} onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 tracking-wider">TYPE OF ART (CATEGORY)</label>
                    <select 
                      value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-slate-300 outline-none focus:border-purple-500/50"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 tracking-wider">VALUATION SUM (₹)</label>
                    <input 
                      type="number" required placeholder="e.g. 15000"
                      value={price} onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 tracking-wider">SIZE DESCRIPTION</label>
                    <input 
                      type="text" required placeholder="e.g. 24 x 36 inches"
                      value={size} onChange={(e) => setSize(e.target.value)}
                      className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 tracking-wider">ARTWORK IMAGE (FROM YOUR DEVICE)</label>
                    <div className="relative rounded-xl border border-white/5 bg-[#050506] px-4 py-3 flex flex-col items-center justify-center min-h-[96px] hover:border-purple-500/50 transition-all cursor-pointer">
                      <input 
                        type="file" accept="image/*" required={!imageUrl}
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      {uploadingImage ? (
                        <span className="text-xs font-semibold text-purple-400 animate-pulse">Uploading to server...</span>
                      ) : imagePreview ? (
                        <div className="flex items-center gap-3 w-full z-20">
                          <img src={imagePreview} alt="Preview" className="h-14 w-14 rounded-lg object-cover border border-white/10" />
                          <div className="flex-1 min-w-0 text-left">
                            <p className="text-[10px] font-bold text-emerald-400">✓ Image Uploaded Successfully</p>
                            <p className="text-[8px] text-slate-500 truncate">Ready to submit coordinates</p>
                          </div>
                          <span className="text-[9px] font-bold text-purple-400 hover:underline">Change File</span>
                        </div>
                      ) : (
                        <div className="text-center space-y-1">
                          <p className="text-xs font-bold text-slate-400">Click to Select Image File</p>
                          <p className="text-[9px] text-slate-650">PNG, JPG, or WEBP from local device</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-500 tracking-wider">CREATOR DESCRIPTION CRITIQUE</label>
                  <textarea 
                    rows="4" required placeholder="Describe technical patterns, colors, medium, and emotional aesthetics..."
                    value={description} onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full inline-flex justify-center items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-4 text-xs font-bold text-white shadow-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Submit Upload coordinates</span>
                </button>
              </motion.form>
            )}

            {/* TAB 3: MY UPLOADS */}
            {activeTab === 'MY_UPLOADS' && (
              <motion.div 
                key="uploads-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="border-b border-white/5 pb-2">
                  <h3 className="font-sans text-lg font-bold text-white">My Creative Catalog</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Your submitted masterpieces and approval review coordinates.</p>
                </div>

                {myArtworks.length === 0 ? (
                  <p className="text-xs text-slate-600 italic py-12 text-center">You haven't submitted any artworks yet.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {myArtworks.map((art) => (
                      <div key={art.id} className="premium-card rounded-2xl p-4 flex gap-4 items-center">
                        <img 
                          src={art.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300"} 
                          alt={art.title} 
                          className="h-16 w-16 rounded-xl border border-white/5 object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{art.title}</h4>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Size: {art.size || 'N/A'}</p>
                          <span className={`inline-block text-[8px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${art.approved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                            {art.approved ? 'APPROVED' : 'PENDING REVIEW'}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-purple-400">₹{Number(art.price).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 4: WISHLIST BOOKMARKS */}
            {activeTab === 'WISHLIST' && (
              <motion.div 
                key="wishlist-tab"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="border-b border-white/5 pb-2">
                  <h3 className="font-sans text-lg font-bold text-white">Bookmarked Wishlist</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Artworks you bookmark are listed here for active tracking.</p>
                </div>

                {wishlist.length === 0 ? (
                  <p className="text-xs text-slate-600 italic py-12 text-center">Your wishlist is currently empty.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {wishlist.map((art) => (
                      <ArtworkCard key={art.id} artwork={art} isWishlisted={true} onWishlistToggle={handleWishlistToggle} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
