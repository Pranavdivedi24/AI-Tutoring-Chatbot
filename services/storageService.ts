
import { User, ChatMessage } from '../types';

const STORAGE_KEYS = {
  USER: 'rl_user',
  CHAT: 'rl_chat_history',
  PENDING_SYNC: 'rl_pending_sync'
};

export interface PendingAction {
  type: 'CHAT_MESSAGE' | 'USER_UPDATE';
  data: any;
  timestamp: string;
}

export const saveUser = (user: User) => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  addPendingAction({ type: 'USER_UPDATE', data: user, timestamp: new Date().toISOString() });
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const saveChat = (messages: ChatMessage[]) => {
  localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(messages));
};

export const addPendingAction = (action: PendingAction) => {
  const pending = getPendingActions();
  pending.push(action);
  localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify(pending));
};

export const getPendingActions = (): PendingAction[] => {
  const data = localStorage.getItem(STORAGE_KEYS.PENDING_SYNC);
  return data ? JSON.parse(data) : [];
};

export const clearPendingActions = () => {
  localStorage.removeItem(STORAGE_KEYS.PENDING_SYNC);
};

export const getChat = (): ChatMessage[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CHAT);
  return data ? JSON.parse(data) : [];
};

export const getOfflineLibrary = () => {
  return [
    {
      id: '1',
      title: 'Grammar Essentials: Sentence Building',
      content: 'Understand nouns, verbs, and adjectives with 10 practical examples you can reuse while speaking and writing.',
      category: 'Grammar'
    },
    {
      id: '2',
      title: 'Everyday Conversation Starters',
      content: 'Useful phrases for greetings, asking directions, shopping, and classroom interaction in real-world situations.',
      category: 'Vocabulary'
    },
    {
      id: '3',
      title: 'Clear Pronunciation Drill',
      content: 'Practice difficult sounds like v/w, th, and ending consonants with repeat-after-me word pairs.',
      category: 'Speaking'
    },
    {
      id: '4',
      title: 'Reading Story: The Brave Little Bird',
      content: 'A short confidence-building story with comprehension questions and key-word highlights.',
      category: 'Reading'
    },
    {
      id: '5',
      title: 'Past Tense Quick Revision',
      content: 'Simple rule cards and mini exercises to convert present tense sentences into past tense accurately.',
      category: 'Grammar'
    },
    {
      id: '6',
      title: 'School and Career Vocabulary Pack',
      content: '40 high-frequency words for school, jobs, and interviews with easy definitions and sample usage.',
      category: 'Vocabulary'
    },
    {
      id: '7',
      title: 'Reading: Market Day Dialogue',
      content: 'A practical dialogue between customer and shopkeeper to improve reading fluency and context understanding.',
      category: 'Reading'
    },
    {
      id: '8',
      title: 'Speaking Confidence Challenges',
      content: 'Five 2-minute speaking prompts to build confidence before live tutor chat practice.',
      category: 'Speaking'
    },
  ];
};

export const clearAllData = () => {
  localStorage.clear();
};
