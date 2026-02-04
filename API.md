# 📡 Documentación de API - Plataforma de Bingo

## 🔗 Base URL
```
http://localhost:5000/api
```

## 🔐 Autenticación

Todas las rutas protegidas requieren un token JWT en el header:
```
Authorization: Bearer <token>
```

## 📋 Endpoints

### 🔑 Autenticación

#### POST /auth/register
Registrar nuevo usuario
```json
{
  "email": "usuario@email.com",
  "username": "usuario123",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": "uuid",
    "email": "usuario@email.com",
    "username": "usuario123",
    "role": "PLAYER",
    "coins": 100.0
  },
  "token": "jwt_token"
}
```

#### POST /auth/login
Iniciar sesión
```json
{
  "email": "usuario@email.com",
  "password": "password123"
}
```

#### GET /auth/me
Obtener usuario actual (requiere autenticación)

### 👤 Usuarios

#### GET /users/profile
Obtener perfil del usuario actual

#### GET /users/transactions
Obtener transacciones del usuario
- Query params: `page`, `limit`, `type`

#### POST /users/withdraw
Solicitar retiro de fondos
```json
{
  "amount": 50.0
}
```

#### GET /users/withdrawals
Obtener solicitudes de retiro del usuario

#### GET /users/stats
Obtener estadísticas del usuario

### 🏠 Salas

#### GET /rooms
Obtener todas las salas activas

**Respuesta:**
```json
{
  "rooms": [
    {
      "id": "uuid",
      "name": "Sala Principiantes",
      "bingoType": "TRADITIONAL",
      "entryCost": 5.0,
      "prizeAmount": 50.0,
      "maxPlayers": 20,
      "currentPlayers": 3,
      "isActive": true
    }
  ]
}
```

#### GET /rooms/:roomId
Obtener detalles de una sala específica

#### POST /rooms/:roomId/join
Unirse a una sala

### 🎮 Juegos

#### GET /games/current
Obtener juego actual del usuario

#### POST /games/leave
Salir del juego actual

#### POST /games/bingo
Reclamar bingo

#### GET /games/history
Obtener historial de juegos
- Query params: `page`, `limit`

### 👑 Administración (Solo Admin)

#### GET /admin/dashboard
Obtener estadísticas del dashboard

**Respuesta:**
```json
{
  "stats": {
    "totalUsers": 150,
    "activeUsers": 45,
    "totalGames": 1200,
    "activeGames": 8,
    "totalTransactions": 5000,
    "pendingWithdrawals": 12,
    "revenue": 15000.0,
    "payouts": 12000.0
  }
}
```

#### GET /admin/users
Obtener lista de usuarios
- Query params: `page`, `limit`, `search`

#### PUT /admin/users/:userId
Actualizar usuario
```json
{
  "coins": 100.0,
  "isActive": true,
  "role": "PLAYER"
}
```

#### GET /admin/rooms
Obtener todas las salas

#### POST /admin/rooms
Crear nueva sala
```json
{
  "name": "Nueva Sala",
  "bingoType": "TRADITIONAL",
  "entryCost": 10.0,
  "prizeAmount": 80.0,
  "maxPlayers": 15
}
```

#### PUT /admin/rooms/:roomId
Actualizar sala

#### GET /admin/withdrawals
Obtener solicitudes de retiro
- Query params: `status`, `page`, `limit`

#### PUT /admin/withdrawals/:withdrawalId
Procesar solicitud de retiro
```json
{
  "status": "APPROVED" // o "REJECTED"
}
```

#### GET /admin/transactions
Obtener todas las transacciones
- Query params: `type`, `page`, `limit`

## 🎯 WebSocket Events

### 📡 Conexión
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'jwt_token' }
});
```

### 📨 Eventos del Cliente

#### join-room
Unirse a una sala de juego
```javascript
socket.emit('join-room', { gameId: 'uuid' });
```

#### leave-room
Salir de una sala
```javascript
socket.emit('leave-room', { gameId: 'uuid' });
```

#### claim-bingo
Reclamar bingo
```javascript
socket.emit('claim-bingo', { gameId: 'uuid' });
```

#### mark-number
Marcar número en el cartón
```javascript
socket.emit('mark-number', {
  gameId: 'uuid',
  number: 25,
  row: 2,
  col: 1
});
```

### 📩 Eventos del Servidor

#### game-state
Estado actual del juego
```javascript
socket.on('game-state', (data) => {
  console.log('Estado del juego:', data.game);
  console.log('Mi cartón:', data.userCard);
  console.log('He ganado:', data.hasWon);
});
```

#### ball-drawn
Número cantado
```javascript
socket.on('ball-drawn', (data) => {
  console.log('Número:', data.number);
  console.log('Letra:', data.letter);
  console.log('Anuncio:', data.announcement);
});
```

#### game-started
Juego iniciado
```javascript
socket.on('game-started', (data) => {
  console.log('¡El juego ha comenzado!');
  console.log('Tipo de bingo:', data.bingoType);
  console.log('Premio:', data.prizeAmount);
});
```

#### game-ended
Juego terminado
```javascript
socket.on('game-ended', (data) => {
  console.log('Ganador:', data.winner);
  console.log('Premio:', data.prize);
  console.log('Mensaje:', data.message);
});
```

#### player-joined
Jugador se unió
```javascript
socket.on('player-joined', (data) => {
  console.log(`${data.username} se unió al juego`);
});
```

#### player-left
Jugador salió
```javascript
socket.on('player-left', (data) => {
  console.log(`${data.username} salió del juego`);
});
```

#### bingo-invalid
Bingo inválido
```javascript
socket.on('bingo-invalid', () => {
  console.log('¡Bingo inválido!');
});
```

#### error
Error del servidor
```javascript
socket.on('error', (data) => {
  console.error('Error:', data.message);
});
```

## 🎲 Tipos de Bingo

| Tipo | Descripción |
|------|-------------|
| `TRADITIONAL` | Cartón completo |
| `HORIZONTAL` | Una línea horizontal |
| `VERTICAL` | Una línea vertical |
| `FOUR_CORNERS` | Las cuatro esquinas |
| `DIAGONAL` | Diagonal completa (X) |
| `T_PATTERN` | Patrón en forma de T |
| `FRAME` | Marco (bordes del cartón) |

## 💰 Tipos de Transacciones

| Tipo | Descripción |
|------|-------------|
| `DEPOSIT` | Depósito de coins |
| `WITHDRAWAL` | Retiro de coins |
| `GAME_ENTRY` | Entrada a juego |
| `GAME_WIN` | Premio por ganar |
| `ADMIN_ADJUSTMENT` | Ajuste administrativo |

## 🔄 Estados de Juego

| Estado | Descripción |
|--------|-------------|
| `WAITING` | Esperando jugadores |
| `IN_PROGRESS` | Juego en progreso |
| `FINISHED` | Juego terminado |
| `CANCELLED` | Juego cancelado |

## 📊 Códigos de Estado HTTP

| Código | Descripción |
|--------|-------------|
| `200` | Éxito |
| `201` | Creado |
| `400` | Solicitud incorrecta |
| `401` | No autorizado |
| `403` | Prohibido |
| `404` | No encontrado |
| `429` | Demasiadas solicitudes |
| `500` | Error interno del servidor |

## 🛡️ Rate Limiting

- **Límite**: 100 requests por minuto por IP
- **Header de respuesta**: `X-RateLimit-Remaining`
- **Código de error**: 429

## 🔍 Ejemplos de Uso

### Flujo Completo de Juego

```javascript
// 1. Autenticarse
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'player@bingo.com',
    password: 'player123'
  })
});
const { token } = await loginResponse.json();

// 2. Obtener salas disponibles
const roomsResponse = await fetch('/api/rooms', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { rooms } = await roomsResponse.json();

// 3. Unirse a una sala
const joinResponse = await fetch(`/api/rooms/${rooms[0].id}/join`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});
const { gameId, bingoCard } = await joinResponse.json();

// 4. Conectar WebSocket
const socket = io('http://localhost:5000', {
  auth: { token }
});

// 5. Unirse a la sala por WebSocket
socket.emit('join-room', { gameId });

// 6. Escuchar eventos del juego
socket.on('ball-drawn', (data) => {
  console.log(`Número cantado: ${data.letter} ${data.number}`);
});

socket.on('game-ended', (data) => {
  if (data.winner) {
    console.log(`¡${data.winner.username} ganó ${data.prize} coins!`);
  }
});
```