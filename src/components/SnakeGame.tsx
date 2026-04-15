import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';

interface Point {
  x: number;
  y: number;
}

interface SnakeGameProps {
  onScoreChange?: (score: number) => void;
}

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    onScoreChange?.(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (isGameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check collision with self
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange?.(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, 150);
    return () => clearInterval(gameInterval);
  }, [direction, food, isGameOver, isPaused, score, generateFood, onScoreChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (subtle glitch)
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      const flicker = Math.random() > 0.95 ? 0.5 : 1;
      
      ctx.fillStyle = isHead ? `rgba(0, 255, 255, ${flicker})` : `rgba(255, 0, 255, ${0.7 * flicker})`;
      ctx.shadowBlur = isHead ? 10 : 2;
      ctx.shadowColor = isHead ? '#00ffff' : '#ff00ff';
      
      // Pixelated segments
      ctx.fillRect(
        segment.x * cellSize + 1,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
      
      // Glitch offset
      if (isHead && Math.random() > 0.98) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(
          segment.x * cellSize - 2,
          segment.y * cellSize + 2,
          cellSize,
          2
        );
      }
    });

    // Draw food
    const foodFlicker = Math.random() > 0.9 ? 0.3 : 1;
    ctx.fillStyle = `rgba(255, 255, 255, ${foodFlicker})`;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ffffff';
    ctx.fillRect(
      food.x * cellSize + 4,
      food.y * cellSize + 4,
      cellSize - 8,
      cellSize - 8
    );

    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative p-2 bg-black border-4 border-glitch-cyan/50 shadow-[0_0_30px_rgba(0,255,255,0.2)]">
        <canvas
          ref={canvasRef}
          width={440}
          height={440}
          className="cursor-none max-w-full h-auto"
          id="snake-canvas"
        />

        {(isGameOver || isPaused) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/90 backdrop-blur-md">
            <div className="text-center p-8 border-2 border-glitch-magenta">
              {isGameOver ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="mb-6"
                >
                  <h2 className="text-5xl font-bold text-glitch-magenta mb-4 tracking-tighter uppercase glitch-text" data-text="CRITICAL_FAILURE">
                    CRITICAL_FAILURE
                  </h2>
                  <p className="text-white/60 font-mono mb-8 uppercase tracking-[0.5em]">DATA_LOSS: {score}</p>
                  <button
                    onClick={resetGame}
                    className="px-10 py-4 bg-glitch-cyan text-black font-bold uppercase tracking-widest hover:bg-white transition-all active:scale-95"
                  >
                    REBOOT_SYSTEM
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <h2 className="text-4xl font-bold text-glitch-cyan mb-8 tracking-widest uppercase glitch-text" data-text="PROCESS_HALTED">
                    PROCESS_HALTED
                  </h2>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="px-10 py-4 border-2 border-glitch-cyan text-glitch-cyan font-bold uppercase tracking-widest hover:bg-glitch-cyan hover:text-black transition-all"
                  >
                    RESUME_LINK
                  </button>
                  <p className="mt-6 text-[10px] text-white/30 uppercase tracking-[0.4em]">SIGNAL_WAITING: [SPACE]</p>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
