
import React, { useState, useEffect, useRef } from 'react';
import { User, ChatMessage, Emotion, WeeklyPlanItem } from '../types';
import { getTutorResponse, speakText } from '../services/geminiService';
import { saveChat, getChat, addPendingAction } from '../services/storageService';

interface ChatbotProps {
  user: User;
  onUpdateUser: (user: User) => void;
  lessonTopic?: WeeklyPlanItem | null;
}

const Chatbot: React.FC<ChatbotProps> = ({ user, onUpdateUser, lessonTopic }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasShownConfigWarningRef = useRef(false);

  const buildInitialMessage = (): ChatMessage => {
    const focusLine = lessonTopic?.subject
      ? `Today's focus: ${lessonTopic.subject} - ${lessonTopic.topic}.`
      : '';

    return {
      id: Date.now().toString(),
      role: 'model',
      text: `Namaste ${user.name}! I'm your AI tutor. Ready to practice ${user.language} today? ${focusLine}`.trim(),
      timestamp: Date.now(),
      sentiment: 'happy',
    };
  };

  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  useEffect(() => {
    const history = getChat();
    if (history.length > 0) {
      setMessages(history);
    } else {
      const initialMessage = buildInitialMessage();
      setMessages([initialMessage]);
      saveChat([initialMessage]);
    }
  }, [user.name, user.language, lessonTopic?.subject, lessonTopic?.topic]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    saveChat(newMessages);

    if (!isOnline) {
      const userMsgOffline = { ...userMsg, isOffline: true };
      const newMessagesOffline = [...messages, userMsgOffline];
      setMessages(newMessagesOffline);
      saveChat(newMessagesOffline);
      addPendingAction({ type: 'CHAT_MESSAGE', data: userMsg, timestamp: new Date().toISOString() });
      
      const systemMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        text: "Message saved! We'll process it automatically when you're back online. 📡",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, systemMsg]);
      return;
    }

    setIsLoading(true);

    try {
      const response = await getTutorResponse(
        input,
        messages,
        user.level,
        user.language,
        lessonTopic ? `${lessonTopic.subject || 'General'}: ${lessonTopic.topic}` : undefined
      );
      
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        timestamp: Date.now(),
        sentiment: response.sentiment as Emotion,
        feedback: response.feedback
      };

      let finalMessages = [...newMessages, modelMsg];

      const issue = response.meta?.issue;
      const shouldShowConfigWarning =
        !hasShownConfigWarningRef.current &&
        (issue === 'missing_api_key' || issue === 'invalid_api_key');

      if (shouldShowConfigWarning) {
        hasShownConfigWarningRef.current = true;
        const configMsg: ChatMessage = {
          id: (Date.now() + 2).toString(),
          role: 'system',
          text: 'AI setup issue detected. Open .env.local, set GEMINI_API_KEY to a valid Gemini key, then restart npm run dev.',
          timestamp: Date.now(),
        };
        finalMessages = [...finalMessages, configMsg];
      }

      setMessages(finalMessages);
      saveChat(finalMessages);

      // Update User XP and potentially badges/plan
      if (response.feedback.score > 7) {
        const updatedUser = { ...user, xp: user.xp + 50 };
        onUpdateUser(updatedUser);
      }

      // Auto-speak if it's a short response
      if (response.text.length < 200) {
        handleSpeak(response.text);
      }
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        text: 'Tutor is having trouble right now. Please try again in a moment.',
        timestamp: Date.now(),
      };
      const fallbackMessages = [...newMessages, errorMsg];
      setMessages(fallbackMessages);
      saveChat(fallbackMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = async (text: string) => {
    setIsSpeaking(true);
    await speakText(text, user.language);
    setIsSpeaking(false);
  };

  const handleRestartSession = () => {
    const freshMessage = buildInitialMessage();
    setMessages([freshMessage]);
    setInput('');
    saveChat([freshMessage]);
    hasShownConfigWarningRef.current = false;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
      {/* Chat Header */}
      <div className="px-8 py-4 bg-indigo-600 text-white flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🤖</div>
          <div>
            <h3 className="font-black text-sm uppercase tracking-widest">AI Tutor Session</h3>
            <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-tighter">
              Practicing {user.language} • {lessonTopic?.subject || user.level}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRestartSession}
            className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-white/20 hover:bg-white/30 rounded-lg border border-white/30 transition-colors"
          >
            Restart
          </button>
          <div className={`w-2 h-2 ${isOnline ? 'bg-green-400' : 'bg-orange-400'} rounded-full animate-pulse`}></div>
          <span className="text-[10px] font-black uppercase tracking-widest">{isOnline ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/30 relative">
        {/* Mascot Bubble */}
        <div className="sticky top-0 z-10 flex justify-center mb-4 pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm border border-indigo-100 px-4 py-2 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce pointer-events-auto">
            <span className="text-2xl">🦉</span>
            <div>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-tight">Mitra says:</p>
              <p className="text-[11px] font-bold text-slate-700">"You're doing great! Keep going! 🔥"</p>
            </div>
          </div>
        </div>

        {messages.map((msg) => {
          if (msg.role === 'system') {
            return (
              <div key={msg.id} className="flex justify-center animate-fadeIn">
                <div className="bg-slate-100/50 px-4 py-2 rounded-full border border-slate-200">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{msg.text}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slideIn`}>
              <div className={`max-w-[80%] space-y-2`}>
                <div className={`p-5 rounded-3xl shadow-sm border ${msg.role === 'user' ? 'bg-indigo-600 text-white border-indigo-500 rounded-tr-none' : 'bg-white text-slate-800 border-slate-100 rounded-tl-none'}`}>
                  <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                  {msg.role === 'model' && (
                    <button 
                      onClick={() => handleSpeak(msg.text)}
                      className="mt-3 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <span>🔊</span> Listen
                    </button>
                  )}
                  {msg.isOffline && (
                    <div className="mt-2 flex items-center gap-1 opacity-60">
                      <span className="text-[10px] animate-spin">🔄</span>
                      <span className="text-[10px] font-black uppercase tracking-widest">Waiting for sync</span>
                    </div>
                  )}
                </div>
                
                {msg.feedback && (
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl space-y-2 animate-fadeIn">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">AI Feedback</span>
                      <span className="text-[10px] font-black text-emerald-600">Score: {msg.feedback.score}/10</span>
                    </div>
                    {msg.feedback.grammarCorrection && (
                      <p className="text-xs text-slate-600 font-medium italic">"{msg.feedback.grammarCorrection}"</p>
                    )}
                    {msg.feedback.vocabularyTip && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs">📚</span>
                        <p className="text-xs text-slate-600 font-bold">{msg.feedback.vocabularyTip}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white p-4 rounded-3xl border border-slate-100 flex gap-2">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100">
        <div className="flex gap-3">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message here..."
            className="flex-1 bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all font-medium"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            aria-label="Send message"
            title="Send message"
            className="bg-indigo-600 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
          >
            <svg className="w-6 h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
