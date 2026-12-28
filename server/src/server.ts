import { createServer } from 'node:http';
import { app } from './app.js';
import { env } from './config/env.js';
import { initSockets } from './sockets/index.js';

const server = createServer(app);
initSockets(server);

server.listen(env.PORT, () => {
  console.log(`API em http://localhost:${env.PORT}/api (documentação em /api/docs)`);
});
