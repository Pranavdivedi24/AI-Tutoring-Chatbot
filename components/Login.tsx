
import React, { useState } from 'react';
import { User, UserRole, ProficiencyLevel, SupportedLanguage, League } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [level, setLevel] = useState<ProficiencyLevel>(ProficiencyLevel.BEGINNER);
  const [language, setLanguage] = useState<SupportedLanguage>(SupportedLanguage.ENGLISH);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !password.trim()) {
      alert('Please enter both name and password');
      return;
    }
    
    if (password.length < 4) {
      alert('Password must be at least 4 characters long');
      return;
    }
    
    // Initial Weekly Plan for adaptive demo
    const initialPlan = [
      { day: 'Monday', subject: 'English', topic: 'Basic Greetings', completed: false },
      { day: 'Tuesday', subject: 'Math', topic: 'Addition and Subtraction up to 100', completed: false },
      { day: 'Wednesday', subject: 'Science', topic: 'Plants Around Us', completed: false },
      { day: 'Thursday', subject: 'Math', topic: 'Simple Word Problems', completed: false },
      { day: 'Friday', subject: 'English', topic: 'Sentence Building', completed: false }
    ];

    const initialQuests = [
      { id: 'q1', description: 'Complete 1 AI Session', target: 1, current: 0, xpReward: 50, completed: false },
      { id: 'q2', description: 'Learn 5 new words', target: 5, current: 0, xpReward: 30, completed: false },
      { id: 'q3', description: 'Maintain a 2-day streak', target: 2, current: 1, xpReward: 100, completed: false }
    ];

    onLogin({
      id: Math.random().toString(36).substr(2, 9),
      name,
      role,
      level,
      language,
      xp: 250, // Starter XP
      streak: 1,
      badges: [{ id: 'b1', name: 'Early Bird', icon: '🌅' }],
      weeklyPlan: initialPlan,
      league: League.BRONZE,
      quests: initialQuests,
      trickyWords: ['Environment', 'Vocabulary', 'Pronunciation']
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl relative overflow-hidden">
        {/* Abstract background elements */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-60"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-50 rounded-full blur-3xl opacity-60"></div>

        <div className="text-center mb-8 relative z-10">
          <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm border-2 border-white">
            <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">RuralLearn Pro</h1>
          <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest">Next-Gen AI Education</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Identity</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={4}
                className="w-full bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all pr-12"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">I am joining as</label>
            <div className="grid grid-cols-3 gap-2">
              {[UserRole.STUDENT, UserRole.TEACHER, UserRole.PARENT].map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-3 px-1 rounded-2xl border-2 text-[10px] font-bold transition-all ${role === r ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {role === UserRole.STUDENT && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Level</label>
                <select 
                  value={level}
                  onChange={(e) => setLevel(e.target.value as ProficiencyLevel)}
                  className="w-full bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value={ProficiencyLevel.BEGINNER}>Beginner</option>
                  <option value={ProficiencyLevel.INTERMEDIATE}>Intermediate</option>
                  <option value={ProficiencyLevel.ADVANCED}>Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Language</label>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="w-full bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value={SupportedLanguage.ENGLISH}>English</option>
                  <option value={SupportedLanguage.HINDI}>हिन्दी</option>
                  <option value={SupportedLanguage.TELUGU}>తెలుగు</option>
                </select>
              </div>
            </div>
          )}

          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white py-5 rounded-[20px] font-extrabold text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 mt-4"
          >
            Enter Platform
          </button>
        </form>
        
        <p className="mt-8 text-center text-[10px] text-slate-300 font-medium">
          Optimized for low-resource environments & offline learning.
        </p>
      </div>
    </div>
  );
};

export default Login;
