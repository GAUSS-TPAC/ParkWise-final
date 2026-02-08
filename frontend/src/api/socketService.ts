import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const SOCKET_URL = 'http://localhost:8085/ws';

export const createSocketClient = (onMessage: (message: any) => void) => {
    const client = new Client({
        webSocketFactory: () => new SockJS(SOCKET_URL),
        debug: (str) => {
            console.log('WebSocket Debug:', str);
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
    });

    client.onConnect = (frame) => {
        console.log('✅ WebSocket Connecté');
        client.subscribe('/topic/gate-events', (message) => {
            if (message.body) {
                const event = JSON.parse(message.body);
                onMessage(event);
            }
        });
    };

    client.onStompError = (frame) => {
        console.error('❌ Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
    };

    return client;
};
