import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function waitForPort(port, host = 'localhost', timeout = 5000) {
    return new Promise((resolve, reject) => {
        const start = Date.now();
        const check = () => {
            const socket = new net.Socket();
            socket.setTimeout(1000);
            socket.on('connect', () => {
                socket.destroy();
                resolve();
            });
            socket.on('error', () => {
                socket.destroy();
                if (Date.now() - start > timeout) reject(new Error('Timeout waiting for port'));
                else setTimeout(check, 100);
            });
            socket.on('timeout', () => {
                socket.destroy();
                setTimeout(check, 100);
            });
            socket.connect(port, host);
        };
        check();
    });
}

export async function dev() {
    console.log('Starting FinDash backend...');
    const backendPath = path.join(__dirname, '..', 'dev-server.js');
    const backend = spawn('node', [backendPath], { stdio: 'inherit' });

    // Wait until WebSocket server is listening
    try {
        await waitForPort(4000, 'localhost', 5000);
        console.log('Backend ready! Starting frontend...');
    } catch (err) {
        console.error('Backend did not start in time', err);
        backend.kill();
        return;
    }

    const frontendPath = path.join(process.cwd(), '');
    const frontend = spawn('npm', ['start'], {
        cwd: frontendPath,
        stdio: 'inherit',
        shell: true
    });

    backend.on('exit', code => console.log(`Backend exited with code ${code}`));
    frontend.on('exit', code => console.log(`Frontend exited with code ${code}`));
}
