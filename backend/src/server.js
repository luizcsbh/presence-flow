import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import deviceRoutes from './routes/deviceRoutes.js';
import scannerRoutes from './routes/scannerRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import { connectMqtt } from './config/mqtt.js';
import { initSocket } from './sockets/socketHandler.js';
import { processPresenceData } from './services/presenceService.js';

dotenv.config();

const fastify = Fastify({ logger: true });

fastify.register(cors, { 
  origin: "*"
});

// Setup WebSocket
const io = new Server(fastify.server, { cors: { origin: "*" } });
initSocket(io);

// Setup MQTT
const mqttClient = connectMqtt();

mqttClient.on('connect', () => {
  fastify.log.info('Connected to MQTT Broker');
  mqttClient.subscribe('presence/#');
});

mqttClient.on('error', (err) => {
  fastify.log.error(`MQTT connection error: ${err.message}`);
});

mqttClient.on('close', () => {
  fastify.log.warn('MQTT connection closed');
});

mqttClient.on('reconnect', () => {
  fastify.log.info('MQTT reconnecting...');
});

mqttClient.on('message', async (topic, message) => {
  const payload = message.toString();
  fastify.log.info(`MQTT Message received on ${topic}: ${payload}`);
  
  const processedData = await processPresenceData(payload);
  
  if (processedData) {
    // Broadcast via WebSockets to all connected dashboard clients
    io.emit('presence_update', processedData);
  }
});

// Register Routes
fastify.register(deviceRoutes, { prefix: '/api/devices' });
fastify.register(scannerRoutes, { prefix: '/api/scanners' });
fastify.register(statsRoutes, { prefix: '/api/stats' });

fastify.get('/', async () => {
  return { status: 'PresenceFlow Backend API' };
});

const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
