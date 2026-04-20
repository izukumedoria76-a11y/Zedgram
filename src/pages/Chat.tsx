import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Send, Image as ImageIcon, Smile, Loader2, Phone, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

export default function ChatPage() {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    
    // In a real app, you'd specify a chat ID
    const q = query(
      collection(db, 'chats', 'global_lobby', 'messages'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMessage.trim()) return;

    const text = newMessage;
    setNewMessage('');
    
    try {
      await addDoc(collection(db, 'chats', 'global_lobby', 'messages'), {
        senderId: user.uid,
        senderName: profile?.username || 'User',
        senderAvatar: profile?.avatarUrl || '',
        text,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] md:h-[calc(100vh-40px)] flex-col bg-black rounded-[32px] border border-[#262626] overflow-hidden shadow-[0_0_80px_rgba(139,92,246,0.05)]">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-6 border-b border-[#262626] bg-[#0A0A0A]/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-brand-start to-brand-end flex items-center justify-center font-black text-white text-lg italic shadow-lg">L</div>
          <div>
            <h3 className="font-black text-sm tracking-tight uppercase">Global Spectral Lobby</h3>
            <p className="text-[10px] text-brand-start font-bold uppercase tracking-widest animate-pulse">Connection: Secure</p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-zinc-500">
          <Phone size={22} className="cursor-pointer hover:text-white transition-colors" />
          <Video size={22} className="cursor-pointer hover:text-white transition-colors" />
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar scrolling-touch">
        {messages.map((msg, i) => {
          const isOwn = msg.senderId === user?.uid;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, x: isOwn ? 20 : -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              className={cn(
                "flex items-end gap-3",
                isOwn ? "flex-row-reverse" : "flex-row"
              )}
            >
              {!isOwn && (
                <div className="w-6 h-6 rounded-full p-[1px] bg-zinc-800">
                  <img src={msg.senderAvatar} className="h-full w-full rounded-full" alt="avatar" />
                </div>
              )}
              <div className="flex flex-col gap-1 max-w-[75%]">
                <div className={cn(
                  "px-5 py-3 text-sm shadow-md transition-all",
                  isOwn 
                    ? "bg-gradient-to-tr from-brand-start to-brand-end text-white rounded-3xl rounded-br-none font-medium" 
                    : "bg-[#1A1A1A] border border-[#262626] text-zinc-300 rounded-3xl rounded-bl-none"
                )}>
                  {msg.text}
                </div>
                <div className={cn(
                  "text-[8px] font-bold uppercase tracking-widest opacity-40 px-2",
                  isOwn ? "text-right" : "text-left"
                )}>
                  {msg.createdAt && format(new Date(msg.createdAt.seconds * 1000), 'HH:mm')}
                </div>
              </div>
            </motion.div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="p-6 bg-[#0A0A0A] border-t border-[#262626]">
        <div className="flex items-center gap-4 rounded-2xl bg-[#1A1A1A] px-5 py-3 border border-[#262626] focus-within:border-brand-start transition-all group">
          <ImageIcon className="text-zinc-600 cursor-pointer hover:text-white transition-colors" size={22} />
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Transmit data to the grid..."
            className="flex-1 bg-transparent border-none p-2 text-sm focus:ring-0 text-white placeholder-zinc-700 font-medium"
          />
          <button 
            type="submit" 
            disabled={!newMessage.trim()} 
            className="text-brand-start disabled:opacity-30 disabled:grayscale transition-all active:scale-90"
          >
            <Send size={24} />
          </button>
        </div>
      </form>
    </div>
  );
}
