import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';

interface Post {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string;
  likeCount: number;
  commentCount: number;
  createdAt: any;
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(postsData);
    });

    // Mock stories for layout
    setStories([
      { id: '1', username: 'alex_vibe', avatar: 'https://i.pravatar.cc/150?u=1' },
      { id: '2', username: 'sarah_j', avatar: 'https://i.pravatar.cc/150?u=2' },
      { id: '3', username: 'mike_t', avatar: 'https://i.pravatar.cc/150?u=3' },
      { id: '4', username: 'emma_w', avatar: 'https://i.pravatar.cc/150?u=4' },
      { id: '5', username: 'digital_nomad', avatar: 'https://i.pravatar.cc/150?u=5' },
    ]);

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-6">
      {/* Stories Bar */}
      <div className="h-[110px] flex items-center px-4 space-x-6 border-b border-[#262626] overflow-x-auto no-scrollbar flex-shrink-0">
        <div className="flex flex-col items-center space-y-1 cursor-pointer group">
          <div className="h-16 w-16 rounded-full p-[2px] bg-gradient-to-tr from-brand-start to-brand-end group-hover:scale-105 transition-transform">
            <div className="h-full w-full rounded-full border-2 border-black bg-[#1A1A1A] flex items-center justify-center text-[10px] font-bold">You</div>
          </div>
          <span className="text-[10px] text-gray-500">Your Story</span>
        </div>
        {stories.map((story) => (
          <div key={story.id} className="flex flex-col items-center space-y-1 cursor-pointer group">
            <div className="h-16 w-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 group-hover:scale-105 transition-transform">
              <div className="h-full w-full rounded-full border-2 border-black overflow-hidden">
                <img src={story.avatar} alt={story.username} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              </div>
            </div>
            <span className="text-[10px] text-gray-400">{story.username}</span>
          </div>
        ))}
      </div>

      {/* Main Feed */}
      <div className="flex flex-col items-center gap-12 pt-8">
        {posts.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-zinc-500">
            <p className="font-mono text-xs tracking-widest uppercase">Initializing feed sequence...</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
}

interface PostCardProps {
  post: Post;
  key?: string;
}

function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <motion.article 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      className="w-full max-w-[470px] flex flex-col group"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-[#262626] overflow-hidden">
            <img src={post.authorAvatar} className="h-full w-full object-cover" alt="" referrerPolicy="no-referrer" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold flex items-center gap-1">
              {post.authorUsername}
              <span className="text-[#262626] text-[6px]">●</span>
              <span className="text-gray-400 font-normal text-xs">
                {post.createdAt ? formatDistanceToNow(new Date(post.createdAt.seconds * 1000), { addSuffix: false }).replace('about ', '') : 'just now'}
              </span>
            </span>
            <span className="text-[10px] text-gray-500 tracking-wider">San Francisco, CA</span>
          </div>
        </div>
        <button className="text-gray-400 hover:text-white transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Media Box */}
      <div className="aspect-square w-full rounded-md bg-[#1A1A1A] border border-[#262626] overflow-hidden relative group/media">
        <img 
          src={post.mediaUrl} 
          className="h-full w-full object-cover transition-transform duration-700 group-hover/media:scale-110" 
          alt="Post content" 
          referrerPolicy="no-referrer"
          onDoubleClick={() => setIsLiked(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
        
        {/* Glow Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 opacity-0 group-hover/media:opacity-100">
          <div className="w-48 h-48 bg-brand-start blur-3xl opacity-10"></div>
        </div>

        {isLiked && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.5, 0.8, 1] }} transition={{ duration: 0.4 }}>
              <Heart size={80} className="text-white drop-shadow-2xl" fill="white" />
            </motion.div>
          </div>
        )}
      </div>

      {/* Actions & Meta */}
      <div className="py-4 space-y-3">
        <div className="flex justify-between items-center">
          <div className="flex space-x-4">
            <button 
              onClick={() => setIsLiked(!isLiked)} 
              className={cn("transition-all hover:scale-125", isLiked ? "text-rose-500" : "hover:text-rose-500 text-white")}
            >
              <Heart size={24} strokeWidth={isLiked ? 0 : 2} fill={isLiked ? "currentColor" : "none"} />
            </button>
            <button className="hover:text-gray-400 transition-all hover:scale-125 text-white">
              <MessageCircle size={24} />
            </button>
            <button className="hover:text-gray-400 transition-all hover:scale-125 text-white">
              <Share2 size={24} />
            </button>
          </div>
          <button className="hover:text-yellow-500 transition-all hover:scale-125 text-white">
            <Bookmark size={24} />
          </button>
        </div>
        
        <div className="text-sm">
          <p className="font-semibold">{post.likeCount + (isLiked ? 1 : 0).toLocaleString()} likes</p>
          <p className="mt-1 leading-relaxed">
            <span className="font-semibold mr-2">{post.authorUsername}</span>
            {post.caption}
          </p>
          <p className="text-gray-500 text-xs mt-2 cursor-pointer hover:text-gray-300 transition-colors uppercase tracking-widest">
            View all {post.commentCount} comments
          </p>
        </div>
      </div>
    </motion.article>
  );
}
