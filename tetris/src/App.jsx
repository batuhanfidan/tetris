import TetrisGame from "./TetrisGame";

const App = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center gap-4 font-sans p-4">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Tetris
        </h1>
        <p className="text-gray-400 text-sm">
          Yön tuşları: ← → ↓ | Dönme: ↑ | Hızlı düşürme: Space | Yeniden başlat:
          R
        </p>
      </div>
      <TetrisGame />
      <div className="text-center text-xs text-gray-500 mt-4">
        <p>Klasik Tetris oyununu oynayın ve yüksek skor yapın!</p>
      </div>
    </div>
  );
};

export default App;
