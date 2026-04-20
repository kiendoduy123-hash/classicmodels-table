import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Chào bạn! Tớ là trợ lý ảo phân tích ClassicModels. Bạn muốn hỏi gì về dữ liệu hôm nay?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage = { sender: 'user', text: inputText };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/chat', { prompt: userMessage.text });
      setMessages(prev => [...prev, { sender: 'bot', text: response.data.answer }]);
    } catch (error) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Xin lỗi, tớ đang gặp sự cố kết nối với hệ thống. Vui lòng kiểm tra lại API Key.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Chat Bubble Icon */}
      <div 
        className="chat-bubble"
        onClick={() => setIsOpen(!isOpen)}
      >
        💬
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window fade-in">
          <div className="chat-header">
            <h4>Trợ lý AI ClassicModels</h4>
            <button onClick={() => setIsOpen(false)} style={{background: 'none', border: 'none', color: 'white', cursor: 'pointer'}}>✖</button>
          </div>
          
          <div className="chat-body">
            {messages.map((ms, index) => (
              <div key={index} className={`message ${ms.sender}`}>
                <div className="message-content">{ms.text}</div>
              </div>
            ))}
            {loading && (
               <div className="message bot">
                 <div className="message-content">Đang châm cứu dữ liệu...</div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-footer">
            <input 
              type="text" 
              placeholder="Nhập câu hỏi (VD: Ai mua nhiều nhất?)" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button onClick={handleSend} disabled={loading}>Gửi</button>
          </div>
        </div>
      )}
    </>
  );
}

export default Chatbot;
