import React, { useState, useEffect, useRef } from 'react';
import { Menu, Plus, MessageSquare, Send, User, BrainCircuit, Wallet, Sparkles } from 'lucide-react';

const App = () => {
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);

  // Placeholder conversation state
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your AI financial planning assistant. How can I help you today? We can project your 30-day spend or analyze specific stocks.'
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    // 1. Immediately add the user's message to the chat
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    
    // 2. Add a temporary "loading" message from the assistant
    setMessages(prev => [...prev, { role: 'assistant', content: '', isThinking: true }]);

    try {
      // 3. Ping the local Ollama server
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3.2:1b', 
          prompt: `You are an expert AI financial planner. Answer this query clearly and concisely, using bullet points if helpful: ${userMessage}`,
          stream: false 
        }),
      });

      if (!response.ok) throw new Error('Ollama connection failed');

      const data = await response.json();

      // 4. Replace the "Thinking..." message with the real answer
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg.isThinking) {
          newMessages[newMessages.length - 1] = { 
            role: 'assistant', 
            content: data.response 
          };
        }
        return newMessages;
      });

    } catch (error) {
      console.error("Error communicating with Ollama:", error);
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg.isThinking) {
          newMessages[newMessages.length - 1] = { 
            role: 'assistant', 
            content: 'Error: Could not reach the local AI server. Please ensure Ollama is running.' 
          };
        }
        return newMessages;
      });
    }
  };

  return (
    <div className="flex h-screen bg-[#0d1117] text-gray-100 font-sans">
      
      {/* Sidebar - Chat History */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-[#161b22] border-r border-gray-800 transition-all duration-300 overflow-hidden flex flex-col hidden md:flex`}>
        <div className="p-4">
          <button className="flex items-center justify-center gap-2 w-full p-2 rounded-lg bg-[#238636] hover:bg-[#2ea043] transition-colors text-white font-medium text-sm">
            <Plus size={16} />
            <span>New plan</span>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-3 mb-2 mt-4">Recent Projects</p>
          <button className="flex items-center gap-3 w-full p-2 rounded-md hover:bg-gray-800 transition-colors text-gray-300 group">
            <MessageSquare size={16} className="text-gray-500 group-hover:text-indigo-400" />
            <span className="text-sm truncate">Tata Motors Analysis</span>
          </button>
          <button className="flex items-center gap-3 w-full p-2 rounded-md hover:bg-gray-800 transition-colors text-gray-300 group">
            <Wallet size={16} className="text-gray-500 group-hover:text-emerald-400" />
            <span className="text-sm truncate">March Spending</span>
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-[#0d1117]">
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:block hidden hover:bg-gray-800 p-2 rounded-lg transition-colors">
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="text-indigo-400" size={20} />
              <h1 className="text-lg font-semibold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">AI Financial Planner</h1>
            </div>
          </div>
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-8">
          <div className="max-w-3xl mx-auto space-y-8">
            {messages.map((msg, index) => (
              <div key={index} className={`flex gap-6 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/5">
                    <BrainCircuit size={22} className="text-indigo-400" />
                  </div>
                )}
                
                <div className={`px-5 py-3 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                    : 'bg-[#161b22] border border-gray-800 text-gray-100'
                } ${msg.role === 'user' ? 'max-w-[70%]' : 'max-w-[85%]'}`}>
                  {msg.isThinking ? (
                    <div className="thinking-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  ) : (
                    <div className="text-sm md:text-[15px] leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-10 h-10 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0 shadow-lg">
                    <User size={22} className="text-gray-400" />
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-gray-800 bg-[#0d1117]">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSend} className="relative flex items-center group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your spending or request a stock analysis..."
                className="w-full bg-[#161b22] text-white rounded-2xl pl-5 pr-14 py-4 outline-none border border-gray-800 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 transition-all placeholder-gray-600"
              />
              <button 
                type="submit"
                disabled={!input.trim()}
                className="absolute right-2.5 p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl disabled:opacity-20 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-600/20"
              >
                <Send size={18} />
              </button>
            </form>
            <p className="text-center text-[11px] text-gray-500 mt-4 flex items-center justify-center gap-1.5 font-medium">
              <Sparkles size={12} className="text-indigo-400/50" />
              Empowered by AI. Always cross-verify critical financial decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;