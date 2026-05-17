import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import ArtworkDetails from './pages/ArtworkDetails';
import AuctionPage from './pages/AuctionPage';
import Payment from './pages/Payment';
import Chat from './pages/Chat';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="flex min-h-screen flex-col bg-[#0B0B0C]">
            <Navbar />
            
            {/* Main Application Routes */}
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/artwork/:id" element={<ArtworkDetails />} />
                <Route path="/auctions" element={<AuctionPage />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}
