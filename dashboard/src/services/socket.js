import { io } from 'socket.io-client';
import { usePresenceStore } from '../store';

let socket = null;

export const initSocket = () => {
  if (socket) return;
  
  socket = io('http://localhost:3000');

  socket.on('connect', () => {
    console.log('Connected to Real-Time Server');
  });

  socket.on('presence_update', (data) => {
    const store = usePresenceStore();
    store.handleIncomingEvent(data);
  });
};
