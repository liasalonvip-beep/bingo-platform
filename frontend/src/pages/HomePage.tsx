import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { useGameStore } from '../stores/gameStore'
import { Users, Coins, Trophy, Play } from 'lucide-react'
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

export default function HomePage() {
  const navigate = useNavigate()
  const { user, token } = useAuthStore()
  const { 
    rooms, 
    fetchRooms, 
    joinRoom, 
    initializeSocket, 
    isConnected,
    currentGame 
  } = useGameStore()
  
  const [isLoading, setIsLoading] = useState(true)
  const [joiningRoom, setJoiningRoom] = useState<string | null>(null)

  useEffect(() => {
    const initialize = async () => {
      if (token) {
        initializeSocket(token)
        await fetchRooms()
      }
      setIsLoading(false)
    }
    
    initialize()
  }, [token, initializeSocket, fetchRooms])

  // Redirect to game if already in one
  useEffect(() => {
    if (currentGame) {
      navigate('/game')
    }
  }, [currentGame, navigate])

  const handleJoinRoom = async (roomId: string) => {
    setJoiningRoom(roomId)
    const success = await joinRoom(roomId)
    if (success) {
      navigate('/game')
    }
    setJoiningRoom(null)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎲 Salas de Bingo
          </h1>
          <p className="text-lg text-gray-600">
            Elige una sala y comienza a jugar por premios reales
          </p>
          
          {/* Connection Status */}
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-600">
              {isConnected ? 'Conectado' : 'Desconectado'}
            </span>
          </div>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card text-center">
            <div className="text-3xl mb-2">💰</div>
            <h3 className="text-lg font-semibold text-gray-900">Saldo</h3>
            <p className="text-2xl font-bold text-primary-600">
              {user?.coins?.toFixed(2)} coins
            </p>
            <p className="text-sm text-gray-500">≈ ${user?.coins?.toFixed(2)} USD</p>
          </div>
          
          <div className="card text-center">
            <div className="text-3xl mb-2">🎮</div>
            <h3 className="text-lg font-semibold text-gray-900">Salas Activas</h3>
            <p className="text-2xl font-bold text-blue-600">
              {rooms.filter(r => r.isActive).length}
            </p>
            <p className="text-sm text-gray-500">Disponibles ahora</p>
          </div>
          
          <div className="card text-center">
            <div className="text-3xl mb-2">👥</div>
            <h3 className="text-lg font-semibold text-gray-900">Jugadores</h3>
            <p className="text-2xl font-bold text-green-600">
              {rooms.reduce((total, room) => total + room.currentPlayers, 0)}
            </p>
            <p className="text-sm text-gray-500">Jugando ahora</p>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.filter(room => room.isActive).map((room) => (
            <div key={room.id} className="card hover:shadow-xl transition-shadow">
              {/* Room Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{room.name}</h3>
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <Users className="w-4 h-4" />
                  <span>{room.currentPlayers}/{room.maxPlayers}</span>
                </div>
              </div>

              {/* Room Info */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Tipo:</span>
                  <span className="font-medium">
                    {BINGO_TYPE_NAMES[room.bingoType as keyof typeof BINGO_TYPE_NAMES]}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Entrada:</span>
                  <div className="flex items-center space-x-1">
                    <Coins className="w-4 h-4 text-yellow-500" />
                    <span className="font-medium">{room.entryCost}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Premio:</span>
                  <div className="flex items-center space-x-1">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span className="font-medium text-green-600">{room.prizeAmount}</span>
                  </div>
                </div>
              </div>

              {/* Join Button */}
              <button
                onClick={() => handleJoinRoom(room.id)}
                disabled={
                  joiningRoom === room.id || 
                  room.currentPlayers >= room.maxPlayers ||
                  (user?.coins || 0) < room.entryCost
                }
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                {joiningRoom === room.id ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>
                      {room.currentPlayers >= room.maxPlayers 
                        ? 'Sala Llena' 
                        : (user?.coins || 0) < room.entryCost
                        ? 'Saldo Insuficiente'
                        : 'Unirse'
                      }
                    </span>
                  </>
                )}
              </button>

              {/* Room Status */}
              <div className="mt-3 text-center">
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  room.currentPlayers >= room.maxPlayers 
                    ? 'bg-red-100 text-red-800'
                    : room.currentPlayers > 0
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {room.currentPlayers >= room.maxPlayers 
                    ? 'Completa'
                    : room.currentPlayers > 0
                    ? 'Jugadores esperando'
                    : 'Disponible'
                  }
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Rooms */}
        {rooms.filter(room => room.isActive).length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎲</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay salas disponibles
            </h3>
            <p className="text-gray-600">
              Las salas se están preparando. Vuelve en unos minutos.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}