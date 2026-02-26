const socket = io();

let currentRoomId = null;
let isCreator = false;

const createRoomBtn = document.getElementById('createRoomBtn');
const chatSection = document.getElementById('chatSection');
const messagesList = document.getElementById('messagesList');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const roomIdDisplay = document.getElementById('roomIdDisplay');
const deleteRoomBtn = document.getElementById('deleteRoomBtn');
const errorModal = document.getElementById('errorModal');
const errorMessage = document.getElementById('errorMessage');
const closeModal = document.getElementById('closeModal');
const typingIndicator = document.getElementById('typingIndicator');

createRoomBtn.addEventListener('click', createNewRoom);
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', handleKeyPress);
closeModal.addEventListener('click', hideError);
deleteRoomBtn.addEventListener('click', deleteCurrentRoom);

socket.on('roomCreated', (roomInfo) => {
  roomIdDisplay.innerHTML = `Room ID: <span>${roomInfo.id}</span>`;
  chatSection.classList.remove('hidden');
  roomIdDisplay.classList.remove('hidden');
  currentRoomId = roomInfo.id;
});

socket.on('newRoom', (data) => {
  document.getElementById('roomName').textContent = data.name;
  document.getElementById('creatorName').textContent = `Created by: Your session`;
  isCreator = true;
  deleteRoomBtn.classList.remove('hidden');
});

socket.on('roomJoined', (data) => {
  document.getElementById('roomName').textContent = data.name;
  currentRoomId = data.roomId;
  messagesList.innerHTML = '';
  
  const usersDisplay = document.getElementById('usersDisplay');
  usersDisplay.textContent = `Connected users: You and friends join via room ID`;
});

socket.on('newMessage', (message) => {
  displayMessage(message);
});

socket.on('roomDeleted', () => {
  errorModal.classList.add('active');
  document.getElementById('errorMessage').textContent = 'Room has been deleted';
  setTimeout(() => {
    errorModal.classList.remove('active');
    location.reload();
  }, 2000);
});

socket.on('userJoined', (data) => {
  const usersDisplay = document.getElementById('usersDisplay');
  usersDisplay.textContent = `Connected users: ${data.username} has joined!`;
});

socket.on('userLeft', (data) => {
  const usersDisplay = document.getElementById('usersDisplay');
  usersDisplay.textContent = `Connected users: User left`;
});

socket.on('displayUsers', (users) => {
  const usersDisplay = document.getElementById('usersDisplay');
  if (users.length > 0) {
    usersDisplay.textContent = `Connected users: ${users.join(', ')}`;
  } else {
    usersDisplay.textContent = 'No users connected';
  }
});

socket.on('userJoinedRoom', () => {
  const usersDisplay = document.getElementById('usersDisplay');
  usersDisplay.textContent = 'User joined the chat';
});

socket.on('displayTyping', (data) => {
  if (currentRoomId) {
    typingIndicator.textContent = `${data.username} is typing...`;
    typingIndicator.classList.remove('hidden');
  }
});

socket.on('displayTypingStopped', (data) => {
  if (currentRoomId) {
    typingIndicator.classList.add('hidden');
  }
});

function createNewRoom() {
  const roomName = prompt('Enter room name:');
  if (roomName) {
    socket.emit('createRoom', roomName);
  }
}

function sendMessage() {
  const content = messageInput.value.trim();
  if (content && currentRoomId) {
    socket.emit('sendMessage', {
      roomId: currentRoomId,
      content: content
    });
    messageInput.value = '';
    messageInput.focus();
  }
}

function handleKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  }
}

function displayMessage(message) {
  const messageTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  const messageElement = document.createElement('div');
  messageElement.className = 'message';
  messageElement.id = `message-${message.id}`;

  const isCreatorCheck = message.senderId === socket.id;
  if (isCreatorCheck || isCreator) {
    messageElement.classList.add('creator');
  }

  if (message.sender === 'You' || isCreatorCheck) {
    messageElement.classList.add('sent');
  } else {
    messageElement.classList.add('received');
  }

  messageElement.innerHTML = `
    <div class="message-sender">${message.sender}</div>
    <div class="message-content">${escapeHtml(message.content)}</div>
    <div class="message-time">${messageTime}</div>
  `;

  messagesList.appendChild(messageElement);
  messagesList.scrollTop = messagesList.scrollHeight;
}

function deleteCurrentRoom() {
  if (currentRoomId && confirm('Are you sure you want to delete this chat? This cannot be undone.')) {
    socket.emit('deleteRoom', currentRoomId, socket.id);
  }
}

function showError(message) {
  errorMessage.textContent = message;
  errorModal.classList.add('active');
}

function hideError() {
  errorModal.classList.remove('active');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

messageInput.addEventListener('focus', () => {
  if (currentRoomId) {
    socket.emit('typing', {
      roomId: currentRoomId,
      username: 'You'
    });
  }
});

messageInput.addEventListener('blur', () => {
  if (currentRoomId) {
    socket.emit('stopTyping', {
      roomId: currentRoomId
    });
  }
});

messageInput.addEventListener('input', () => {
  if (currentRoomId) {
    socket.emit('typing', {
      roomId: currentRoomId,
      username: 'You'
    });
  }
});

const startMessageInput = messageInput.addEventListener('focus', () => {
  if (currentRoomId) {
    socket.emit('typing', {
      roomId: currentRoomId,
      username: 'You'
    });
    startMessageInput.removeEventListener('focus', arguments.callee);
  }
}, { once: true });