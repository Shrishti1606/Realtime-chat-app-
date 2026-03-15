import { useEffect, useRef, useState } from 'react';
import { connectWS } from './ws.js';
import "./index.css";

export default function App() {
    const timer = useRef(null);
    const socket = useRef(null);
    const [userName, setUserName] = useState('');                    //name of logged-in user
    const [showNamePopup, setShowNamePopup] = useState(true);        //controls join popup 
    const [inputName, setInputName] = useState('');                  //name typed in popup
    const [typers, setTypers] = useState([]);                        //users currently typing

    const [messages, setMessages] = useState([]);                    //chat messages
    const [text, setText] = useState('');                            //current message input  

    useEffect(() => {
        socket.current = connectWS();
        
        socket.current.on("welcome", (msg) => {
          setMessages((prev) => [...prev, { id: Date.now(), text: msg, system: true, ts: Date.now() }]);
        });

        socket.current.on('connect', () => {

            socket.current.on('roomNotice', (userName) => {
                console.log(`${userName} joined to group!`);
            });

            socket.current.on('chatMessage', (msg) => {
                setMessages((prev) => [...prev, msg]);
            });

            socket.current.on('typing', (userName) => {
                setTypers((prev) => {
                    const isExist = prev.find((typer) => typer === userName);
                    if (!isExist) {
                        return [...prev, userName];
                    }
                    return prev;
                });
            });

            socket.current.on('stopTyping', (userName) => {
                setTypers((prev) => prev.filter((typer) => typer !== userName));
            });
        });

        return () => {
            socket.current.off('roomNotice');
            socket.current.off('chatMessage');
            socket.current.off('typing');
            socket.current.off('stopTyping');
        };
    }, []);

    useEffect(() => {
        if (text) {
            socket.current.emit('typing', userName);
            clearTimeout(timer.current);
        }

        timer.current = setTimeout(() => {
            socket.current.emit('stopTyping', userName);
        }, 1000);

        return () => {
            clearTimeout(timer.current);
        };
    }, [text, userName]);

    function formatTime(ts) {
        const d = new Date(ts);
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    }

    function handleNameSubmit(e) {
        e.preventDefault();
        const trimmed = inputName.trim();
        if (!trimmed) return;

        socket.current.emit('joinRoom', trimmed);
        setUserName(trimmed);
        setShowNamePopup(false);
    }

    function sendMessage() {
        const t = text.trim();
        if (!t) return;

        const msg = {
            id: Date.now(),
            sender: userName,
            text: t,
            ts: Date.now(),
        };

        setMessages((m) => [...m, msg]);
        socket.current.emit('chatMessage', msg);
        setText('');
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-6 text-gray-200">

            {/* Join POPUP */}
            {showNamePopup && (
                <div className="fixed inset-0 flex items-center justify-center z-40 bg-black/60 backdrop-blur-sm">
                    <div className="bg-[#1e293b] border border-gray-700 rounded-2xl shadow-2xl max-w-md w-full p-8">

                        <h1 className="text-2xl font-semibold text-white">
                            Join the Chat
                        </h1>

                        <p className="text-sm text-gray-400 mt-2">
                            Enter your name to start chatting.
                        </p>

                        <form onSubmit={handleNameSubmit} className="mt-6">
                            <input
                                autoFocus
                                value={inputName}
                                onChange={(e) => setInputName(e.target.value)}
                                className="w-full bg-[#0f172a] border border-gray-700 rounded-lg px-4 py-3 outline-none focus:border-indigo-400 text-gray-200"
                                placeholder="Your name..."
                            />

                            <button
                                type="submit"
                                className="block ml-auto mt-4 px-5 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 transition text-white font-medium">
                                Continue
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* CHAT WINDOW */}
            {!showNamePopup && (
                <div className="w-full max-w-3xl h-[90vh] bg-[#1e293b] border border-gray-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">

                    {/* HEADER */}
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-700 bg-[#1e293b]">

                        <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                            R
                        </div>

                        <div className="flex-1">
                            <div className="text-sm font-semibold text-white">
                                Realtime Group Chat
                            </div>

                            {typers.length ? (
                                <div className="text-xs text-indigo-400">
                                    {typers.join(', ')} typing...
                                </div>
                            ) : null}
                        </div>

                        <div className="text-xs text-gray-400">
                            Signed in as
                            <span className="ml-1 text-gray-200 font-semibold capitalize">
                                {userName}
                            </span>
                        </div>
                    </div>

                    {/* MESSAGES */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-2 bg-[#020617] flex flex-col">

                        {messages.map((m) => {
                            const mine = m.sender === userName;

                            return (
                                <div
                                    key={m.id}
                                    className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>

                                    <div
                                        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm shadow-md ${
                                            mine
                                                ? 'bg-indigo-500 text-white rounded-br-sm'
                                                : 'bg-[#1e293b] border border-gray-700 text-gray-200 rounded-bl-sm'
                                        }`}>

                                        <div className="whitespace-pre-wrap wrap-break-words">
                                            {m.text}
                                        </div>

                                        <div className="flex justify-between items-center mt-1 gap-10">

                                            <div className="text-[11px] font-semibold text-indigo-300">
                                                {m.sender}
                                            </div>

                                            <div className="text-[11px] text-gray-400">
                                                {formatTime(m.ts)}
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* INPUT */}
                    <div className="px-4 py-4 border-t border-gray-700 bg-[#1e293b]">

                        <div className="flex items-center gap-3 bg-[#020617] border border-gray-700 rounded-full px-3 py-2">

                            <textarea
                                rows={1}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Type a message..."
                                className="flex-1 resize-none bg-transparent px-2 text-sm outline-none text-gray-200"
                            />

                            <button
                                onClick={sendMessage}
                                className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-medium transition">
                                Send
                            </button>

                        </div>

                    </div>

                </div>
            )}
        </div>
    );
}