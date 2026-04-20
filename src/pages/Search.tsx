import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search as SearchIcon, Grid, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchExplore() {
      setLoading(true);
      try {
        const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(15));
        const snap = await getDocs(q);
        setPosts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchExplore();
  }, []);

  return (
    <div className="space-y-6">
      <div className="relative">
        <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input 
          type="text" 
          placeholder="Search for vibes, tags, or people"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-2xl bg-zinc-100 dark:bg-zinc-900 border-none p-4 pl-12 focus:ring-2 focus:ring-blue-500 transition-all font-medium"
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-20"><Loader2 className="animate-spin text-zinc-500" /></div>
      ) : (
        <div className="grid grid-cols-3 gap-1 md:gap-4">
          {posts.map((post, i) => (
            <motion.div 
              key={post.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800",
                i % 5 === 0 ? "col-span-2 row-span-2" : ""
              )}
            >
              <img src={post.mediaUrl} className="h-full w-full object-cover" alt="Explore vibe" referrerPolicy="no-referrer" />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// Helper needed because profile uses it and search might need it if I put it in common place
import { cn } from '../lib/utils';
