<template>
  <div class="p-8">
    <header class="mb-8 flex justify-between items-end">
      <div>
        <h2 class="text-4xl font-bold text-gray-50 tracking-tight">Real-time Presence</h2>
        <p class="text-gray-400 mt-2 text-lg">Monitor presence and signals across your space.</p>
      </div>
      <div class="flex items-center space-x-3 bg-gray-800/80 px-4 py-2 rounded-full border border-gray-700 shadow-inner">
        <span class="relative flex h-3 w-3">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
        </span>
        <span class="text-sm text-gray-300 font-medium">Live Server Connected</span>
      </div>
    </header>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <!-- Total Online -->
      <div class="bg-gray-800/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-gray-700 flex flex-col items-center justify-center transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 group-hover:opacity-100 opacity-0 transition-opacity"></div>

        <!-- Skeleton loader enquanto busca dados -->
        <div v-if="loadingStats" class="h-16 w-24 rounded-xl bg-gray-700/60 animate-pulse relative z-10"></div>
        <span v-else class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-indigo-500 relative z-10 tabular-nums transition-all duration-500">
          {{ store.totalOnline }}
        </span>

        <span class="text-gray-400 text-sm mt-3 uppercase tracking-widest font-bold relative z-10">Total Online</span>

        <!-- Indicador de última atualização -->
        <span v-if="lastUpdated" class="text-gray-600 text-xs mt-1 relative z-10">
          atualizado {{ lastUpdatedRelative }}
        </span>
      </div>
      
      <!-- Active Scanners -->
      <div class="bg-gray-800/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-gray-700 flex flex-col items-center justify-center transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 group-hover:opacity-100 opacity-0 transition-opacity"></div>

        <div v-if="loadingStats" class="h-16 w-24 rounded-xl bg-gray-700/60 animate-pulse relative z-10"></div>
        <span v-else class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-teal-500 relative z-10 tabular-nums transition-all duration-500">
          {{ store.activeScanners }}
        </span>

        <span class="text-gray-400 text-sm mt-3 uppercase tracking-widest font-bold relative z-10">Active Scanners</span>

        <span v-if="statsError" class="text-red-400 text-xs mt-1 relative z-10 flex items-center gap-1">
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
          sem conexão
        </span>
      </div>
    </div>

    <!-- Live Feed Table Component -->
    <DeviceList />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { usePresenceStore } from '../store';
import { initSocket } from '../services/socket';
import { fetchHistoricalData, fetchStats } from '../services/api';
import DeviceList from '../components/DeviceList.vue';

const store        = usePresenceStore();
const loadingStats = ref(true);
const statsError   = ref(false);
const lastUpdated  = ref(null);

/** Texto relativo ex: "há 12s" */
const lastUpdatedRelative = computed(() => {
  if (!lastUpdated.value) return '';
  const diff = Math.round((Date.now() - lastUpdated.value) / 1000);
  if (diff < 60)  return `há ${diff}s`;
  if (diff < 3600) return `há ${Math.round(diff / 60)}min`;
  return `há ${Math.round(diff / 3600)}h`;
});

/** Busca métricas do endpoint /api/stats e atualiza o store */
const refreshStats = async () => {
  try {
    statsError.value = false;
    const res = await fetchStats();
    if (res?.success && res.data) {
      store.setStats(res.data);
      lastUpdated.value = Date.now();
    }
  } catch (e) {
    console.error('[Dashboard] Falha ao buscar /api/stats:', e);
    statsError.value = true;
  } finally {
    loadingStats.value = false;
  }
};

let pollingTimer = null;

onMounted(async () => {
  // 1. Busca stats imediatamente
  await refreshStats();

  // 2. Polling a cada 30 segundos para manter os contadores atualizados
  pollingTimer = setInterval(refreshStats, 30_000);

  // 3. Carrega histórico de logs
  try {
    const res = await fetchHistoricalData();
    if (res?.data) store.setInitialData(res.data);
  } catch (e) {
    console.error('[Dashboard] Falha ao buscar dados históricos:', e);
  }

  // 4. Conecta WebSocket (atualiza a tabela em tempo real)
  initSocket();
});

onUnmounted(() => {
  if (pollingTimer) clearInterval(pollingTimer);
});
</script>
