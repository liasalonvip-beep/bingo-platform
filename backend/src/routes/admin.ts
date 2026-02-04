import { Router } from 'express';
import Joi from 'joi';
import { prisma } from '../config/database';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Apply auth middleware to all admin routes
router.use(authenticateToken);
router.use(requireAdmin);

// Dashboard stats
router.get('/dashboard', async (req: AuthRequest, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalGames,
      activeGames,
      totalTransactions,
      pendingWithdrawals
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.game.count(),
      prisma.game.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.transaction.count(),
      prisma.withdrawalRequest.count({ where: { status: 'PENDING' } })
    ]);

    // Revenue calculation
    const revenueData = await prisma.transaction.aggregate({
      where: { type: 'GAME_ENTRY' },
      _sum: { amount: true }
    });

    const payoutData = await prisma.transaction.aggregate({
      where: { type: 'GAME_WIN' },
      _sum: { amount: true }
    });

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        totalGames,
        activeGames,
        totalTransactions,
        pendingWithdrawals,
        revenue: Math.abs(revenueData._sum.amount || 0),
        payouts: payoutData._sum.amount || 0
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get all users
router.get('/users', async (req: AuthRequest, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string;
    const skip = (page - 1) * limit;

    const where = search ? {
      OR: [
        { email: { contains: search, mode: 'insensitive' as const } },
        { username: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
          coins: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: {
              gameParticipations: true,
              transactions: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users,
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

// Update user
router.put('/users/:userId', async (req: AuthRequest, res, next) => {
  try {
    const { userId } = req.params;
    const updateSchema = Joi.object({
      coins: Joi.number().min(0),
      isActive: Joi.boolean(),
      role: Joi.string().valid('ADMIN', 'PLAYER')
    });

    const { error, value } = updateSchema.validate(req.body);
    if (error) throw error;

    const user = await prisma.user.update({
      where: { id: userId },
      data: value,
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        coins: true,
        isActive: true
      }
    });

    // Create transaction if coins were adjusted
    if (value.coins !== undefined) {
      const oldUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { coins: true }
      });

      if (oldUser && oldUser.coins !== value.coins) {
        const difference = value.coins - oldUser.coins;
        await prisma.transaction.create({
          data: {
            userId: userId,
            type: 'ADMIN_ADJUSTMENT',
            amount: difference,
            description: `Ajuste administrativo por ${req.user!.email}`
          }
        });
      }
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// Get all rooms
router.get('/rooms', async (req: AuthRequest, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        _count: {
          select: { games: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ rooms });
  } catch (error) {
    next(error);
  }
});

// Create room
router.post('/rooms', async (req: AuthRequest, res, next) => {
  try {
    const roomSchema = Joi.object({
      name: Joi.string().required(),
      bingoType: Joi.string().valid(
        'TRADITIONAL', 'HORIZONTAL', 'VERTICAL', 
        'FOUR_CORNERS', 'DIAGONAL', 'T_PATTERN', 'FRAME'
      ).required(),
      entryCost: Joi.number().min(1).required(),
      prizeAmount: Joi.number().min(1).required(),
      maxPlayers: Joi.number().min(2).max(20).default(20)
    });

    const { error, value } = roomSchema.validate(req.body);
    if (error) throw error;

    const room = await prisma.room.create({
      data: value
    });

    res.status(201).json({ room });
  } catch (error) {
    next(error);
  }
});

// Update room
router.put('/rooms/:roomId', async (req: AuthRequest, res, next) => {
  try {
    const { roomId } = req.params;
    const updateSchema = Joi.object({
      name: Joi.string(),
      bingoType: Joi.string().valid(
        'TRADITIONAL', 'HORIZONTAL', 'VERTICAL', 
        'FOUR_CORNERS', 'DIAGONAL', 'T_PATTERN', 'FRAME'
      ),
      entryCost: Joi.number().min(1),
      prizeAmount: Joi.number().min(1),
      maxPlayers: Joi.number().min(2).max(20),
      isActive: Joi.boolean()
    });

    const { error, value } = updateSchema.validate(req.body);
    if (error) throw error;

    const room = await prisma.room.update({
      where: { id: roomId },
      data: value
    });

    res.json({ room });
  } catch (error) {
    next(error);
  }
});

// Get withdrawal requests
router.get('/withdrawals', async (req: AuthRequest, res, next) => {
  try {
    const status = req.query.status as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const where = status ? { status: status as any } : {};

    const [withdrawals, total] = await Promise.all([
      prisma.withdrawalRequest.findMany({
        where,
        include: {
          user: {
            select: { id: true, username: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.withdrawalRequest.count({ where })
    ]);

    res.json({
      withdrawals,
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

// Process withdrawal
router.put('/withdrawals/:withdrawalId', async (req: AuthRequest, res, next) => {
  try {
    const { withdrawalId } = req.params;
    const { status } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
      include: { user: true }
    });

    if (!withdrawal) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    if (withdrawal.status !== 'PENDING') {
      return res.status(400).json({ error: 'Solicitud ya procesada' });
    }

    await prisma.$transaction(async (tx) => {
      // Update withdrawal status
      await tx.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: { status: status }
      });

      if (status === 'REJECTED') {
        // Refund coins
        await tx.user.update({
          where: { id: withdrawal.userId },
          data: { coins: { increment: withdrawal.amount } }
        });

        // Create refund transaction
        await tx.transaction.create({
          data: {
            userId: withdrawal.userId,
            type: 'DEPOSIT',
            amount: withdrawal.amount,
            description: 'Reembolso por retiro rechazado'
          }
        });
      } else {
        // Create withdrawal transaction
        await tx.transaction.create({
          data: {
            userId: withdrawal.userId,
            type: 'WITHDRAWAL',
            amount: -withdrawal.amount,
            description: 'Retiro aprobado'
          }
        });
      }
    });

    res.json({ message: `Solicitud ${status.toLowerCase()}` });
  } catch (error) {
    next(error);
  }
});

// Get transactions
router.get('/transactions', async (req: AuthRequest, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const type = req.query.type as string;
    const skip = (page - 1) * limit;

    const where = type ? { type: type as any } : {};

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          user: {
            select: { id: true, username: true, email: true }
          }
        },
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

export { router as adminRoutes };