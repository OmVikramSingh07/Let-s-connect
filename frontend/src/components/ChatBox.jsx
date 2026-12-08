import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

export default function ChatBox({ tripId }) {
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [typingUsers, setTypingUsers] = useState({});
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      try {
        const data = await apiRequest(`/messages/trip/${tripId}`);
        if (active) setMessages(data.messages || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [tripId]);

  useEffect(() => {
    if (!socket || !tripId) return;

    socket.emit('join_trip_room', { tripId });

    const handleNewMessage = (msg) => {
      if (msg.trip !== tripId) return;
      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    };

    const handleTyping = ({ userId, name }) => {
      if (userId === user?._id) return;
      setTypingUsers((prev) => ({ ...prev, [userId]: name }));
    };

    const handleStopTyping = ({ userId }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.emit('leave_trip_room', { tripId });
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [socket, tripId, user?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleDraftChange = (e) => {
    setDraft(e.target.value);
    if (!socket) return;

    socket.emit('typing', { tripId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { tripId });
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    setError('');
    setDraft('');

    if (socket && connected) {
      socket.emit('stop_typing', { tripId });
      socket.emit('send_message', { tripId, text }, (ack) => {
        setSending(false);
        if (!ack?.ok) {
          setError(ack?.message || 'Could not send message');
        }
      });
    } else {
      try {
        const data = await apiRequest(`/messages/trip/${tripId}`, {
          method: 'POST',
          body: JSON.stringify({ text }),
        });
        setMessages((prev) => [...prev, data.message]);
      } catch (err) {
        setError(err.message);
      } finally {
        setSending(false);
      }
    }
  };

  const typingNames = Object.values(typingUsers);

  return (
    <section
      aria-labelledby="group-chat-heading"
      className="rounded-lg border border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-zinc-800">
        <div>
          <h2 id="group-chat-heading" className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
            Trip group chat
          </h2>
          <p className="text-xs text-gray-500 dark:text-zinc-400">
            Coordinate pickup points, packing, and shared stays
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-zinc-400">
          <span
            className={`size-2 rounded-full ${
              connected ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-zinc-600'
            }`}
          />
          {connected ? 'Live' : 'Syncing'}
        </span>
      </div>

      <div className="h-80 space-y-3 overflow-y-auto px-4 py-4">
        {loading ? (
          <p className="text-sm text-gray-500 dark:text-zinc-400">Loading conversation...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-zinc-400">
            No messages yet. Say hello and align on arrival times!
          </p>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender?._id === user?._id;
            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                <span className="mb-1 text-[11px] text-gray-500 dark:text-zinc-400">
                  {isOwn ? 'You' : msg.sender?.name} &middot;{' '}
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <div
                  className={`max-w-[82%] rounded-lg px-3.5 py-2 text-sm ${
                    isOwn
                      ? 'bg-emerald-700 text-white'
                      : 'border border-gray-200 bg-gray-50 text-gray-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {typingNames.length > 0 && (
        <p className="px-4 pb-1 text-xs text-gray-500 dark:text-zinc-400">
          {typingNames.join(', ')} {typingNames.length === 1 ? 'is' : 'are'} typing...
        </p>
      )}

      {error && <p className="px-4 pb-2 text-xs text-red-600 dark:text-red-400">{error}</p>}

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-gray-100 p-3 dark:border-zinc-800"
      >
        <label htmlFor="chat-message-input" className="sr-only">
          Write a message to your trip companions
        </label>
        <input
          id="chat-message-input"
          type="text"
          value={draft}
          onChange={handleDraftChange}
          placeholder="Message your trip group..."
          className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="shrink-0 rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}
