import React, { useEffect, useState } from 'react';
import { collection, query, limit, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Shield, Trash2, User as UserIcon, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function AdminPanel() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!profile?.isAdmin) return;
      try {
        const usersSnap = await getDocs(query(collection(db, 'users'), limit(50)));
        setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [profile]);

  if (!profile?.isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-zinc-500 text-sm">You do not have the required administrative vibepowers.</p>
      </div>
    );
  }

  const deleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to ban this user?')) {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Shield className="text-blue-500" size={32} />
        <h1 className="text-3xl font-black italic">God Mode Panel</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-zinc-100 dark:bg-zinc-900 p-6 rounded-3xl">
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Total Users</p>
          <p className="text-4xl font-bold">{users.length}</p>
        </div>
        <div className="bg-zinc-100 dark:bg-zinc-900 p-6 rounded-3xl">
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Active Stories</p>
          <p className="text-4xl font-bold">24</p>
        </div>
        <div className="bg-zinc-100 dark:bg-zinc-900 p-6 rounded-3xl">
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Reports</p>
          <p className="text-4xl font-bold text-red-500">0</p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900 text-zinc-500 uppercase text-[10px] font-bold tracking-widest">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                <td className="px-6 py-4 flex items-center gap-3">
                  <img src={user.avatarUrl} className="h-8 w-8 rounded-full" alt="" />
                  <span className="font-bold">{user.username}</span>
                </td>
                <td className="px-6 py-4 text-zinc-500">{user.email}</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                    user.isAdmin ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"
                  )}>
                    {user.isAdmin ? 'Admin' : 'Active'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {!user.isAdmin && (
                    <button onClick={() => deleteUser(user.id)} className="text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                      <Trash2 size={18} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
