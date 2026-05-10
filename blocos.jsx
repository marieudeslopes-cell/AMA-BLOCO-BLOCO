import { useState, useCallback, useRef } from "react";

const COLS = 16;
const ROWS = 20;
const CELL = 36;

const PIECES = [
  {
    id: "I",
    color: "#22c55e",
    shadow: "#15803d",
    label: "I",
    shape: [[1, 1, 1, 1]],
  },
  {
    id: "O",
    color: "#eab308",
    shadow: "#a16207",
    label: "O",
    shape: [
      [1, 1],
      [1, 1],
    ],
  },
  {
    id: "T",
    color: "#16a34a",
    shadow: "#166534",
    label: "T",
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
  },
  {
    id: "L",
    color: "#ca8a04",
    shadow: "#713f12",
    label: "L",
    shape: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
  },
  {
    id: "J",
    color: "#4ade80",
    shadow: "#166534",
    label: "J",
    shape: [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
  },
  {
    id: "S",
    color: "#fbbf24",
    shadow: "#92400e",
    label: "S",
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
  },
  {
    id: "Z",
    color: "#86efac",
    shadow: "#14532d",
    label: "Z",
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
  },
];

function rotatePiece(shape) {
  const rows = shape.length;
  const cols = shape[0].length;
  const rotated = [];
  for (let c = 0; c < cols; c++) {
    const row = [];
    for (let r = rows - 1; r >= 0; r--) {
      row.push(shape[r][c]);
    }
    rotated.push(row);
  }
  return rotated;
}

function emptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function canPlace(grid, shape, row, col) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nr = row + r;
      const nc = col + c;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return false;
      if (grid[nr][nc]) return false;
    }
  }
  return true;
}

function placePiece(grid, shape, row, col, piece) {
  const next = grid.map((r) => [...r]);
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        next[row + r][col + c] = piece;
      }
    }
  }
  return next;
}

function clearLines(grid) {
  const kept = grid.filter((row) => row.some((cell) => cell === null));
  const cleared = ROWS - kept.length;
  const newRows = Array.from({ length: cleared }, () => Array(COLS).fill(null));
  return { grid: [...newRows, ...kept], cleared };
}

export default function App() {
  const [grid, setGrid] = useState(emptyGrid());
  const [selected, setSelected] = useState(PIECES[0]);
  const [shape, setShape] = useState(PIECES[0].shape);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [hover, setHover] = useState(null);
  const [flash, setFlash] = useState(false);

  const handleRotate = () => {
    setShape((s) => rotatePiece(s));
  };

  const handleSelectPiece = (piece) => {
    setSelected(piece);
    setShape(piece.shape);
    setHover(null);
  };

  const handleCellClick = (row, col) => {
    if (!canPlace(grid, shape, row, col)) return;
    const newGrid = placePiece(grid, shape, row, col, selected);
    const { grid: clearedGrid, cleared } = clearLines(newGrid);
    setGrid(clearedGrid);
    if (cleared > 0) {
      const pts = [0, 100, 300, 600, 1000][cleared] || 1000;
      setScore((s) => s + pts);
      setLines((l) => l + cleared);
      setFlash(true);
      setTimeout(() => setFlash(false), 400);
    }
  };

  const handleCellHover = (row, col) => {
    setHover({ row, col });
  };

  const handleReset = () => {
    setGrid(emptyGrid());
    setScore(0);
    setLines(0);
    setHover(null);
  };

  // Compute preview cells
  const previewCells = new Set();
  const invalidCells = new Set();
  if (hover) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nr = hover.row + r;
        const nc = hover.col + c;
        const key = `${nr}-${nc}`;
        const valid = canPlace(grid, shape, hover.row, hover.col);
        if (valid) previewCells.add(key);
        else invalidCells.add(key);
      }
    }
  }

  return (
    <div style={styles.root}>
      {/* Background decorative blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.container}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.logo}>
            <span style={styles.logoBlock} />
            <span style={styles.logoBlock2} />
            <span style={{ ...styles.logoText }}>BLOCOS</span>
          </div>
          <div style={styles.stats}>
            <StatBox label="PONTOS" value={score} flash={flash} />
            <StatBox label="LINHAS" value={lines} />
          </div>
        </header>

        <div style={styles.main}>
          {/* Palette */}
          <aside style={styles.panel}>
            <h2 style={styles.panelTitle}>PEÇAS</h2>
            <div style={styles.pieceList}>
              {PIECES.map((piece) => (
                <button
                  key={piece.id}
                  style={{
                    ...styles.pieceBtn,
                    borderColor:
                      selected.id === piece.id ? piece.color : "transparent",
                    background:
                      selected.id === piece.id
                        ? `${piece.color}18`
                        : "transparent",
                  }}
                  onClick={() => handleSelectPiece(piece)}
                  title={`Peça ${piece.id}`}
                >
                  <MiniPiece shape={piece.shape} color={piece.color} shadow={piece.shadow} />
                </button>
              ))}
            </div>

            <div style={styles.divider} />

            <h2 style={styles.panelTitle}>ROTAÇÃO</h2>
            <div style={styles.currentPiece}>
              <MiniPiece shape={shape} color={selected.color} shadow={selected.shadow} size={18} />
            </div>
            <button style={styles.rotateBtn} onClick={handleRotate}>
              ↻ Girar
            </button>

            <div style={styles.divider} />

            <button style={styles.resetBtn} onClick={handleReset}>
              ⟳ Reiniciar
            </button>

            <div style={styles.legend}>
              <div style={styles.legendItem}>
                <span style={{ ...styles.legendDot, background: "#22c55e" }} />
                Verde
              </div>
              <div style={styles.legendItem}>
                <span style={{ ...styles.legendDot, background: "#eab308" }} />
                Amarelo
              </div>
            </div>
          </aside>

          {/* Board */}
          <div style={styles.boardWrapper}>
            <div
              style={styles.board}
              onMouseLeave={() => setHover(null)}
            >
              {grid.map((row, ri) =>
                row.map((cell, ci) => {
                  const key = `${ri}-${ci}`;
                  const isPreview = previewCells.has(key);
                  const isInvalid = invalidCells.has(key);
                  const piece = cell;

                  let bg = "rgba(255,255,255,0.03)";
                  let border = "1px solid rgba(255,255,255,0.05)";
                  let shadow = "none";
                  let transform = "none";

                  if (piece) {
                    bg = piece.color;
                    border = `1px solid ${piece.shadow}`;
                    shadow = `inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 ${piece.shadow}`;
                    transform = "scale(0.96)";
                  } else if (isPreview) {
                    bg = `${selected.color}55`;
                    border = `1px solid ${selected.color}`;
                    shadow = `0 0 8px ${selected.color}66`;
                  } else if (isInvalid) {
                    bg = "rgba(239,68,68,0.2)";
                    border = "1px solid rgba(239,68,68,0.4)";
                  }

                  return (
                    <div
                      key={key}
                      style={{
                        ...styles.cell,
                        background: bg,
                        border,
                        boxShadow: shadow,
                        transform,
                        cursor: piece ? "default" : "crosshair",
                        transition: piece ? "none" : "background 0.1s, box-shadow 0.1s",
                      }}
                      onClick={() => handleCellClick(ri, ci)}
                      onMouseEnter={() => handleCellHover(ri, ci)}
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>

        <footer style={styles.footer}>
          Clique no tabuleiro para posicionar • Passe o mouse para visualizar
        </footer>
      </div>
    </div>
  );
}

function StatBox({ label, value, flash }) {
  return (
    <div
      style={{
        ...styles.statBox,
        boxShadow: flash
          ? "0 0 20px #eab308, 0 0 40px #22c55e"
          : "0 2px 12px rgba(0,0,0,0.3)",
        transition: "box-shadow 0.2s",
      }}
    >
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </div>
  );
}

function MiniPiece({ shape, color, shadow, size = 14 }) {
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: 2 }}>
      {shape.map((row, ri) => (
        <div key={ri} style={{ display: "flex", gap: 2 }}>
          {row.map((cell, ci) => (
            <div
              key={ci}
              style={{
                width: size,
                height: size,
                borderRadius: 3,
                background: cell ? color : "transparent",
                boxShadow: cell
                  ? `inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -2px 0 ${shadow}`
                  : "none",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0c1a0e",
    fontFamily: "'Courier New', monospace",
    color: "#e8f5e9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    position: "relative",
    overflow: "hidden",
  },
  blob1: {
    position: "fixed",
    top: "-120px",
    left: "-120px",
    width: 400,
    height: 400,
    borderRadius: "50%",
    background: "radial-gradient(circle, #22c55e22, transparent 70%)",
    pointerEvents: "none",
  },
  blob2: {
    position: "fixed",
    bottom: "-100px",
    right: "-100px",
    width: 350,
    height: 350,
    borderRadius: "50%",
    background: "radial-gradient(circle, #eab30822, transparent 70%)",
    pointerEvents: "none",
  },
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
    maxWidth: 900,
    width: "100%",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 20px",
    background: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(10px)",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  logoBlock: {
    display: "inline-block",
    width: 20,
    height: 20,
    background: "#22c55e",
    borderRadius: 4,
    boxShadow: "inset 0 3px 0 rgba(255,255,255,0.3), inset 0 -3px 0 #15803d",
  },
  logoBlock2: {
    display: "inline-block",
    width: 20,
    height: 20,
    background: "#eab308",
    borderRadius: 4,
    boxShadow: "inset 0 3px 0 rgba(255,255,255,0.3), inset 0 -3px 0 #a16207",
    marginLeft: -6,
    marginTop: 8,
  },
  logoText: {
    fontSize: 26,
    fontWeight: 900,
    letterSpacing: 6,
    background: "linear-gradient(135deg, #22c55e, #eab308)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginLeft: 4,
  },
  stats: {
    display: "flex",
    gap: 16,
  },
  statBox: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10,
    padding: "8px 20px",
    textAlign: "center",
  },
  statLabel: {
    fontSize: 10,
    letterSpacing: 3,
    color: "#86efac",
    marginBottom: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 900,
    color: "#fbbf24",
  },
  main: {
    display: "flex",
    gap: 20,
    alignItems: "flex-start",
  },
  panel: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 14,
    padding: 18,
    minWidth: 130,
    backdropFilter: "blur(8px)",
  },
  panelTitle: {
    fontSize: 10,
    letterSpacing: 4,
    color: "#86efac",
    margin: 0,
    fontWeight: 700,
  },
  pieceList: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  pieceBtn: {
    background: "transparent",
    border: "2px solid transparent",
    borderRadius: 8,
    padding: "8px 10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "border-color 0.2s, background 0.2s",
  },
  divider: {
    height: 1,
    background: "rgba(255,255,255,0.07)",
    margin: "4px 0",
  },
  currentPiece: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px 0",
    minHeight: 60,
  },
  rotateBtn: {
    background: "linear-gradient(135deg, #22c55e22, #eab30822)",
    border: "1px solid #22c55e55",
    borderRadius: 8,
    color: "#86efac",
    padding: "8px 12px",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "'Courier New', monospace",
    fontWeight: 700,
    letterSpacing: 1,
    transition: "background 0.2s, transform 0.1s",
  },
  resetBtn: {
    background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: 8,
    color: "#fca5a5",
    padding: "8px 12px",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "'Courier New', monospace",
    fontWeight: 700,
    letterSpacing: 1,
  },
  legend: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginTop: 4,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 11,
    color: "#a7f3d0",
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
    flexShrink: 0,
  },
  boardWrapper: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
  },
  board: {
    display: "grid",
    gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
    gridTemplateRows: `repeat(${ROWS}, ${CELL}px)`,
    gap: 2,
    padding: 12,
    background: "rgba(0,0,0,0.35)",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.07)",
    boxShadow: "inset 0 0 40px rgba(0,0,0,0.5)",
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 5,
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: "#4ade8066",
    letterSpacing: 1,
    padding: "8px 0",
  },
};
