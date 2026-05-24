import {
  getScanners,
  createScanner,
  updateScanner,
  deleteScanner
} from '../controllers/scannerController.js';

export default async function (fastify, opts) {
  fastify.get('/', getScanners);
  fastify.post('/', createScanner);
  fastify.put('/:id', updateScanner);
  fastify.delete('/:id', deleteScanner);
}
