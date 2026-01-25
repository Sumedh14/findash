import { parentPort } from 'worker_threads';

parentPort.on('message', msg => {
    if (msg.type === 'compute') {
        const result = msg.data.map(t => ({
            ...t,
            value: Number(t.price) * (Math.random() * 10) // analytics computation
        }));
        parentPort.postMessage({ type: 'result', result });
    }
});
