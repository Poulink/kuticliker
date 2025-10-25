const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public')); // отдаём клиентские файлы

const rooms = {}; // здесь будут наши комнаты

io.on('connection', (socket) => {
    console.log('Новый игрок подключился:', socket.id);

    // Создать новую комнату
    socket.on('createRoom', ({ roomName, maxPlayers }) => {
        if (!rooms[roomName]) {
            rooms[roomName] = {
                players: {},
                maxPlayers: maxPlayers,
                points: 0,
                upgrades: {}
            };
            socket.join(roomName);
            rooms[roomName].players[socket.id] = { score: 0 };
            socket.emit('roomCreated', roomName);
        } else {
            socket.emit('errorMessage', 'Комната уже существует!');
        }
    });

    // Присоединиться к комнате
    socket.on('joinRoom', ({ roomName }) => {
        const room = rooms[roomName];
        if (!room) {
            socket.emit('errorMessage', 'Комната не найдена!');
            return;
        }
        if (Object.keys(room.players).length >= room.maxPlayers) {
            socket.emit('errorMessage', 'Комната полная!');
            return;
        }
        socket.join(roomName);
        room.players[socket.id] = { score: 0 };
        io.to(roomName).emit('updatePlayers', room.players);
    });

    // Игрок кликает на kuti.jpg
    socket.on('click', (roomName) => {
        const room = rooms[roomName];
        if (!room) return;
        room.points += 1;
        io.to(roomName).emit('updatePoints', room.points);
    });

    // Игрок отключился
    socket.on('disconnect', () => {
        for (const roomName in rooms) {
            const room = rooms[roomName];
            if (room.players[socket.id]) {
                delete room.players[socket.id];
                io.to(roomName).emit('updatePlayers', room.players);
            }
        }
        console.log('Игрок отключился:', socket.id);
    });
});

server.listen(3000, () => {
    console.log('Сервер запущен на http://localhost:3000');
});
