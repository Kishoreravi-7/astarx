import React, { useState, useEffect } from 'react';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hello! I am your SOI Health AI Assistant. How can I help you today?", sender: 'bot', time: 'Just now' }
    ]);
    const [input, setInput] = useState('');

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { text: input, sender: 'user', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        try {
            const response = await fetch('http://localhost:5000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: input })
            });
            const data = await response.json();
            const botMsg = { text: data.response, sender: 'bot', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            const errorMsg = { text: "Error: Could not reach ASTAR-X AI.", sender: 'bot', time: 'Just now' };
            setMessages(prev => [...prev, errorMsg]);
        }
    };

    return (
        <div className="chatbot-container">
            {isOpen && (
                <div className="chat-window active" id="chatWindow">
                    <div className="chat-header">
                        <div className="header-info">
                            <div className="bot-avatar">
                                <i className="fas fa-robot"></i>
                                <div className="status-dot"></div>
                            </div>
                            <div className="header-text">
                                <h3>ASTAR-X AI</h3>
                                <span>Online • Expert Assistant</span>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="close-btn"><i className="fas fa-times"></i></button>
                    </div>
                    <div className="chat-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`message ${msg.sender}`}>
                                <div className="msg-content">{msg.text}</div>
                                <div className="msg-time">{msg.time}</div>
                            </div>
                        ))}
                    </div>
                    <div className="chat-input-area">
                        <div className="input-container">
                            <button className="action-btn">
                                <i className="fas fa-microphone"></i>
                            </button>
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="How can I help you?"
                            />
                            <button onClick={handleSend} className="send-btn">
                                <i className="fas fa-paper-plane"></i>
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className="chatbot-button" onClick={() => setIsOpen(!isOpen)}>
                <div className="icon-pulse"></div>
                <i className="fas fa-comment-dots"></i>
            </div>
        </div>
    );
};

export default Chatbot;
