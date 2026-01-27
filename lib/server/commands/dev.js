import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'net';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Wait until a port is open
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

// Spawn frontend or backend with proper cleanup
function spawnProcess(cmd, args, cwd) {
    const proc = spawn(cmd, args, { stdio: 'inherit', cwd, shell: true });
    proc.on('exit', (code) => console.log(`${cmd} exited with code ${code}`));
    return proc;
}

export async function dev() {
    console.log('Starting FinDash backend...');
    const backendPath = path.join(__dirname, '..', 'dev-server.js');
    const backend = spawnProcess('node', [backendPath], __dirname);

    try {
        await waitForPort(4000, 'localhost', 5000);
        console.log('Backend ready! Starting frontend...');
    } catch (err) {
        console.error('Backend did not start in time', err);
        backend.kill();
        return;
    }

    const frontend = spawnProcess('npm', ['start'], process.cwd());

    // Kill both processes when Ctrl+C or termination happens
    const cleanup = () => {
        console.log('\nShutting down all processes...');
        if (!backend.killed) backend.kill('SIGTERM');
        if (!frontend.killed) frontend.kill('SIGTERM');
        process.exit();
    };

    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);

   //kill backend if frontend exits unexpectedly
    frontend.on('exit', () => {
        if (!backend.killed) backend.kill();
    });

    backend.on('exit', () => {
        if (!frontend.killed) frontend.kill();
    });
}
