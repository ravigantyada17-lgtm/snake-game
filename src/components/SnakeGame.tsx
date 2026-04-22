import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 50; // Speed up as you eat more

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [score, setScore] = useState(0);
  
  const snakeRef = useRef(snake);
  const directionRef = useRef(direction);
  const foodRef = useRef(food);
  const isGameOverRef = useRef(isGameOver);
  const hasStartedRef = useRef(hasStarted);

  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { isGameOverRef.current = isGameOver; }, [isGameOver]);
  useEffect(() => { hasStartedRef.current = hasStarted; }, [hasStarted]);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
    }
    return newFood!;
  }, []);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setHasStarted(true);
    setScore(0);
    onScoreChange(0);
  };

  const handleGameOver = useCallback(() => {
    setIsGameOver(true);
  }, []);

  // Main Game Loop
  useEffect(() => {
    if (!hasStarted || isGameOver) return;

    const moveSnake = () => {
      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      const dir = directionRef.current;
      
      const newHead = { ...head };

      if (dir === 'UP') newHead.y -= 1;
      if (dir === 'DOWN') newHead.y += 1;
      if (dir === 'LEFT') newHead.x -= 1;
      if (dir === 'RIGHT') newHead.x += 1;

      // Check wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        handleGameOver();
        return;
      }

      // Check self collision
      if (currentSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        handleGameOver();
        return;
      }

      const newSnake = [newHead, ...currentSnake];

      // Check food collision
      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        // Ate food!
        setScore((s) => {
          const newScore = s + 10;
          onScoreChange(newScore);
          return newScore;
        });
        setFood(generateFood(newSnake));
      } else {
        // Didn't eat, remove tail
        newSnake.pop();
      }

      setSnake(newSnake);
    };

    // Calculate speed based on score (gets faster)
    const currentSpeed = Math.max(INITIAL_SPEED - Math.floor(score / 30) * 10, MIN_SPEED);
    
    const intervalId = setInterval(moveSnake, currentSpeed);
    return () => clearInterval(intervalId);
  }, [hasStarted, isGameOver, score, handleGameOver, generateFood, onScoreChange]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (isGameOverRef.current) {
        if (e.key === 'Enter' || e.key === ' ') {
          startGame();
        }
        return;
      }

      if (!hasStartedRef.current) {
        if (e.key === 'Enter' || e.key === ' ' || e.key.startsWith('Arrow') || ['w','a','s','d','W','A','S','D'].includes(e.key)) {
          startGame();
        }
        return;
      }

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'w':
        case 'W':
        case 'ArrowUp':
          if (currentDir !== 'DOWN') { setDirection('UP'); directionRef.current = 'UP'; }
          break;
        case 's':
        case 'S':
        case 'ArrowDown':
          if (currentDir !== 'UP') { setDirection('DOWN'); directionRef.current = 'DOWN'; }
          break;
        case 'a':
        case 'A':
        case 'ArrowLeft':
          if (currentDir !== 'RIGHT') { setDirection('LEFT'); directionRef.current = 'LEFT'; }
          break;
        case 'd':
        case 'D':
        case 'ArrowRight':
          if (currentDir !== 'LEFT') { setDirection('RIGHT'); directionRef.current = 'RIGHT'; }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderGrid = () => {
    const cells = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        
        const isSnakeHead = snake[0]?.x === x && snake[0]?.y === y;
        const snakeIndex = snake.findIndex((segment) => segment.x === x && segment.y === y);
        const isSnakeBody = snakeIndex > 0;
        const isFoodNode = food.x === x && food.y === y;

        let cellClass = "w-4 h-4 md:w-6 md:h-6 ";

        if (isSnakeHead) {
          cellClass += "bg-[#00ffff] border-2 border-black z-10 relative";
        } else if (isSnakeBody) {
          cellClass += "bg-[#ff00ff] border border-black z-0 relative chromatic";
        } else if (isFoodNode) {
          cellClass += "bg-white border-2 border-[#ff00ff] animate-pulse";
        } else {
          cellClass += "bg-transparent";
        }

        cells.push(
          <div key={`${x}-${y}`} className={cellClass}></div>
        );
      }
    }
    return cells;
  };

  return (
    <div className="flex flex-col items-center w-full font-term uppercase">
      <div className="relative border-4 border-[#00ffff] p-1 bg-black shrink-0">
        <div 
          className="grid gap-0" 
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))` 
          }}
        >
          {renderGrid()}
        </div>

        {(!hasStarted || isGameOver) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-center p-6 border-4 border-[#ff00ff] z-20">
            {isGameOver ? (
              <div className="flex flex-col items-center justify-center screen-tear border-2 border-red-500 p-4">
                <h2 className="font-pixel text-2xl text-[#ff00ff] mb-4 chromatic glitch text-left" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                <div className="text-xl text-[#00ffff] mb-8 border-y-2 border-[#00ffff] py-2 w-full text-center">
                  MEM_LEAK: 0x{score.toString(16).toUpperCase().padStart(4, '0')}
                </div>
                <button 
                  onClick={startGame}
                  className="font-pixel text-[12px] bg-[#ff00ff] border-2 border-[#00ffff] px-4 py-2 text-black hover:bg-[#00ffff] hover:text-black transition-none uppercase"
                >
                  REBOOT.BAT
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center screen-tear">
                <h2 className="font-pixel text-xl text-[#00ffff] mb-6 animate-pulse">{'>'} AWAITING_PRG</h2>
                <button 
                  onClick={startGame}
                  className="font-pixel text-[12px] bg-black text-[#00ffff] border-4 border-[#00ffff] px-6 py-3 hover:bg-[#00ffff] hover:text-black transition-none"
                >
                  [ EXEC ]
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
