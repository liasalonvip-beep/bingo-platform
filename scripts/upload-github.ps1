Write-Host "📤 Subiendo Plataforma de Bingo a GitHub..." -ForegroundColor Green

# Verificar que Git esté instalado
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Git no está instalado. Por favor instala Git primero." -ForegroundColor Red
    Write-Host "   Descarga desde: https://git-scm.com/download/win" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "🔍 Verificando archivos..." -ForegroundColor Yellow

# Verificar que los archivos principales existan
$requiredFiles = @(
    "package.json",
    "README.md",
    "backend/package.json",
    "frontend/package.json",
    "docker-compose.yml",
    "railway.toml"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) {
        $missingFiles += $file
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "❌ Faltan archivos importantes:" -ForegroundColor Red
    foreach ($file in $missingFiles) {
        Write-Host "   • $file" -ForegroundColor Red
    }
    Write-Host "   Por favor asegúrate de tener todos los archivos del proyecto." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Todos los archivos están presentes" -ForegroundColor Green

# Inicializar Git si no existe
if (-not (Test-Path ".git")) {
    Write-Host "📝 Inicializando repositorio Git..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Repositorio Git inicializado" -ForegroundColor Green
}

# Agregar todos los archivos
Write-Host "📦 Agregando archivos al repositorio..." -ForegroundColor Yellow
git add .

# Hacer commit
Write-Host "💾 Creando commit..." -ForegroundColor Yellow
git commit -m "Plataforma de Bingo Multijugador - Lista para despliegue

✨ Características:
- 🎮 Multijugador en tiempo real (hasta 20 jugadores)
- 🎲 7 tipos diferentes de bingo
- 💰 Sistema de monedas (1 coin = 1 USD)
- 👑 Panel administrativo completo
- 🔊 Audio en español
- 📱 Responsive design
- 🔐 Sistema de autenticación seguro
- 🏆 Sistema de premios y retiros

🏗️ Tecnologías:
- Frontend: React + TypeScript + Tailwind CSS
- Backend: Node.js + Express + Socket.IO
- Base de datos: PostgreSQL + Prisma
- Tiempo real: WebSockets
- Despliegue: Docker + Railway

🚀 Listo para desplegar en Railway, Render, Vercel, etc."

Write-Host "✅ Commit creado exitosamente" -ForegroundColor Green

Write-Host ""
Write-Host "🌐 SIGUIENTE PASO: CREAR REPOSITORIO EN GITHUB" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Ve a: https://github.com/new" -ForegroundColor White
Write-Host "2. Nombre del repositorio: bingo-platform" -ForegroundColor White
Write-Host "3. Descripción: Plataforma web de Bingo multijugador en tiempo real" -ForegroundColor White
Write-Host "4. Selecciona 'Público' (para usar Railway gratis)" -ForegroundColor White
Write-Host "5. NO marques 'Add a README file'" -ForegroundColor White
Write-Host "6. Haz clic en 'Create repository'" -ForegroundColor White
Write-Host ""

$repoUrl = Read-Host "Pega aquí la URL de tu repositorio GitHub (ej: https://github.com/tu-usuario/bingo-platform.git)"

if ($repoUrl) {
    Write-Host ""
    Write-Host "🔗 Conectando con GitHub..." -ForegroundColor Yellow
    
    # Remover origin si ya existe
    git remote remove origin 2>$null
    
    # Agregar nuevo origin
    git remote add origin $repoUrl
    git branch -M main
    
    Write-Host "📤 Subiendo código a GitHub..." -ForegroundColor Yellow
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "🎉 ¡CÓDIGO SUBIDO EXITOSAMENTE!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 RESUMEN DE LO SUBIDO:" -ForegroundColor Cyan
        Write-Host "✅ Backend completo (Node.js + Express + Socket.IO)" -ForegroundColor White
        Write-Host "✅ Frontend completo (React + TypeScript)" -ForegroundColor White
        Write-Host "✅ Base de datos (PostgreSQL + Prisma)" -ForegroundColor White
        Write-Host "✅ Scripts de despliegue automático" -ForegroundColor White
        Write-Host "✅ Configuración para Railway/Render/Vercel" -ForegroundColor White
        Write-Host "✅ Documentación completa" -ForegroundColor White
        Write-Host ""
        Write-Host "🚀 SIGUIENTE PASO: DESPLEGAR EN RAILWAY" -ForegroundColor Yellow
        Write-Host "   Ejecuta: .\scripts\deploy-railway.ps1" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "🌐 Tu repositorio: $repoUrl" -ForegroundColor Cyan
    } else {
        Write-Host ""
        Write-Host "❌ Error al subir el código" -ForegroundColor Red
        Write-Host "   Verifica tu conexión a internet y las credenciales de GitHub" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "⏸️ Proceso pausado" -ForegroundColor Yellow
    Write-Host "   Cuando tengas la URL del repositorio, ejecuta:" -ForegroundColor White
    Write-Host "   git remote add origin TU-URL-AQUI" -ForegroundColor Cyan
    Write-Host "   git branch -M main" -ForegroundColor Cyan
    Write-Host "   git push -u origin main" -ForegroundColor Cyan
}