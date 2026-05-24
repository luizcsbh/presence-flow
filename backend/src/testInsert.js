import { supabase } from './config/supabase.js';

async function test() {
  const { data: device, error: devErr } = await supabase.from('devices').select('id').limit(1).single();
  if (devErr || !device) {
    console.error('No device found or error:', devErr);
    return;
  }
  console.log('Selected device:', device);
  
  // Try inserting status 'inside'
  const { error: error1 } = await supabase.from('presence_logs').insert({
    device_id: device.id,
    rssi: -50,
    status: 'inside'
  });
  console.log('Status inside error:', error1);
  
  // Try inserting status 'detected'
  const { error: error2 } = await supabase.from('presence_logs').insert({
    device_id: device.id,
    rssi: -50,
    status: 'detected'
  });
  console.log('Status detected error:', error2);
}

test();
