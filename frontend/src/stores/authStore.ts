import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'
import toast from 'react-hot-toast'

interface User {
  id: string
  email: string
  username: string
  role: 'ADMIN' | 'PLAYER'
  coins: number
  isActive: boolean
  createdAt: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, username: string, password: string) => Promise<boolean>
  logout: () => void
  checkAuth: () => Promise<void>
  updateUser: (userData: Partial<User>) => void
}

// Configure axios defaults
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,

      login: async (email: string, password: string) => {
        try {
          const response = await axios.post(`${API_URL}/auth/login`, {
            email,
            password
          })

          const { user, token } = response.data
          
          // Set axios default header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({ user, token, isLoading: false })
          toast.success(`¡Bienvenido ${user.username}!`)
          return true
        } catch (error: any) {
          const message = error.response?.data?.error || 'Error al iniciar sesión'
          toast.error(message)
          return false
        }
      },

      register: async (email: string, username: string, password: string) => {
        try {
          const response = await axios.post(`${API_URL}/auth/register`, {
            email,
            username,
            password
          })

          const { user, token } = response.data
          
          // Set axios default header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({ user, token, isLoading: false })
          toast.success(`¡Cuenta creada! Bienvenido ${user.username}`)
          return true
        } catch (error: any) {
          const message = error.response?.data?.error || 'Error al registrarse'
          toast.error(message)
          return false
        }
      },

      logout: () => {
        // Clear axios header
        delete axios.defaults.headers.common['Authorization']
        
        set({ user: null, token: null, isLoading: false })
        toast.success('Sesión cerrada')
      },

      checkAuth: async () => {
        const { token } = get()
        
        if (!token) {
          set({ isLoading: false })
          return
        }

        try {
          // Set axios header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          const response = await axios.get(`${API_URL}/auth/me`)
          const { user } = response.data
          
          set({ user, isLoading: false })
        } catch (error) {
          // Token is invalid
          delete axios.defaults.headers.common['Authorization']
          set({ user: null, token: null, isLoading: false })
        }
      },

      updateUser: (userData: Partial<User>) => {
        const { user } = get()
        if (user) {
          set({ user: { ...user, ...userData } })
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        token: state.token,
        user: state.user 
      })
    }
  )
)