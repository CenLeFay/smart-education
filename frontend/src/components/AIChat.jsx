import { useState, useEffect, useRef } from 'react';
import { chatWithAI } from '../api';
import { Send, User, Bot } from 'lucide-react';

const AIChat = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好！我是智慧助教。有什么关于课程的问题我可以帮你解答吗？' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // Filter history for API
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await chatWithAI(input, history);
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，我遇到了一些问题，请稍后再试。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[80vh] border rounded-lg bg-white shadow-md max-w-4xl mx-auto">
      <div className="p-4 border-b bg-indigo-600 text-white font-bold rounded-t-lg flex items-center gap-2">
        <Bot size={24} /> AI 智能助教
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-start max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`p-2 rounded-full ${msg.role === 'user' ? 'bg-indigo-100' : 'bg-gray-200'} mx-2 flex-shrink-0`}>
                {msg.role === 'user' ? <User size={20} className="text-indigo-600" /> : <Bot size={20} className="text-gray-600" />}
              </div>
              <div className={`p-3 rounded-lg shadow-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-white text-gray-800 border border-gray-100'}`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {loading && (
           <div className="flex justify-start">
             <div className="flex items-center gap-2 ml-14 text-gray-500 bg-gray-100 px-4 py-2 rounded-lg">
                <div className="animate-pulse">●</div>
                <div className="animate-pulse delay-75">●</div>
                <div className="animate-pulse delay-150">●</div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t bg-white rounded-b-lg flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          placeholder="输入你的问题..."
          disabled={loading}
        />
        <button 
            onClick={handleSend} 
            disabled={loading || !input.trim()} 
            className={`px-6 py-2 rounded-lg flex items-center justify-center transition-colors ${loading || !input.trim() ? 'bg-gray-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg'}`}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default AIChat;
