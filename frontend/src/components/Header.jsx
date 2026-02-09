import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Header.css';
import { useLocation } from 'react-router-dom';

export default function Header() {
    const [whatsappStatus, setWhatsappStatus] = useState('disconnected');
    const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
    const location = useLocation();

    useEffect(() => {
        // Update time every second
        const timer = setInterval(() => {
            setCurrentTime(new Date().toLocaleTimeString());
        }, 1000);

        // Fetch status initially and poll every 10 seconds?
        fetchStatus();
        const statusTimer = setInterval(fetchStatus, 10000);

        return () => {
            clearInterval(timer);
            clearInterval(statusTimer);
        };
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await api.get('whatsapp/status/');
            setWhatsappStatus(res.data.status);
        } catch (error) {
            console.error(error);
            setWhatsappStatus('disconnected');
        }
    };

    // Determine title based on location
    const getPageTitle = () => {
        switch (location.pathname) {
            case '/': return 'Dashboard';
            case '/customers': return 'Customer Management';
            case '/messages': return 'Messages';
            case '/templates': return 'Templates';
            case '/whatsapp': return 'Connect WhatsApp';
            default: return 'WhatsApp Automation';
        }
    };

    return (
        <div className="header">
            <div className="header-left">
                <h1>{getPageTitle()}</h1>
            </div>

            <div className="header-right">
                <div className={`status-indicator ${whatsappStatus === 'connected' ? 'connected' : ''}`}>
                    <span className="status-dot"></span>
                    <span className="status-text">
                        {whatsappStatus === 'connected' ? 'Connected' : 'Disconnected'}
                    </span>
                </div>
                <div className="time">{currentTime}</div>
            </div>
        </div>
    );
}
