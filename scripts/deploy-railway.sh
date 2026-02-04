#!/bin/bash

echo "🚀 Desplegando Plataforma de Bingo en Railway..."

# Verificar que Railway CLI esté instalado
if ! command -v railway &> /dev/null; then
    echo "📦 Instalando Railway CLI..."
    npm install -g @railway/cli
fi

# Login a Railway
echo "🔐 Iniciando sesión en Railway..."
railway login

# Crear nuevo proyecto
echo "📝 Creando proyecto en Railway..."
railway init

# Configurar variables de entorno
echo "⚙️ Configurando variables de entorno..."
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=$(openssl rand -base64 32)
railway variables set COIN_USD_VALUE=1.00
railway variables set MIN_WITHDRAWAL=10
railway variables set MAX_PLAYERS_PER_ROOM=20
railway variables set TOTAL_ROOMS=10
railway variables set BALL_DRAW_INTERVAL=3000

# Agregar base de datos PostgreSQL
echo "🗄️ Agregando base de datos PostgreSQL..."
railway add postgresql

# Agregar Redis
echo "🔴 Agregando Redis..."
railway add redis

# Desplegar aplicación
echo "🚀 Desplegando aplicación..."
railway up

echo ""
echo "🎉 ¡Despliegue completado!"
echo ""
echo "Tu aplicación estará disponible en:"
echo "🌐 https://tu-proyecto.railway.app"
echo ""
echo "Para ver el estado:"
echo "railway status"
echo ""
echo "Para ver logs:"
echo "railway logs"
echo ""