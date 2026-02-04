Write-Host "🎲 Configurando Plataforma de Bingo Multijugador..." -ForegroundColor Green

# Verificar que Node.js esté instalado
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js no está instalado. Por favor instala Node.js primero." -ForegroundColor Red
    exit 1
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker no está instalado. Por favor instala Docker primero." -ForegroundColor Red
    exit 1
}

# Crear archivo .env para backend si no existe
if (-not (Test-Path "backend\.env")) {
    Write-Host "📝 Creando archivo de configuración backend\.env..." -ForegroundColor Yellow
    Copy-Item "backend\.env.example" "backend\.env"
    
    # Generar JWT secret aleatorio
    $JwtSecret = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes([System.Guid]::NewGuid().ToString()))
    (Get-Content "backend\.env") -replace "your-super-secret-jwt-key-here", $JwtSecret | Set-Content "backend\.env"
    
    Write-Host "✅ Archivo backend\.env creado con JWT secret aleatorio" -ForegroundColor Green
}

# Crear archivo .env para frontend si no existe
if (-not (Test-Path "frontend\.env")) {
    Write-Host "📝 Creando archivo de configuración frontend\.env..." -ForegroundColor Yellow
    @"
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
"@ | Out-File -FilePath "frontend\.env" -Encoding UTF8
    Write-Host "✅ Archivo frontend\.env creado" -ForegroundColor Green
}

# Instalar dependencias del backend
Write-Host "📦 Instalando dependencias del backend..." -ForegroundColor Yellow
Set-Location backend
npm install
Set-Location ..

# Instalar dependencias del frontend
Write-Host "📦 Instalando dependencias del frontend..." -ForegroundColor Yellow
Set-Location frontend
npm install
Set-Location ..

# Iniciar servicios con Docker Compose
Write-Host "🚀 Iniciando servicios con Docker Compose..." -ForegroundColor Yellow
docker-compose up -d postgres redis

# Esperar a que PostgreSQL esté listo
Write-Host "⏳ Esperando a que PostgreSQL esté listo..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Ejecutar migraciones de Prisma
Write-Host "🗄️ Ejecutando migraciones de base de datos..." -ForegroundColor Yellow
Set-Location backend
npx prisma migrate dev --name init
npx prisma generate
Set-Location ..

Write-Host ""
Write-Host "🎉 ¡Configuración completada!" -ForegroundColor Green
Write-Host ""
Write-Host "Para iniciar la aplicación:" -ForegroundColor Cyan
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "URLs de acceso:" -ForegroundColor Cyan
Write-Host "  🌐 Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  🔧 API: http://localhost:5000" -ForegroundColor White
Write-Host "  📊 Admin: http://localhost:3000/admin" -ForegroundColor White
Write-Host ""
Write-Host "Cuentas de prueba:" -ForegroundColor Cyan
Write-Host "  👑 Admin: admin@bingo.com / admin123" -ForegroundColor White
Write-Host "  🎮 Jugador: player@bingo.com / player123" -ForegroundColor White
Write-Host ""