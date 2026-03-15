import { io } from 'socket.io-client';

const SOCKET_URL = "http://localhost:4600";

export function connectWS() {
    return io(SOCKET_URL);
}