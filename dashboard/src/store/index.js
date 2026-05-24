import { defineStore } from 'pinia';

export const usePresenceStore = defineStore('presence', {
  state: () => ({
    logs:            [],
    devicesMap:      new Map(), // mac -> details

    // Métricas vindas da API /stats (fonte primária)
    _statsOnline:    null,    // null = ainda não carregado
    _statsScanners:  null,
  }),

  getters: {
    /**
     * Usa o valor da API quando disponível.
     * Cai para o cálculo local enquanto a API não responder.
     */
    totalOnline(state) {
      if (state._statsOnline !== null) return state._statsOnline;
      // Fallback: dispositivos vistos nos últimos 5 min no cache local
      const fiveMinsAgo = Date.now() - 5 * 60 * 1000;
      return Array.from(state.devicesMap.values()).filter(
        d => new Date(d.lastSeen).getTime() > fiveMinsAgo
      ).length;
    },

    activeScanners(state) {
      if (state._statsScanners !== null) return state._statsScanners;
      // Fallback: scanner_ids únicos nos logs locais
      const scanners = new Set(state.logs.map(l => l.scanner_id).filter(Boolean));
      return scanners.size;
    },

    recentLogs(state) {
      return state.logs.slice(0, 100);
    },
  },

  actions: {
    /** Atualiza as métricas vindas de GET /api/stats */
    setStats({ totalOnline, activeScanners }) {
      this._statsOnline   = totalOnline;
      this._statsScanners = activeScanners;
    },

    setInitialData(historicalLogs) {
      this.logs = historicalLogs;
      historicalLogs.forEach(log => {
        if (log.devices) {
          this.devicesMap.set(log.devices.mac_address, {
            mac:      log.devices.mac_address,
            status:   log.status,
            lastSeen: log.detected_at,
            rssi:     log.rssi,
          });
        }
      });
    },

    handleIncomingEvent(data) {
      this.logs.unshift({
        id:          Math.random().toString(36),
        rssi:        data.rssi,
        status:      data.status,
        scanner_id:  data.scanner_id,
        detected_at: data.timestamp,
        devices:     { mac_address: data.mac, device_name: null, type: null },
      });

      this.devicesMap.set(data.mac, {
        mac:      data.mac,
        status:   data.status,
        lastSeen: data.timestamp,
        rssi:     data.rssi,
      });

      // Atualização otimista: incrementa _statsOnline se for um MAC novo no cache
      if (this._statsOnline !== null) {
        // Será corrigido no próximo polling — não forçamos aqui para evitar drift
      }

      if (this.logs.length > 500) this.logs.pop();
    },
  },
});
