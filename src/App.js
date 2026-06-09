import React, { useState, useRef, useEffect } from 'react';

const MAZE_WIDTH = 25;
const MAZE_HEIGHT = 25;
const CELL_SIZE = 30;
const CANVAS_OFFSET = 10;

const NODE_STATE = {
  EMPTY: 0,
  WALL: 1,
  START: 2,
  DESTINATION: 3,
  VISITED: 4,
  PATH: 5,
  QUEUE: 6
};

const TOOL = {
  SELECT_START: 'select_start',
  SELECT_DEST: 'select_dest',
  ADD_WALL: 'add_wall',
  REMOVE_WALL: 'remove_wall'
};

class Node {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.state = NODE_STATE.EMPTY;
    this.parent = null;
  }
}

class Maze {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.grid = [];
    this.startNode = null;
    this.destNode = null;
    this.reset();
  }

  reset() {
    this.grid = [];
    for (let y = 0; y < this.height; y++) {
      const row = [];
      for (let x = 0; x < this.width; x++) {
        row.push(new Node(x, y));
      }
      this.grid.push(row);
    }
    this.startNode = null;
    this.destNode = null;
  }

  getNode(x, y) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      return this.grid[y][x];
    }
    return null;
  }

  setStartNode(x, y) {
    if (this.startNode) {
      this.startNode.state = NODE_STATE.EMPTY;
    }
    const node = this.getNode(x, y);
    if (node && node.state !== NODE_STATE.DESTINATION && node.state !== NODE_STATE.WALL) {
      node.state = NODE_STATE.START;
      this.startNode = node;
    }
  }

  setDestNode(x, y) {
    if (this.destNode) {
      this.destNode.state = NODE_STATE.EMPTY;
    }
    const node = this.getNode(x, y);
    if (node && node.state !== NODE_STATE.START && node.state !== NODE_STATE.WALL) {
      node.state = NODE_STATE.DESTINATION;
      this.destNode = node;
    }
  }

  clearWalls() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const node = this.grid[y][x];
        if (node.state === NODE_STATE.WALL) {
          node.state = NODE_STATE.EMPTY;
        }
      }
    }
  }

  generateRandomMaze() {
    this.reset();
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (Math.random() < 0.3) {
          this.grid[y][x].state = NODE_STATE.WALL;
        }
      }
    }
    this.setStartNode(1, 1);
    this.setDestNode(this.width - 2, this.height - 2);
  }

  generateRecursiveBacktrackingMaze() {
    this.reset();
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        this.grid[y][x].state = NODE_STATE.WALL;
      }
    }

    const visited = Array(this.height).fill().map(() => Array(this.width).fill(false));

    const recursiveBacktrack = (x, y) => {
      visited[y][x] = true;
      this.grid[y][x].state = NODE_STATE.EMPTY;

      const directions = [
        { dx: 0, dy: -2 },
        { dx: 2, dy: 0 },
        { dx: 0, dy: 2 },
        { dx: -2, dy: 0 }
      ];

      for (let i = directions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [directions[i], directions[j]] = [directions[j], directions[i]];
      }

      for (const dir of directions) {
        const nx = x + dir.dx;
        const ny = y + dir.dy;
        if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height && !visited[ny][nx]) {
          const mx = x + dir.dx / 2;
          const my = y + dir.dy / 2;
          this.grid[my][mx].state = NODE_STATE.EMPTY;
          recursiveBacktrack(nx, ny);
        }
      }
    };

    recursiveBacktrack(1, 1);
    this.setStartNode(1, 1);
    this.setDestNode(this.width - 2, this.height - 2);
  }

  save() {
    const data = {
      width: this.width,
      height: this.height,
      grid: this.grid.map(row => row.map(node => ({
        x: node.x,
        y: node.y,
        state: node.state
      })))
    };
    localStorage.setItem('maze', JSON.stringify(data));
    alert('Maze saved!');
  }

  load() {
    const dataStr = localStorage.getItem('maze');
    if (!dataStr) {
      alert('No saved maze found!');
      return;
    }
    const data = JSON.parse(dataStr);
    this.width = data.width;
    this.height = data.height;
    this.reset();
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        this.grid[y][x].state = data.grid[y][x].state;
        if (data.grid[y][x].state === NODE_STATE.START) {
          this.startNode = this.grid[y][x];
        } else if (data.grid[y][x].state === NODE_STATE.DESTINATION) {
          this.destNode = this.grid[y][x];
        }
      }
    }
  }

  resetVisualization() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const node = this.grid[y][x];
        if (node.state !== NODE_STATE.START &&
            node.state !== NODE_STATE.DESTINATION &&
            node.state !== NODE_STATE.WALL) {
          node.state = NODE_STATE.EMPTY;
          node.parent = null;
        }
      }
    }
  }
}

function App() {
  const canvasRef = useRef(null);
  const [maze] = useState(() => {
    const m = new Maze(MAZE_WIDTH, MAZE_HEIGHT);
    m.setStartNode(1, 1);
    m.setDestNode(MAZE_WIDTH - 2, MAZE_HEIGHT - 2);
    return m;
  });
  const [currentTool, setCurrentTool] = useState(TOOL.SELECT_START);
  const [darkMode, setDarkMode] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState({ pathLength: 0, nodesExplored: 0, time: 0 });

  const colors = darkMode ? {
    empty: '#1e1e1e',
    wall: '#0f0f0f',
    start: '#00c864',
    dest: '#c83232',
    visited: '#3296c8',
    path: '#ffc800',
    queue: '#9664c8',
    bg: '#0f0f0f',
    text: '#ffffff'
  } : {
    empty: '#f0f0f0',
    wall: '#282828',
    start: '#00c864',
    dest: '#c83232',
    visited: '#3296c8',
    path: '#ffc800',
    queue: '#9664c8',
    bg: '#ffffff',
    text: '#000000'
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < maze.height; y++) {
      for (let x = 0; x < maze.width; x++) {
        const node = maze.grid[y][x];
        let color;
        switch (node.state) {
          case NODE_STATE.EMPTY: color = colors.empty; break;
          case NODE_STATE.WALL: color = colors.wall; break;
          case NODE_STATE.START: color = colors.start; break;
          case NODE_STATE.DESTINATION: color = colors.dest; break;
          case NODE_STATE.VISITED: color = colors.visited; break;
          case NODE_STATE.PATH: color = colors.path; break;
          case NODE_STATE.QUEUE: color = colors.queue; break;
          default: color = colors.empty;
        }
        ctx.fillStyle = color;
        ctx.fillRect(
          CANVAS_OFFSET + x * CELL_SIZE + 1,
          CANVAS_OFFSET + y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
      }
    }
  };

  useEffect(() => {
    draw();
  }, [maze, darkMode]);

  const handleCanvasClick = (e) => {
    if (isRunning) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left - CANVAS_OFFSET) / CELL_SIZE);
    const y = Math.floor((e.clientY - rect.top - CANVAS_OFFSET) / CELL_SIZE);
    const node = maze.getNode(x, y);
    if (!node) return;

    switch (currentTool) {
      case TOOL.SELECT_START:
        if (node.state !== NODE_STATE.DESTINATION && node.state !== NODE_STATE.WALL) {
          maze.setStartNode(x, y);
          draw();
        }
        break;
      case TOOL.SELECT_DEST:
        if (node.state !== NODE_STATE.START && node.state !== NODE_STATE.WALL) {
          maze.setDestNode(x, y);
          draw();
        }
        break;
      case TOOL.ADD_WALL:
        if (node.state !== NODE_STATE.START && node.state !== NODE_STATE.DESTINATION) {
          node.state = NODE_STATE.WALL;
          draw();
        }
        break;
      case TOOL.REMOVE_WALL:
        if (node.state !== NODE_STATE.START && node.state !== NODE_STATE.DESTINATION) {
          node.state = NODE_STATE.EMPTY;
          draw();
        }
        break;
    }
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const runBFS = async () => {
    if (isRunning) return;
    setIsRunning(true);
    maze.resetVisualization();
    setResult({ pathLength: 0, nodesExplored: 0, time: 0 });
    draw();

    const start = performance.now();
    const queue = [];
    const visited = new Set();

    queue.push(maze.startNode);
    visited.add(`${maze.startNode.x},${maze.startNode.y}`);
    maze.startNode.parent = null;

    let nodesExplored = 0;
    let found = false;

    while (queue.length > 0) {
      const current = queue.shift();

      if (current === maze.destNode) {
        found = true;
        break;
      }

      if (current.state !== NODE_STATE.START && current.state !== NODE_STATE.DESTINATION) {
        current.state = NODE_STATE.VISITED;
      }
      nodesExplored++;

      const dirs = [
        { dx: 0, dy: 1 },
        { dx: 1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: -1, dy: 0 }
      ];

      for (const dir of dirs) {
        const nx = current.x + dir.dx;
        const ny = current.y + dir.dy;
        const neighbor = maze.getNode(nx, ny);
        if (neighbor &&
            neighbor.state !== NODE_STATE.WALL &&
            !visited.has(`${nx},${ny}`)) {
          visited.add(`${nx},${ny}`);
          neighbor.parent = current;
          queue.push(neighbor);
          if (neighbor.state !== NODE_STATE.START && neighbor.state !== NODE_STATE.DESTINATION) {
            neighbor.state = NODE_STATE.QUEUE;
          }
        }
      }

      draw();
      await sleep(50);
    }

    let pathLength = 0;
    if (found) {
      let node = maze.destNode;
      const path = [];
      while (node) {
        path.push(node);
        node = node.parent;
      }
      path.reverse();
      pathLength = path.length - 1;
      for (const n of path) {
        if (n.state !== NODE_STATE.START && n.state !== NODE_STATE.DESTINATION) {
          n.state = NODE_STATE.PATH;
        }
      }
    }

    const end = performance.now();
    setResult({
      pathLength,
      nodesExplored,
      time: (end - start).toFixed(2)
    });
    draw();
    setIsRunning(false);
  };

  const runDFS = async () => {
    if (isRunning) return;
    setIsRunning(true);
    maze.resetVisualization();
    setResult({ pathLength: 0, nodesExplored: 0, time: 0 });
    draw();

    const start = performance.now();
    const stack = [];
    const visited = new Set();

    stack.push(maze.startNode);
    visited.add(`${maze.startNode.x},${maze.startNode.y}`);
    maze.startNode.parent = null;

    let nodesExplored = 0;
    let found = false;

    while (stack.length > 0) {
      const current = stack.pop();

      if (current === maze.destNode) {
        found = true;
        break;
      }

      if (current.state !== NODE_STATE.START && current.state !== NODE_STATE.DESTINATION) {
        current.state = NODE_STATE.VISITED;
      }
      nodesExplored++;

      const dirs = [
        { dx: 0, dy: 1 },
        { dx: 1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: -1, dy: 0 }
      ].reverse();

      for (const dir of dirs) {
        const nx = current.x + dir.dx;
        const ny = current.y + dir.dy;
        const neighbor = maze.getNode(nx, ny);
        if (neighbor &&
            neighbor.state !== NODE_STATE.WALL &&
            !visited.has(`${nx},${ny}`)) {
          visited.add(`${nx},${ny}`);
          neighbor.parent = current;
          stack.push(neighbor);
          if (neighbor.state !== NODE_STATE.START && neighbor.state !== NODE_STATE.DESTINATION) {
            neighbor.state = NODE_STATE.QUEUE;
          }
        }
      }

      draw();
      await sleep(50);
    }

    let pathLength = 0;
    if (found) {
      let node = maze.destNode;
      const path = [];
      while (node) {
        path.push(node);
        node = node.parent;
      }
      path.reverse();
      pathLength = path.length - 1;
      for (const n of path) {
        if (n.state !== NODE_STATE.START && n.state !== NODE_STATE.DESTINATION) {
          n.state = NODE_STATE.PATH;
        }
      }
    }

    const end = performance.now();
    setResult({
      pathLength,
      nodesExplored,
      time: (end - start).toFixed(2)
    });
    draw();
    setIsRunning(false);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'row',
      minHeight: '100vh',
      backgroundColor: colors.bg,
      color: colors.text
    }}>
      <div style={{ padding: '20px' }}>
        <canvas
          ref={canvasRef}
          width={MAZE_WIDTH * CELL_SIZE + CANVAS_OFFSET * 2}
          height={MAZE_HEIGHT * CELL_SIZE + CANVAS_OFFSET * 2}
          onClick={handleCanvasClick}
          style={{ cursor: 'pointer', borderRadius: '8px' }}
        />
        <div style={{ marginTop: '20px', fontSize: '18px' }}>
          Path Length: {result.pathLength} | Nodes Explored: {result.nodesExplored} | Time: {result.time} ms
        </div>
      </div>

      <div style={{
        width: '300px',
        padding: '20px',
        backgroundColor: darkMode ? '#1a1a1a' : '#f8f8f8',
        borderLeft: `1px solid ${darkMode ? '#333' : '#eee'}`
      }}>
        <h2 style={{ marginBottom: '30px' }}>Maze Solver</h2>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '10px' }}>Tools</h3>
          {Object.entries({
            [TOOL.SELECT_START]: 'Select Start',
            [TOOL.SELECT_DEST]: 'Select Destination',
            [TOOL.ADD_WALL]: 'Add Wall',
            [TOOL.REMOVE_WALL]: 'Remove Wall'
          }).map(([tool, label]) => (
            <button
              key={tool}
              onClick={() => setCurrentTool(tool)}
              style={{
                display: 'block',
                width: '100%',
                padding: '12px',
                marginBottom: '8px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: 'pointer',
                backgroundColor: currentTool === tool
                  ? '#0096ff'
                  : darkMode ? '#333' : '#ddd',
                color: currentTool === tool ? '#fff' : colors.text
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '10px' }}>Algorithms</h3>
          <button
            onClick={runBFS}
            disabled={isRunning}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: isRunning ? 'not-allowed' : 'pointer',
              backgroundColor: isRunning ? '#888' : '#00c864',
              color: '#fff'
            }}
          >
            Run BFS
          </button>
          <button
            onClick={runDFS}
            disabled={isRunning}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: isRunning ? 'not-allowed' : 'pointer',
              backgroundColor: isRunning ? '#888' : '#9664c8',
              color: '#fff'
            }}
          >
            Run DFS
          </button>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '10px' }}>Maze</h3>
          <button
            onClick={() => { maze.generateRandomMaze(); setResult({ pathLength: 0, nodesExplored: 0, time: 0 }); draw(); }}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: darkMode ? '#444' : '#ccc',
              color: colors.text
            }}
          >
            Random Maze
          </button>
          <button
            onClick={() => { maze.generateRecursiveBacktrackingMaze(); setResult({ pathLength: 0, nodesExplored: 0, time: 0 }); draw(); }}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: darkMode ? '#444' : '#ccc',
              color: colors.text
            }}
          >
            Recursive Maze
          </button>
          <button
            onClick={() => { maze.reset(); maze.setStartNode(1, 1); maze.setDestNode(MAZE_WIDTH - 2, MAZE_HEIGHT - 2); setResult({ pathLength: 0, nodesExplored: 0, time: 0 }); draw(); }}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: darkMode ? '#444' : '#ccc',
              color: colors.text
            }}
          >
            Clear Maze
          </button>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '10px' }}>Save/Load</h3>
          <button
            onClick={() => maze.save()}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: darkMode ? '#444' : '#ccc',
              color: colors.text
            }}
          >
            Save Maze
          </button>
          <button
            onClick={() => { maze.load(); setResult({ pathLength: 0, nodesExplored: 0, time: 0 }); draw(); }}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              marginBottom: '8px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              backgroundColor: darkMode ? '#444' : '#ccc',
              color: colors.text
            }}
          >
            Load Maze
          </button>
        </div>

        <button
          onClick={() => setDarkMode(!darkMode)}
          style={{
            display: 'block',
            width: '100%',
            padding: '12px',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            cursor: 'pointer',
            backgroundColor: darkMode ? '#555' : '#666',
            color: '#fff'
          }}
        >
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>

        <div style={{ marginTop: '30px', fontSize: '12px', color: darkMode ? '#aaa' : '#666' }}>
          <h4 style={{ marginBottom: '10px' }}>Color Key</h4>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', backgroundColor: colors.start, marginRight: '8px', borderRadius: '2px' }}></div>
            <span>Start</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', backgroundColor: colors.dest, marginRight: '8px', borderRadius: '2px' }}></div>
            <span>Destination</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', backgroundColor: colors.wall, marginRight: '8px', borderRadius: '2px' }}></div>
            <span>Wall</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', backgroundColor: colors.visited, marginRight: '8px', borderRadius: '2px' }}></div>
            <span>Visited</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', backgroundColor: colors.path, marginRight: '8px', borderRadius: '2px' }}></div>
            <span>Path</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', backgroundColor: colors.queue, marginRight: '8px', borderRadius: '2px' }}></div>
            <span>Queue/Stack</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
