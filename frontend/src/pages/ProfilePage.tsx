import { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { User, Coins, TrendingUp, History, Download } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

interface UserStats {
  totalGames: number
  gamesWon: number
  winRate: number
  totalWinnings: number
  totalSpent: number
  netProfit: number
}

interface Transaction {
  id: string
  type: string
  amount: number
  description: string
  createdAt: string
}

interface WithdrawalRequest {
  id: string
  amount: number
  status: string
  createdAt: string
}

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [isWithdrawing, setIsWithdrawing] = useState(false)

  useEffect(() => {
    fetchProfileData()
  }, [])

  const fetchProfileData = async () => {
    try {
      const [statsRes, transactionsRes, withdrawalsRes] = await Promise.all([
        fetch('/api/users/stats'),
        fetch('/api/users/transactions?limit=10'),
        fetch('/api/users/withdrawals')
      ])

      const [statsData, transactionsData, withdrawalsData] = await Promise.all([
        statsRes.json(),
        transactionsRes.json(),
        withdrawalsRes.json()
      ])

      setStats(statsData.stats)
      setTransactions(transactionsData.transactions)
      setWithdrawals(withdrawalsData.withdrawals)
    } catch (error) {
      toast.error('Error al cargar datos del perfil')
    } finally {
      setIsLoading(false)
    }
  }

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(withdrawAmount)
    
    if (amount < 10) {
      toast.error('El monto mínimo de retiro es 10 coins')
      return
    }
    
    if (amount > (user?.coins || 0)) {
      toast.error('Saldo insuficiente')
      return
    }

    setIsWithdrawing(true)
    
    try {
      const response = await fetch('/api/users/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount })
      })

      if (response.ok) {
        toast.success('Solicitud de retiro enviada')
        setWithdrawAmount('')
        updateUser({ coins: (user?.coins || 0) - amount })
        fetchProfileData()
      } else {
        const error = await response.json()
        toast.error(error.error)
      }
    } catch (error) {
      toast.error('Error al procesar retiro')
    } finally {
      setIsWithdrawing(false)
    }
  }

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'DEPOSIT': return 'text-green-600'
      case 'WITHDRAWAL': return 'text-red-600'
      case 'GAME_ENTRY': return 'text-blue-600'
      case 'GAME_WIN': return 'text-green-600'
      default: return 'text-gray-600'
    }
  }

  const getWithdrawalStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'COMPLETED': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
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
            Mi Perfil
          </h1>
          <p className="text-lg text-gray-600">
            Gestiona tu cuenta y revisa tu historial
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Info */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-primary-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{user?.username}</h2>
                <p className="text-gray-600">{user?.email}</p>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    user?.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user?.role === 'ADMIN' ? 'Administrador' : 'Jugador'}
                  </span>
                </div>
              </div>

              {/* Balance */}
              <div className="text-center p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <Coins className="w-6 h-6 text-yellow-600" />
                  <span className="text-lg font-semibold text-gray-900">Saldo</span>
                </div>
                <p className="text-3xl font-bold text-yellow-600">
                  {user?.coins?.toFixed(2)} coins
                </p>
                <p className="text-sm text-gray-600">
                  ≈ ${user?.coins?.toFixed(2)} USD
                </p>
              </div>
            </div>

            {/* Withdrawal Form */}
            <div className="card mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Download className="w-5 h-5 mr-2" />
                Retirar Fondos
              </h3>
              
              <form onSubmit={handleWithdraw} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cantidad (mínimo 10 coins)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max={user?.coins || 0}
                    step="0.01"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="input"
                    placeholder="0.00"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={isWithdrawing || !withdrawAmount}
                  className="w-full btn-primary"
                >
                  {isWithdrawing ? <LoadingSpinner size="sm" /> : 'Solicitar Retiro'}
                </button>
              </form>
              
              <p className="text-xs text-gray-500 mt-2">
                Los retiros son procesados manualmente por un administrador
              </p>
            </div>
          </div>

          {/* Stats and History */}
          <div className="lg:col-span-2 space-y-8">
            {/* Game Stats */}
            {stats && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Estadísticas de Juego
                </h3>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{stats.totalGames}</p>
                    <p className="text-sm text-gray-600">Juegos Totales</p>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{stats.gamesWon}</p>
                    <p className="text-sm text-gray-600">Juegos Ganados</p>
                  </div>
                  
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{stats.winRate}%</p>
                    <p className="text-sm text-gray-600">Tasa de Victoria</p>
                  </div>
                  
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-600">{stats.totalWinnings}</p>
                    <p className="text-sm text-gray-600">Total Ganado</p>
                  </div>
                  
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{stats.totalSpent}</p>
                    <p className="text-sm text-gray-600">Total Gastado</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className={`text-2xl font-bold ${stats.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stats.netProfit >= 0 ? '+' : ''}{stats.netProfit}
                    </p>
                    <p className="text-sm text-gray-600">Ganancia Neta</p>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Transactions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <History className="w-5 h-5 mr-2" />
                Transacciones Recientes
              </h3>
              
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(transaction.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    <div className={`text-right ${getTransactionTypeColor(transaction.type)}`}>
                      <p className="font-bold">
                        {transaction.amount >= 0 ? '+' : ''}{transaction.amount}
                      </p>
                      <p className="text-xs text-gray-500">{transaction.type}</p>
                    </div>
                  </div>
                ))}
                
                {transactions.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No hay transacciones recientes
                  </p>
                )}
              </div>
            </div>

            {/* Withdrawal Requests */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Solicitudes de Retiro
              </h3>
              
              <div className="space-y-3">
                {withdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{withdrawal.amount} coins</p>
                      <p className="text-sm text-gray-500">
                        {new Date(withdrawal.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    <div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        getWithdrawalStatusColor(withdrawal.status)
                      }`}>
                        {withdrawal.status === 'PENDING' && 'Pendiente'}
                        {withdrawal.status === 'APPROVED' && 'Aprobado'}
                        {withdrawal.status === 'REJECTED' && 'Rechazado'}
                        {withdrawal.status === 'COMPLETED' && 'Completado'}
                      </span>
                    </div>
                  </div>
                ))}
                
                {withdrawals.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No hay solicitudes de retiro
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}