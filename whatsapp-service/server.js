const { default: makeWASocket, DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const express = require('express');
const cors = require('cors');
const QRCode = require('qrcode');
const http = require('http');
const socketIo = require('socket.io');
const pino = require('pino');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

let sock;
let qrCodeData = null;
let isReady = false;
let clientInfo = null;

async function initializeClient() {
    console.log('Initializing WhatsApp client (Baileys)...');

    const { state, saveCreds } = await useMultiFileAuthState('baileys_auth_info');
    const { version, isLatest } = await fetchLatestBaileysVersion();
    console.log(`using WA v${version.join('.')}, isLatest: ${isLatest}`);

    sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        // browser: Browsers.macOS('Chrome'), // Removed to fix 405 error
        syncFullHistory: false,
        connectTimeoutMs: 60000,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log('QR Code received');
            try {
                qrCodeData = await QRCode.toDataURL(qr);
                io.emit('qr', qrCodeData);
            } catch (err) {
                console.error('Error generating QR code:', err);
            }
        }

        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed due to ', lastDisconnect.error, ', reconnecting ', shouldReconnect);
            isReady = false;
            qrCodeData = null;
            io.emit('disconnected', 'Connection closed');

            // Reconnect if not logged out
            if (shouldReconnect) {
                initializeClient();
            } else {
                // Logged out
                console.log('Logged out. Please re-scan QR code.');
                // Clear auth info to allow new scan
                const fs = require('fs');
                fs.rm('baileys_auth_info', { recursive: true, force: true }, () => {
                    initializeClient();
                });
            }
        } else if (connection === 'open') {
            console.log('opened connection');
            isReady = true;
            qrCodeData = null;
            clientInfo = {
                id: sock.user.id,
                name: sock.user.name || sock.user.notify
            };
            io.emit('ready', { status: 'connected', info: clientInfo });
        }
    });

    // Listen for incoming messages
    sock.ev.on('messages.upsert', async (m) => {
        const messages = m.messages;

        for (const msg of messages) {
            // Only process incoming messages (not sent by us)
            if (!msg.key.fromMe && msg.message) {
                try {
                    // Get sender info
                    const senderId = msg.key.remoteJid;
                    const senderNumber = senderId.replace('@s.whatsapp.net', '');

                    // Get contact name
                    let senderName = msg.pushName || senderNumber;

                    console.log(`📩 Incoming message from: ${senderName} (${senderNumber})`);

                    // Call Django webhook to save customer and sync to Google Contacts
                    const axios = require('axios');
                    try {
                        const response = await axios.post('http://localhost:8000/api/webhooks/whatsapp/message', {
                            phone: senderNumber,
                            name: senderName,
                            admin_id: 1 // TODO: Get actual admin ID from session/config
                        });

                        if (response.data.success) {
                            console.log(`✅ Customer synced: ${senderName}`);
                            if (response.data.google_sync.synced) {
                                console.log(`✅ Google Contacts: ${response.data.google_sync.action}`);
                            } else {
                                console.log(`⚠️  Google sync failed: ${response.data.google_sync.reason}`);
                            }
                        }
                    } catch (webhookError) {
                        console.error('❌ Webhook error:', webhookError.message);
                    }
                } catch (error) {
                    console.error('Error processing message:', error);
                }
            }
        }
    });
}

// API Routes
app.get('/status', (req, res) => {
    res.json({
        status: isReady ? 'connected' : 'disconnected',
        info: clientInfo
    });
});

app.get('/qr', (req, res) => {
    if (qrCodeData) {
        res.json({ qr_image: qrCodeData });
    } else if (isReady) {
        res.json({ status: 'connected', message: 'Already connected' });
    } else {
        res.json({ status: 'loading', message: 'Generating QR code...' });
    }
});

app.post('/send-message', async (req, res) => {
    const { phone, message } = req.body;

    if (!isReady) {
        return res.status(400).json({ error: 'WhatsApp not connected' });
    }

    try {
        // Format phone number (remove + and add @s.whatsapp.net)
        const chatId = phone.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        await sock.sendMessage(chatId, { text: message });
        res.json({ success: true, message: 'Message sent' });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/disconnect', async (req, res) => {
    try {
        await sock.logout();
        // logout triggers connection.update 'close' which handles cleanup
        res.json({ success: true });
    } catch (e) {
        res.json({ success: false, error: e.message });
        const fs = require('fs');
        fs.rm('baileys_auth_info', { recursive: true, force: true }, () => {
            initializeClient();
        });
    }
});

// Socket.IO connection
io.on('connection', (socket) => {
    console.log('Client connected via socket');

    // Send current status
    if (qrCodeData) {
        socket.emit('qr', qrCodeData);
    } else if (isReady) {
        socket.emit('ready', { status: 'connected', info: clientInfo });
    }

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`WhatsApp service running on port ${PORT}`);
    initializeClient();
});
