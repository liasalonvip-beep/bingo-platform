import { Server } from 'socket.io';
import { prisma } from '../config/database';

export class GameManager {
  private io!: Server;
  private gameTimers: Map<string, NodeJS.Timeout> = new Map();
  private readonly BALL_DRAW_INTERVAL = 3000; // 3 segundos entre números

  initialize(io: Server) {
    this.io = io;
    console.log('🎮 Game Manager inicializado');
  }

  async startGame(gameId: string, io: Server) {
    try {
      // Update game status
      const game = await prisma.game.update({
        where: { id: gameId },
        data: {
          status: 'IN_PROGRESS',
          startedAt: new Date()
        },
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
      });

      // Notify all players
      io.to(gameId).emit('game-started', {
        message: '¡El juego ha comenzado!',
        bingoType: game.room.bingoType,
        prizeAmount: game.prizeAmount
      });

      // Start drawing balls
      this.startBallDrawing(gameId);

    } catch (error) {
      console.error('Error starting game:', error);
    }
  }

  private startBallDrawing(gameId: string) {
    const availableBalls = Array.from({ length: 75 }, (_, i) => i + 1);
    let drawnBalls: number[] = [];

    const drawBall = async () => {
      try {
        // Check if game is still active
        const game = await prisma.game.findUnique({
          where: { id: gameId }
        });

        if (!game || game.status !== 'IN_PROGRESS') {
          this.stopBallDrawing(gameId);
          return;
        }

        // Get remaining balls
        const remainingBalls = availableBalls.filter(ball => !drawnBalls.includes(ball));
        
        if (remainingBalls.length === 0) {
          // No more balls, end game
          await this.endGameNoWinner(gameId);
          return;
        }

        // Draw random ball
        const randomIndex = Math.floor(Math.random() * remainingBalls.length);
        const drawnBall = remainingBalls[randomIndex];
        drawnBalls.push(drawnBall);

        // Update game with drawn balls
        await prisma.game.update({
          where: { id: gameId },
          data: { drawnBalls: drawnBalls }
        });

        // Get ball letter
        const ballLetter = this.getBallLetter(drawnBall);

        // Emit to all players
        this.io.to(gameId).emit('ball-drawn', {
          number: drawnBall,
          letter: ballLetter,
          announcement: `${ballLetter} ${drawnBall}`,
          totalDrawn: drawnBalls.length
        });

        console.log(`🎱 Juego ${gameId}: ${ballLetter} ${drawnBall}`);

      } catch (error) {
        console.error('Error drawing ball:', error);
        this.stopBallDrawing(gameId);
      }
    };

    // Start drawing
    const timer = setInterval(drawBall, this.BALL_DRAW_INTERVAL);
    this.gameTimers.set(gameId, timer);

    // Draw first ball immediately
    setTimeout(drawBall, 1000);
  }

  private stopBallDrawing(gameId: string) {
    const timer = this.gameTimers.get(gameId);
    if (timer) {
      clearInterval(timer);
      this.gameTimers.delete(gameId);
    }
  }

  private getBallLetter(number: number): string {
    if (number <= 15) return 'B';
    if (number <= 30) return 'I';
    if (number <= 45) return 'N';
    if (number <= 60) return 'G';
    return 'O';
  }

  async processWin(participation: any, winnerId: string, io: Server) {
    try {
      const gameId = participation.game.id;

      // Stop ball drawing
      this.stopBallDrawing(gameId);

      // Update database
      await prisma.$transaction(async (tx) => {
        // Mark winner
        await tx.gameParticipation.update({
          where: { id: participation.id },
          data: { hasWon: true }
        });

        // End game
        await tx.game.update({
          where: { id: gameId },
          data: {
            status: 'FINISHED',
            winnerId: winnerId,
            endedAt: new Date()
          }
        });

        // Award prize
        await tx.user.update({
          where: { id: winnerId },
          data: { coins: { increment: participation.game.prizeAmount } }
        });

        // Create transaction
        await tx.transaction.create({
          data: {
            userId: winnerId,
            type: 'GAME_WIN',
            amount: participation.game.prizeAmount,
            description: `Premio por ganar en: ${participation.game.room.name}`
          }
        });
      });

      // Get winner info
      const winner = await prisma.user.findUnique({
        where: { id: winnerId },
        select: { username: true }
      });

      // Notify all players
      io.to(gameId).emit('game-ended', {
        winner: {
          id: winnerId,
          username: winner?.username
        },
        prize: participation.game.prizeAmount,
        message: `¡${winner?.username} ha ganado!`
      });

      console.log(`🏆 Juego ${gameId}: ${winner?.username} ganó ${participation.game.prizeAmount} coins`);

    } catch (error) {
      console.error('Error processing win:', error);
    }
  }

  private async endGameNoWinner(gameId: string) {
    try {
      await prisma.game.update({
        where: { id: gameId },
        data: {
          status: 'FINISHED',
          endedAt: new Date()
        }
      });

      this.io.to(gameId).emit('game-ended', {
        winner: null,
        message: 'El juego ha terminado sin ganador'
      });

      this.stopBallDrawing(gameId);
    } catch (error) {
      console.error('Error ending game:', error);
    }
  }

  validateBingo(card: any[][], drawnBalls: number[], bingoType: string): boolean {
    const isMarked = (row: number, col: number): boolean => {
      const value = card[row][col];
      return value === 'FREE' || drawnBalls.includes(value);
    };

    switch (bingoType) {
      case 'TRADITIONAL':
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 5; col++) {
            if (!isMarked(row, col)) return false;
          }
        }
        return true;

      case 'HORIZONTAL':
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
        const mainDiagonal = [0, 1, 2, 3, 4].every(i => isMarked(i, i));
        const antiDiagonal = [0, 1, 2, 3, 4].every(i => isMarked(i, 4 - i));
        return mainDiagonal || antiDiagonal;

      case 'T_PATTERN':
        const topRow = [0, 1, 2, 3, 4].every(col => isMarked(0, col));
        const middleCol = [1, 2, 3, 4].every(row => isMarked(row, 2));
        return topRow && middleCol;

      case 'FRAME':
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
}