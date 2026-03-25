
import React, { useState, useEffect } from 'react';
import { User, UserRole, WeeklyPlanItem } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Chatbot from './components/Chatbot';
import TeacherAnalyticsView from './components/TeacherAnalytics';
import { Layout } from './components/Layout';
import { getUser, saveUser, saveChat } from './services/storageService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'chat' | 'teacher' | 'parent'>('dashboard');
  const [activePlanItem, setActivePlanItem] = useState<WeeklyPlanItem | null>(null);

  useEffect(() => {
    const savedUser = getUser();
    if (savedUser) setUser(savedUser);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    saveUser(userData);
    setActivePlanItem(null);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.clear();
    setActivePlanItem(null);
    setView('dashboard');
  };

  const handleUpdateUser = (updated: User) => {
    setUser(updated);
    saveUser(updated);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout user={user} currentView={view} setView={setView} onLogout={handleLogout}>
      {view === 'dashboard' && (
        <Dashboard 
          user={user} 
          onStartChat={(planItem) => {
            if (user.role === UserRole.TEACHER) {
              setView('teacher');
              return;
            }

            if (planItem) {
              setActivePlanItem(planItem);
              // Start from a clean tutor conversation for the selected daily plan item.
              saveChat([]);
            }

            setView('chat');
          }} 
        />
      )}
      {view === 'chat' && (
        <Chatbot
          user={user}
          onUpdateUser={handleUpdateUser}
          lessonTopic={activePlanItem}
        />
      )}
      {view === 'teacher' && <TeacherAnalyticsView />}
      {view === 'parent' && (
        <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 text-center">
          <h2 className="text-2xl font-black text-slate-800 mb-4">Parent Portal</h2>
          <p className="text-slate-500 font-medium">Weekly progress report for {user.name} is being generated.</p>
          <div className="mt-8 p-6 bg-indigo-50 rounded-3xl border border-indigo-100 inline-block">
            <p className="text-indigo-600 font-bold">Current Streak: {user.streak} Days! 🔥</p>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
