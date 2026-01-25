// lib/server/dev-server.js
import { startDataStream } from './data-stream.js';
import { Worker } from 'worker_threads';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Starting FinDash backend with analytics...');

// Start WebSocket server
const wss = startDataStream(4000);
console.log('Server running on ws://localhost:4000');

// Create Worker
const workerPath = path.join(__dirname, 'worker-analytist.js');
const worker = new Worker(workerPath);

// Forward updates from WebSocket to worker
setInterval(() => {
  const tickers = ['AAPL', 'TSLA', 'GOOG', 'BTC', 'ETH'];
  const rawData = tickers.map(t => ({
    ticker: t,
    price: (100 + Math.random() * 500).toFixed(2),
    time: new Date().toISOString()
  }));

  worker.postMessage({ type: 'compute', data: rawData });
}, 1000);

// Send computed data to all clients
worker.on('message', (msg) => {
  if (msg.type === 'result') {
    const computedData = msg.result;
    wss.clients.forEach(client => {
      if (client.readyState === client.OPEN) {
        client.send(JSON.stringify(computedData));
      }
    });
  }
});
