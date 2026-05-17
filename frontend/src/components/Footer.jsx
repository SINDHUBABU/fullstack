import React from 'react';
import { Palette, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-brand-border bg-brand-darker py-12 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white">
              <Palette className="h-7 w-7 text-brand-gold" />
              <span>Art<span className="text-brand-gold">Verse</span></span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              ArtVerse is a premium modern marketplace dedicated to connecting visionary contemporary artists with passionate collectors worldwide via secure direct purchases and live, audited bidding auctions.
            </p>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-wider mb-4">MARKETPLACE</h3>
            <ul className="space-y-2 text-xs">
              <li><a href="/marketplace" className="hover:text-brand-gold transition-colors">Browse Artworks</a></li>
              <li><a href="/auctions" className="hover:text-brand-gold transition-colors">Live Auctions</a></li>
              <li><a href="/marketplace?category=Paintings" className="hover:text-brand-gold transition-colors">Traditional Paintings</a></li>
              <li><a href="/marketplace?category=Digital Art" className="hover:text-brand-gold transition-colors">Digital &amp; Concept Art</a></li>
            </ul>
          </div>

          {/* Platform Info */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-wider mb-4">PLATFORM</h3>
            <ul className="space-y-2 text-xs">
              <li><a href="/login" className="hover:text-brand-gold transition-colors">Join as Artist</a></li>
              <li><a href="/register" className="hover:text-brand-gold transition-colors">Collector Account</a></li>
              <li><a href="/profile" className="hover:text-brand-gold transition-colors">Digital Wallet Support</a></li>
              <li><a href="/" className="hover:text-brand-gold transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wider">CONNECT WITH US</h3>
            <div className="flex items-center gap-4">
              <a href="#" className="rounded-full border border-brand-border p-2 text-slate-500 hover:border-brand-gold hover:text-white transition-all">
                <Globe className="h-4 w-4" />
              </a>
              {/* Custom Twitter (X) SVG */}
              <a href="#" className="rounded-full border border-brand-border p-2 text-slate-500 hover:border-brand-gold hover:text-white transition-all" aria-label="Twitter">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              {/* Custom Instagram SVG */}
              <a href="#" className="rounded-full border border-brand-border p-2 text-slate-500 hover:border-brand-gold hover:text-white transition-all" aria-label="Instagram">
                <svg className="h-4 w-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              {/* Custom GitHub SVG */}
              <a href="#" className="rounded-full border border-brand-border p-2 text-slate-500 hover:border-brand-gold hover:text-white transition-all" aria-label="GitHub">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                </svg>
              </a>
            </div>
            <p className="text-[10px] text-slate-600">&copy; {new Date().getFullYear()} ArtVerse Inc. All rights reserved.</p>
          </div>

        </div>
      </div>
    </footer>
  );
}
