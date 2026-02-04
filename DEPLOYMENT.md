# 🚀 Guía de Despliegue - Plataforma de Bingo Multijugador

## 📋 Requisitos Previos

### Desarrollo Local
- Node.js 18+ 
- npm 8+
- PostgreSQL 13+
- Redis 6+

### Producción con Docker
- Docker 20+
- Docker Compose 2+

## 🛠️ Instalación y Configuración

### Opción 1: Desarrollo Local

```bash
# 1. Clonar el repositorio
git clone <repository-url>
cd bingo-platform

# 2. Ejecutar script de configuración automática
npm run setup

# 3. Iniciar en modo desarrollo
npm run dev
```

### Opción 2: Docker (Recomendado para Producción)

```bash
# 1. Clonar el repositorio
git clone <repository-url>
cd bingo-platform

# 2. Desplegar con Docker
npm run deploy
```

## 🌐 URLs de Acceso

Una vez desplegado, la aplicación estará disponible en:

- **Frontend (Jugadores)**: http://localhost:3000
- **API Backend**: http://localhost:5000
- **Panel Administrativo**: http://localhost:3000/admin
- **Base de Datos (Prisma Studio)**: http://localhost:5555

## 👥 Cuentas de Prueba

### Administrador
- **Email**: admin@bingo.com
- **Contraseña**: admin123
- **Saldo inicial**: 1,000 coins

### Jugador de Prueba
- **Email**: player@bingo.com
- **Contraseña**: player123
- **Saldo inicial**: 500 coins

## ⚙️ Variables de Entorno

### Backend (.env)
```env
# Base de datos
DATABASE_URL="postgresql://username:password@localhost:5432/bingo_db"
REDIS_URL="redis://localhost:6379"

# Autenticación
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"

# Servidor
PORT=5000
NODE_ENV="production"

# Configuración de monedas
COIN_USD_VALUE=1.00
MIN_WITHDRAWAL=10

# Configuración de juego
MAX_PLAYERS_PER_ROOM=20
TOTAL_ROOMS=10
BALL_DRAW_INTERVAL=3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🗄️ Base de Datos

### Migraciones
```bash
# Ejecutar migraciones
npm run db:migrate

# Resetear base de datos
npm run db:reset

# Sembrar datos iniciales
npm run seed

# Abrir Prisma Studio
npm run db:studio
```

### Estructura de Datos
- **Usuarios**: Jugadores y administradores
- **Salas**: 10 salas con diferentes tipos de bingo
- **Juegos**: Partidas activas y historial
- **Transacciones**: Movimientos de coins
- **Retiros**: Solicitudes de retiro de fondos

## 🐳 Comandos Docker

```bash
# Iniciar servicios
npm run docker:up

# Detener servicios
npm run docker:down

# Ver logs
npm run docker:logs

# Reconstruir imágenes
npm run docker:build
```

## 🔧 Configuración de Producción

### 1. Configurar Variables de Entorno
- Cambiar JWT_SECRET por uno seguro
- Configurar URLs de base de datos y Redis
- Establecer NODE_ENV=production

### 2. Configurar HTTPS
- Usar un proxy reverso (nginx, Cloudflare)
- Configurar certificados SSL
- Actualizar CORS origins

### 3. Configurar Base de Datos
- Usar PostgreSQL en la nube (AWS RDS, Google Cloud SQL)
- Configurar backups automáticos
- Establecer conexiones SSL

### 4. Configurar Redis
- Usar Redis en la nube (AWS ElastiCache, Redis Cloud)
- Configurar persistencia
- Establecer autenticación

## 📊 Monitoreo y Logs

### Logs de Aplicación
```bash
# Ver logs del backend
docker-compose logs -f backend

# Ver logs del frontend
docker-compose logs -f frontend

# Ver todos los logs
docker-compose logs -f
```

### Health Checks
- **API**: GET /api/health
- **Frontend**: GET /
- **Base de datos**: Conexión automática verificada

## 🔒 Seguridad

### Medidas Implementadas
- Autenticación JWT
- Rate limiting
- Validación de entrada
- Sanitización de datos
- Headers de seguridad
- CORS configurado

### Recomendaciones Adicionales
- Usar HTTPS en producción
- Configurar firewall
- Monitorear logs de seguridad
- Actualizar dependencias regularmente

## 🚀 Escalabilidad

### Horizontal Scaling
- Usar load balancer
- Múltiples instancias del backend
- Redis para sesiones compartidas
- Base de datos con réplicas

### Optimizaciones
- CDN para assets estáticos
- Compresión gzip
- Cache de API responses
- Optimización de queries

## 🆘 Solución de Problemas

### Problemas Comunes

**Error de conexión a base de datos**
```bash
# Verificar que PostgreSQL esté ejecutándose
docker-compose ps postgres

# Verificar logs
docker-compose logs postgres
```

**Error de conexión a Redis**
```bash
# Verificar que Redis esté ejecutándose
docker-compose ps redis

# Verificar logs
docker-compose logs redis
```

**Error de compilación del frontend**
```bash
# Limpiar cache y reinstalar
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Error de migraciones**
```bash
# Resetear y volver a migrar
npm run db:reset
npm run seed
```

## 📞 Soporte

Para soporte técnico o reportar problemas:
1. Revisar logs de la aplicación
2. Verificar configuración de variables de entorno
3. Consultar documentación de APIs
4. Crear issue en el repositorio

## 🔄 Actualizaciones

Para actualizar la aplicación:
```bash
# 1. Hacer backup de la base de datos
pg_dump bingo_db > backup.sql

# 2. Detener servicios
npm run docker:down

# 3. Actualizar código
git pull origin main

# 4. Reconstruir y desplegar
npm run deploy

# 5. Ejecutar migraciones si es necesario
npm run db:migrate
```