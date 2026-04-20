import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Image as ImageIcon, Camera, X, Loader2, UploadCloud } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function CreatePost() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');
      
      const data = await response.json();
      setMediaUrl(data.url);
    } catch (err) {
      console.error('Upload error:', err);
      alert('Spectral uplink failed. Check your ImgBB key.');
    } finally {
      setUploadProgress(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !mediaUrl) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'posts'), {
        authorId: user.uid,
        authorUsername: profile?.username || 'anonymous',
        authorAvatar: profile?.avatarUrl || '',
        mediaUrl,
        mediaType: 'image',
        caption,
        likeCount: 0,
        commentCount: 0,
        createdAt: serverTimestamp(),
      });
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black tracking-tighter uppercase italic text-brand">Transmit Data</h2>
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-[#1A1A1A] text-zinc-500 hover:text-white rounded-full transition-colors"
        >
          <X size={28} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Media Preview/Input */}
        <div 
          onClick={() => !mediaUrl && fileInputRef.current?.click()}
          className={cn(
            "aspect-square relative flex items-center justify-center border border-[#262626] rounded-md overflow-hidden bg-[#0A0A0A] group cursor-pointer",
            !mediaUrl && "border-dashed hover:border-brand-start transition-colors"
          )}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*"
          />

          {mediaUrl ? (
            <>
              <img src={mediaUrl} className="h-full w-full object-cover" alt="Preview" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMediaUrl('');
                  }}
                  className="p-4 bg-white text-black rounded-full hover:scale-110 transition-transform shadow-xl"
                >
                  <X size={24} strokeWidth={3} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-6 p-8 text-center">
              {uploadProgress ? (
                <div className="space-y-4">
                  <Loader2 size={48} className="animate-spin text-brand-start mx-auto" strokeWidth={1} />
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-brand-start animate-pulse">Syncing with spectral storage...</p>
                </div>
              ) : (
                <>
                  <div className="p-6 bg-[#1A1A1A] border border-[#262626] rounded-3xl group-hover:scale-110 transition-transform">
                    <UploadCloud size={48} className="text-zinc-500 group-hover:text-brand-start transition-colors" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-black text-sm uppercase tracking-widest text-white">Select Spectral Source</p>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest">JPG, PNG, WEBP (MAX 10MB)</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Caption */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] px-1">Encryption Memo (Caption)</label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Log your data sequence..."
            className="w-full h-32 rounded-3xl bg-[#0A0A0A] border border-[#262626] p-6 text-sm text-white focus:outline-none focus:border-brand-start transition-all resize-none font-medium placeholder-zinc-800"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !mediaUrl || uploadProgress}
          className="group relative w-full overflow-hidden rounded-2xl bg-white p-5 font-black transition-all active:scale-95 disabled:opacity-30"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-brand-start to-brand-end opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <span className="relative z-10 text-black group-hover:text-white uppercase tracking-tighter text-sm flex items-center justify-center gap-2">
            {loading ? <Loader2 className="animate-spin" /> : <UploadCloud size={20} />}
            {loading ? 'Finalizing Packet...' : 'Broadcast to Grid'}
          </span>
        </button>
      </form>
    </div>
  );
}
