import { supabase } from './config/supabase.js';

async function test() {
  const { data: scanners, error: scErr } = await supabase.from('scanners').select('*');
  console.log('Scanners in DB:', scanners, 'Error:', scErr);
}
test();
