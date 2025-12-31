const net = require('net');
const INIT_ENGINE = require('./torch-4-lite-0cc85c4.js');

const PORT = 3333;

const engine = {
    listener: (line) => {
        if (currentSocket) {
            currentSocket.write(line + '\n');
        }
    },
    locateFile: (path) => {
        if (path.endsWith('.wasm')) {
            return './torch-4-lite-0cc85c4.wasm';
        }
        if (path.endsWith('torch.worker.js')) {
            return './torch-4-lite-0cc85c4.js';
        }
        return './' + path;
    },
    mainScriptUrlOrBlob: './torch-4-lite-0cc85c4.js'
};

let currentSocket = null;

console.log('Loading engine...');

const torchFunc = INIT_ENGINE();

torchFunc(engine).then((torch) => {
    console.log('Torch Engine Ready!');
    const sendCommand = torch.cwrap('command', null, ['string']);

    net.createServer((socket) => {
        console.log('GUI connected.');
        currentSocket = socket;

        socket.on('data', (data) => {
            const lines = data.toString().split('\n');
            lines.forEach(line => {
                const trimmed = line.trim();
                if (trimmed) {
                    console.log('Command received:', trimmed);
                    sendCommand(trimmed);
                }
            });
        });

        socket.on('end', () => {
            console.log('GUI disconnected.');
            currentSocket = null;
        });

        socket.on('error', (err) => {
            console.error('Socket error:', err);
        });
    }).listen(PORT, '127.0.0.1');

    console.log(`Bridge listening on port ${PORT}`);
    console.log(`Connect from GUI via 127.0.0.1:${PORT}`);
});
