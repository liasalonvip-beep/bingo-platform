#!/bin/bash

echo "🚀 Desplegando Plataforma de Bingo Multijugador..."

# Verificar que Docker esté instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado. Por favor instala Docker primero."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose no está instalado. Por favor instala Docker Compose primero."
    exit 1
fi

# Detener servicios existentes
echo "🛑 Deteniendo servicios existentes..."
docker-compose down

# Construir imágenes
echo "🔨 Construyendo imágenes Docker..."
docker-compose build --no-cache

# Iniciar todos los servicios
echo "🚀 Iniciando todos los servicios..."
docker-compose up -d

# Esperar a que los servicios estén listos
echo "⏳ Esperando a que los servicios estén listos..."
sleep 30

# Verificar estado de los servicios
echo "🔍 Verificando estado de los servicios..."
docker-compose ps

# Ejecutar migraciones si es necesario
echo "🗄️ Ejecutando migraciones de base de datos..."
docker-compose exec backend npx prisma migrate deploy

echo ""
echo "🎉 ¡Despliegue completado!"
echo ""
echo "URLs de acceso:"
echo "  🌐 Frontend: http://localhost:3000"
echo "  🔧 API: http://localhost:5000"
echo "  📊 Admin: http://localhost:3000/admin"
echo ""
echo "Para ver logs:"
echo "  docker-compose logs -f"
echo ""
echo "Para detener:"
echo "  docker-compose down"
echo ""