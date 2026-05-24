import { getStats } from '../controllers/statsController.js';

export default async function (fastify, opts) {
  fastify.get('/', getStats);
}
