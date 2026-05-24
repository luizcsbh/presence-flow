import { getDevices, getAllDevices, updateDevice } from '../controllers/deviceController.js';

export default async function (fastify, opts) {
  fastify.get('/', getDevices);
  fastify.get('/all', getAllDevices);
  fastify.put('/:id', updateDevice);
}
