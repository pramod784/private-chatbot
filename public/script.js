const socket = io();
const chat = document.getElementById('chat'); 
const userSelect = document.getElementById('toUser');
let myUsername = null;

// Register user
document.getElementById('register').onclick = () => {
  myUsername = document.getElementById('username').value.trim();
  if (myUsername) {
    socket.emit('register', myUsername);
  }
};

// Update dropdown when online user list changes
socket.on('userList', (userList) => {
  // Keep only other users (exclude myself)
  const others = userList.filter((u) => u !== myUsername);

  // Clear and rebuild dropdown
  userSelect.innerHTML = '<option value="">-- select user --</option>';
  others.forEach((u) => {
    const option = document.createElement('option');
    option.value = u;
    option.textContent = u;
    userSelect.appendChild(option);
  });

  // Optional: also show online users list text
  document.getElementById('users').innerHTML =
    `<b>Online:</b> ${userList.join(', ')}`;
});

// Receive private message
socket.on('privateMessage', ({ from, text }) => {
  const msg = document.createElement('div');
  msg.classList.add('msg');
  msg.classList.add(from === myUsername ? 'me' : 'them');
  msg.textContent = `${from}: ${text}`;
  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;
});

// System messages
socket.on('systemMessage', (msg) => {
  const sys = document.createElement('div');
  sys.style.color = 'gray';
  sys.textContent = msg;
  chat.appendChild(sys);
});

// Send private message
document.getElementById('send').onclick = () => {
  const to = userSelect.value;
  const text = document.getElementById('message').value.trim();
  if (to && text) {
    socket.emit('privateMessage', { from: myUsername, to, text });
    document.getElementById('message').value = '';
  } else if (!to) {
    alert('Please select a user to send the message.');
  }
};
