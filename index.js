const WebSocket = require('ws');
const port = process.env.PORT || 3000;
const wss = new WebSocket.Server({ port });

let players = {};

wss.on('connection', ws => {
    ws.on('message', message => {
        const data = JSON.parse(message);
        
        if (data.type === 'join') {
            ws.id = data.id;
            players[data.id] = ws;
            console.log(`Player ${data.id} joined`);
            
            for (let id in players) {
                if (id != ws.id) {
                    players[id].send(JSON.stringify({ type: 'peer_connected', id: ws.id }));
                    ws.send(JSON.stringify({ type: 'peer_connected', id: id }));
                }
            }
        } else if (data.target && players[data.target]) {
            players[data.target].send(JSON.stringify(data));
        }
    });

    ws.on('close', () => {
        if (ws.id) {
            delete players[ws.id];
            console.log(`Player ${ws.id} disconnected`);
        }
    });
});

console.log(`Server running on port ${port}`);
