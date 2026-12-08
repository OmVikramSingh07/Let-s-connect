import { verifyToken } from '../middleware/auth.js';
import User from '../models/User.js';
import Trip from '../models/Trip.js';
import Message from '../models/Message.js';

/**
 * Configure Socket.IO authentication and trip group chat rooms.
 */
export function registerChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('_id name avatar');
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join_trip_room', async ({ tripId }, ack) => {
      try {
        const trip = await Trip.findById(tripId).select('members');
        if (!trip) {
          return ack?.({ ok: false, message: 'Trip not found' });
        }

        const isMember = trip.members.some((m) => m.toString() === socket.user._id.toString());
        if (!isMember) {
          return ack?.({ ok: false, message: 'Only trip companions can join this chat' });
        }

        const room = `trip:${tripId}`;
        await socket.join(room);
        ack?.({ ok: true, room });
      } catch {
        ack?.({ ok: false, message: 'Failed to join room' });
      }
    });

    socket.on('leave_trip_room', ({ tripId }) => {
      socket.leave(`trip:${tripId}`);
    });

    socket.on('send_message', async ({ tripId, text }, ack) => {
      try {
        const trimmed = (text || '').trim();
        if (!trimmed) {
          return ack?.({ ok: false, message: 'Message cannot be empty' });
        }

        const trip = await Trip.findById(tripId).select('members');
        if (!trip) {
          return ack?.({ ok: false, message: 'Trip not found' });
        }

        const isMember = trip.members.some((m) => m.toString() === socket.user._id.toString());
        if (!isMember) {
          return ack?.({ ok: false, message: 'Only trip companions can send messages' });
        }

        const message = await Message.create({
          trip: tripId,
          sender: socket.user._id,
          text: trimmed,
        });

        const populated = await message.populate('sender', 'name avatar');
        io.to(`trip:${tripId}`).emit('new_message', populated);
        ack?.({ ok: true, message: populated });
      } catch {
        ack?.({ ok: false, message: 'Could not send message' });
      }
    });

    socket.on('typing', ({ tripId }) => {
      socket.to(`trip:${tripId}`).emit('user_typing', {
        userId: socket.user._id,
        name: socket.user.name,
      });
    });

    socket.on('stop_typing', ({ tripId }) => {
      socket.to(`trip:${tripId}`).emit('user_stop_typing', {
        userId: socket.user._id,
      });
    });
  });
}
