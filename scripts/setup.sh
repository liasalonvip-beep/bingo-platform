#!/bin/bash

echo "🎲 Configurando Plataforma de Bingo Multijugador..."

# Verificar que Docker esté instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado. Por favor instala Docker primero."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose no está instalado. Por favor instala Docker Compose primero."
    exit 1
fi

# Crear archivo .env para backend si no existe
if [ ! -f backend/.env ]; then
    echo "📝 Creando archivo de configuración backend/.env..."
    cp backend/.env.example backend/.env
    
    # Generar JWT secret aleatorio
    JWT_SECRET=$(openssl rand -base64 32)
    sed -i "s/your-super-secret-jwt-key-here/$JWT_SECRET/g" backend/.env
    
    echo "✅ Archivo backend/.env creado con JWT secret aleatorio"
fi

# Crear archivo .env para frontend si no existe
if [ ! -f frontend/.env ]; then
    echo "📝 Creando archivo de configuración frontend/.env..."
    cat > frontend/.env << EOF
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
EOF
    echo "✅ Archivo frontend/.env creado"
fi

# Instalar dependencias del backend
echo "📦 Instalando dependencias del backend..."
cd backend
npm install
cd ..

# Instalar dependencias del frontend
echo "📦 Instalando dependencias del frontend..."
cd frontend
npm install
cd ..

# Iniciar servicios con Docker Compose
echo "🚀 Iniciando servicios con Docker Compose..."
docker-compose up -d postgres redis

# Esperar a que PostgreSQL esté listo
echo "⏳ Esperando a que PostgreSQL esté listo..."
sleep 10

# Ejecutar migraciones de Prisma
echo "🗄️ Ejecutando migraciones de base de datos..."
cd backend
npx prisma migrate dev --name init
npx prisma generate
cd ..

echo ""
echo "🎉 ¡Configuración completada!"
echo ""
echo "Para iniciar la aplicación:"
echo "  npm run dev"
echo ""
echo "URLs de acceso:"
echo "  🌐 Frontend: http://localhost:3000"
echo "  🔧 API: http://localhost:5000"
echo "  📊 Admin: http://localhost:3000/admin"
echo ""
echo "Cuentas de prueba:"
echo "  👑 Admin: admin@bingo.com / admin123"
echo "  🎮 Jugador: player@bingo.com / player123"
echo ""