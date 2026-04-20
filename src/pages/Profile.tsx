import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Settings, Grid, Bookmark, User as UserIcon, LogOut, Loader2, Heart, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Profile() {
  const { uid } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'posts' | 'saved'>('posts');

  const isOwnProfile = currentUser?.uid === uid;

  useEffect(() => {
    async function fetchProfile() {
      if (!uid) return;
      setLoading(true);
      try {
        const docSnap = await getDoc(doc(db, 'users', uid));
        if (docSnap.exists()) {
          setProfile(docSnap.data());
          
          // Fetch posts
          const q = query(
            collection(db, 'posts'), 
            where('authorId', '==', uid),
            orderBy('createdAt', 'desc')
          );
          const postsSnap = await getDocs(q);
          setPosts(postsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [uid]);

  const handleLogout = () => {
    auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin text-zinc-500" />
      </div>
    );
  }

  if (!profile) return <div>User not found</div>;

  return (
    <div className="space-y-12">
      {/* Bio Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-10 md:gap-16">
        <div className="h-28 w-28 md:h-40 md:w-40 rounded-full p-[3px] bg-gradient-to-tr from-brand-start to-brand-end">
          <div className="h-full w-full rounded-full border-4 border-black overflow-hidden bg-[#1A1A1A]">
            <img src={profile.avatarUrl} className="h-full w-full object-cover" alt={profile.username} referrerPolicy="no-referrer" />
          </div>
        </div>
        
        <div className="flex-1 space-y-6 text-center md:text-left pt-2">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <h2 className="text-2xl font-black tracking-tighter uppercase">{profile.username}</h2>
            {isOwnProfile ? (
              <div className="flex gap-3">
                <button className="px-5 py-2 bg-[#1A1A1A] border border-[#262626] rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#262626] transition-colors">Edit Identity</button>
                <button onClick={handleLogout} className="p-2.5 bg-[#1A1A1A] border border-[#262626] rounded-xl text-red-500 hover:bg-red-500/10 transition-colors">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button className="px-10 py-2 bg-white text-black rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-200 transition-all">Connect</button>
            )}
          </div>

          <div className="flex justify-center md:justify-start gap-10 text-xs font-bold uppercase tracking-widest text-zinc-400">
            <div><span className="text-white text-lg mr-1">{posts.length}</span> posts</div>
            <div><span className="text-white text-lg mr-1">{profile.followerCount || 0}</span> nodes</div>
            <div><span className="text-white text-lg mr-1">{profile.followingCount || 0}</span> linked</div>
          </div>

          <div className="space-y-2">
            <p className="font-extrabold text-sm tracking-tight">{profile.displayName}</p>
            <p className="text-sm text-zinc-500 leading-relaxed max-w-md">{profile.bio || 'Initializing existence on Lumina...'}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-t border-[#262626]">
        <button 
          onClick={() => setTab('posts')}
          className={cn(
            "flex items-center gap-3 py-4 px-8 border-t-2 -mt-[2px] transition-all",
            tab === 'posts' ? "border-white text-white" : "border-transparent text-zinc-600"
          )}
        >
          <Grid size={18} />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Data Feed</span>
        </button>
        {isOwnProfile && (
          <button 
            onClick={() => setTab('saved')}
            className={cn(
              "flex items-center gap-3 py-4 px-8 border-t-2 -mt-[2px] transition-all",
              tab === 'saved' ? "border-white text-white" : "border-transparent text-zinc-600"
            )}
          >
            <Bookmark size={18} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Stored Files</span>
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-1 md:gap-2 pb-12">
        {posts.length === 0 ? (
          <div className="col-span-3 flex flex-col items-center justify-center py-24 text-zinc-700">
            <UserIcon size={64} strokeWidth={1} className="mb-6 opacity-20" />
            <p className="text-xs uppercase font-bold tracking-[0.3em]">No spectral data found</p>
          </div>
        ) : (
          posts.map((post) => (
            <motion.div 
              key={post.id}
              whileHover={{ scale: 0.97 }}
              className="aspect-square bg-[#0A0A0A] border border-[#262626] relative cursor-crosshair group overflow-hidden rounded-sm"
            >
              <img 
                src={post.mediaUrl} 
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" 
                alt="" 
                referrerPolicy="no-referrer" 
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-6 text-white transition-opacity duration-300">
                <div className="flex items-center gap-2 font-black text-sm"><Heart size={20} fill="white" /> {post.likeCount}</div>
                <div className="flex items-center gap-2 font-black text-sm"><MessageCircle size={20} fill="white" /> {post.commentCount}</div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
