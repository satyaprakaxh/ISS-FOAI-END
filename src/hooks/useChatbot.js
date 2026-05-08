import { useState, useEffect, useCallback, useRef } from 'react';
import { sendChatMessage } from '../services/aiService';
import { useDashboard } from '../context/DashboardContext';

const STORAGE_KEY = 'chatbot_messages';
const MAX_MESSAGES = 30;

function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveMessages(msgs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-MAX_MESSAGES)));
}

export function useChatbot() {
  const dashboardData = useDashboard();
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  const addMessage = useCallback((role, content) => {
    const msg = {
      id: Date.now() + Math.random(),
      role,
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg].slice(-MAX_MESSAGES));
    return msg;
  }, []);

  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    addMessage('user', trimmed);
    setInput('');
    setLoading(true);

    try {
      const reply = await sendChatMessage(trimmed, dashboardData);
      addMessage('bot', reply);
    } catch (err) {
      addMessage('bot', `⚠️ ${err.message || 'An error occurred. Please try again.'}`);
    } finally {
      setLoading(false);
    }
  }, [loading, addMessage, dashboardData]);

  const clearChat = useCallback(() => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const toggleOpen = useCallback(() => setIsOpen((prev) => !prev), []);

  return {
    messages,
    input,
    setInput,
    loading,
    isOpen,
    toggleOpen,
    sendMessage,
    clearChat,
  };
}
