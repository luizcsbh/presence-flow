import { supabase } from '../config/supabase.js';

/**
 * GET /api/stats
 * Retorna métricas agregadas para o dashboard:
 *  - totalOnline   : dispositivos vistos nos últimos 5 minutos
 *  - activeScanners: scanners com active = true no banco
 */
export const getStats = async (request, reply) => {
  try {
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    // Dispositivos com sinal detectado nos últimos 5 min
    const { count: totalOnline, error: devErr } = await supabase
      .from('devices')
      .select('id', { count: 'exact', head: true })
      .gte('last_seen', fiveMinsAgo);

    if (devErr) {
      request.log.error(devErr);
      return reply.code(500).send({ error: 'Failed to count online devices' });
    }

    // Scanners marcados como ativos
    const { count: activeScanners, error: scanErr } = await supabase
      .from('scanners')
      .select('id', { count: 'exact', head: true })
      .eq('active', true);

    if (scanErr) {
      request.log.error(scanErr);
      return reply.code(500).send({ error: 'Failed to count active scanners' });
    }

    return reply.send({
      success: true,
      data: {
        totalOnline:     totalOnline    ?? 0,
        activeScanners:  activeScanners ?? 0,
      }
    });
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};
