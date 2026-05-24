import { supabase } from '../config/supabase.js';

export const processPresenceData = async (payload) => {
  try {
    const data = JSON.parse(payload);
    const { mac, rssi, scanner_id } = data;
    
    if (!mac || !rssi) {
      console.warn('Invalid presence payload: missing mac or rssi');
      return null;
    }

    // 1. Upsert Device
    const { data: device, error: deviceError } = await supabase
      .from('devices')
      .upsert(
        { mac_address: mac, updated_at: new Date().toISOString() },
        { onConflict: 'mac_address' }
      )
      .select('id')
      .single();

    if (deviceError) {
      console.error('Error upserting device:', deviceError);
      return null;
    }

    const deviceId = device.id;

    // 2. Determine presence status based on RSSI threshold
    let status = 'nearby';
    if (rssi > -60) status = 'inside';
    else if (rssi < -90) status = 'outside';

    // 3. Insert Presence Log
    const { error: logError } = await supabase
      .from('presence_logs')
      .insert({
        device_id: deviceId,
        rssi: rssi,
        status: 'detected', // Satisfy check constraint check (status in ('detected', 'lost'))
        scanner_id: scanner_id || null
      });

    if (logError) {
      console.error('Error inserting log:', logError);
      return null;
    }

    return { mac, rssi, status, scanner_id, timestamp: new Date().toISOString() };
  } catch (error) {
    console.error('Failed to parse presence payload:', error.message);
    return null;
  }
};
