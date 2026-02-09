import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './WhatsApp.css';

export default function WhatsApp() {
    const [status, setStatus] = useState('disconnected');
    const [qrCode, setQrCode] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusMessage, setStatusMessage] = useState('Disconnected');
    const [deviceInfo, setDeviceInfo] = useState(null);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await api.get('whatsapp/status/');
            const currentStatus = res.data.status;
            setStatus(currentStatus);

            if (currentStatus === 'connected') {
                setStatusMessage('Connected');
                setDeviceInfo({ name: 'WhatsApp Web', id: 'Connected Device' });
            } else {
                setStatusMessage('Click Connect to link your WhatsApp');
            }
            setLoading(false);
        } catch (error) {
            console.error(error);
            setStatus('disconnected');
            setStatusMessage('Ready to connect');
            setLoading(false);
        }
    };

    const loadQR = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get('whatsapp/qr/');
            if (res.data.qr_image) {
                setQrCode(res.data.qr_image);
                setStatus('waiting');
            } else {
                setError(res.data.message || 'Failed to load QR code');
            }
        } catch (error) {
            console.error(error);
            setError('Failed to load QR code');
        } finally {
            setLoading(false);
        }
    };

    const reloadQr = () => {
        setQrCode(null);
        loadQR();
    };

    const handleDisconnect = async () => {
        if (!window.confirm('Are you sure you want to disconnect?')) return;
        try {
            await api.post('whatsapp/disconnect/');
            setStatus('disconnected');
            setStatusMessage('Disconnected');
            setDeviceInfo(null);
            setQrCode(null);
            loadQR();
        } catch (error) {
            alert('Failed to disconnect');
        }
    };

    return (
        <div className="content-area">
            <div className="page-header">
                <h2>Connect WhatsApp</h2>
                <p>Scan QR code to connect your WhatsApp account</p>
            </div>

            <div className="connect-container">
                <div className={`status-banner ${status === 'connected' ? 'connected' : ''}`}>
                    <div className="status-icon">{status === 'connected' ? '✅' : '⏳'}</div>
                    <div className="status-text">{statusMessage}</div>
                </div>

                {/* Show QR when qrCode exists and not connected */}
                {qrCode && status !== 'connected' && (
                    <div className="qr-section">
                        <div className="qr-card">
                            <h3>Scan QR Code</h3>
                            <div className="qr-code-container">
                                <img src={qrCode} alt="QR Code" className="qr-image" />
                            </div>
                            <div className="qr-instructions">
                                <p><strong>How to connect:</strong></p>
                                <ol>
                                    <li>Open WhatsApp on your phone</li>
                                    <li>Tap Menu or Settings and select Linked Devices</li>
                                    <li>Tap on Link a Device</li>
                                    <li>Point your phone to this screen to capture the code</li>
                                </ol>
                                <button className="secondary-btn" onClick={reloadQr} style={{ marginTop: '1rem', width: '100%' }}>
                                    Generate New QR
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Connected Section */}
                {status === 'connected' && (
                    <div className="connected-section">
                        <div className="success-card">
                            <div className="success-icon">🎉</div>
                            <h3>Successfully Connected!</h3>
                            <div className="device-info">
                                <p><strong>Device:</strong> {deviceInfo?.name || 'WhatsApp'}</p>
                                <p><strong>Number:</strong> {deviceInfo?.id || 'Connected'}</p>
                            </div>
                            <button className="disconnect-btn" onClick={handleDisconnect}>Disconnect</button>
                        </div>
                    </div>
                )}


                {/* Loading Section */}
                {!qrCode && status !== 'connected' && (
                    <div className="waiting-section">
                        <div className="loading-spinner"></div>
                        <p>Initializing WhatsApp connection...</p>
                        <button className="secondary-btn" onClick={reloadQr} style={{ marginTop: '1rem' }}>Reload QR Code</button>
                    </div>
                )}
            </div>
        </div>
    );
}
