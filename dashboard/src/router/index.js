import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';
import Scanners from '../views/Scanners.vue';
import Devices from '../views/Devices.vue';

const routes = [
  { path: '/', component: Dashboard },
  { path: '/scanners', component: Scanners },
  { path: '/devices', component: Devices },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
