import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { artworksAPI } from '../services/api';
import ArtworkCard from '../components/ArtworkCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';

export default function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [artworks, setArtworks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState('createdAt');
  const [direction, setDirection] = useState('desc');

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch Categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const list = await artworksAPI.getCategories();
        setCategories(list);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  // Fetch Artworks on filter/page change
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const filters = {
          page,
          size: 6,
          sortBy,
          direction,
          ...(category && { category }),
          ...(status && { status }),
          ...(minPrice && { minPrice }),
          ...(maxPrice && { maxPrice }),
          ...(search && { search }),
        };

        const data = await artworksAPI.getMarketplace(filters);
        setArtworks(data.content || []);
        setTotalPages(data.totalPages || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [category, status, minPrice, maxPrice, search, page, sortBy, direction]);

  const handleCategorySelect = (catName) => {
    if (category === catName) {
      setCategory('');
      searchParams.delete('category');
    } else {
      setCategory(catName);
      searchParams.set('category', catName);
    }
    setSearchParams(searchParams);
    setPage(0);
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setStatus('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
    setPage(0);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 relative">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0" />
      <div className="ambient-light-cyan top-[40%] right-[-15%] z-0" />

      {/* 1. HEADER SECTION */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between z-10 relative">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
            <Sparkles className="h-3 w-3" />
            Curated Assets
          </span>
          <h1 className="font-sans text-4xl font-extrabold text-white">Art Marketplace</h1>
          <p className="text-slate-400 text-xs">Discover, bid, and trade exclusive contemporary masterworks.</p>
        </div>

        {/* Instasearch bar */}
        <div className="relative flex-1 max-w-md rounded-2xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-3 flex items-center focus-within:border-purple-500/40 transition-all shadow-lg">
          <Search className="h-4.5 w-4.5 text-slate-500 mr-2 shrink-0" />
          <input 
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder="Search by title, artist, or tags..." 
            className="w-full bg-transparent text-xs text-white placeholder-slate-600 outline-none"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-slate-500 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. CATEGORY PILLS HORIZONTAL BAR */}
      <div className="flex flex-wrap gap-2.5 items-center overflow-x-auto pb-2 z-10 relative scrollbar-none">
        <button 
          onClick={() => { setCategory(''); setPage(0); }}
          className={`rounded-full px-5 py-2 text-xs font-bold transition-all border ${!category ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white border-transparent shadow-lg shadow-purple-500/10' : 'border-white/5 bg-[#0c0c0e]/60 text-slate-400 hover:text-white hover:border-white/20'}`}
        >
          All Art
        </button>
        {categories.map((cat) => (
          <button 
            key={cat.id}
            onClick={() => handleCategorySelect(cat.name)}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all border ${category === cat.name ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white border-transparent shadow-lg shadow-purple-500/10' : 'border-white/5 bg-[#0c0c0e]/60 text-slate-400 hover:text-white hover:border-white/20'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* 3. FILTERS UTILITIES BAR */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 z-10 relative">
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 rounded-xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-2.5 text-xs font-bold text-slate-300 hover:border-purple-500/40 hover:text-white transition-all shadow-md"
        >
          <SlidersHorizontal className="h-4 w-4 text-purple-400" />
          <span>Filters Drawer</span>
        </button>

        <div className="flex items-center gap-3">
          <label className="text-[9px] font-bold text-slate-500 tracking-wider">SORT BY</label>
          <select 
            value={`${sortBy}-${direction}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split('-');
              setSortBy(field);
              setDirection(dir);
            }}
            className="rounded-xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-2.5 text-xs font-bold text-slate-300 outline-none focus:border-purple-500/50 shadow-md"
          >
            <option value="createdAt-desc">Newest Listings</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Collapsible Advanced Filters Drawer */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-3xl border border-white/5 bg-[#0c0c0e]/60 p-6 grid grid-cols-1 gap-6 sm:grid-cols-3 z-10 relative shadow-2xl overflow-hidden"
          >
            {/* Status Option */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">Listing Category</label>
              <select 
                value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}
                className="w-full rounded-xl border border-white/5 bg-[#050506] px-3.5 py-3.5 text-xs text-slate-300 outline-none focus:border-purple-500/50"
              >
                <option value="">Any Format</option>
                <option value="AVAILABLE">Buy Now (Direct)</option>
                <option value="AUCTION">Active Auctions</option>
                <option value="SOLD">Sold Out</option>
              </select>
            </div>

            {/* Min Valuation */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">Min Valuation (₹)</label>
              <input 
                type="number" placeholder="0"
                value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(0); }}
                className="w-full rounded-xl border border-white/5 bg-[#050506] px-3.5 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
              />
            </div>

            {/* Max Valuation */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">Max Valuation (₹)</label>
              <div className="flex gap-2">
                <input 
                  type="number" placeholder="100000"
                  value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(0); }}
                  className="w-full rounded-xl border border-white/5 bg-[#050506] px-3.5 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                />
                <button 
                  onClick={handleClearFilters}
                  className="rounded-xl border border-white/5 bg-black/45 px-4.5 text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all shrink-0"
                >
                  Reset
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. CATALOG CARDS GRID */}
      {loading ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="aspect-[3/4] w-full animate-pulse rounded-3xl bg-[#0c0c0e]/80 border border-white/5" />
          ))}
        </div>
      ) : artworks.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <p className="text-sm text-slate-500 font-medium">No masterpieces match your filters.</p>
          <button onClick={handleClearFilters} className="rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 text-xs font-bold text-white shadow-lg">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {artworks.map((art) => (
            <ArtworkCard key={art.id} artwork={art} />
          ))}
        </div>
      )}

      {/* 5. PAGINATION SPAN */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-12 border-t border-white/5 z-10 relative">
          <button 
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="rounded-xl border border-white/5 bg-[#0c0c0e]/60 p-2.5 text-slate-400 hover:text-white disabled:opacity-20 transition-all shadow-md"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>
          
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Page {page + 1} of {totalPages}</span>

          <button 
            disabled={page === totalPages - 1}
            onClick={() => setPage(page + 1)}
            className="rounded-xl border border-white/5 bg-[#0c0c0e]/60 p-2.5 text-slate-400 hover:text-white disabled:opacity-20 transition-all shadow-md"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>
        </div>
      )}

    </div>
  );
}
