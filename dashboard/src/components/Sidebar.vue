<template>
  <aside class="w-64 bg-[#111827] h-screen fixed top-0 left-0 flex flex-col items-center py-6 shadow-2xl border-r border-gray-800 z-30">
    <div class="px-6 mb-8 flex items-center space-x-2">
      <div class="h-8 w-8 rounded-lg bg-gradient-to-tr from-blue-500 to-emerald-500 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">PF</div>
      <h1 class="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 tracking-wider">PresenceFlow</h1>
    </div>
    
    <nav class="w-full px-4 flex flex-col space-y-1">
      <router-link 
        to="/" 
        class="flex items-center space-x-3 py-3 px-4 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/60 transition-all duration-200 border-l-2 border-transparent"
        exact-active-class="bg-[#1F2937]/75 text-blue-400 border-l-2 border-blue-500 pl-3.5"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z"></path></svg>
        <span class="font-medium text-sm">Dashboard</span>
      </router-link>

      <router-link 
        to="/scanners" 
        class="flex items-center space-x-3 py-3 px-4 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/60 transition-all duration-200 border-l-2 border-transparent"
        exact-active-class="bg-[#1F2937]/75 text-blue-400 border-l-2 border-blue-500 pl-3.5"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-1.414a5 5 0 117.072 0M12 13a1 1 0 100-2 1 1 0 000 2z"></path></svg>
        <span class="font-medium text-sm">Scanners</span>
      </router-link>

      <router-link 
        to="/devices" 
        class="flex items-center space-x-3 py-3 px-4 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/60 transition-all duration-200 border-l-2 border-transparent"
        exact-active-class="bg-[#1F2937]/75 text-blue-400 border-l-2 border-blue-500 pl-3.5"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
        <span class="font-medium text-sm">Devices</span>
      </router-link>
    </nav>
  </aside>
</template>
