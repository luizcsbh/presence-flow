import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

export const fetchHistoricalData = async () => {
  const response = await api.get('/devices');
  return response.data;
};

export const fetchDevices = async () => {
  const response = await api.get('/devices/all');
  return response.data;
};

export const updateDevice = async (id, data) => {
  const response = await api.put(`/devices/${id}`, data);
  return response.data;
};

export const fetchScanners = async () => {
  const response = await api.get('/scanners');
  return response.data;
};

export const createScanner = async (data) => {
  const response = await api.post('/scanners', data);
  return response.data;
};

export const updateScanner = async (id, data) => {
  const response = await api.put(`/scanners/${id}`, data);
  return response.data;
};

export const deleteScanner = async (id) => {
  const response = await api.delete(`/scanners/${id}`);
  return response.data;
};

/**
 * Busca métricas agregadas do dashboard:
 * { totalOnline, activeScanners }
 */
export const fetchStats = async () => {
  const response = await api.get('/stats');
  return response.data;
};

