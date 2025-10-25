const socket = io();

const menu = document.getElementById('menu');
const game = document.getElementById('game');
const messages = document.getElementById('messages');
const pointsSpan = document.getElementById('points');
const playersList = document.getElementById('playersList');

let currentRoom = '';

document.getElementById('createRoom').onclick = () => {
    const roomName = document.getElementById('roomName').value;
    const maxPlayers = parseInt(document.getElementById('maxPlayers').value);
    socket.emit('createRoom', { roomName, maxPlayers });
};

document.getElementById('joinRoom').onclick = () => {
    const roomName = document.getElementById('roomName').value;
    socket.emit('joinRoom', { roomName });
};

socket.on('roomCreated', (roomName) => {
    currentRoom = roomName;
    menu.style.display = 'none';
    game.style.display = 'block';
});

socket.on('errorMessage', (msg) => {
    messages.innerText = msg;
});

document.getElementById('kuti').onclick = () => {
    socket.emit('click', currentRoom);
};

socket.on('updatePoints', (points) => {
    pointsSpan.innerText = points;
});

socket.on('updatePlayers', (players) => {
    playersList.innerHTML = '';
    for (const id in players) {
        const li = document.createElement('li');
        li.innerText = `${id} (очки: ${players[id].score})`;
        playersList.appendChild(li);
    }
});
