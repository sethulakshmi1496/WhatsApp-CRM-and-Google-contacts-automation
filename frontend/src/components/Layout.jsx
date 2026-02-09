import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHome, FaUsers, FaCommentDots, FaFileAlt, FaSignOutAlt, FaWhatsapp } from 'react-icons/fa';
import Header from './Header';
import './Layout.css';

export default function Layout({ children }) {
    const { logout, user } = useAuth();
    const location = useLocation();

    const menuItems = [
        { name: 'Dashboard', path: '/', icon: <FaHome /> },
        { name: 'Connect WhatsApp', path: '/whatsapp', icon: <FaWhatsapp /> },
        { name: 'Customers', path: '/customers', icon: <FaUsers /> },
        { name: 'Messages', path: '/messages', icon: <FaCommentDots /> },
        { name: 'Templates', path: '/templates', icon: <FaFileAlt /> },
    ];

    return (
        <div className="layout">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>WhatsApp Auto</h2>
                    <p>Automation System</p>
                </div>

                <nav className="sidebar-nav">
                    {menuItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span className="nav-label">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={logout}>
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>
                    {/* <div style={{ marginTop: '10px', fontSize: '12px', textAlign: 'center', opacity: 0.7 }}>
                        Logged in as: {user?.username || 'Admin'}
                    </div> */}
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <Header />
                {children}
            </main>
        </div>
    );
}
