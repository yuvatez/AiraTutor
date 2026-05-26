import React, { createContext, useContext, useState, useEffect } from 'react';
import type { FeedbackData } from '../services/geminiService';

export interface PracticeSession {
  id: string;
  topic: string;
  category: string;
  date: string;
  duration: number; // in seconds
  transcript: string;
  feedback: FeedbackData;
}

interface PracticeContextType {
  sessions: PracticeSession[];
  apiKey: string;
  isDarkMode: boolean;
  addSession: (topic: string, category: string, duration: number, transcript: string, feedback: FeedbackData) => PracticeSession;
  deleteSession: (id: string) => void;
  clearHistory: () => void;
  setApiKey: (key: string) => void;
  toggleTheme: () => void;
}

const PracticeContext = createContext<PracticeContextType | undefined>(undefined);

export const PracticeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [apiKey, setApiKeyState] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Load configuration from localStorage on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem('aira_sessions');
    if (savedSessions) {
      try {
        setSessions(JSON.parse(savedSessions));
      } catch (e) {
        console.error("Error loading sessions from local storage:", e);
      }
    }

    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKeyState(savedKey);
    }

    const savedTheme = localStorage.getItem('aira_theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    } else {
      setIsDarkMode(true); // default to futuristic dark mode
    }
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.remove('light-mode');
      localStorage.setItem('aira_theme', 'dark');
    } else {
      root.classList.add('light-mode');
      localStorage.setItem('aira_theme', 'light');
    }
  }, [isDarkMode]);

  const addSession = (
    topic: string,
    category: string,
    duration: number,
    transcript: string,
    feedback: FeedbackData
  ): PracticeSession => {
    const newSession: PracticeSession = {
      id: Math.random().toString(36).substring(2, 9),
      topic,
      category,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      duration,
      transcript,
      feedback,
    };

    const updated = [newSession, ...sessions];
    setSessions(updated);
    localStorage.setItem('aira_sessions', JSON.stringify(updated));
    return newSession;
  };

  const deleteSession = (id: string) => {
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem('aira_sessions', JSON.stringify(updated));
  };

  const clearHistory = () => {
    setSessions([]);
    localStorage.removeItem('aira_sessions');
  };

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    if (key) {
      localStorage.setItem('gemini_api_key', key);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  return (
    <PracticeContext.Provider
      value={{
        sessions,
        apiKey,
        isDarkMode,
        addSession,
        deleteSession,
        clearHistory,
        setApiKey,
        toggleTheme,
      }}
    >
      {children}
    </PracticeContext.Provider>
  );
};

export const usePractice = () => {
  const context = useContext(PracticeContext);
  if (!context) {
    throw new Error('usePractice must be used within a PracticeProvider');
  }
  return context;
};
