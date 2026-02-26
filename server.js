const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongodb');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const { MongoClient } = mongoose;

const MONGODB_URI = 'mongodb://localhost:27017/chatapp';

let db;
let rooms = new Map();
let users = new Map();

app.use(express.static(__dirname + '/public'));

const generateUniqueId = () => {
  const crypto = require('crypto');
  return crypto.randomBytes(8).toString('hex');
};

const connectToDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    db = mongoose.connection;
    loadExistingRooms();
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

const loadExistingRooms = async () => {
  try {
    const Rooms = db.collection('rooms');
    const savedRooms = await Rooms.find({}).toArray();
    savedRooms.forEach(room => {
      rooms.set(room._id.toString(), {
        id: room._id.toString(),
        name: room.name,
        creator: room.creator,
        messages: room.messages || [],
        createdAt: room.createdAt
      });
    });
    console.log('Loaded', savedRooms.length, 'rooms from database');
  } catch (err) {
    console.error('Error loading rooms:', err);
  }
};

const saveRoom = async (roomData) => {
  try {
    const Rooms = db.collection('rooms');
    const result = await Rooms.updateOne(
      { _id: new mongoose.Types.ObjectId(roomData.id) },
      { 
        $set: { 
          name: roomData.name, 
          creator: roomData.creator,
          messages: roomData.messages,
          createdAt: roomData.createdAt
        } 
      },
      { upsert: true }
    );
    return result;
  } catch (err) {
    console.error('Error saving room:', err);
    throw err;
  }
};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('createRoom', (name) => {
    const userId = socket.id;
    const roomId = generateUniqueId();
    
    const roomData = {
      id: roomId,
      name: name,
      creator: userId,
      messages: [],
      createdAt: new Date()
    };

    rooms.set(roomId, roomData);
    saveRoom(roomData).catch(err => console.error(err));

    socket.join(roomId);
    
    const roomInfo = {
      id: roomId,
      name: name,
      creator: userId,
      messages: []
    };

    io.emit('roomCreated', roomInfo);
    io.to(roomId).emit('newRoom', { roomId, name, creator: userId });
  });

  socket.on('joinRoom', (roomId) => {
    if (rooms.has(roomId)) {
      const room = rooms.get(roomId);
      socket.join(roomId);
      
      const user = {
        id: socket.id,
        username: socket.id.substring(0, 8)
      };
      
      users.set(socket.id, user);
      socket.emit('roomJoined', { roomId, name: room.name, messages: room.messages });
      socket.to(roomId).emit('userJoined', { id: socket.id, username: user.username });
      socket.emit('displayUsers', Array.from(users.values()).map(u => u.username));
    } else {
      socket.emit('error', 'Room not found');
    }
  });

  socket.on('sendMessage', (data) => {
    const { roomId, content, messageId } = data;
    
    if (rooms.has(roomId)) {
      const room = rooms.get(roomId);
      let message;
      
      if (messageId) {
        const existingMessage = room.messages.find(m => m.id === messageId);
        if (existingMessage) {
          existingMessage.content = content;
          message = existingMessage;
        }
      } else {
        message = {
          id: generateUniqueId(),
          content: content,
          sender: users.get(socket.id).username,
          senderId: socket.id,
          timestamp: new Date()
        };
        room.messages.push(message);
        saveRoom(room).catch(err => console.error(err));
      }
      
      io.to(roomId).emit('newMessage', message);
    }
  });

  socket.on('deleteRoom', (roomId, creatorId) => {
    if (rooms.has(roomId)) {
      const room = rooms.get(roomId);
      
      if (room.creator === creatorId) {
        rooms.delete(roomId);
        
        io.to(roomId).emit('roomDeleted');
        io.emit('roomRemoved', roomId);
        
        db.collection('rooms').deleteOne({ _id: new mongoose.Types.ObjectId(roomId) }).catch(err => {
          console.error('Error deleting room from database:', err);
        });
      } else {
        socket.emit('error', 'Only the room creator can delete this room');
      }
    }
  });

  socket.on('typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('displayTyping', { username });
  });

  socket.on('stopTyping', (data) => {
    const { roomId } = data;
    socket.to(roomId).emit('displayTypingStopped', { username: users.get(socket.id)?.username });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    users.delete(socket.id);
    
    const disconnectedUser = users.get(socket.id);
    if (disconnectedUser) {
      for (const [roomId, room] of rooms.entries()) {
        if (room.messages.some(m => m.senderId === socket.id)) {
          io.to(roomId).emit('userLeft', { 
            id: socket.id, 
            username: disconnectedUser.username 
          });
        }
      }
    }
  });
});

const PORT = process.env.PORT || 5555;
connectToDatabase().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});