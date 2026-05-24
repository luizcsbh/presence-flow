import { supabase } from '../config/supabase.js';

export const getScanners = async (request, reply) => {
  try {
    const { data, error } = await supabase
      .from('scanners')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch scanners' });
    }

    return reply.send({ success: true, data });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const createScanner = async (request, reply) => {
  try {
    const { name, location, ip_address, active } = request.body;

    if (!name) {
      return reply.code(400).send({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('scanners')
      .insert({
        name,
        location,
        ip_address,
        active: active !== undefined ? active : true
      })
      .select()
      .single();

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to create scanner' });
    }

    return reply.code(201).send({ success: true, data });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const updateScanner = async (request, reply) => {
  try {
    const { id } = request.params;
    const { name, location, ip_address, active } = request.body;

    const { data, error } = await supabase
      .from('scanners')
      .update({
        name,
        location,
        ip_address,
        active,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to update scanner' });
    }

    return reply.send({ success: true, data });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const deleteScanner = async (request, reply) => {
  try {
    const { id } = request.params;

    const { error } = await supabase
      .from('scanners')
      .delete()
      .eq('id', id);

    if (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Failed to delete scanner' });
    }

    return reply.send({ success: true, message: 'Scanner deleted successfully' });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};
