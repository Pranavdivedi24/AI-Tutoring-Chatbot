
import React, { useEffect, useState, useRef } from 'react';
import { User, WeeklyPlanItem, UserRole } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getOfflineLibrary } from '../services/storageService';
import TeacherAnalyticsView from './TeacherAnalytics';

interface DashboardProps {
  user: User;
  onStartChat: (planItem?: WeeklyPlanItem) => void;
}

const mockChartData = [
  { day: 'Mon', score: 65 }, { day: 'Tue', score: 72 }, { day: 'Wed', score: 68 },
  { day: 'Thu', score: 85 }, { day: 'Fri', score: 78 }, { day: 'Sat', score: 92 }, { day: 'Sun', score: 88 },
];

// Pool of challenging English words for vocabulary practice
const trickyWordPool = [
  'Environment', 'Vocabulary', 'Pronunciation', 'Achievement', 'Beautiful', 
  'Necessary', 'Accommodate', 'Rhythm', 'Maintenance', 'Government',
  'Restaurant', 'Separate', 'Cemetery', 'Conscience', 'Occurrence',
  'Privilege', 'Occasion', 'Committee', 'Embarrass', 'Quarantine',
  'Entrepreneur', 'Fahrenheit', 'Extraordinary', 'Conscientious', 'Pharmaceutical',
  'Mediterranean', 'Acquaintance', 'Bureaucracy', 'Mischievous', 'Nauseous'
];

const Dashboard: React.FC<DashboardProps> = ({ user, onStartChat }) => {
  const [prevXp, setPrevXp] = useState(user.xp);
  const [xpDiff, setXpDiff] = useState(0);
  const [showXpGain, setShowXpGain] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const [trickyWords, setTrickyWords] = useState<string[]>(user.trickyWords || []);
  const [librarySearch, setLibrarySearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  const offlineLibrary = getOfflineLibrary();
  const libraryCategories = ['All', ...Array.from(new Set(offlineLibrary.map((item) => item.category)))];
  const filteredLibrary = offlineLibrary.filter((item) => {
    const categoryMatch = activeCategory === 'All' || item.category === activeCategory;
    const query = librarySearch.trim().toLowerCase();
    const textMatch = !query || `${item.title} ${item.content} ${item.category}`.toLowerCase().includes(query);
    return categoryMatch && textMatch;
  });
  const speakingCount = offlineLibrary.filter((item) => item.category === 'Speaking').length;
  const readingCount = offlineLibrary.filter((item) => item.category === 'Reading').length;
  const grammarCount = offlineLibrary.filter((item) => item.category === 'Grammar').length;
  const currentXP = user.xp % 1000;
  const levelProgress = (currentXP / 1000) * 100;
  const currentLevelNum = Math.floor(user.xp / 1000) + 1;

  const refreshTrickyWords = () => {
    // Get 3-5 random words from the pool
    const count = Math.floor(Math.random() * 3) + 3; // 3 to 5 words
    const shuffled = [...trickyWordPool].sort(() => Math.random() - 0.5);
    const newWords = shuffled.slice(0, count);
    setTrickyWords(newWords);
  };

  const speakWord = (word: string) => {
    // Cancel any ongoing speech
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    setPlayingWord(word);
    
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.8; // Slightly slower for clarity
    utterance.pitch = 1;
    utterance.volume = 1;
    
    utterance.onend = () => {
      setPlayingWord(null);
    };
    
    utterance.onerror = () => {
      setPlayingWord(null);
      console.error('Speech synthesis error');
    };
    
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (user.xp > prevXp) {
      setXpDiff(user.xp - prevXp);
      setShowXpGain(true);
      const timer = setTimeout(() => setShowXpGain(false), 3000);
      setPrevXp(user.xp);
      return () => clearTimeout(timer);
    }
  }, [user.xp, prevXp]);

  if (user.role === UserRole.TEACHER) {
    return (
      <div className="space-y-8 animate-fadeIn">
        <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">Teacher Dashboard</h2>
              <p className="text-slate-500 font-medium">Welcome back, {user.name}. Here's what's happening in your class.</p>
            </div>
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl shadow-inner">🏫</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Students</p>
              <p className="text-3xl font-black text-slate-800">42</p>
              <p className="text-[10px] font-bold text-emerald-500 mt-2">↑ 4 new this week</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg. Proficiency</p>
              <p className="text-3xl font-black text-slate-800">78%</p>
              <p className="text-[10px] font-bold text-indigo-500 mt-2">B1 Intermediate</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Today</p>
              <p className="text-3xl font-black text-slate-800">28</p>
              <p className="text-[10px] font-bold text-orange-500 mt-2">65% Engagement</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-sm">🔔</span>
              Recent Alerts
            </h3>
            <div className="space-y-4">
              {[
                { title: 'Arjun Singh', detail: 'Low engagement for 3 days', type: 'warning' },
                { title: 'Sita Devi', detail: 'Mastered "Past Tense" module', type: 'success' },
                { title: 'New Sync', detail: '12 messages synced from offline', type: 'info' },
              ].map((alert, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className={`w-2 h-2 rounded-full ${alert.type === 'warning' ? 'bg-red-500' : alert.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800">{alert.title}</p>
                    <p className="text-[10px] text-slate-500 font-medium">{alert.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-[40px] text-white shadow-xl shadow-indigo-100 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-black mb-2">Deep Dive Insights</h3>
              <p className="text-indigo-100 text-sm font-medium leading-relaxed">View detailed class-wide performance metrics, topic mastery charts, and individual student progress reports.</p>
            </div>
            <button 
              onClick={() => onStartChat()} // Reusing onStartChat prop for navigation in this context
              className="mt-8 w-full py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition-all shadow-lg"
            >
              Open Full Analytics
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.role === UserRole.PARENT) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 text-center">
          <h2 className="text-2xl font-black text-slate-800 mb-4">Parent Portal</h2>
          <p className="text-slate-500 font-medium">Weekly progress report for {user.name} is being generated.</p>
          <div className="mt-8 p-6 bg-indigo-50 rounded-3xl border border-indigo-100 inline-block">
            <p className="text-indigo-600 font-bold">Current Streak: {user.streak} Days! 🔥</p>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
             <span className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-sm">📊</span>
             Learning Momentum
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontWeight: 'bold', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={4} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Gamification Header */}
      <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 relative overflow-hidden group">
        <div className="flex justify-between items-center mb-4 relative z-10">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-200 border-2 border-indigo-400">
               {currentLevelNum}
             </div>
             <div>
               <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">Level Explorer</span>
               <div className="flex items-center gap-2">
                 <h2 className="text-2xl font-black text-slate-800 tracking-tight">{user.xp.toLocaleString()} XP</h2>
                 {showXpGain && (
                   <span className="text-sm font-bold text-green-500 animate-bounce">+{xpDiff} XP!</span>
                 )}
               </div>
             </div>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-2xl border border-orange-100">
              <span className="text-xl">🔥</span>
              <span className="text-lg font-black text-orange-600">{user.streak}</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100 group/freeze cursor-help">
              <span className="text-xl group-hover/freeze:animate-spin transition-all">❄️</span>
              <span className="text-lg font-black text-blue-600">1</span>
              <div className="absolute top-full mt-2 hidden group-hover/freeze:block bg-slate-800 text-white text-[8px] p-2 rounded-lg z-50 w-32 text-center">
                Streak Freeze Active! Your streak is safe if you miss a day.
              </div>
            </div>
            <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-2xl border border-indigo-100">
              <span className="text-xl">🛡️</span>
              <span className="text-lg font-black text-indigo-600">{user.league}</span>
            </div>
          </div>
        </div>
        
        <div className="relative w-full bg-slate-100 h-5 rounded-full overflow-hidden border border-slate-50">
          <div 
            className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 h-full transition-all duration-1000 ease-out animate-shimmer" 
            style={{ width: `${levelProgress}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-2">
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Level {currentLevelNum}</p>
           <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{1000 - currentXP} XP until Level {currentLevelNum + 1}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Adaptive Learning Path */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 mb-5 flex items-center gap-2">
              <span className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-sm">📍</span>
              Daily Learning Path
            </h3>
            <div className="space-y-3">
              {user.weeklyPlan.map((item, idx) => (
                <div key={idx} className={`flex items-center gap-4 p-5 rounded-2xl border transition-all ${item.completed ? 'bg-slate-50 border-slate-100 grayscale opacity-50' : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-md'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${item.completed ? 'bg-green-500 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
                    {item.completed ? '✓' : idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className={`font-bold text-sm ${item.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{item.topic}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.day}</p>
                      {item.subject && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-black uppercase tracking-wider border border-indigo-100">
                          {item.subject}
                        </span>
                      )}
                    </div>
                  </div>
                  {!item.completed && (
                    <button 
                      onClick={() => onStartChat(item)}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-100"
                    >
                      GO
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Tricky Words Section (Spaced Repetition) */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-sm">🧠</span>
                Tricky Words to Review
              </h3>
              <button 
                onClick={refreshTrickyWords}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-xl text-xs font-black text-indigo-600 transition-all hover:shadow-md"
                aria-label="Refresh words"
              >
                <span className="text-sm">🔄</span>
                New Words
              </button>
            </div>
            <p className="text-xs text-slate-500 font-medium mb-4">Click on any word to hear its pronunciation</p>
            <div className="flex flex-wrap gap-3">
              {trickyWords.map((word, i) => (
                <button 
                  key={i} 
                  onClick={() => speakWord(word)}
                  className={`px-4 py-2 border rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                    playingWord === word 
                      ? 'bg-red-500 border-red-600 text-white scale-105 shadow-lg' 
                      : 'bg-red-50 border-red-100 text-red-600 hover:bg-red-100 hover:shadow-md'
                  }`}
                  aria-label={`Pronounce ${word}`}
                >
                  {word}
                  <span className={`text-lg ${playingWord === word ? 'animate-pulse' : ''}`}>
                    {playingWord === word ? '🔊' : '🔉'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Offline Library Section */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center text-sm">📚</span>
                Offline Library
              </h3>
              <span className="text-[8px] font-black bg-slate-100 px-2 py-1 rounded-full uppercase tracking-widest text-slate-400">Available Offline</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
              <div className="p-3 rounded-2xl border border-slate-100 bg-slate-50">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Total Packs</p>
                <p className="text-xl font-black text-slate-800">{offlineLibrary.length}</p>
              </div>
              <div className="p-3 rounded-2xl border border-indigo-100 bg-indigo-50/50">
                <p className="text-[9px] font-black uppercase tracking-widest text-indigo-500">Grammar</p>
                <p className="text-xl font-black text-indigo-700">{grammarCount}</p>
              </div>
              <div className="p-3 rounded-2xl border border-emerald-100 bg-emerald-50/50">
                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500">Reading</p>
                <p className="text-xl font-black text-emerald-700">{readingCount}</p>
              </div>
              <div className="p-3 rounded-2xl border border-amber-100 bg-amber-50/50">
                <p className="text-[9px] font-black uppercase tracking-widest text-amber-600">Speaking</p>
                <p className="text-xl font-black text-amber-700">{speakingCount}</p>
              </div>
            </div>

            <div className="space-y-3 mb-5">
              <input
                type="text"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search by topic, skill, or keyword"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-300"
              />
              <div className="flex flex-wrap gap-2">
                {libraryCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                      activeCategory === category
                        ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-100'
                        : 'bg-white border-slate-200 text-slate-500 hover:border-orange-200 hover:text-orange-600'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLibrary.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => setSelectedMaterial(item)}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left hover:border-orange-200 hover:bg-orange-50/30 transition-all group"
                >
                  <p className="text-[8px] font-black text-orange-500 uppercase tracking-widest mb-1">{item.category}</p>
                  <p className="font-bold text-sm text-slate-800 group-hover:text-orange-600 transition-colors">{item.title}</p>
                  <p className="text-[11px] text-slate-500 mt-2 line-clamp-2">{item.content}</p>
                </button>
              ))}
            </div>

            {filteredLibrary.length === 0 && (
              <div className="mt-4 p-4 rounded-2xl border border-dashed border-slate-300 text-center bg-slate-50">
                <p className="text-sm font-bold text-slate-600">No matching offline material found.</p>
                <p className="text-[11px] text-slate-400 mt-1">Try a different keyword or reset category filters.</p>
              </div>
            )}

            {selectedMaterial && (
              <div className="mt-6 p-6 bg-orange-50/50 rounded-3xl border border-orange-100 animate-fadeIn">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-black text-slate-800">{selectedMaterial.title}</h4>
                  <button onClick={() => setSelectedMaterial(null)} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="text-[9px] px-2 py-1 rounded-full bg-orange-100 text-orange-600 font-black uppercase tracking-widest">{selectedMaterial.category}</span>
                  <span className="text-[9px] px-2 py-1 rounded-full bg-slate-200 text-slate-600 font-black uppercase tracking-widest">Quick Revision</span>
                  <span className="text-[9px] px-2 py-1 rounded-full bg-blue-100 text-blue-600 font-black uppercase tracking-widest">Offline Ready</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedMaterial.content}</p>
                <div className="mt-5 p-4 bg-white rounded-2xl border border-orange-100">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Why This Helps</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    This resource improves your {selectedMaterial.category.toLowerCase()} confidence in low-connectivity settings and prepares you for your next guided chat lesson.
                  </p>
                </div>
                <button
                  onClick={onStartChat}
                  className="mt-4 px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-black uppercase tracking-wider hover:bg-orange-600 transition-colors"
                >
                  Practice In Chat
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Badges & Daily Quests */}
        <div className="space-y-6">
          {/* Daily Quests */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 mb-5 flex items-center gap-2">
              <span className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-sm">⚡</span>
              Daily Quests
            </h3>
            <div className="space-y-4">
              {user.quests.map((quest) => (
                <div key={quest.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-bold text-slate-700">{quest.description}</p>
                    <span className="text-[10px] font-black text-indigo-600">+{quest.xpReward} XP</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${quest.completed ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      style={{ width: `${(quest.current / quest.target) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 overflow-hidden relative">
            <h3 className="text-lg font-black text-slate-800 mb-5 flex items-center gap-2">
              <span className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-sm">🏆</span>
              Trophy Room
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {user.badges.map((badge, idx) => (
                <div key={badge.id} className="group flex flex-col items-center badge-pop">
                  <div className={`w-14 h-14 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-[20px] flex items-center justify-center text-3xl shadow-sm border border-indigo-100 group-hover:scale-110 transition-transform duration-300 glow-badge`}>
                    {badge.icon}
                  </div>
                  <span className="text-[9px] mt-2 text-slate-500 font-black uppercase tracking-tighter text-center leading-tight">{badge.name}</span>
                </div>
              ))}
              {Array.from({length: 6 - user.badges.length}).map((_, i) => (
                <div key={i} className="flex flex-col items-center opacity-20 grayscale">
                  <div className="w-14 h-14 bg-slate-50 rounded-[20px] flex items-center justify-center text-2xl border border-dashed border-slate-300">
                    🔒
                  </div>
                  <span className="text-[8px] mt-2 text-slate-300 font-bold uppercase tracking-widest">Locked</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-indigo-900 p-6 rounded-[32px] text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-700">
              <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
            </div>
            
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-lg font-black relative z-10 flex items-center gap-2">
                <span className="text-xl">🏅</span>
                Local Ranking
              </h3>
              <span className="text-xs font-black bg-white/20 px-2 py-1 rounded-lg">LIVE</span>
            </div>
            <p className="text-[10px] text-indigo-300 mb-4 font-bold uppercase tracking-widest relative z-10">🏘️ Village: South Mandal</p>
            <div className="space-y-3 relative z-10">
              {[
                { name: 'Sita R.', xp: 4500, self: false, avatar: '👧' },
                { name: 'Ali K.', xp: 4200, self: false, avatar: '👦' },
                { name: 'YOU', xp: user.xp, self: true, avatar: '⭐' },
              ].sort((a,b) => b.xp - a.xp).map((entry, idx) => (
                <div key={idx} className={`flex justify-between items-center p-3 rounded-xl border transition-all ${
                  entry.self 
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 border-amber-300 scale-105 shadow-lg' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center justify-center w-7 h-7 rounded-lg font-black text-xs ${
                      idx === 0 ? 'bg-amber-400 text-amber-900' : 
                      idx === 1 ? 'bg-slate-300 text-slate-700' : 
                      idx === 2 ? 'bg-orange-400 text-orange-900' : 
                      'bg-white/10 text-white'
                    }`}>
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`}
                    </div>
                    <span className="text-lg">{entry.avatar}</span>
                    <span className={`text-sm font-bold ${entry.self ? 'text-white' : 'text-white'}`}>{entry.name}</span>
                  </div>
                  <span className={`text-sm font-black ${entry.self ? 'text-white' : 'text-indigo-200'}`}>
                    {entry.xp.toLocaleString()} XP
                  </span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:shadow-lg">
              🏆 See Full Class Leaderboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
