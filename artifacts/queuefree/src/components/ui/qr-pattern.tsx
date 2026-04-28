import { useMemo } from "react";

interface QRPatternProps {
  payload: string;
  size?: number;
  className?: string;
}

export function QRPattern({ payload, size = 200, className = "" }: QRPatternProps) {
  // Generate a deterministic pseudo-random QR pattern based on payload
  const grid = useMemo(() => {
    const size = 21;
    const result = Array(size).fill(0).map(() => Array(size).fill(false));
    
    // Add finder patterns (top-left, top-right, bottom-left)
    const addFinder = (row: number, col: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            result[row + r][col + c] = true;
          }
        }
      }
    };
    
    addFinder(0, 0);
    addFinder(0, size - 7);
    addFinder(size - 7, 0);
    
    // Hash function to fill the rest deterministically
    let hash = 0;
    for (let i = 0; i < payload.length; i++) {
      hash = ((hash << 5) - hash) + payload.charCodeAt(i);
      hash |= 0;
    }
    
    // Fill remaining cells
    let r = Math.abs(hash);
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        // Skip finder patterns
        if (
          (i < 8 && j < 8) || 
          (i < 8 && j >= size - 8) || 
          (i >= size - 8 && j < 8)
        ) {
          continue;
        }
        
        r = (r * 1103515245 + 12345) & 0x7fffffff;
        result[i][j] = (r % 2) === 0;
      }
    }
    
    return result;
  }, [payload]);

  return (
    <div 
      className={`bg-white p-4 rounded-xl border border-gray-200 inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 21 21" className="w-full h-full" shapeRendering="crispEdges">
        {grid.map((row, i) => 
          row.map((isFilled, j) => 
            isFilled ? (
              <rect key={`${i}-${j}`} x={j} y={i} width="1" height="1" fill="currentColor" className="text-gray-900" />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}