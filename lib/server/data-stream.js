import { WebSocketServer } from 'ws';

export function startDataStream(port = 4000) {
    const wss = new WebSocketServer({ port });

    const tickers = ['AAPL', 'TSLA', 'GOOG', 'BTC', 'ETH'];

    setInterval(() => {
        const updates = tickers.map(t => ({
            ticker: t,
            price: (100 + Math.random() * 500).toFixed(2),
            time: new Date().toISOString()
        }));

        wss.clients.forEach(client => client.send(JSON.stringify(updates)));
    }, 1000);

    return wss;
}
