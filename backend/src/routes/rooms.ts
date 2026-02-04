import { Router } from 'express';
import { prisma } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all active rooms
router.get('/', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      where: { isActive: true },
      include: {
        games: {
          where: { status: 'IN_PROGRESS' },
          include: {
            participants: {
              select: { userId: true }
            }
          }
        }
      }
    });

    // Add current players count
    const roomsWithPlayerCount = rooms.map(room => ({
      ...room,
      currentPlayers: room.games.reduce((total, game) => 
        total + game.participants.length, 0
      ),
      games: undefined // Remove games from response
    }));

    res.json({ rooms: roomsWithPlayerCount });
  } catch (error) {
    next(error);
  }
});

// Get room details
router.get('/:roomId', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const { roomId } = req.params;

    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        games: {
          where: { 
            status: { in: ['WAITING', 'IN_PROGRESS'] }
          },
          include: {
            participants: {
              include: {
                user: {
                  select: { id: true, username: true }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    });

    if (!room || !room.isActive) {
      return res.status(404).json({ error: 'Sala no encontrada' });
    }

    res.json({ room });
  } catch (error) {
    next(error);
  }
});

// Join room
router.post('/:roomId/join', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const { roomId } = req.params;
    const userId = req.user!.id;

    // Get room
    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room || !room.isActive) {
      return res.status(404).json({ error: 'Sala no encontrada' });
    }

    // Check user balance
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.coins < room.entryCost) {
      return res.status(400).json({ 
        error: 'Saldo insuficiente para ingresar a esta sala' 
      });
    }

    // Find or create waiting game
    let game = await prisma.game.findFirst({
      where: {
        roomId: roomId,
        status: 'WAITING'
      },
      include: {
        participants: true
      }
    });

    if (!game) {
      // Create new game
      game = await prisma.game.create({
        data: {
          roomId: roomId,
          status: 'WAITING',
          prizeAmount: room.prizeAmount,
          drawnBalls: []
        },
        include: {
          participants: true
        }
      });
    }

    // Check if room is full
    if (game.participants.length >= room.maxPlayers) {
      return res.status(400).json({ 
        error: 'La sala está llena' 
      });
    }

    // Check if user already in game
    const existingParticipation = await prisma.gameParticipation.findUnique({
      where: {
        userId_gameId: {
          userId: userId,
          gameId: game.id
        }
      }
    });

    if (existingParticipation) {
      return res.status(400).json({ 
        error: 'Ya estás participando en esta sala' 
      });
    }

    // Generate bingo card
    const bingoCard = generateBingoCard();

    // Create participation and deduct coins
    await prisma.$transaction(async (tx) => {
      // Deduct entry cost
      await tx.user.update({
        where: { id: userId },
        data: { coins: { decrement: room.entryCost } }
      });

      // Create transaction record
      await tx.transaction.create({
        data: {
          userId: userId,
          type: 'GAME_ENTRY',
          amount: -room.entryCost,
          description: `Entrada a sala: ${room.name}`
        }
      });

      // Add to game
      await tx.gameParticipation.create({
        data: {
          userId: userId,
          gameId: game.id,
          cardData: bingoCard
        }
      });
    });

    res.json({ 
      message: 'Te has unido a la sala exitosamente',
      gameId: game.id,
      bingoCard
    });
  } catch (error) {
    next(error);
  }
});

// Generate bingo card (5x5 with FREE space in center)
function generateBingoCard() {
  const card = [];
  const ranges = [
    [1, 15],   // B
    [16, 30],  // I
    [31, 45],  // N
    [46, 60],  // G
    [61, 75]   // O
  ];

  for (let col = 0; col < 5; col++) {
    const column = [];
    const [min, max] = ranges[col];
    const numbers = [];
    
    // Generate unique numbers for this column
    while (numbers.length < 5) {
      const num = Math.floor(Math.random() * (max - min + 1)) + min;
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    
    column.push(...numbers);
    card.push(column);
  }

  // Set center as FREE space
  card[2][2] = 'FREE';

  return card;
}

export { router as roomRoutes };