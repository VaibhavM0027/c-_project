# Maze Solver - BFS & DFS Path Finding (Web App)

A complete interactive maze solver application built with **React + JavaScript + HTML5 Canvas**, demonstrating shortest path finding using Breadth-First Search (BFS) and comparison with Depth-First Search (DFS).

## Features

### Core Features
- Interactive GUI for maze creation and manipulation
- Grid-based maze visualization
- Select Start and Destination cells
- Add/Remove walls manually
- Generate random mazes
- Clear maze functionality

### Path Finding
- BFS implementation using JavaScript array (queue, guarantees shortest path)
- DFS implementation for comparison
- Animated node exploration
- Visualization of queue/stack operations
- Path highlighting once found
- Displays path length, nodes explored, and execution time

### Advanced Features
- Recursive Backtracking maze generation (creates perfect mazes)
- Save/Load mazes to/from localStorage
- Dark Mode UI
- Clean Object-Oriented Design (ported from C++ to JS)

## Project Structure

```
c++_project/
├── public/
│   └── index.html        # Entry HTML
├── src/
│   ├── App.js            # Full application (all logic + UI)
│   └── index.js          # React entry point
├── package.json          # Dependencies and scripts
└── README.md             # This file
```

## Requirements

- Node.js (v14 or later)
- npm or yarn

## Running the Project

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open http://localhost:3000 in your browser!

## Building for Production

To create a production-ready build:
```bash
npm run build
```

The build folder will contain all static files you can host anywhere (Vercel, Netlify, GitHub Pages, etc.)

## Usage Guide

### Selecting Nodes
1. Click **Select Start** then click a cell to set start position
2. Click **Select Destination** then click a cell to set destination

### Adding/Removing Walls
1. Click **Add Wall** then click cells to add walls
2. Click **Remove Wall** then click walls to remove them

### Generating Mazes
- **Random Maze**: Creates a maze with random walls
- **Recursive Maze**: Creates a perfect maze using recursive backtracking

### Running Path Finding
- Click **Run BFS** to find shortest path using BFS
- Click **Run DFS** to find a path using DFS (not guaranteed shortest)

### Other Features
- **Clear Maze**: Resets the entire maze
- **Save Maze**: Saves current maze to browser's localStorage
- **Load Maze**: Loads maze from browser's localStorage
- **Dark Mode**: Toggles between light and dark themes

## Color Key

| Color | Meaning |
|-------|---------|
| Green | Start node |
| Red | Destination node |
| Dark Gray/Black | Wall |
| Light Gray/White | Empty cell |
| Blue | Visited node |
| Yellow | Shortest path |
| Purple | Node in queue/stack |

## Algorithm Notes

### BFS (Breadth-First Search)
- Uses a queue data structure (FIFO)
- Explores all nodes at current depth before moving to nodes at next depth level
- **Guarantees the shortest path** in unweighted graphs

### DFS (Depth-First Search)
- Uses a stack data structure (LIFO)
- Explores as far as possible along each branch before backtracking
- Does **not** guarantee the shortest path
- Often used for maze generation

### Recursive Backtracking Maze Generation
- Creates a "perfect" maze with exactly one path between any two cells
- Uses depth-first search with backtracking
- Produces aesthetically pleasing and challenging mazes

## Academic Use

This project is ideal for:
- Learning BFS and DFS algorithms
- Understanding queue and stack data structures
- Visualizing path finding processes
- Comparing shortest path vs non-shortest path algorithms
- Demonstrating object-oriented programming concepts in JavaScript
- Easy web-based sharing and demonstration

## License

This project is provided as-is for educational purposes.
