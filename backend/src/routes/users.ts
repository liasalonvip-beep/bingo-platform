import { Router } from 'express';
import Joi from 'joi';
import { prisma } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Apply auth middleware
router.use(authenticateToken);

// Get user profile
router.get('/profile', async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        coins: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// Get user transactions
router.get('/transactions', async (req: AuthRequest, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const type = req.query.type as string;
    const skip = (page - 1) * limit;

    const where: any = { userId: req.user!.id };
    if (type) {
      where.type = type;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.transaction.count({ where })
    ]);

    res.json({
      transactions,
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

// Request withdrawal
router.post('/withdraw', async (req: AuthRequest, res, next) => {
  try {
    const withdrawSchema = Joi.object({
      amount: Joi.number().min(10).required()
    });

    const { error, value } = withdrawSchema.validate(req.body);
    if (error) throw error;

    const { amount } = value;
    const userId = req.user!.id;

    // Check user balance
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.coins < amount) {
      return res.status(400).json({
        error: 'Saldo insuficiente'
      });
    }

    // Check for pending withdrawals
    const pendingWithdrawal = await prisma.withdrawalRequest.findFirst({
      where: {
        userId: userId,
        status: 'PENDING'
      }
    });

    if (pendingWithdrawal) {
      return res.status(400).json({
        error: 'Ya tienes una solicitud de retiro pendiente'
      });
    }

    // Create withdrawal request and deduct coins
    await prisma.$transaction(async (tx) => {
      // Deduct coins
      await tx.user.update({
        where: { id: userId },
        data: { coins: { decrement: amount } }
      });

      // Create withdrawal request
      await tx.withdrawalRequest.create({
        data: {
          userId: userId,
          amount: amount,
          status: 'PENDING'
        }
      });
    });

    res.json({
      message: 'Solicitud de retiro creada exitosamente',
      amount: amount
    });
  } catch (error) {
    next(error);
  }
});

// Get withdrawal requests
router.get('/withdrawals', async (req: AuthRequest, res, next) => {
  try {
    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ withdrawals });
  } catch (error) {
    next(error);
  }
});

// Get user stats
router.get('/stats', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user!.id;

    const [
      totalGames,
      gamesWon,
      totalWinnings,
      totalSpent
    ] = await Promise.all([
      prisma.gameParticipation.count({
        where: { userId: userId }
      }),
      prisma.gameParticipation.count({
        where: { userId: userId, hasWon: true }
      }),
      prisma.transaction.aggregate({
        where: { userId: userId, type: 'GAME_WIN' },
        _sum: { amount: true }
      }),
      prisma.transaction.aggregate({
        where: { userId: userId, type: 'GAME_ENTRY' },
        _sum: { amount: true }
      })
    ]);

    const winRate = totalGames > 0 ? (gamesWon / totalGames) * 100 : 0;

    res.json({
      stats: {
        totalGames,
        gamesWon,
        winRate: Math.round(winRate * 100) / 100,
        totalWinnings: totalWinnings._sum.amount || 0,
        totalSpent: Math.abs(totalSpent._sum.amount || 0),
        netProfit: (totalWinnings._sum.amount || 0) + (totalSpent._sum.amount || 0)
      }
    });
  } catch (error) {
    next(error);
  }
});

export { router as userRoutes };