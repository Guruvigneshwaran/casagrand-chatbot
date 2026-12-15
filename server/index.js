import { createAppServer } from './app.js';

const port = Number(process.env.PORT) || 3001;
const server = createAppServer();

server.listen(port, () => {
  console.log(`Casagrand server running at http://localhost:${port}`);
});
