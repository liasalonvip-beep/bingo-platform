Write-Host "🚀 Desplegando Plataforma de Bingo en Railway..." -ForegroundColor Green

# Verificar que Git esté instalado
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Git no está instalado. Por favor instala Git primero." -ForegroundColor Red
    exit 1
}

# Verificar que Node.js esté instalado
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js no está instalado. Por favor instala Node.js primero." -ForegroundColor Red
    exit 1
}

Write-Host "📋 PASOS PARA DESPLEGAR EN RAILWAY:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1️⃣ PREPARAR REPOSITORIO GIT" -ForegroundColor Yellow
Write-Host "   Inicializando repositorio Git..." -ForegroundColor White

# Inicializar Git si no existe
if (-not (Test-Path ".git")) {
    git init
    Write-Host "   ✅ Repositorio Git inicializado" -ForegroundColor Green
}

# Agregar todos los archivos
git add .
git commit -m "Plataforma de Bingo Multijugador - Lista para despliegue"
Write-Host "   ✅ Archivos preparados para despliegue" -ForegroundColor Green

Write-Host ""
Write-Host "2️⃣ SUBIR A GITHUB" -ForegroundColor Yellow
Write-Host "   Sigue estos pasos:" -ForegroundColor White
Write-Host "   • Ve a https://github.com/new" -ForegroundColor Cyan
Write-Host "   • Crea un repositorio llamado 'bingo-platform'" -ForegroundColor Cyan
Write-Host "   • Copia la URL del repositorio" -ForegroundColor Cyan
Write-Host ""

$repoUrl = Read-Host "   Pega aquí la URL de tu repositorio GitHub"

if ($repoUrl) {
    git remote add origin $repoUrl
    git branch -M main
    
    Write-Host "   Subiendo código a GitHub..." -ForegroundColor White
    git push -u origin main
    Write-Host "   ✅ Código subido a GitHub" -ForegroundColor Green
}

Write-Host ""
Write-Host "3️⃣ DESPLEGAR EN RAILWAY" -ForegroundColor Yellow
Write-Host "   Sigue estos pasos:" -ForegroundColor White
Write-Host "   • Ve a https://railway.app" -ForegroundColor Cyan
Write-Host "   • Haz clic en 'Start a New Project'" -ForegroundColor Cyan
Write-Host "   • Selecciona 'Deploy from GitHub repo'" -ForegroundColor Cyan
Write-Host "   • Elige tu repositorio 'bingo-platform'" -ForegroundColor Cyan

Write-Host ""
Write-Host "4️⃣ AGREGAR BASE DE DATOS" -ForegroundColor Yellow
Write-Host "   En Railway:" -ForegroundColor White
Write-Host "   • Haz clic en '+ New'" -ForegroundColor Cyan
Write-Host "   • Selecciona 'Database' → 'PostgreSQL'" -ForegroundColor Cyan
Write-Host "   • Railway creará automáticamente la base de datos" -ForegroundColor Cyan

Write-Host ""
Write-Host "5️⃣ CONFIGURAR VARIABLES DE ENTORNO" -ForegroundColor Yellow
Write-Host "   En tu servicio Railway, agrega estas variables:" -ForegroundColor White
Write-Host ""
Write-Host "   NODE_ENV=production" -ForegroundColor Cyan
Write-Host "   JWT_SECRET=$(([System.Web.Security.Membership]::GeneratePassword(32, 5)))" -ForegroundColor Cyan
Write-Host "   COIN_USD_VALUE=1.00" -ForegroundColor Cyan
Write-Host "   MIN_WITHDRAWAL=10" -ForegroundColor Cyan
Write-Host "   MAX_PLAYERS_PER_ROOM=20" -ForegroundColor Cyan
Write-Host "   TOTAL_ROOMS=10" -ForegroundColor Cyan
Write-Host "   BALL_DRAW_INTERVAL=3000" -ForegroundColor Cyan

Write-Host ""
Write-Host "6️⃣ ¡LISTO!" -ForegroundColor Green
Write-Host "   Railway te dará una URL como:" -ForegroundColor White
Write-Host "   🌐 https://tu-proyecto.railway.app" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Cuentas de prueba:" -ForegroundColor White
Write-Host "   👑 Admin: admin@bingo.com / admin123" -ForegroundColor Cyan
Write-Host "   🎮 Jugador: player@bingo.com / player123" -ForegroundColor Cyan

Write-Host ""
Write-Host "📚 DOCUMENTACIÓN COMPLETA:" -ForegroundColor Yellow
Write-Host "   Ver archivo: DEPLOY-ONLINE.md" -ForegroundColor Cyan

Write-Host ""
Write-Host "🎉 ¡Tu plataforma de Bingo estará disponible en internet!" -ForegroundColor Green