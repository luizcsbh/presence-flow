import mqtt from 'mqtt';
import dotenv from 'dotenv';
dotenv.config();

export const connectMqtt = () => {
  const client = mqtt.connect(`mqtt://${process.env.MQTT_HOST || 'localhost'}:${process.env.MQTT_PORT || 1883}`);
  return client;
};
