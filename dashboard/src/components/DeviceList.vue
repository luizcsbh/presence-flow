<template>
  <div class="bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden shadow-2xl mt-8 animate-fade-in">
    <div class="px-6 py-5 border-b border-gray-700 bg-gray-800/50 flex justify-between items-center">
      <h3 class="text-xl font-bold text-gray-100">Live Feed</h3>
      <span class="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-full border border-blue-500/30">
        {{ logs.length }} records
      </span>
    </div>
    
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-gray-900/50 text-gray-400 text-sm uppercase tracking-wider">
            <th class="px-6 py-4 font-semibold">MAC Address</th>
            <th class="px-6 py-4 font-semibold">Status</th>
            <th class="px-6 py-4 font-semibold">Signal (RSSI)</th>
            <th class="px-6 py-4 font-semibold">Time</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-700/50">
          <transition-group name="list">
            <tr v-for="log in logs" :key="log.id" class="hover:bg-gray-700/30 transition-colors group">
              <td class="px-6 py-4 font-mono text-gray-300 text-sm group-hover:text-white transition-colors">
                {{ log.devices?.mac_address }}
              </td>
              <td class="px-6 py-4">
                <span :class="{
                  'bg-emerald-500/20 text-emerald-400 border-emerald-500/30': log.status === 'inside',
                  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30': log.status === 'nearby',
                  'bg-gray-500/20 text-gray-400 border-gray-500/30': log.status === 'outside',
                }" class="px-3 py-1 text-xs font-bold rounded-full border capitalize shadow-sm">
                  {{ log.status }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                  <div class="w-24 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                    <div class="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 h-1.5 rounded-full" :style="{ width: calculateSignalWidth(log.rssi) }"></div>
                  </div>
                  <span class="text-xs text-gray-400 font-medium w-8">{{ log.rssi }}</span>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ new Date(log.detected_at).toLocaleTimeString() }}
              </td>
            </tr>
          </transition-group>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { usePresenceStore } from '../store';

const store = usePresenceStore();
const logs = computed(() => store.recentLogs);

const calculateSignalWidth = (rssi) => {
  const percent = Math.max(0, Math.min(100, (100 - (-rssi - 30) * 1.4)));
  return `${percent}%`;
};
</script>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
  background-color: rgba(59, 130, 246, 0.2);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
