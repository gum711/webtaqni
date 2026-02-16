import React, { useState, useRef, useEffect } from 'react';
import { FaPaperPlane, FaRobot, FaUser } from 'react-icons/fa';
import { Message } from '../types';
import { INITIAL_BOT_MESSAGE } from '../constants';
import { sendMessageToGemini } from '../services/geminiService';
import TypingIndicator from './TypingIndicator';

interface ChatInterfaceProps {
  isVisible: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ isVisible }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      text: INITIAL_BOT_MESSAGE,
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isVisible]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!inputText.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Prepare history for Gemini
      // Format: { role: 'user' | 'model', parts: [{ text: string }] }
      const history = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const botResponseText = await sendMessageToGemini(userMsg.text, history);

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponseText,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: 'عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-4xl mx-auto h-[80vh] flex flex-col glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-white/10 backdrop-blur-lg animate-in fade-in slide-in-from-bottom-10 duration-700">
      
      {/* Chat Header */}
      <div className="bg-primary/80 p-4 flex items-center gap-4 border-b border-white/10 text-white">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
            {/* SVG Bot Avatar Placeholder */}
            <FaRobot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="font-bold text-lg">تقني (Taqni)</h2>
          <div className="flex items-center gap-2 text-xs text-blue-200">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            متصل الآن
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/20">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                msg.sender === 'user'
                  ? 'bg-secondary text-white'
                  : 'bg-primary text-white'
              }`}
            >
              {msg.sender === 'user' ? <FaUser size={14} /> : <FaRobot size={16} />}
            </div>
            
            <div
              className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-md ${
                msg.sender === 'user'
                  ? 'bg-secondary text-white rounded-tr-none'
                  : 'bg-white text-gray-800 rounded-tl-none'
              }`}
            >
              {msg.text}
              <div
                className={`text-[10px] mt-1 text-right opacity-70 ${
                    msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                }`}
              >
                {msg.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center mt-1">
                     <FaRobot size={16} className="text-white" />
                </div>
                <TypingIndicator />
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/5 border-t border-white/10 backdrop-blur-md">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center gap-3 relative"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="اكتب رسالتك هنا..."
            className="flex-1 bg-white/90 text-gray-800 placeholder-gray-500 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-secondary transition-all shadow-inner"
            dir="auto"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="w-12 h-12 rounded-full bg-secondary hover:bg-primary text-white flex items-center justify-center transition-all duration-300 transform hover:scale-110 disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
            aria-label="Send message"
          >
            <FaPaperPlane className={`ml-1 ${isLoading ? 'opacity-0' : 'opacity-100'}`} />
            {isLoading && (
                <div className="absolute w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            )}
          </button>
        </form>
        <p className="text-center text-xs text-white/40 mt-2 font-light">
          تقني - رفيقك في مشوارك التدريبي
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;