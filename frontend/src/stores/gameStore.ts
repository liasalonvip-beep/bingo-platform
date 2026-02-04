import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'

interface Room {
  id: string
  name: string
  bingoType: string
  entryCost: number
  prizeAmount: number
  maxPlayers: number
  currentPlayers: number
  isActive: boolean
}

interface Game {
  id: string
  roomId: string
  status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED'
  drawnBalls: number[]
  winnerId?: string
  prizeAmount: number
  startedAt?: string
  endedAt?: string
  room: Room
  participants: Array<{
    user: { id: string; username: string }
  }>
}

interface GameState {
  // Socket
  socket: Socket | null
  isConnected: boolean
  
  // Rooms
  rooms: Room[]
  selectedRoom: Room | null
  
  // Current game
  currentGame: Game | null
  userCard: number[][] | null
  markedCells: boolean[][]
  hasWon: boolean
  
  // Game state
  lastDrawnBall: { number: number; letter: string } | null
  isGameStarted: boolean
  
  // Actions
  initializeSocket: (token: string) => void
  disconnectSocket: () => void
  fetchRooms: () => Promise<void>
  joinRoom: (roomId: string) => Promise<boolean>
  leaveGame: () => Promise<void>
  markCell: (row: number, col: number) => void
  claimBingo: () => void
  
  // Socket handlers
  handleGameState: (data: any) => void
  handleBallDrawn: (data: any) => void
  handleGameStarted: (data: any) => void
  handleGameEnded: (data: any) => void
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  socket: null,
  isConnected: false,
  rooms: [],
  selectedRoom: null,
  currentGame: null,
  userCard: null,
  markedCells: Array(5).fill(null).map(() => Array(5).fill(false)),
  hasWon: false,
  lastDrawnBall: null,
  isGameStarted: false,

  initializeSocket: (token: string) => {
    const socket = io(SOCKET_URL, {
      auth: { token }
    })

    socket.on('connect', () => {
      console.log('🔌 Conectado al servidor')
      set({ isConnected: true })
    })

    socket.on('disconnect', () => {
      console.log('🔌 Desconectado del servidor')
      set({ isConnected: false })
    })

    socket.on('game-state', get().handleGameState)
    socket.on('ball-drawn', get().handleBallDrawn)
    socket.on('game-started', get().handleGameStarted)
    socket.on('game-ended', get().handleGameEnded)
    
    socket.on('player-joined', (data) => {
      toast.success(`${data.username} se unió al juego`)
    })
    
    socket.on('player-left', (data) => {
      toast(`${data.username} salió del juego`)
    })
    
    socket.on('bingo-invalid', () => {
      toast.error('¡Bingo inválido!')
    })
    
    socket.on('error', (data) => {
      toast.error(data.message)
    })

    set({ socket })
  },

  disconnectSocket: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null, isConnected: false })
    }
  },

  fetchRooms: async () => {
    try {
      const response = await fetch('/api/rooms')
      const data = await response.json()
      set({ rooms: data.rooms })
    } catch (error) {
      toast.error('Error al cargar las salas')
    }
  },

  joinRoom: async (roomId: string) => {
    try {
      const response = await fetch(`/api/rooms/${roomId}/join`, {
        method: 'POST'
      })
      
      if (!response.ok) {
        const error = await response.json()
        toast.error(error.error)
        return false
      }
      
      const data = await response.json()
      const { socket } = get()
      
      if (socket) {
        socket.emit('join-room', { gameId: data.gameId })
      }
      
      // Initialize user card
      const card = data.bingoCard
      const marked = Array(5).fill(null).map(() => Array(5).fill(false))
      // Mark FREE space
      marked[2][2] = true
      
      set({ 
        userCard: card,
        markedCells: marked,
        hasWon: false
      })
      
      toast.success('Te has unido a la sala')
      return true
    } catch (error) {
      toast.error('Error al unirse a la sala')
      return false
    }
  },

  leaveGame: async () => {
    try {
      const response = await fetch('/api/games/leave', {
        method: 'POST'
      })
      
      if (response.ok) {
        const { socket, currentGame } = get()
        if (socket && currentGame) {
          socket.emit('leave-room', { gameId: currentGame.id })
        }
        
        set({
          currentGame: null,
          userCard: null,
          markedCells: Array(5).fill(null).map(() => Array(5).fill(false)),
          hasWon: false,
          isGameStarted: false,
          lastDrawnBall: null
        })
        
        toast.success('Has salido del juego')
      }
    } catch (error) {
      toast.error('Error al salir del juego')
    }
  },

  markCell: (row: number, col: number) => {
    const { userCard, markedCells, currentGame } = get()
    
    if (!userCard || !currentGame || currentGame.status !== 'IN_PROGRESS') return
    
    const cellValue = userCard[row][col]
    if (cellValue === 'FREE') return
    
    // Check if number was drawn
    if (!currentGame.drawnBalls.includes(cellValue as number)) {
      toast.error('Este número aún no ha sido cantado')
      return
    }
    
    const newMarkedCells = [...markedCells]
    newMarkedCells[row][col] = !newMarkedCells[row][col]
    
    set({ markedCells: newMarkedCells })
    
    // Emit to other players for visual feedback
    const { socket } = get()
    if (socket) {
      socket.emit('mark-number', {
        gameId: currentGame.id,
        number: cellValue,
        row,
        col
      })
    }
  },

  claimBingo: () => {
    const { socket, currentGame } = get()
    if (socket && currentGame) {
      socket.emit('claim-bingo', { gameId: currentGame.id })
    }
  },

  // Socket event handlers
  handleGameState: (data: any) => {
    const { game, userCard, hasWon } = data
    
    // Initialize marked cells based on drawn balls
    const marked = Array(5).fill(null).map(() => Array(5).fill(false))
    
    if (userCard) {
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          const cellValue = userCard[row][col]
          if (cellValue === 'FREE' || game.drawnBalls.includes(cellValue)) {
            marked[row][col] = true
          }
        }
      }
    }
    
    set({
      currentGame: game,
      userCard,
      markedCells: marked,
      hasWon,
      isGameStarted: game.status === 'IN_PROGRESS'
    })
  },

  handleBallDrawn: (data: any) => {
    const { number, letter, announcement } = data
    
    set({ lastDrawnBall: { number, letter } })
    
    // Auto-mark if user has this number
    const { userCard, markedCells } = get()
    if (userCard) {
      const newMarkedCells = [...markedCells]
      let found = false
      
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          if (userCard[row][col] === number) {
            newMarkedCells[row][col] = true
            found = true
          }
        }
      }
      
      if (found) {
        set({ markedCells: newMarkedCells })
      }
    }
    
    // Announce number (could add speech synthesis here)
    toast(`🎱 ${announcement}`, { duration: 2000 })
  },

  handleGameStarted: (data: any) => {
    set({ isGameStarted: true })
    toast.success('¡El juego ha comenzado!')
  },

  handleGameEnded: (data: any) => {
    const { winner, prize, message } = data
    
    set({ 
      isGameStarted: false,
      lastDrawnBall: null
    })
    
    if (winner) {
      toast.success(`🏆 ${message}`)
      if (winner.id === get().currentGame?.participants.find(p => p.user.id)?.user.id) {
        toast.success(`¡Ganaste ${prize} coins!`)
      }
    } else {
      toast(message)
    }
  }
}))