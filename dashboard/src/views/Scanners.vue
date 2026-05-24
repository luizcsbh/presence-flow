<template>
  <div class="p-8 animate-fade-in">
    <header class="mb-8 flex justify-between items-center">
      <div>
        <h2 class="text-4xl font-bold text-gray-50 tracking-tight">Scanners</h2>
        <p class="text-gray-400 mt-2 text-lg">Manage your ESP32 scanner devices and deployment locations.</p>
      </div>
      <button 
        @click="openCreateModal"
        class="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg hover:shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
        <span>Add Scanner</span>
      </button>
    </header>

    <!-- Scanner Grid/List -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
    
    <div v-else-if="scanners.length === 0" class="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-12 text-center">
      <svg class="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
      <h3 class="text-xl font-bold text-gray-300">No Scanners Found</h3>
      <p class="text-gray-500 mt-1">Get started by adding your first scanner device.</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div 
        v-for="scanner in scanners" 
        :key="scanner.id"
        class="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-300"
      >
        <!-- Background Gradient Glow -->
        <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 group-hover:opacity-100 opacity-0 transition-opacity"></div>
        
        <!-- Header Info -->
        <div class="flex justify-between items-start mb-4 relative z-10">
          <div>
            <h4 class="text-xl font-bold text-gray-100 group-hover:text-white transition-colors">{{ scanner.name }}</h4>
            <span class="inline-flex items-center space-x-1 text-xs text-gray-400 mt-1">
              <svg class="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              <span>{{ scanner.location || 'No location set' }}</span>
            </span>
          </div>
          <span 
            :class="scanner.active ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'"
            class="px-2.5 py-0.5 text-xs font-bold rounded-full border shadow-sm"
          >
            {{ scanner.active ? 'Active' : 'Inactive' }}
          </span>
        </div>

        <!-- IP / Technical details -->
        <div class="space-y-2 text-sm text-gray-400 border-t border-gray-700/50 pt-4 relative z-10">
          <div class="flex justify-between">
            <span class="text-gray-500">IP Address:</span>
            <span class="font-mono text-gray-300">{{ scanner.ip_address || 'Dynamic / DHCP' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Last Seen:</span>
            <span class="text-gray-300">
              {{ scanner.last_seen ? new Date(scanner.last_seen).toLocaleString() : 'Never' }}
            </span>
          </div>
        </div>

        <!-- Card Actions -->
        <div class="flex items-center space-x-3 mt-6 border-t border-gray-700/50 pt-4 relative z-10">
          <button 
            @click="openEditModal(scanner)"
            class="flex-1 py-2 px-4 bg-gray-700/50 hover:bg-gray-700 text-gray-300 hover:text-white rounded-xl text-xs font-semibold border border-gray-600/30 transition-all cursor-pointer text-center"
          >
            Edit
          </button>
          <button 
            @click="confirmDelete(scanner)"
            class="py-2 px-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl text-xs font-semibold border border-red-500/20 hover:border-red-500 transition-all cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Scanner Edit/Create Dialog Modal -->
    <div 
      v-if="modalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div 
        class="bg-gray-800 border border-gray-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300"
      >
        <div class="px-6 py-4 border-b border-gray-700 bg-gray-900/40 flex justify-between items-center">
          <h3 class="text-lg font-bold text-gray-100">
            {{ isEditing ? 'Edit Scanner' : 'Add New Scanner' }}
          </h3>
          <button @click="closeModal" class="text-gray-400 hover:text-white transition-colors cursor-pointer">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <form @submit.prevent="saveScanner" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Scanner Name *</label>
            <input 
              v-model="form.name" 
              type="text" 
              placeholder="e.g. ESP32-Lab" 
              required
              class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Location</label>
            <input 
              v-model="form.location" 
              type="text" 
              placeholder="e.g. Main Office / Hallway" 
              class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">IP Address</label>
            <input 
              v-model="form.ip_address" 
              type="text" 
              placeholder="e.g. 192.168.1.100" 
              class="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono"
            />
          </div>

          <div class="flex items-center space-x-3 pt-2">
            <input 
              v-model="form.active" 
              id="active"
              type="checkbox" 
              class="w-4.5 h-4.5 text-blue-600 bg-gray-900 border-gray-700 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
            />
            <label for="active" class="text-sm font-medium text-gray-300 cursor-pointer">Active and Listening</label>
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
import { ref, reactive, onMounted } from 'vue';
import { fetchScanners, createScanner, updateScanner, deleteScanner } from '../services/api';

const scanners = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const isEditing = ref(false);
const editingId = ref(null);

const form = reactive({
  name: '',
  location: '',
  ip_address: '',
  active: true
});

const loadScanners = async () => {
  loading.value = true;
  try {
    const res = await fetchScanners();
    if (res && res.success) {
      scanners.value = res.data;
    }
  } catch (err) {
    console.error('Failed to load scanners', err);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  isEditing.value = false;
  editingId.value = null;
  form.name = '';
  form.location = '';
  form.ip_address = '';
  form.active = true;
  modalOpen.value = true;
};

const openEditModal = (scanner) => {
  isEditing.value = true;
  editingId.value = scanner.id;
  form.name = scanner.name;
  form.location = scanner.location || '';
  form.ip_address = scanner.ip_address || '';
  form.active = scanner.active;
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
};

const saveScanner = async () => {
  try {
    const payload = { ...form };
    if (isEditing.value) {
      await updateScanner(editingId.value, payload);
    } else {
      await createScanner(payload);
    }
    closeModal();
    await loadScanners();
  } catch (err) {
    console.error('Failed to save scanner', err);
  }
};

const confirmDelete = async (scanner) => {
  if (confirm(`Are you sure you want to delete scanner "${scanner.name}"?`)) {
    try {
      await deleteScanner(scanner.id);
      await loadScanners();
    } catch (err) {
      console.error('Failed to delete scanner', err);
    }
  }
};

onMounted(() => {
  loadScanners();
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
