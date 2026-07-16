import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { API_BASE_URL } from '../config/env';

import { Platform } from 'react-native';

// Polyfill for React Native to support STOMP string encoding (Web already has TextEncoder)
if (Platform.OS !== 'web') {
  require('text-encoding');
}

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.isConnected = false;
  }

  connect(onConnected, onError) {
    if (this.isConnected) {
      if (onConnected) onConnected();
      return;
    }

    const socketUrl = `${API_BASE_URL}/ws`.replace('/api/ws', '/ws'); // Handle trailing paths
    const socket = new SockJS(socketUrl);

    this.stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: (str) => console.log('STOMP: ', str),
    });

    this.stompClient.onConnect = (frame) => {
      this.isConnected = true;
      if (onConnected) onConnected();
    };

    this.stompClient.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
      if (onError) onError(frame);
    };

    this.stompClient.activate();
  }

  disconnect() {
    if (this.stompClient !== null) {
      this.stompClient.deactivate();
    }
    this.isConnected = false;
  }

  subscribeToLocation(bookingId, callback) {
    if (!this.isConnected || !this.stompClient) return null;
    return this.stompClient.subscribe(`/topic/booking/${bookingId}`, (message) => {
      if (message.body) {
        callback(JSON.parse(message.body));
      }
    });
  }

  publishLocation(bookingId, providerId, latitude, longitude, heading = 0) {
    if (!this.isConnected || !this.stompClient) return;
    this.stompClient.publish({
      destination: '/app/location.update',
      body: JSON.stringify({ bookingId, providerId, latitude, longitude, heading }),
    });
  }
}

const webSocketService = new WebSocketService();
export default webSocketService;
