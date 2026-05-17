import React, { useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { chatAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, ShieldAlert, Sparkles, LogIn, Award } from 'lucide-react';

export default function Chat() {
  const { user } = useContext(AuthContext);
  const { addListener, removeListener } = useContext(SocketContext);

  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const messagesEndRef = useRef(null);

  // Scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load Contacts
  useEffect(() => {
    if (!user) return;
    const fetchContacts = async () => {
      try {
        const list = await chatAPI.getContacts();
        setContacts(list);
        if (list.length > 0) {
          setActiveContact(list[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingContacts(false);
      }
    };
    fetchContacts();
  }, [user]);

  // Load Chat History when contact changes
  useEffect(() => {
    if (!user || !activeContact) return;
    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const history = await chatAPI.getHistory(activeContact.id);
        setMessages(history);
        setTimeout(scrollToBottom, 100);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
  }, [user, activeContact]);

  // WebSocket Live chat listeners
  useEffect(() => {
    if (!user) return;
    const handleIncomingMessage = (payload) => {
      // If message is from current active conversation
      if (activeContact && (payload.senderId === activeContact.id || payload.receiverId === activeContact.id)) {
        setMessages(prev => [...prev, {
          id: payload.id || Math.random(),
          sender: { id: payload.senderId, username: payload.senderUsername },
          receiver: { id: payload.receiverId },
          message: payload.message,
          createdAt: payload.createdAt || new Date()
        }]);
        setTimeout(scrollToBottom, 100);
      }

      // Refresh contact list to show new unread tags / sorting
      chatAPI.getContacts().then(setContacts).catch(console.error);
    };

    addListener('CHAT_MESSAGE', handleIncomingMessage);
    return () => removeListener('CHAT_MESSAGE', handleIncomingMessage);
  }, [user, activeContact, addListener, removeListener]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!user || !activeContact || !newMessage.trim()) return;

    const text = newMessage;
    setNewMessage('');

    try {
      const sent = await chatAPI.sendMessage(activeContact.id, text);
      setMessages(prev => [...prev, sent]);
      setTimeout(scrollToBottom, 100);

      // Refresh contacts to keep top partner sorted
      const refreshed = await chatAPI.getContacts();
      setContacts(refreshed);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center space-y-4">
        <LogIn className="h-12 w-12 text-purple-400 mx-auto" />
        <h2 className="font-sans text-xl font-extrabold text-white">Secure Chats</h2>
        <p className="text-xs text-slate-500">Sign in to communicate securely with creators and collectors.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 h-[calc(100vh-140px)] flex flex-col gap-6 relative">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0 animate-pulse" />

      {/* Title */}
      <div className="space-y-1 z-10 relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 px-3.5 py-1 text-[10px] font-bold text-purple-400 uppercase tracking-widest">
          <Sparkles className="h-3 w-3 animate-spin" />
          WebSockets Multicast
        </span>
        <h1 className="font-sans text-3xl font-extrabold text-white tracking-tight">Direct Messaging Inbox</h1>
      </div>

      {/* 2. CHAT BOX WORKSPACE PANEL */}
      <div className="flex-1 flex rounded-3xl border border-white/5 bg-[#0c0c0e]/80 shadow-2xl overflow-hidden z-10 relative">
        
        {/* Left Side Sidebar contacts list */}
        <div className="w-80 border-r border-white/5 flex flex-col bg-[#08080a]/60">
          <div className="p-4 border-b border-white/5">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Conversation Partners</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loadingContacts ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map(n => <div key={n} className="h-14 w-full rounded-2xl bg-zinc-950/80 animate-pulse" />)}
              </div>
            ) : contacts.length === 0 ? (
              <p className="text-center text-[10px] text-slate-600 py-12">No active chats.</p>
            ) : (
              contacts.map((contact) => (
                <button 
                  key={contact.id}
                  onClick={() => setActiveContact(contact)}
                  className={`w-full flex items-center gap-3 rounded-2xl p-3.5 transition-all text-left ${activeContact?.id === contact.id ? 'bg-gradient-to-r from-purple-950/30 to-cyan-950/20 border border-purple-500/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'}`}
                >
                  {/* Dicebear Avatar */}
                  <div className="relative">
                    <img 
                      src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${contact.username}`} 
                      alt={contact.username} 
                      className="h-10 w-10 rounded-xl bg-white/5 border border-white/5 object-cover"
                    />
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-[#08080a]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate">@{contact.username}</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{contact.firstName} {contact.lastName}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Side Messages history viewport */}
        <div className="flex-1 flex flex-col bg-[#0b0b0d]/40">
          {activeContact ? (
            <>
              {/* Active Header details */}
              <div className="p-4 border-b border-white/5 bg-[#08080a]/60 flex items-center gap-3">
                <img 
                  src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${activeContact.username}`} 
                  alt={activeContact.username} 
                  className="h-9 w-9 rounded-xl bg-white/5 border border-white/5"
                />
                <div>
                  <h3 className="text-xs font-extrabold text-white">Conversation with @{activeContact.username}</h3>
                  <span className="text-[9px] font-bold text-slate-500 tracking-wider">CREATOR &bull; VERIFIED USER</span>
                </div>
              </div>

              {/* Chat history list */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {loadingHistory ? (
                  <div className="space-y-4 py-12">
                    <div className="h-10 w-1/3 bg-zinc-950/80 rounded-xl animate-pulse" />
                    <div className="h-10 w-1/3 bg-zinc-950/80 rounded-xl animate-pulse ml-auto" />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isSender = msg.sender.id === user.id;
                    return (
                      <div key={msg.id} className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md rounded-2xl px-4 py-3 text-xs leading-normal leading-relaxed ${isSender ? 'bg-gradient-to-tr from-purple-600 to-purple-800 text-white rounded-tr-none' : 'bg-[#18181b] text-slate-200 border border-white/5 rounded-tl-none'}`}>
                          <p>{msg.message}</p>
                          <span className="text-[8px] text-slate-500 font-semibold block mt-1.5 text-right">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-[#08080a]/60 flex gap-2">
                <div className="relative flex-1 rounded-2xl border border-white/5 bg-[#050506] px-4 py-3 flex items-center focus-within:border-purple-500/50">
                  <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={`Message @${activeContact.username}...`}
                    className="w-full bg-transparent text-xs text-white placeholder-slate-700 outline-none"
                  />
                </div>
                <button 
                  type="submit"
                  className="rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 p-3.5 text-white shadow-lg"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center gap-3 text-center p-6">
              <MessageSquare className="h-10 w-10 text-slate-700 animate-bounce" />
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select Partner</h3>
              <p className="text-[10px] text-slate-600 max-w-xs">Select an active contact on the sidebar panel to view live messages and negotiations.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
