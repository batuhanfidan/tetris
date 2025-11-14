import { useEffect, useRef, useState } from "react";
import { TetrisEngine, COLS, ROWS, BLOCK_SIZE } from "./tetrisEngine";

const TetrisGame = () => {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const animationRef = useRef(null);
  const lastTimeRef = useRef(performance.now());

  const [info, setInfo] = useState({
    score: 0,
    level: 1,
    lines: 0,
    gameOver: false,
  });

  const drawGame = (ctx, engine) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, COLS * BLOCK_SIZE, ROWS * BLOCK_SIZE);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK_SIZE, 0);
      ctx.lineTo(x * BLOCK_SIZE, ROWS * BLOCK_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK_SIZE);
      ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE);
      ctx.stroke();
    }

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const c = engine.board[y][x];
        if (c) {
          ctx.fillStyle = `#${c.toString(16).padStart(6, "0")}`;
          ctx.fillRect(
            x * BLOCK_SIZE + 1,
            y * BLOCK_SIZE + 1,
            BLOCK_SIZE - 2,
            BLOCK_SIZE - 2
          );
        }
      }
    }

    const { matrix, color } = engine.current;
    ctx.fillStyle = `#${color.toString(16).padStart(6, "0")}`;
    for (let y = 0; y < matrix.length; y++) {
      for (let x = 0; x < matrix[y].length; x++) {
        if (matrix[y][x]) {
          const dx = (engine.pos.x + x) * BLOCK_SIZE;
          const dy = (engine.pos.y + y) * BLOCK_SIZE;
          if (dy >= 0) {
            ctx.fillRect(dx + 1, dy + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
          }
        }
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    engineRef.current = new TetrisEngine();

    const handleAction = (action) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (action === "reset") {
        engine.reset();
        lastTimeRef.current = performance.now();
        return;
      }

      if (engine.gameOver) return;

      switch (action) {
        case "left":
          engine.move(-1);
          break;
        case "right":
          engine.move(1);
          break;
        case "down":
          engine.softDrop();
          break;
        case "rotate":
          engine.rotate();
          break;
        case "drop":
          engine.hardDrop();
          break;
      }
    };

    const gameLoop = () => {
      const now = performance.now();
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      const engine = engineRef.current;
      engine.update(delta);

      setInfo({
        score: engine.score,
        level: engine.level,
        lines: engine.linesCleared,
        gameOver: engine.gameOver,
      });

      drawGame(ctx, engine);
      animationRef.current = requestAnimationFrame(gameLoop);
    };

    const handleKeys = (e) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        handleAction("reset");
        return;
      }

      if (engine.gameOver) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleAction("left");
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleAction("right");
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        handleAction("down");
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        handleAction("rotate");
      }
      if (e.key === " ") {
        e.preventDefault();
        handleAction("drop");
      }
    };

    // Touch controls
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchStartTime = Date.now();
    };

    const handleTouchEnd = (e) => {
      const engine = engineRef.current;
      if (!engine || engine.gameOver) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      const deltaTime = Date.now() - touchStartTime;

      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Tek tıklama (tap) - dönme
      if (absX < 10 && absY < 10 && deltaTime < 200) {
        handleAction("rotate");
        return;
      }

      // Yatay hareket daha baskınsa
      if (absX > absY && absX > 30) {
        if (deltaX > 0) {
          handleAction("right");
        } else {
          handleAction("left");
        }
      }
      // Dikey hareket daha baskınsa
      else if (absY > absX && absY > 30) {
        if (deltaY > 0) {
          handleAction("down");
        }
      }
    };

    canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvas.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("keydown", handleKeys);
    gameLoop();

    return () => {
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeys);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <div className="bg-gray-900 text-white flex items-center justify-center p-2 overflow-hidden">
      <div className="flex flex-col lg:flex-row gap-3 items-center max-w-7xl">
        {/* GAME CANVAS */}
        <div className="border-2 border-gray-700 rounded-lg bg-gray-950 shadow-xl inline-block">
          <canvas
            ref={canvasRef}
            width={COLS * BLOCK_SIZE}
            height={ROWS * BLOCK_SIZE}
            className="block"
          />
        </div>

        {/* SIDE PANEL */}
        <div className="flex flex-col gap-3 lg:flex-col flex-col-reverse">
          <div className="bg-gray-800 px-4 py-3 rounded-lg border border-gray-700 shadow-lg min-w-[200px]">
            <h2 className="text-lg font-bold text-center mb-3 text-cyan-400">
              İstatistikler
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center py-1 border-b border-gray-700">
                <span className="text-gray-400">Skor:</span>
                <span className="font-bold text-green-400">{info.score}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-700">
                <span className="text-gray-400">Seviye:</span>
                <span className="font-bold text-blue-400">{info.level}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-700">
                <span className="text-gray-400">Satır:</span>
                <span className="font-bold text-purple-400">{info.lines}</span>
              </div>
            </div>

            {info.gameOver && (
              <div className="mt-3 p-2 bg-red-900/30 border border-red-500 rounded text-center">
                <div className="text-red-400 font-bold text-sm">OYUN BİTTİ</div>
              </div>
            )}

            <button
              onClick={() => {
                const engine = engineRef.current;
                if (engine) {
                  engine.reset();
                  lastTimeRef.current = performance.now();
                }
              }}
              className="w-full mt-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-2 px-4 rounded transition-all transform hover:scale-105"
            >
              🔄 Yeniden Başlat (R)
            </button>
          </div>

          {/* MOBILE CONTROLS */}
          <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 lg:hidden">
            <div className="grid grid-cols-3 gap-2 mb-2">
              <div></div>
              <button
                onClick={() => {
                  const engine = engineRef.current;
                  if (engine && !engine.gameOver) engine.rotate();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded active:scale-95 transition-transform"
              >
                ↻
              </button>
              <div></div>
              <button
                onClick={() => {
                  const engine = engineRef.current;
                  if (engine && !engine.gameOver) engine.move(-1);
                }}
                className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded active:scale-95 transition-transform"
              >
                ←
              </button>
              <button
                onClick={() => {
                  const engine = engineRef.current;
                  if (engine && !engine.gameOver) engine.softDrop();
                }}
                className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded active:scale-95 transition-transform"
              >
                ↓
              </button>
              <button
                onClick={() => {
                  const engine = engineRef.current;
                  if (engine && !engine.gameOver) engine.move(1);
                }}
                className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded active:scale-95 transition-transform"
              >
                →
              </button>
            </div>
            <button
              onClick={() => {
                const engine = engineRef.current;
                if (engine && !engine.gameOver) engine.hardDrop();
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded active:scale-95 transition-transform"
            >
              ⚡ Hızlı Düşür
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TetrisGame;
