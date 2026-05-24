import mqtt from 'mqtt';

const client = mqtt.connect('mqtt://localhost:1883');

client.on('connect', () => {
  console.log('Connected to MQTT Broker');
  
  const payload = JSON.stringify({
    mac: '11:22:33:44:55:66',
    rssi: -45,
    scanner_id: 'c138b1f8-0fe3-4db0-a359-5f210d7a04cc'
  });
  
  console.log('Publishing presence event to presence/ESP32-Lab:', payload);
  client.publish('presence/ESP32-Lab', payload, () => {
    console.log('Message published successfully.');
    client.end();
  });
});

client.on('error', (err) => {
  console.error('MQTT error:', err);
});
