import { cn } from '../utils/cn'

interface BingoCardProps {
  card: (number | string)[][]
  markedCells: boolean[][]
  onCellClick?: (row: number, col: number) => void
  disabled?: boolean
  className?: string
}

const COLUMN_LETTERS = ['B', 'I', 'N', 'G', 'O']
const COLUMN_COLORS = {
  B: 'bg-red-500',
  I: 'bg-blue-500', 
  N: 'bg-green-500',
  G: 'bg-yellow-500',
  O: 'bg-purple-500'
}

export default function BingoCard({ 
  card, 
  markedCells, 
  onCellClick, 
  disabled = false,
  className 
}: BingoCardProps) {
  return (
    <div className={cn('bg-white rounded-xl shadow-lg p-4', className)}>
      {/* Header with letters */}
      <div className="grid grid-cols-5 gap-1 mb-2">
        {COLUMN_LETTERS.map((letter, index) => (
          <div
            key={letter}
            className={cn(
              'h-12 flex items-center justify-center text-white font-bold text-xl rounded-lg',
              COLUMN_COLORS[letter as keyof typeof COLUMN_COLORS]
            )}
          >
            {letter}
          </div>
        ))}
      </div>

      {/* Bingo grid */}
      <div className="grid grid-cols-5 gap-1">
        {card.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const isMarked = markedCells[rowIndex][colIndex]
            const isFree = cell === 'FREE'
            const isClickable = !disabled && onCellClick && !isFree

            return (
              <button
                key={`${rowIndex}-${colIndex}`}
                onClick={() => isClickable && onCellClick(rowIndex, colIndex)}
                disabled={disabled || isFree}
                className={cn(
                  'bingo-cell relative',
                  {
                    'marked': isMarked && !isFree,
                    'free': isFree,
                    'hover:bg-primary-50 hover:border-primary-400': isClickable && !isMarked,
                    'cursor-not-allowed opacity-50': disabled,
                    'cursor-pointer': isClickable
                  }
                )}
              >
                <span className={cn(
                  'font-bold text-lg',
                  isMarked ? 'text-white' : 'text-gray-800'
                )}>
                  {isFree ? 'FREE' : cell}
                </span>
                
                {/* Marked indicator */}
                {isMarked && !isFree && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-white bg-opacity-30 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">✓</span>
                    </div>
                  </div>
                )}
              </button>
            )
          })
        )}
      </div>

      {/* Bingo button */}
      {!disabled && onCellClick && (
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              // This would trigger bingo claim
              // Implementation depends on game store
            }}
            className="btn-primary px-8 py-3 text-lg font-bold animate-pulse"
          >
            🎉 ¡BINGO! 🎉
          </button>
        </div>
      )}
    </div>
  )
}