const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function setupProduction() {
  console.log('🚀 Configurando base de datos para producción...');

  try {
    // Ejecutar migraciones
    console.log('📋 Ejecutando migraciones...');
    
    // Crear usuarios de prueba
    const adminPassword = await bcrypt.hash('admin123', 12);
    const playerPassword = await bcrypt.hash('player123', 12);

    const admin = await prisma.user.upsert({
      where: { email: 'admin@bingo.com' },
      update: {},
      create: {
        email: 'admin@bingo.com',
        username: 'admin',
        password: adminPassword,
        role: 'ADMIN',
        coins: 1000.0,
        isActive: true
      }
    });

    const player = await prisma.user.upsert({
      where: { email: 'player@bingo.com' },
      update: {},
      create: {
        email: 'player@bingo.com',
        username: 'player',
        password: playerPassword,
        role: 'PLAYER',
        coins: 500.0,
        isActive: true
      }
    });

    // Crear transacciones iniciales
    await prisma.transaction.createMany({
      data: [
        {
          userId: admin.id,
          type: 'DEPOSIT',
          amount: 1000.0,
          description: 'Saldo inicial de administrador'
        },
        {
          userId: player.id,
          type: 'DEPOSIT',
          amount: 500.0,
          description: 'Bono de bienvenida'
        }
      ],
      skipDuplicates: true
    });

    // Crear salas de bingo
    const rooms = [
      { name: 'Sala Principiantes', bingoType: 'TRADITIONAL', entryCost: 5.0, prizeAmount: 50.0, maxPlayers: 20 },
      { name: 'Sala Línea Rápida', bingoType: 'HORIZONTAL', entryCost: 10.0, prizeAmount: 80.0, maxPlayers: 15 },
      { name: 'Sala Cuatro Esquinas', bingoType: 'FOUR_CORNERS', entryCost: 15.0, prizeAmount: 100.0, maxPlayers: 12 },
      { name: 'Sala Diagonal', bingoType: 'DIAGONAL', entryCost: 20.0, prizeAmount: 150.0, maxPlayers: 10 },
      { name: 'Sala Premium', bingoType: 'TRADITIONAL', entryCost: 50.0, prizeAmount: 400.0, maxPlayers: 8 },
      { name: 'Sala Marco', bingoType: 'FRAME', entryCost: 25.0, prizeAmount: 200.0, maxPlayers: 15 },
      { name: 'Sala Patrón T', bingoType: 'T_PATTERN', entryCost: 30.0, prizeAmount: 250.0, maxPlayers: 12 },
      { name: 'Sala Vertical', bingoType: 'VERTICAL', entryCost: 12.0, prizeAmount: 90.0, maxPlayers: 18 },
      { name: 'Sala VIP', bingoType: 'TRADITIONAL', entryCost: 100.0, prizeAmount: 800.0, maxPlayers: 6 },
      { name: 'Sala Mixta', bingoType: 'HORIZONTAL', entryCost: 8.0, prizeAmount: 60.0, maxPlayers: 20 }
    ];

    for (const roomData of rooms) {
      await prisma.room.upsert({
        where: { name: roomData.name },
        update: {},
        create: { ...roomData, isActive: true }
      });
    }

    console.log('✅ Base de datos configurada correctamente');
    console.log('👑 Admin: admin@bingo.com / admin123');
    console.log('🎮 Jugador: player@bingo.com / player123');

  } catch (error) {
    console.error('❌ Error configurando base de datos:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar solo si es llamado directamente
if (require.main === module) {
  setupProduction()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}

module.exports = { setupProduction };