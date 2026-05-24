import { supabase } from '../config/supabase.js';

export const getDevices = async (request, reply) => {
  try {
    const { data, error } = await supabase
      .from('presence_logs')
      .select(`
        id,
        rssi,
        status,
        detected_at,
        scanner_id,
        devices (
          mac_address,
          device_name,
          type
        )
      `)
      .order('detected_at', { ascending: false })
      .limit(100);

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch device logs' });
    }

    // Map the database constraint status to display-friendly status
    const mappedData = data.map(log => {
      let status = log.status;
      if (status === 'detected' || !status) {
        status = 'nearby';
        if (log.rssi > -60) status = 'inside';
        else if (log.rssi < -90) status = 'outside';
      }
      return {
        ...log,
        status
      };
    });

    return reply.send({ success: true, data: mappedData });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const getAllDevices = async (request, reply) => {
  try {
    const { data, error } = await supabase
      .from('devices')
      .select('*')
      .order('last_seen', { ascending: false });

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch devices' });
    }

    return reply.send({ success: true, data });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const updateDevice = async (request, reply) => {
  try {
    const { id } = request.params;
    const { device_name, type, alias, trusted, icon } = request.body;

    const { data, error } = await supabase
      .from('devices')
      .update({
        device_name,
        type,
        alias,
        trusted,
        icon,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to update device' });
    }

    return reply.send({ success: true, data });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};
