import { useEffect, useState } from 'react'
import { Users, Settings, DollarSign, Activity, CheckCircle, XCircle } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalGames: number
  activeGames: number
  totalTransactions: number
  pendingWithdrawals: number
  revenue: number
  payouts: number
}

interface User {
  id: string
  email: string
  username: string
  role: string
  coins: number
  isActive: boolean
  createdAt: string
  _count: {
    gameParticipations: number
    transactions: number
  }
}

interface WithdrawalRequest {
  id: string
  amount: number
  status: string
  createdAt: string
  user: {
    id: string
    username: string
    email: string
  }
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, usersRes, withdrawalsRes] = await Promise.all([
        fetch('/api/admin/dashboard'),
        fetch('/api/admin/users?limit=50'),
        fetch('/api/admin/withdrawals?status=PENDING')
      ])

      const [statsData, usersData, withdrawalsData] = await Promise.all([
        statsRes.json(),
        usersRes.json(),
        withdrawalsRes.json()
      ])

      setStats(statsData.stats)
      setUsers(usersData.users)
      setWithdrawals(withdrawalsData.withdrawals)
    } catch (error) {
      toast.error('Error al cargar datos del panel')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUserUpdate = async (userId: string, updates: any) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        toast.success('Usuario actualizado')
        fetchDashboardData()
      } else {
        const error = await response.json()
        toast.error(error.error)
      }
    } catch (error) {
      toast.error('Error al actualizar usuario')
    }
  }

  const handleWithdrawalAction = async (withdrawalId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const response = await fetch(`/api/admin/withdrawals/${withdrawalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })

      if (response.ok) {
        toast.success(`Retiro ${status === 'APPROVED' ? 'aprobado' : 'rechazado'}`)
        fetchDashboardData()
      } else {
        const error = await response.json()
        toast.error(error.error)
      }
    } catch (error) {
      toast.error('Error al procesar retiro')
    }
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
            Panel de Administración
          </h1>
          <p className="text-lg text-gray-600">
            Control total de la plataforma de Bingo
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'dashboard', name: 'Dashboard', icon: Activity },
                { id: 'users', name: 'Usuarios', icon: Users },
                { id: 'withdrawals', name: 'Retiros', icon: DollarSign },
                { id: 'settings', name: 'Configuración', icon: Settings }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && stats && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card text-center">
                <div className="text-3xl mb-2">👥</div>
                <h3 className="text-lg font-semibold text-gray-900">Usuarios</h3>
                <p className="text-2xl font-bold text-blue-600">{stats.totalUsers}</p>
                <p className="text-sm text-gray-500">{stats.activeUsers} activos</p>
              </div>

              <div className="card text-center">
                <div className="text-3xl mb-2">🎮</div>
                <h3 className="text-lg font-semibold text-gray-900">Juegos</h3>
                <p className="text-2xl font-bold text-green-600">{stats.totalGames}</p>
                <p className="text-sm text-gray-500">{stats.activeGames} en progreso</p>
              </div>

              <div className="card text-center">
                <div className="text-3xl mb-2">💰</div>
                <h3 className="text-lg font-semibold text-gray-900">Ingresos</h3>
                <p className="text-2xl font-bold text-yellow-600">${stats.revenue.toFixed(2)}</p>
                <p className="text-sm text-gray-500">Total recaudado</p>
              </div>

              <div className="card text-center">
                <div className="text-3xl mb-2">🏆</div>
                <h3 className="text-lg font-semibold text-gray-900">Premios</h3>
                <p className="text-2xl font-bold text-purple-600">${stats.payouts.toFixed(2)}</p>
                <p className="text-sm text-gray-500">Total pagado</p>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen Financiero</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Ingresos totales:</span>
                    <span className="font-semibold text-green-600">${stats.revenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Premios pagados:</span>
                    <span className="font-semibold text-red-600">${stats.payouts.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Ganancia neta:</span>
                    <span className={`font-bold ${(stats.revenue - stats.payouts) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${(stats.revenue - stats.payouts).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Transacciones totales:</span>
                    <span className="font-semibold">{stats.totalTransactions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Retiros pendientes:</span>
                    <span className="font-semibold text-yellow-600">{stats.pendingWithdrawals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Usuarios activos:</span>
                    <span className="font-semibold text-green-600">{stats.activeUsers}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Gestión de Usuarios ({users.length})
            </h3>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Saldo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Juegos
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.username}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{user.coins.toFixed(2)} coins</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user._count.gameParticipations}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {user.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleUserUpdate(user.id, { isActive: !user.isActive })}
                          className={`${user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                        >
                          {user.isActive ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Solicitudes de Retiro Pendientes ({withdrawals.length})
            </h3>
            
            <div className="space-y-4">
              {withdrawals.map((withdrawal) => (
                <div key={withdrawal.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{withdrawal.user.username}</h4>
                      <p className="text-sm text-gray-500">{withdrawal.user.email}</p>
                      <p className="text-sm text-gray-500">
                        Solicitado: {new Date(withdrawal.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">{withdrawal.amount} coins</p>
                      <p className="text-sm text-gray-500">≈ ${withdrawal.amount.toFixed(2)} USD</p>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleWithdrawalAction(withdrawal.id, 'APPROVED')}
                        className="flex items-center space-x-1 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-sm"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Aprobar</span>
                      </button>
                      
                      <button
                        onClick={() => handleWithdrawalAction(withdrawal.id, 'REJECTED')}
                        className="flex items-center space-x-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Rechazar</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {withdrawals.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No hay solicitudes de retiro pendientes</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Configuración del Sistema
            </h3>
            
            <div className="space-y-6">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">Configuración de Monedas</h4>
                <p className="text-sm text-yellow-700">
                  1 Coin = 1 USD (configurado en variables de entorno)
                </p>
              </div>
              
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Configuración de Juego</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Máximo 20 jugadores por sala</li>
                  <li>• 10 salas totales disponibles</li>
                  <li>• Intervalo entre números: 3 segundos</li>
                  <li>• Retiro mínimo: 10 coins</li>
                </ul>
              </div>
              
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Estado del Sistema</h4>
                <p className="text-sm text-green-700">
                  ✅ Todos los servicios funcionando correctamente
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}