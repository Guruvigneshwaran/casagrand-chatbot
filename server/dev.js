import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppServer } from './app.js';

const apiPort = Number(process.env.API_PORT) || 3001;
const apiServer = createAppServer();
const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteCli = path.join(projectDirectory, 'node_modules', 'vite', 'bin', 'vite.js');
let viteProcess;

apiServer.listen(apiPort, () => {
  viteProcess = spawn(process.execPath, [viteCli, '--configLoader', 'runner'], {
    cwd: projectDirectory,
    stdio: 'inherit'
  });
  console.log(`Mock API: http://localhost:${apiPort}/api/demo-data`);

  viteProcess.on('exit', code => {
    apiServer.close(() => process.exit(code ?? 0));
  });
});

function stop() {
  viteProcess?.kill();
  apiServer.close(() => process.exit(0));
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
