# Realtime Chat App

A small **real-time chat application** built with **React** and **Socket.IO**. Users can join the chat with a username, send messages instantly, and see typing indicators from other users. This project demonstrates **WebSocket-based real-time communication** and a simple, dark-themed chat UI.

---

## Features

- Join the chat with a custom username  
- Send and receive messages in real-time  
- Typing indicators for active users  
- Dark-themed responsive UI  
- Minimal and clean design  

---

## Tech Stack

- **Frontend:** React, Tailwind CSS  
- **Backend:** Node.js, Express, Socket.IO  
- **Communication:** WebSockets via Socket.IO  

---

## Notes

- This is a **small learning project** for practicing real-time communication with WebSockets.  
- The backend uses a single **group room**.  
- No database is used; messages exist only in memory.
  
---

## Known Issues

- Sometimes the **welcome message** appears in between other messages instead of at the top.  
  _(This happens because the welcome message is emitted to all connected users at the same time. Will be improved in future updates.)_
