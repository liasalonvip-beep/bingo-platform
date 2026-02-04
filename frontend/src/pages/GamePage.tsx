import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../stores/gameStore'
import { useAuthStore } from '../stores/authStore'
import BingoCard from '../components/BingoCard'
import { Users, Clock, Trophy, Volume2, VolumeX, LogOut } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

const BINGO_TYPE_NAMES = {
  TRADITIONAL: 'Bingo Tradicional',
  HORIZONTAL: 'Línea Horizontal', 
  VERTICAL: 'Línea Vertical',
  FOUR_CORNERS: 'Cuatro Esquinas',
  DIAGONAL: 'Diagonal (X)',
  T_PATTERN: 'Patrón T',
  FRAME: 'Marco'
}

export default function GamePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const {
    currentGame,
    userCard,
    markedCells,
    lastDrawnBall,
    isGameStarted,
    hasWon,
    markCell,
    claimBingo,
    leaveGame
  } = useGameStore()

  const [soundEnabled, setSoundEnabled] = useState(true)
  const [gameTime, setGameTime] = useState(0)

  // Redirect if no game
  useEffect(() => {
    if (!currentGame) {
      navigate('/')
    }
  }, [currentGame, navigate])

  // Game timer
  useEffect(() => {
    if (isGameStarted && currentGame?.startedAt) {
      const interval = setInterval(() => {
        const startTime = new Date(currentGame.startedAt!).getTime()
        const now = Date.now()
        setGameTime(Math.floor((now - startTime) / 1000))
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [isGameStarted, currentGame?.startedAt])

  // Announce numbers with speech synthesis
  useEffect(() => {
    if (lastDrawnBall && soundEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(
        `${lastDrawnBall.letter} ${lastDrawnBall.number}`
      )
      utterance.lang = 'es-ES'
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }, [lastDrawnBall, soundEnabled])

  const handleLeaveGame = async () => {
    if (confirm('¿Estás seguro de que quieres salir del juego?')) {
      await leaveGame()
      navigate('/')
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!currentGame || !userCard) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Game Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {currentGame.room.name}
              </h1>
              <p className="text-gray-600">
                {BINGO_TYPE_NAMES[currentGame.room.bingoType as keyof typeof BINGO_TYPE_NAMES]}
              </p>
            </div>
            
            <div className="mt-4 lg:mt-0 flex items-center space-x-6">
              {/* Game Status */}
              <div className="text-center">
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  currentGame.status === 'WAITING' 
                    ? 'bg-yellow-100 text-yellow-800'
                    : currentGame.status === 'IN_PROGRESS'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {currentGame.status === 'WAITING' && 'Esperando jugadores'}
                  {currentGame.status === 'IN_PROGRESS' && 'En progreso'}
                  {currentGame.status === 'FINISHED' && 'Terminado'}
                </div>
              </div>

              {/* Players Count */}
              <div className="flex items-center space-x-2 text-gray-600">
                <Users className="w-5 h-5" />
                <span>{currentGame.participants.length}/{currentGame.room.maxPlayers}</span>
              </div>

              {/* Game Time */}
              {isGameStarted && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="w-5 h-5" />
                  <span className="font-mono">{formatTime(gameTime)}</span>
                </div>
              )}

              {/* Prize */}
              <div className="flex items-center space-x-2 text-green-600">
                <Trophy className="w-5 h-5" />
                <span className="font-semibold">{currentGame.prizeAmount} coins</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bingo Card */}
          <div className="lg:col-span-2">
            <BingoCard
              card={userCard}
              markedCells={markedCells}
              onCellClick={markCell}
              disabled={!isGameStarted || hasWon}
              className="max-w-lg mx-auto"
            />

            {/* Bingo Button */}
            {isGameStarted && !hasWon && (
              <div className="text-center mt-6">
                <button
                  onClick={claimBingo}
                  className="btn-primary px-12 py-4 text-xl font-bold animate-pulse hover:animate-none"
                >
                  🎉 ¡BINGO! 🎉
                </button>
                <p className="text-sm text-gray-600 mt-2">
                  Haz clic cuando tengas el patrón completo
                </p>
              </div>
            )}

            {/* Win Message */}
            {hasWon && (
              <div className="text-center mt-6 p-6 bg-green-100 border border-green-300 rounded-xl">
                <div className="text-4xl mb-2">🏆</div>
                <h3 className="text-2xl font-bold text-green-800 mb-2">
                  ¡Felicidades! Has ganado
                </h3>
                <p className="text-green-700">
                  Premio: {currentGame.prizeAmount} coins
                </p>
              </div>
            )}
          </div>

          {/* Game Info Sidebar */}
          <div className="space-y-6">
            {/* Current Ball */}
            {lastDrawnBall && (
              <div className="card text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Último Número
                </h3>
                <div className="ball-drop">
                  <div className={`bingo-ball mx-auto text-2xl ${
                    lastDrawnBall.letter === 'B' ? 'bg-red-500' :
                    lastDrawnBall.letter === 'I' ? 'bg-blue-500' :
                    lastDrawnBall.letter === 'N' ? 'bg-green-500' :
                    lastDrawnBall.letter === 'G' ? 'bg-yellow-500' :
                    'bg-purple-500'
                  }`}>
                    {lastDrawnBall.number}
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-2">
                    {lastDrawnBall.letter} - {lastDrawnBall.number}
                  </p>
                </div>
              </div>
            )}

            {/* Called Numbers */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Números Cantados ({currentGame.drawnBalls.length})
              </h3>
              <div className="grid grid-cols-5 gap-1 max-h-48 overflow-y-auto">
                {currentGame.drawnBalls.map((number) => {
                  const letter = number <= 15 ? 'B' : number <= 30 ? 'I' : number <= 45 ? 'N' : number <= 60 ? 'G' : 'O'
                  return (
                    <div
                      key={number}
                      className={`w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold ${
                        letter === 'B' ? 'bg-red-500' :
                        letter === 'I' ? 'bg-blue-500' :
                        letter === 'N' ? 'bg-green-500' :
                        letter === 'G' ? 'bg-yellow-500' :
                        'bg-purple-500'
                      }`}
                    >
                      {number}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Players List */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Jugadores ({currentGame.participants.length})
              </h3>
              <div className="space-y-2">
                {currentGame.participants.map((participant) => (
                  <div
                    key={participant.user.id}
                    className={`flex items-center justify-between p-2 rounded ${
                      participant.user.id === user?.id ? 'bg-primary-50' : 'bg-gray-50'
                    }`}
                  >
                    <span className="font-medium">
                      {participant.user.username}
                      {participant.user.id === user?.id && ' (Tú)'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Controles
              </h3>
              <div className="space-y-3">
                {/* Sound Toggle */}
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="w-full flex items-center justify-center space-x-2 btn-secondary"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{soundEnabled ? 'Silenciar' : 'Activar sonido'}</span>
                </button>

                {/* Leave Game */}
                <button
                  onClick={handleLeaveGame}
                  className="w-full flex items-center justify-center space-x-2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Salir del juego</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}