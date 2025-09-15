'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface AIBotProps {
  onClose: () => void;
}

export default function AIBot({ onClose }: AIBotProps) {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('お待たせ！');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    setIsLoading(true);
    setResponse('考え中...');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      if (res.ok) {
        const data = await res.json();
        setResponse(data.response || 'エラーが発生しました');
      } else {
        setResponse('APIエラーが発生しました');
      }
    } catch (error) {
      setResponse('通信エラーが発生しました');
    } finally {
      setIsLoading(false);
      setMessage('');
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-full h-full relative bg-[#1a1a2e]">
        {/* Background Pattern */}
        <div className="absolute inset-0 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] grid-rows-[repeat(auto-fill,120px)] gap-0.5 p-0.5 opacity-30 overflow-hidden">
          {Array.from({ length: 100 }).map((_, i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center text-4xl opacity-60"
            >
              {['🤖', '💬', '🎨', '✨', '🚀', '💡', '🌟'][i % 7]}
            </div>
          ))}
        </div>

        {/* Response Area */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4/5 max-w-[800px] max-h-[60vh] bg-black/90 rounded-[20px] p-8 shadow-2xl overflow-y-auto">
          <p className="text-white text-lg leading-relaxed">{response}</p>
        </div>

        {/* Input Area */}
        <form
          onSubmit={handleSubmit}
          className="absolute left-0 right-0 bottom-0 bg-gradient-to-t from-[#1a1a2e] to-[#1a1a2e]/90 p-5 border-t-2 border-white/10"
        >
          <div className="max-w-[800px] mx-auto flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="質問を入力してください..."
              className="flex-1 px-5 py-4 text-base border-2 border-white/20 rounded-full bg-white/10 text-white outline-none focus:border-purple-500 focus:bg-white/15 transition-all placeholder:text-white/50"
              disabled={isLoading}
              autoFocus
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white border-none rounded-full text-base font-bold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              {isLoading ? '処理中' : '回答'}
            </button>
          </div>
        </form>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="fixed top-5 right-10 text-white text-4xl font-bold cursor-pointer bg-black/30 w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 hover:bg-black/50 transition-all z-50"
          aria-label="閉じる"
        >
          ×
        </button>
      </div>
    </motion.div>
  );
}