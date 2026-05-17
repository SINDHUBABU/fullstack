import React, { useContext, useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { artworksAPI, paymentAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, CreditCard, QrCode, Loader2, Sparkles, Printer, ArrowLeft } from 'lucide-react';

export default function Payment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, setBalance } = useContext(AuthContext);

  const artworkId = searchParams.get('artworkId');
  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [paymentMethod, setPaymentMethod] = useState('CARD'); // CARD or UPI
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');

  // Processing states
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    if (!artworkId) return;
    const fetchArtwork = async () => {
      try {
        const art = await artworksAPI.getById(artworkId);
        setArtwork(art);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchArtwork();
  }, [artworkId]);

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!user || !artwork) return;

    setProcessing(true);
    
    // Simulate payment loading delay (premium feel)
    setTimeout(async () => {
      try {
        const order = await paymentAPI.placeDirectOrder(artwork.id, "Simulated Digital Collector Vault");
        const checkoutPayload = {
          orderId: order.id,
          paymentMethod,
          cardNumber: paymentMethod === 'CARD' ? cardNumber : null,
          upiId: paymentMethod === 'UPI' ? upiId : null,
        };

        const tx = await paymentAPI.checkout(checkoutPayload);
        setInvoice(tx);
        setCompleted(true);

        // Update context balance
        const remainingBal = Number(user.balance) - Number(artwork.price);
        setBalance(remainingBal);
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || "Payment transaction processing failed.");
      } finally {
        setProcessing(false);
      }
    }, 3000);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-32 text-center animate-pulse space-y-4">
        <div className="h-6 w-1/3 bg-zinc-900 rounded-xl mx-auto" />
        <div className="h-40 w-full bg-zinc-900 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8 relative">
      
      {/* Processing Loader Backdrop */}
      <AnimatePresence>
        {processing && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070708]/90 backdrop-blur-md space-y-4"
          >
            <Loader2 className="h-10 w-10 text-purple-500 animate-spin" />
            <p className="text-xs font-bold text-slate-300 uppercase tracking-widest animate-pulse">Securing Escrow Settlement...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0" />

      {/* Header back button */}
      {!completed && (
        <button 
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white z-10 relative"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Details</span>
        </button>
      )}

      {/* 2. LAYOUT MAIN BODY */}
      <AnimatePresence mode="wait">
        {!completed ? (
          <motion.div 
            key="checkout-form"
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-2 z-10 relative"
          >
            {/* Left Side: Order summary details */}
            <div className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 flex flex-col gap-6 shadow-2xl">
              <div>
                <span className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">Order Summary</span>
                <h2 className="font-sans text-xl font-extrabold text-white mt-1">Acquiring Masterwork</h2>
              </div>

              {/* Artwork summary card */}
              <div className="flex gap-4 items-center">
                <img 
                  src={artwork.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300"} 
                  alt={artwork.title} 
                  className="h-16 w-16 rounded-xl border border-white/5 object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-extrabold text-white truncate">{artwork.title}</h4>
                  <p className="text-[10px] text-slate-500 font-semibold mt-0.5">By {artwork.artist.firstName} {artwork.artist.lastName}</p>
                </div>
              </div>

              <div className="h-[1px] bg-white/5 w-full" />

              {/* Billing sums */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Artwork Valuation</span>
                  <span>₹{Number(artwork.price).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Escrow Platform Fee</span>
                  <span>₹0.00</span>
                </div>
                <div className="h-[1px] bg-white/5 w-full pt-1" />
                <div className="flex justify-between items-end">
                  <span className="text-xs font-bold text-slate-300">Total Settlement Sum</span>
                  <span className="font-sans text-lg font-extrabold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">₹{Number(artwork.price).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Right Side: Stripe-like Payment form */}
            <form onSubmit={handleCheckoutSubmit} className="rounded-3xl border border-white/5 bg-[#0c0c0e]/80 p-6 flex flex-col gap-6 shadow-2xl">
              
              {/* Payment Tab selectors */}
              <div className="grid grid-cols-2 gap-2 border border-white/5 bg-[#050506] p-1 rounded-2xl">
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('CARD')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-bold transition-all ${paymentMethod === 'CARD' ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white' : 'text-slate-500 hover:text-white'}`}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Credit Card</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-bold transition-all ${paymentMethod === 'UPI' ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white' : 'text-slate-500 hover:text-white'}`}
                >
                  <QrCode className="h-4 w-4" />
                  <span>UPI Wallet</span>
                </button>
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                {paymentMethod === 'CARD' ? (
                  <motion.div 
                    key="card-form"
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 tracking-wider">CARDHOLDER CARD NUMBER</label>
                      <input 
                        type="text" required placeholder="4242 4242 4242 4242"
                        value={cardNumber} onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 tracking-wider">EXPIRY DATE</label>
                        <input 
                          type="text" required placeholder="MM/YY"
                          value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 tracking-wider">CVC CODE</label>
                        <input 
                          type="password" required placeholder="***" maxLength={3}
                          value={cardCvv} onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                        />
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="upi-form"
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                    className="space-y-4 flex flex-col items-center gap-4 py-2"
                  >
                    {/* Simulated QR Code box */}
                    <div className="rounded-2xl border border-white/5 bg-[#050506] p-4 flex flex-col items-center gap-3">
                      <QrCode className="h-32 w-32 text-purple-400" />
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Scan QR with UPI Client</span>
                    </div>

                    <div className="w-full space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 tracking-wider">OR ENTER UPI VPA ID</label>
                      <input 
                        type="text" required placeholder="collector@okaxis"
                        value={upiId} onChange={(e) => setUpiId(e.target.value)}
                        className="w-full rounded-xl border border-white/5 bg-[#050506] px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50 text-center"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <button 
                type="submit"
                className="w-full inline-flex justify-center items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-4.5 text-xs font-bold text-white shadow-xl shadow-purple-500/10 hover:shadow-cyan-500/25 transition-all"
              >
                <ShieldCheck className="h-4.5 w-4.5" />
                <span>Confirm settlement transaction</span>
              </button>

            </form>
          </motion.div>
        ) : (
          /* SUCCESS STATE: PRINTABLE MONOSPACE BILLING INVOICE */
          <motion.div 
            key="invoice-panel"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto space-y-6 z-10 relative"
          >
            <div className="text-center space-y-2">
              <div className="inline-flex rounded-full bg-emerald-500/10 border border-emerald-500/20 p-3 text-emerald-400 mx-auto animate-bounce">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h2 className="font-sans text-2xl font-extrabold text-white">Settlement Verified</h2>
              <p className="text-slate-500 text-xs">Programmatic virtual wallet transfer completed successfully.</p>
            </div>

            {/* MONOSPACE BILL SLIP */}
            <div id="printable-area" className="rounded-3xl border border-dashed border-white/15 bg-[#0c0c0e] p-8 space-y-6 shadow-2xl font-mono text-[11px] text-slate-400 leading-normal">
              
              <div className="text-center border-b border-dashed border-white/10 pb-4 space-y-1.5">
                <span className="font-sans text-sm font-extrabold text-white tracking-wider uppercase">ARTVERSE ESCROW LEDGER</span>
                <p className="text-[10px] text-slate-500">TRANSACTION VOUCHER &bull; VERIFIED SECURE</p>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span>TRANSACTION ID:</span>
                  <span className="text-white font-bold">TX-{invoice?.id || '9876543'}</span>
                </div>
                <div className="flex justify-between">
                  <span>ORDER TRACKING:</span>
                  <span className="text-white font-bold">ORD-{invoice?.order?.id || '12345'}</span>
                </div>
                <div className="flex justify-between">
                  <span>CREATOR ARTIST:</span>
                  <span className="text-white font-bold">@{artwork?.artist?.username || 'artist'}</span>
                </div>
                <div className="flex justify-between">
                  <span>COLLECTOR ACCT:</span>
                  <span className="text-white font-bold">@{user?.username}</span>
                </div>
                <div className="flex justify-between">
                  <span>VALUATION PRICE:</span>
                  <span className="text-white font-bold">₹{Number(artwork?.price).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>SETTLED VIA:</span>
                  <span className="text-purple-400 font-bold">{paymentMethod}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-white/10 pt-4 text-center space-y-1">
                <span className="text-white font-bold text-xs uppercase">TOTAL DEBIT: ₹{Number(artwork?.price).toLocaleString('en-IN')}</span>
                <p className="text-[9px] text-slate-500">VIRTUAL WALLET LEDGER DEPOSIT REFLECTED INSTANTLY.</p>
              </div>

            </div>

            {/* Print trigger buttons */}
            <div className="flex gap-3">
              <button 
                onClick={handlePrintInvoice}
                className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-2xl border border-white/5 bg-[#0c0c0e]/60 py-3.5 text-xs font-bold text-slate-300 hover:text-white transition-all shadow-md"
              >
                <Printer className="h-4.5 w-4.5 text-purple-400" />
                <span>Print Bill Slip</span>
              </button>
              <button 
                onClick={() => navigate('/marketplace')}
                className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-3.5 text-xs font-bold text-white shadow-lg"
              >
                <span>Continue Browsing</span>
              </button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
