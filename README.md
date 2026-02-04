# 🎲 Plataforma de Bingo Multijugador

Una plataforma web completa de Bingo en tiempo real con sistema de monedas virtuales equivalentes al USD y panel administrativo completo.

## 🌟 Características Principales

### 🎮 Para Jugadores
- **Multijugador en tiempo real** - Hasta 20 jugadores por sala
- **10 salas simultáneas** - Diferentes tipos de bingo
- **Sistema de monedas** - 1 Coin = 1 USD
- **Audio en español** - Anuncio automático de números
- **Responsive** - Compatible con móviles y desktop
- **Historial completo** - Seguimiento de partidas y ganancias

### 👑 Para Administradores
- **Panel administrativo** - Control total del sistema
- **Gestión de usuarios** - Activar/desactivar, ajustar saldos
- **Control de retiros** - Aprobar/rechazar solicitudes
- **Estadísticas en tiempo real** - Dashboard completo
- **Gestión de salas** - Crear, modificar, activar salas

## 🏗️ Arquitectura Técnica

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + Socket.IO
- **Base de Datos**: PostgreSQL + Prisma ORM
- **Cache**: Redis para sesiones y rate limiting
- **Tiempo Real**: WebSockets (Socket.IO)
- **Autenticación**: JWT con refresh tokens
- **Contenedores**: Docker + Docker Compose

## 🚀 Instalación y Despliegue

### 🏠 **Desarrollo Local**

```bash
# Clonar repositorio
git clone <repository-url>
cd bingo-platform

# Configuración automática (Windows)
.\scripts\setup.ps1

# Configuración automática (Linux/Mac)
npm run setup

# Iniciar aplicación
npm run dev
```

### 🌐 **Despliegue Online (RECOMENDADO)**

Para tener tu plataforma disponible en internet con un link directo:

```bash
# Método rápido (Windows)
.\scripts\deploy-railway.ps1

# Método rápido (Linux/Mac)
chmod +x scripts/deploy-railway.sh
./scripts/deploy-railway.sh
```

**Resultado:** https://tu-bingo.railway.app

### 🐳 **Docker (Producción)**

```bash
# Desplegar con Docker
npm run deploy

# O manualmente
docker-compose up -d
```

## 🌐 URLs de Acceso

Una vez iniciado, accede a:

- **🎮 Aplicación Principal**: http://localhost:3000
- **👑 Panel Administrativo**: http://localhost:3000/admin
- **🔧 API Backend**: http://localhost:5000
- **📊 Prisma Studio**: http://localhost:5555 (ejecutar `npm run db:studio`)

## 👥 Cuentas de Prueba

### Administrador
- **Email**: admin@bingo.com
- **Contraseña**: admin123
- **Saldo inicial**: 1,000 coins

### Jugador de Prueba
- **Email**: player@bingo.com
- **Contraseña**: player123
- **Saldo inicial**: 500 coins

## 🎯 Tipos de Bingo Disponibles

| Tipo | Descripción | Dificultad |
|------|-------------|------------|
| **Tradicional** | Cartón completo | ⭐⭐⭐⭐⭐ |
| **Línea Horizontal** | Una línea completa | ⭐⭐ |
| **Línea Vertical** | Una columna completa | ⭐⭐ |
| **Cuatro Esquinas** | Las cuatro esquinas | ⭐⭐⭐ |
| **Diagonal (X)** | Diagonal completa | ⭐⭐⭐ |
| **Patrón T** | Forma de T | ⭐⭐⭐⭐ |
| **Marco** | Bordes del cartón | ⭐⭐⭐⭐ |

## 💰 Sistema Económico

### Monedas Virtuales
- **1 Coin = 1 USD** (valor fijo)
- **Bono de bienvenida**: 100 coins gratis
- **Entrada mínima**: 5 coins
- **Retiro mínimo**: 10 coins

### Salas de Ejemplo
- **Sala Principiantes**: 5 coins → 50 coins
- **Sala Premium**: 50 coins → 400 coins
- **Sala VIP**: 100 coins → 800 coins

## 🔧 Comandos Útiles

```bash
# Desarrollo
npm run dev              # Iniciar en modo desarrollo
npm run build           # Construir para producción
npm run start           # Iniciar en producción

# Base de datos
npm run db:migrate      # Ejecutar migraciones
npm run db:reset        # Resetear base de datos
npm run db:studio       # Abrir Prisma Studio
npm run seed            # Sembrar datos iniciales

# Docker
npm run docker:up       # Iniciar servicios
npm run docker:down     # Detener servicios
npm run docker:logs     # Ver logs
npm run docker:build    # Reconstruir imágenes
```

## 🛡️ Seguridad Implementada

- **Autenticación JWT** con refresh tokens
- **Rate limiting** (100 requests/minuto)
- **Validación server-side** de todos los bingos
- **Sanitización** de entradas de usuario
- **Headers de seguridad** (Helmet.js)
- **CORS** configurado correctamente
- **Logs de transacciones** completos

## 📊 Funcionalidades del Panel Admin

### Dashboard
- Estadísticas en tiempo real
- Usuarios activos/totales
- Ingresos y pagos
- Juegos en progreso

### Gestión de Usuarios
- Lista completa de usuarios
- Activar/desactivar cuentas
- Ajustar saldos manualmente
- Historial de transacciones

### Control de Retiros
- Solicitudes pendientes
- Aprobar/rechazar retiros
- Historial de pagos
- Validación de saldos

### Configuración de Salas
- Crear nuevas salas
- Modificar tipos de bingo
- Ajustar costos y premios
- Activar/desactivar salas

## 🔄 Flujo de Juego

1. **Registro/Login** → Recibe 100 coins de bienvenida
2. **Seleccionar Sala** → Elige tipo de bingo y apuesta
3. **Esperar Jugadores** → Mínimo 2 jugadores para iniciar
4. **Juego en Tiempo Real** → Números cantados cada 3 segundos
5. **Marcar Cartón** → Automático y manual
6. **Reclamar Bingo** → Validación server-side
7. **Recibir Premio** → Coins añadidos automáticamente

## 📱 Compatibilidad

- **Navegadores**: Chrome, Firefox, Safari, Edge (últimas versiones)
- **Dispositivos**: Desktop, tablet, móvil
- **Sistemas**: Windows, macOS, Linux
- **Node.js**: 18+ requerido

## 📚 Documentación Adicional

- **[🚀 Guía de Despliegue](DEPLOYMENT.md)** - Instalación y configuración detallada
- **[📡 Documentación de API](API.md)** - Endpoints y WebSocket events
- **[🔧 Variables de Entorno](backend/.env.example)** - Configuración completa

## 🆘 Solución de Problemas

### Problemas Comunes

**Error de conexión a base de datos**
```bash
# Verificar servicios Docker
docker-compose ps
docker-compose logs postgres
```

**Error de puertos ocupados**
```bash
# Cambiar puertos en docker-compose.yml
# Frontend: 3000 → 3001
# Backend: 5000 → 5001
```

**Error de migraciones**
```bash
npm run db:reset
npm run seed
```

## 🤝 Contribuir

1. Fork el repositorio
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 📞 Soporte

- **Issues**: Reportar bugs en GitHub Issues
- **Documentación**: Ver archivos `.md` en el repositorio
- **API**: Consultar `API.md` para endpoints completos

---

**¡Disfruta jugando Bingo y ganando premios reales! 🎉**