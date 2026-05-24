import { supabase } from './config/supabase.js';

async function test() {
  console.log('Connecting to Supabase at:', process.env.SUPABASE_URL || 'using default');
  
  const { data: scanners, error: sErr } = await supabase.from('scanners').select('*');
  console.log('Scanners:', scanners, 'Error:', sErr);
  
  const { data: devices, error: dErr } = await supabase.from('devices').select('*');
  console.log('Devices:', devices, 'Error:', dErr);
  
  const { data: logs, error: lErr } = await supabase.from('presence_logs').select('*');
  console.log('Logs:', logs, 'Error:', lErr);
}

test();
