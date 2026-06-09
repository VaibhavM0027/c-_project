#include "Maze.h"
#include <fstream>
#include <random>
#include <stack>
#include <algorithm>

Maze::Maze(int width, int height) : width(width), height(height), startNode(nullptr), destNode(nullptr) {
    reset();
}

void Maze::reset() {
    grid.clear();
    for (int y = 0; y < height; ++y) {
        std::vector<std::unique_ptr<Node>> row;
        for (int x = 0; x < width; ++x) {
            row.push_back(std::make_unique<Node>(x, y));
        }
        grid.push_back(std::move(row));
    }
    startNode = nullptr;
    destNode = nullptr;
}

void Maze::clearWalls() {
    for (auto& row : grid) {
        for (auto& node : row) {
            if (node->state == NodeState::WALL) {
                node->setState(NodeState::EMPTY);
            }
        }
    }
}

void Maze::generateRandomMaze() {
    reset();
    std::random_device rd;
    std::mt19937 gen(rd());
    std::uniform_int_distribution<> dis(0, 1);

    for (auto& row : grid) {
        for (auto& node : row) {
            if (dis(gen) == 0) {
                node->setState(NodeState::WALL);
            }
        }
    }
}

void Maze::generateRecursiveBacktrackingMaze() {
    reset();
    for (auto& row : grid) {
        for (auto& node : row) {
            node->setState(NodeState::WALL);
        }
    }

    std::vector<std::vector<bool>> visited(height, std::vector<bool>(width, false));
    recursiveBacktrack(1, 1, visited);
}

void Maze::recursiveBacktrack(int x, int y, std::vector<std::vector<bool>>& visited) {
    visited[y][x] = true;
    grid[y][x]->setState(NodeState::EMPTY);

    std::vector<std::pair<int, int>> directions = {{0, -2}, {2, 0}, {0, 2}, {-2, 0}};
    std::random_device rd;
    std::mt19937 gen(rd());
    std::shuffle(directions.begin(), directions.end(), gen);

    for (const auto& dir : directions) {
        int nx = x + dir.first;
        int ny = y + dir.second;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !visited[ny][nx]) {
            int mx = x + dir.first / 2;
            int my = y + dir.second / 2;
            grid[my][mx]->setState(NodeState::EMPTY);
            recursiveBacktrack(nx, ny, visited);
        }
    }
}

Node* Maze::getNode(int x, int y) {
    if (x >= 0 && x < width && y >= 0 && y < height) {
        return grid[y][x].get();
    }
    return nullptr;
}

const Node* Maze::getNode(int x, int y) const {
    if (x >= 0 && x < width && y >= 0 && y < height) {
        return grid[y][x].get();
    }
    return nullptr;
}

void Maze::setStartNode(int x, int y) {
    if (startNode && startNode->state == NodeState::START) {
        startNode->setState(NodeState::EMPTY);
    }
    startNode = getNode(x, y);
    if (startNode) {
        startNode->setState(NodeState::START);
    }
}

void Maze::setDestNode(int x, int y) {
    if (destNode && destNode->state == NodeState::DESTINATION) {
        destNode->setState(NodeState::EMPTY);
    }
    destNode = getNode(x, y);
    if (destNode) {
        destNode->setState(NodeState::DESTINATION);
    }
}

bool Maze::saveToFile(const std::string& filename) const {
    std::ofstream file(filename);
    if (!file.is_open()) return false;

    file << width << " " << height << "\n";
    for (const auto& row : grid) {
        for (const auto& node : row) {
            int state = static_cast<int>(node->state);
            file << state << " ";
        }
        file << "\n";
    }
    return true;
}

bool Maze::loadFromFile(const std::string& filename) {
    std::ifstream file(filename);
    if (!file.is_open()) return false;

    int w, h;
    file >> w >> h;
    if (w <= 0 || h <= 0) return false;

    width = w;
    height = h;
    reset();

    for (int y = 0; y < height; ++y) {
        for (int x = 0; x < width; ++x) {
            int state;
            file >> state;
            grid[y][x]->setState(static_cast<NodeState>(state));
            if (static_cast<NodeState>(state) == NodeState::START) {
                startNode = grid[y][x].get();
            } else if (static_cast<NodeState>(state) == NodeState::DESTINATION) {
                destNode = grid[y][x].get();
            }
        }
    }
    return true;
}

void Maze::draw(sf::RenderWindow& window, float cellSize, float offsetX, float offsetY, bool darkMode) const {
    for (const auto& row : grid) {
        for (const auto& node : row) {
            node->draw(window, cellSize, offsetX, offsetY, darkMode);
        }
    }
}
