import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FaGoogle, FaWhatsapp, FaEnvelope, FaUsers, FaExclamationTriangle } from 'react-icons/fa';
import './Dashboard.css';

export default function Dashboard() {
    const [googleStatus, setGoogleStatus] = useState({ connected: false, loading: true });
    const [whatsappStatus, setWhatsappStatus] = useState({ status: 'disconnected', loading: true });
    const [stats, setStats] = useState({ messages: 0, customers: 0, failed: 0 });
    const [recentActivity, setRecentActivity] = useState([]);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const googleRes = await api.get('google/status/');
            setGoogleStatus({ ...googleRes.data, loading: false });
        } catch (error) {
            console.error("Google status error", error);
            setGoogleStatus({ connected: false, loading: false });
        }

        try {
            const whatsappRes = await api.get('whatsapp/status/');
            setWhatsappStatus({ status: whatsappRes.data.status, loading: false });
        } catch (error) {
            console.error("WhatsApp status error", error);
            setWhatsappStatus({ status: 'disconnected', loading: false });
        }

        try {
            const [msgRes, custRes] = await Promise.all([
                api.get('messages/'),
                api.get('customers/')
            ]);
            const messages = msgRes.data;
            const failed = messages.filter(m => m.status === 'failed').length;
            setStats({
                messages: messages.length,
                customers: custRes.data.length,
                failed: failed
            });
            // Mock recent activity from messages
            setRecentActivity(messages.slice(0, 5));
        } catch (error) {
            console.error("Stats fetch error", error);
        }
    };

    const handleGoogleConnect = async () => {
        try {
            const res = await api.get('google/authorize/');
            window.location.href = res.data.url;
        } catch (error) {
            alert('Failed to initiate Google connection');
        }
    };

    return (
        <div className="content-area">
            <div className="page-header">
                <div>
                    <h2>Dashboard</h2>
                    <p>Overview of your automation system</p>
                </div>

                <button className="google-connect-btn" onClick={handleGoogleConnect} disabled={googleStatus.connected}>
                    <FaGoogle className="icon" style={{ color: googleStatus.connected ? '#34A853' : '#EA4335' }} />
                    {googleStatus.loading ? 'Loading...' : googleStatus.connected ? 'Google Connected' : 'Connect Google'}
                </button>
            </div>

            <div className="stats-grid">
                {/* Total Messages */}
                <div className="stat-card">
                    <div className="stat-icon">
                        <FaEnvelope />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{stats.messages}</div>
                        <div className="stat-label">Total Messages</div>
                    </div>
                </div>

                {/* Active Customers */}
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #4fd1c5 0%, #38b2ac 100%)' }}>
                        <FaUsers />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{stats.customers}</div>
                        <div className="stat-label">Active Customers</div>
                    </div>
                </div>

                {/* Failed Messages */}
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fc8181 0%, #e53e3e 100%)' }}>
                        <FaExclamationTriangle />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{stats.failed}</div>
                        <div className="stat-label">Failed Messages</div>
                    </div>
                </div>

                {/* WhatsApp Status */}
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: whatsappStatus.status === 'connected' ? 'linear-gradient(135deg, #68d391 0%, #48bb78 100%)' : 'linear-gradient(135deg, #feb2b2 0%, #e53e3e 100%)' }}>
                        <FaWhatsapp />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value" style={{ fontSize: '20px' }}>
                            {whatsappStatus.loading ? '...' : whatsappStatus.status === 'connected' ? 'Connected' : 'Disconnected'}
                        </div>
                        <div className="stat-label">WhatsApp Status</div>
                    </div>
                </div>
            </div>

            <div className="recent-activity">
                <h3>Recent Activity</h3>
                <div className="activity-list">
                    {recentActivity.length > 0 ? recentActivity.map((msg, index) => (
                        <div key={index} className="activity-item">
                            <div className={`activity-status ${msg.status}`}>
                                {msg.status}
                            </div>
                            <div className="activity-details">
                                <div className="activity-phone">{msg.to_phone}</div>
                                <div className="activity-time">{new Date(msg.timestamp).toLocaleString()}</div>
                            </div>
                            <div style={{ color: '#718096', fontSize: '14px' }}>
                                {msg.body.substring(0, 50)}...
                            </div>
                        </div>
                    )) : (
                        <div className="no-activity">No recent activity</div>
                    )}
                </div>
            </div>
        </div>
    );
}
