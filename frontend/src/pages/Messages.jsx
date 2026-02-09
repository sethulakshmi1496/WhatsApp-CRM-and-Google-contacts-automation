import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FaPlus, FaFilter, FaSearch, FaTimes, FaCommentDots } from 'react-icons/fa';
import './Messages.css';

export default function Messages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [showSendModal, setShowSendModal] = useState(false);
    const [sendForm, setSendForm] = useState({ phone: '', text: '' });
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const res = await api.get('messages/');
            // Sort by timestamp desc
            const sorted = res.data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            setMessages(sorted);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            await api.post('messages/send/', sendForm);
            setSendForm({ phone: '', text: '' });
            setShowSendModal(false);
            fetchMessages();
        } catch (error) {
            alert('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    // Group messages by Date
    const getGroupedMessages = () => {
        const groups = {};
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();

        messages.filter(m =>
            m.to_phone.includes(searchTerm) || m.body.toLowerCase().includes(searchTerm.toLowerCase())
        ).forEach(msg => {
            const d = new Date(msg.timestamp).toDateString();
            let label = d;
            if (d === today) label = 'Today';
            else if (d === yesterday) label = 'Yesterday';

            if (!groups[label]) groups[label] = [];
            groups[label].push(msg);
        });
        return groups;
    };

    const grouped = getGroupedMessages();

    return (
        <div className="content-area">
            <div className="page-header">
                <div>
                    <h2>Messages</h2>
                    <p>View message history and send new messages</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {/* Search logic could go here or separate */}
                    <button className="btn btn-primary" onClick={() => setShowSendModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                        <FaPlus /> New Message
                    </button>
                </div>
            </div>

            {/* Search (Optional, if needed) */}
            <div style={{ marginBottom: '20px' }}>
                <input
                    placeholder="Search messages..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
            </div>

            {loading ? (
                <p style={{ textAlign: 'center', color: '#718096' }}>Loading messages...</p>
            ) : Object.keys(grouped).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#a0aec0' }}>
                    <FaCommentDots size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>No messages found.</p>
                </div>
            ) : (
                Object.keys(grouped).map(dateLabel => (
                    <div key={dateLabel} className="category-group">
                        <div className="category-header">
                            <div className="category-title">
                                <h3>{dateLabel}</h3>
                                <span className="message-count">{grouped[dateLabel].length} Messages</span>
                            </div>
                        </div>
                        <div className="messages-grid">
                            {grouped[dateLabel].map(msg => (
                                <div key={msg.id} className="message-card">
                                    <div className="message-header">
                                        <h4>{msg.to_phone}</h4>
                                        <span className={`source-badge ${msg.status}`}>
                                            {msg.status}
                                        </span>
                                    </div>
                                    <div className="message-body">
                                        {msg.body}
                                    </div>
                                    <div className="message-meta">
                                        <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                                        {/* <span>ID: {msg.id}</span> */}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}

            {/* Send Message Modal */}
            {showSendModal && (
                <div className="modal">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Send New Message</h3>
                            <button className="close-btn" onClick={() => setShowSendModal(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleSend}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Recipient Phone</label>
                                    <input
                                        required
                                        placeholder="+1234567890"
                                        value={sendForm.phone}
                                        onChange={e => setSendForm({ ...sendForm, phone: e.target.value })}
                                    />
                                    <small style={{ color: '#718096', fontSize: '12px' }}>Include country code (e.g., +1)</small>
                                </div>
                                <div className="form-group">
                                    <label>Message Content</label>
                                    <textarea
                                        required
                                        rows={5}
                                        placeholder="Type your message here..."
                                        value={sendForm.text}
                                        onChange={e => setSendForm({ ...sendForm, text: e.target.value })}
                                        style={{ resize: 'vertical' }}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowSendModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={sending}>
                                    {sending ? 'Sending...' : 'Send Message'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
