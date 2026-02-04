import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { GameManager } from './gameManager';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

const gameManager = new GameManager();

export const setupSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, username: true, isActive: true }
      });

      if (!user || !user.isActive) {
        return next(new Error('Invalid user'));
      }

      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`🔌 Usuario conectado: ${socket.username} (${socket.userId})`);

    // Join room
    socket.on('join-room', async (data: { gameId: string }) => {
      try {
        const { gameId } = data;
        
        // Verify user is in this game
        const participation = await prisma.gameParticipation.findUnique({
          where: {
            userId_gameId: {
              userId: socket.userId!,
              gameId: gameId
            }
          },
          include: {
            game: {
              include: {
                room: true,
                participants: {
                  include: {
                    user: {
                      select: { id: true, username: true }
                    }
                  }
                }
              }
            }
          }
        });

        if (!participation) {
          socket.emit('error', { message: 'No estás en este juego' });
          return;
        }

        // Join socket room
        socket.join(gameId);
        
        // Send current game state
        socket.emit('game-state', {
          game: participation.game,
          userCard: participation.cardData,
          hasWon: participation.hasWon
        });

        // Notify others
        socket.to(gameId).emit('player-joined', {
          userId: socket.userId,
          username: socket.username
        });

        // Start game if enough players and not started
        if (participation.game.status === 'WAITING' && 
            participation.game.participants.length >= 2) {
          gameManager.startGame(gameId, io);
        }

      } catch (error) {
        console.error('Join room error:', error);
        socket.emit('error', { message: 'Error al unirse a la sala' });
      }
    });

    // Leave room
    socket.on('leave-room', (data: { gameId: string }) => {
      const { gameId } = data;
      socket.leave(gameId);
      
      socket.to(gameId).emit('player-left', {
        userId: socket.userId,
        username: socket.username
      });
    });

    // Claim bingo
    socket.on('claim-bingo', async (data: { gameId: string }) => {
      try {
        const { gameId } = data;
        
        const participation = await prisma.gameParticipation.findUnique({
          where: {
            userId_gameId: {
              userId: socket.userId!,
              gameId: gameId
            }
          },
          include: {
            game: {
              include: { room: true }
            }
          }
        });

        if (!participation || participation.game.status !== 'IN_PROGRESS') {
          socket.emit('error', { message: 'No puedes hacer bingo ahora' });
          return;
        }

        // Validate bingo (reuse function from games route)
        const isValid = gameManager.validateBingo(
          participation.cardData as any,
          participation.game.drawnBalls,
          participation.game.room.bingoType
        );

        if (!isValid) {
          socket.emit('bingo-invalid');
          return;
        }

        // Process win
        await gameManager.processWin(participation, socket.userId!, io);

      } catch (error) {
        console.error('Claim bingo error:', error);
        socket.emit('error', { message: 'Error al procesar bingo' });
      }
    });

    // Mark number on card
    socket.on('mark-number', (data: { gameId: string, number: number, row: number, col: number }) => {
      // Broadcast to room for visual feedback
      socket.to(data.gameId).emit('number-marked', {
        userId: socket.userId,
        username: socket.username,
        number: data.number,
        row: data.row,
        col: data.col
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Usuario desconectado: ${socket.username}`);
    });
  });

  // Start game manager
  gameManager.initialize(io);
};