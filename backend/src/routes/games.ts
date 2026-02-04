import { Router } from 'express';
import { prisma } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Get user's current game
router.get('/current', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user!.id;

    const participation = await prisma.gameParticipation.findFirst({
      where: {
        userId: userId,
        game: {
          status: { in: ['WAITING', 'IN_PROGRESS'] }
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
      },
      orderBy: {
        game: { createdAt: 'desc' }
      }
    });

    if (!participation) {
      return res.json({ game: null });
    }

    res.json({ 
      game: participation.game,
      userCard: participation.cardData,
      hasWon: participation.hasWon
    });
  } catch (error) {
    next(error);
  }
});

// Leave current game
router.post('/leave', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user!.id;

    const participation = await prisma.gameParticipation.findFirst({
      where: {
        userId: userId,
        game: {
          status: { in: ['WAITING', 'IN_PROGRESS'] }
        }
      },
      include: {
        game: {
          include: { room: true }
        }
      }
    });

    if (!participation) {
      return res.status(404).json({ error: 'No estás en ningún juego activo' });
    }

    // Can only leave if game is waiting
    if (participation.game.status !== 'WAITING') {
      return res.status(400).json({ 
        error: 'No puedes salir de un juego en progreso' 
      });
    }

    await prisma.$transaction(async (tx) => {
      // Remove participation
      await tx.gameParticipation.delete({
        where: { id: participation.id }
      });

      // Refund entry cost
      await tx.user.update({
        where: { id: userId },
        data: { coins: { increment: participation.game.room.entryCost } }
      });

      // Create refund transaction
      await tx.transaction.create({
        data: {
          userId: userId,
          type: 'DEPOSIT',
          amount: participation.game.room.entryCost,
          description: `Reembolso por salir de: ${participation.game.room.name}`
        }
      });

      // Check if game is now empty
      const remainingParticipants = await tx.gameParticipation.count({
        where: { gameId: participation.game.id }
      });

      if (remainingParticipants === 0) {
        // Delete empty game
        await tx.game.delete({
          where: { id: participation.game.id }
        });
      }
    });

    res.json({ message: 'Has salido del juego exitosamente' });
  } catch (error) {
    next(error);
  }
});

// Claim bingo
router.post('/bingo', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user!.id;

    const participation = await prisma.gameParticipation.findFirst({
      where: {
        userId: userId,
        game: {
          status: 'IN_PROGRESS'
        }
      },
      include: {
        game: {
          include: {
            room: true
          }
        }
      }
    });

    if (!participation) {
      return res.status(404).json({ error: 'No estás en ningún juego activo' });
    }

    if (participation.hasWon) {
      return res.status(400).json({ error: 'Ya has ganado este juego' });
    }

    // Validate bingo
    const isValidBingo = validateBingo(
      participation.cardData as any,
      participation.game.drawnBalls,
      participation.game.room.bingoType
    );

    if (!isValidBingo) {
      return res.status(400).json({ error: 'Bingo inválido' });
    }

    // Award prize
    await prisma.$transaction(async (tx) => {
      // Mark as winner
      await tx.gameParticipation.update({
        where: { id: participation.id },
        data: { hasWon: true }
      });

      // End game
      await tx.game.update({
        where: { id: participation.game.id },
        data: {
          status: 'FINISHED',
          winnerId: userId,
          endedAt: new Date()
        }
      });

      // Award coins
      await tx.user.update({
        where: { id: userId },
        data: { coins: { increment: participation.game.prizeAmount } }
      });

      // Create win transaction
      await tx.transaction.create({
        data: {
          userId: userId,
          type: 'GAME_WIN',
          amount: participation.game.prizeAmount,
          description: `Premio por ganar en: ${participation.game.room.name}`
        }
      });
    });

    res.json({ 
      message: '¡BINGO! Has ganado',
      prize: participation.game.prizeAmount
    });
  } catch (error) {
    next(error);
  }
});

// Get game history
router.get('/history', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const participations = await prisma.gameParticipation.findMany({
      where: {
        userId: userId,
        game: {
          status: 'FINISHED'
        }
      },
      include: {
        game: {
          include: {
            room: {
              select: { name: true, bingoType: true }
            }
          }
        }
      },
      orderBy: {
        game: { endedAt: 'desc' }
      },
      skip,
      take: limit
    });

    const total = await prisma.gameParticipation.count({
      where: {
        userId: userId,
        game: {
          status: 'FINISHED'
        }
      }
    });

    res.json({
      games: participations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Validate bingo based on type
function validateBingo(card: any[][], drawnBalls: number[], bingoType: string): boolean {
  const isMarked = (row: number, col: number): boolean => {
    const value = card[row][col];
    return value === 'FREE' || drawnBalls.includes(value);
  };

  switch (bingoType) {
    case 'TRADITIONAL':
      // Full card
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          if (!isMarked(row, col)) return false;
        }
      }
      return true;

    case 'HORIZONTAL':
      // Any horizontal line
      for (let row = 0; row < 5; row++) {
        let lineComplete = true;
        for (let col = 0; col < 5; col++) {
          if (!isMarked(row, col)) {
            lineComplete = false;
            break;
          }
        }
        if (lineComplete) return true;
      }
      return false;

    case 'VERTICAL':
      // Any vertical line
      for (let col = 0; col < 5; col++) {
        let lineComplete = true;
        for (let row = 0; row < 5; row++) {
          if (!isMarked(row, col)) {
            lineComplete = false;
            break;
          }
        }
        if (lineComplete) return true;
      }
      return false;

    case 'FOUR_CORNERS':
      return isMarked(0, 0) && isMarked(0, 4) && isMarked(4, 0) && isMarked(4, 4);

    case 'DIAGONAL':
      // Main diagonal or anti-diagonal
      const mainDiagonal = [0, 1, 2, 3, 4].every(i => isMarked(i, i));
      const antiDiagonal = [0, 1, 2, 3, 4].every(i => isMarked(i, 4 - i));
      return mainDiagonal || antiDiagonal;

    case 'T_PATTERN':
      // Top row + middle column
      const topRow = [0, 1, 2, 3, 4].every(col => isMarked(0, col));
      const middleCol = [1, 2, 3, 4].every(row => isMarked(row, 2));
      return topRow && middleCol;

    case 'FRAME':
      // Outer frame
      for (let i = 0; i < 5; i++) {
        if (!isMarked(0, i) || !isMarked(4, i) || !isMarked(i, 0) || !isMarked(i, 4)) {
          return false;
        }
      }
      return true;

    default:
      return false;
  }
}

export { router as gameRoutes };