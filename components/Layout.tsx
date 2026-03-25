
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { syncDataWithServer } from '../services/syncService';

interface LayoutProps {
  user: User;
  children: React.ReactNode;
  currentView: 'dashboard' | 'chat' | 'teacher' | 'parent';
  setView: (view: 'dashboard' | 'chat' | 'teacher' | 'parent') => void;
  onLogout: () => void;
}

const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      setIsSyncing(true);
      await syncDataWithServer();
      setIsSyncing(false);
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial sync if online
    if (navigator.onLine) {
      handleOnline();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, isSyncing };
};

export const Layout: React.FC<LayoutProps> = ({ user, children, currentView, setView, onLogout }) => {
  const { isOnline, isSyncing } = useOnlineStatus();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-100 flex flex-col shadow-sm relative z-20">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">RuralLearn</h1>
          </div>

          <nav className="space-y-2">
            <button 
              onClick={() => setView('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${currentView === 'dashboard' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            >
              <span>🏠</span> Dashboard
            </button>
            {user.role === UserRole.STUDENT && (
              <button 
                onClick={() => setView('chat')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${currentView === 'chat' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
              >
                <span>🤖</span> AI Session
              </button>
            )}
            {user.role === UserRole.TEACHER && (
              <button 
                onClick={() => setView('teacher')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${currentView === 'teacher' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
              >
                <span>📊</span> Insights
              </button>
            )}
            {user.role === UserRole.PARENT && (
              <button 
                onClick={() => setView('parent')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${currentView === 'parent' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
              >
                <span>👨‍👩‍👧</span> Parent View
              </button>
            )}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-slate-50 space-y-4">
          {isSyncing && (
            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex items-center gap-3">
              <span className="text-xl animate-spin">🔄</span>
              <div>
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-tight">Syncing</p>
                <p className="text-[8px] text-indigo-400 font-bold uppercase tracking-tighter">Updating server...</p>
              </div>
            </div>
          )}
          {!isOnline && (
            <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-center gap-3">
              <span className="text-xl animate-pulse">📡</span>
              <div>
                <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest leading-tight">Offline Mode</p>
                <p className="text-[8px] text-orange-400 font-bold uppercase tracking-tighter">Using local cache</p>
              </div>
            </div>
          )}
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-red-400 hover:bg-red-50 hover:text-red-500 transition-all"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-10 relative z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-lg shadow-inner">👤</div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Hello, {user.name}</p>
              <p className="text-sm font-bold text-slate-800">{user.role} • {user.level}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Level</span>
              <span className="text-sm font-black text-indigo-600">Pro Explorer</span>
            </div>
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-black shadow-sm">
              {user.language === 'English' ? 'EN' : user.language === 'Hindi' ? 'HI' : 'TE'}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
