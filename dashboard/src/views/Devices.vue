<template>
  <div class="p-8 animate-fade-in">
    <header class="mb-8">
      <h2 class="text-4xl font-bold text-gray-50 tracking-tight">Devices</h2>
      <p class="text-gray-400 mt-2 text-lg">Inspect and label WiFi or BLE devices detected by your scanners.</p>
    </header>

    <!-- Filters and Search Toolbar -->
    <div class="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl p-5 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xl">
      <!-- Search Input -->
      <div class="w-full md:w-96 relative">
        <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg class="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </span>
        <input 
          v-model="filters.search" 
          type="text" 
          placeholder="Search by MAC, name or alias..." 
          class="w-full bg-gray-900 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
      </div>

      <!-- Select Dropdowns -->
      <div class="flex flex-wrap w-full md:w-auto items-center gap-3">
        <!-- Type Filter -->
        <div class="relative w-full sm:w-40">
          <select 
            v-model="filters.type" 
            class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="wifi">Wi-Fi Only</option>
            <option value="ble">BLE Only</option>
            <option value="unknown">Unknown Type</option>
          </select>
          <span class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </span>
        </div>

        <!-- Trusted Filter -->
        <div class="relative w-full sm:w-40">
          <select 
            v-model="filters.trusted" 
            class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
          >
            <option value="">All Trust States</option>
            <option value="trusted">Trusted Only</option>
            <option value="untrusted">Untrusted Only</option>
          </select>
          <span class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </span>
        </div>
      </div>
    </div>

    <!-- Devices List -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
    
    <div v-else-if="filteredDevices.length === 0" class="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-12 text-center">
      <svg class="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
      <h3 class="text-xl font-bold text-gray-300">No Devices Found</h3>
      <p class="text-gray-500 mt-1">Adjust filters or search parameters to find devices.</p>
    </div>

    <div v-else class="bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden shadow-2xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-900/50 text-gray-400 text-sm uppercase tracking-wider">
              <th class="px-6 py-4 font-semibold">MAC Address</th>
              <th class="px-6 py-4 font-semibold">Name / Alias</th>
              <th class="px-6 py-4 font-semibold">Type</th>
              <th class="px-6 py-4 font-semibold">Trust State</th>
              <th class="px-6 py-4 font-semibold">Last Seen</th>
              <th class="px-6 py-4 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-700/50">
            <tr v-for="device in filteredDevices" :key="device.id" class="hover:bg-gray-700/30 transition-colors group">
              <td class="px-6 py-4 font-mono text-gray-300 text-sm group-hover:text-white transition-colors">
                {{ device.mac_address }}
              </td>
              <td class="px-6 py-4">
                <div class="flex flex-col">
                  <span class="text-gray-200 font-semibold group-hover:text-white transition-colors">
                    {{ device.alias || device.device_name || 'Unnamed Device' }}
                  </span>
                  <span v-if="device.alias && device.device_name" class="text-xs text-gray-500">
                    Orig: {{ device.device_name }}
                  </span>
                </div>
              </td>
              <td class="px-6 py-4">
                <span 
                  :class="{
                    'bg-blue-500/20 text-blue-400 border-blue-500/30': device.type === 'wifi',
                    'bg-purple-500/20 text-purple-400 border-purple-500/30': device.type === 'ble',
                    'bg-gray-500/20 text-gray-400 border-gray-500/30': device.type === 'unknown' || !device.type,
                  }" 
                  class="px-2.5 py-0.5 text-xs font-bold rounded-full border capitalize shadow-sm"
                >
                  {{ device.type || 'unknown' }}
                </span>
              </td>
              <td class="px-6 py-4">
                <span 
                  :class="device.trusted ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'"
                  class="inline-flex items-center space-x-1 px-2.5 py-0.5 text-xs font-bold rounded-full border shadow-sm"
                >
                  <svg v-if="device.trusted" class="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M2.166 4.9L10 1.154l7.834 3.746a1 1 0 01.597.904V11a8 8 0 01-16 0V5.804a1 1 0 01.597-.904zM10 13.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" clip-rule="evenodd"></path></svg>
                  <svg v-else class="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
                  <span>{{ device.trusted ? 'Trusted' : 'Untrusted' }}</span>
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ device.last_seen ? new Date(device.last_seen).toLocaleString() : 'Never' }}
              </td>
              <td class="px-6 py-4 text-center">
                <button 
                  @click="openEditModal(device)"
                  class="py-1.5 px-4 bg-gray-700/50 hover:bg-gray-700 text-gray-300 hover:text-white rounded-xl text-xs font-semibold border border-gray-600/30 transition-all cursor-pointer"
                >
                  Edit
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Device Edit Dialog Modal -->
    <div 
      v-if="modalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div 
        class="bg-gray-800 border border-gray-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300"
      >
        <div class="px-6 py-4 border-b border-gray-700 bg-gray-900/40 flex justify-between items-center">
          <h3 class="text-lg font-bold text-gray-100">Edit Device</h3>
          <button @click="closeModal" class="text-gray-400 hover:text-white transition-colors cursor-pointer">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <form @submit.prevent="saveDevice" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">MAC Address</label>
            <input 
              :value="editingDevice?.mac_address" 
              type="text" 
              disabled
              class="w-full bg-gray-900/50 border border-gray-800 rounded-xl px-4 py-2.5 text-gray-500 font-mono text-sm cursor-not-allowed outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Device Name (Detected)</label>
            <input 
              v-model="form.device_name" 
              type="text" 
              placeholder="Hardware Broadcast Name"
              class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Alias / Custom Label</label>
            <input 
              v-model="form.alias" 
              type="text" 
              placeholder="e.g. John's iPhone" 
              class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Device Type</label>
            <div class="relative">
              <select 
                v-model="form.type" 
                class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
              >
                <option value="unknown">Unknown</option>
                <option value="wifi">Wi-Fi</option>
                <option value="ble">BLE (Bluetooth Low Energy)</option>
              </select>
              <span class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
              </span>
            </div>
          </div>

          <div class="flex items-center space-x-3 pt-2">
            <input 
              v-model="form.trusted" 
              id="trusted"
              type="checkbox" 
              class="w-4.5 h-4.5 text-blue-600 bg-gray-900 border-gray-700 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
            />
            <label for="trusted" class="text-sm font-medium text-gray-300 cursor-pointer">Trust this device</label>
          </div>

          <div class="flex items-center space-x-3 justify-end pt-4 border-t border-gray-700/50 mt-6">
            <button 
              type="button" 
              @click="closeModal" 
              class="py-2.5 px-5 bg-gray-700/50 hover:bg-gray-700 text-gray-300 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="py-2.5 px-5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold shadow-lg transition-all cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { fetchDevices, updateDevice } from '../services/api';

const devices = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const editingDevice = ref(null);

const filters = reactive({
  search: '',
  type: '',
  trusted: ''
});

const form = reactive({
  device_name: '',
  alias: '',
  type: 'unknown',
  trusted: false
});

const loadDevices = async () => {
  loading.value = true;
  try {
    const res = await fetchDevices();
    if (res && res.success) {
      devices.value = res.data;
    }
  } catch (err) {
    console.error('Failed to load devices', err);
  } finally {
    loading.value = false;
  }
};

const openEditModal = (device) => {
  editingDevice.value = device;
  form.device_name = device.device_name || '';
  form.alias = device.alias || '';
  form.type = device.type || 'unknown';
  form.trusted = device.trusted;
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
  editingDevice.value = null;
};

const saveDevice = async () => {
  try {
    await updateDevice(editingDevice.value.id, { ...form });
    closeModal();
    await loadDevices();
  } catch (err) {
    console.error('Failed to update device', err);
  }
};

const filteredDevices = computed(() => {
  return devices.value.filter(device => {
    // 1. Search Query Match
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const macMatch = device.mac_address?.toLowerCase().includes(q);
      const nameMatch = device.device_name?.toLowerCase().includes(q);
      const aliasMatch = device.alias?.toLowerCase().includes(q);
      if (!macMatch && !nameMatch && !aliasMatch) return false;
    }
    
    // 2. Type Match
    if (filters.type && device.type !== filters.type) {
      return false;
    }
    
    // 3. Trust State Match
    if (filters.trusted) {
      if (filters.trusted === 'trusted' && !device.trusted) return false;
      if (filters.trusted === 'untrusted' && device.trusted) return false;
    }

    return true;
  });
});

onMounted(() => {
  loadDevices();
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
