#include "BFSPathFinder.h"
#include <queue>
#include <chrono>
#include <unordered_set>

PathResult BFSPathFinder::findPath(Maze& maze, std::function<void(Node*, const std::vector<Node*>&)> onStep) {
    PathResult result;
    result.found = false;
    result.nodesExplored = 0;

    auto startTime = std::chrono::high_resolution_clock::now();

    Node* start = maze.getStartNode();
    Node* dest = maze.getDestNode();

    if (!start || !dest) {
        return result;
    }

    std::queue<Node*> q;
    std::unordered_set<Node*> visited;

    q.push(start);
    visited.insert(start);
    start->parent = nullptr;

    std::vector<Node*> directions = {
        maze.getNode(start->x + 1, start->y),
        maze.getNode(start->x - 1, start->y),
        maze.getNode(start->x, start->y + 1),
        maze.getNode(start->x, start->y - 1)
    };

    while (!q.empty()) {
        std::vector<Node*> currentQueue;
        std::queue<Node*> tempQ = q;
        while (!tempQ.empty()) {
            currentQueue.push_back(tempQ.front());
            tempQ.pop();
        }

        Node* current = q.front();
        q.pop();

        if (current == dest) {
            result.found = true;
            break;
        }

        if (current->state != NodeState::START && current->state != NodeState::DESTINATION) {
            current->setState(NodeState::VISITED);
        }
        result.nodesExplored++;

        std::vector<std::pair<int, int>> dirs = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        for (const auto& dir : dirs) {
            int nx = current->x + dir.first;
            int ny = current->y + dir.second;
            Node* neighbor = maze.getNode(nx, ny);
            if (neighbor && neighbor->state != NodeState::WALL && visited.find(neighbor) == visited.end()) {
                visited.insert(neighbor);
                neighbor->parent = current;
                q.push(neighbor);
                if (neighbor->state != NodeState::START && neighbor->state != NodeState::DESTINATION) {
                    neighbor->setState(NodeState::QUEUE);
                }
            }
        }

        onStep(current, currentQueue);
    }

    if (result.found) {
        Node* current = dest;
        while (current != nullptr) {
            result.path.push_back(current);
            if (current->state != NodeState::START && current->state != NodeState::DESTINATION) {
                current->setState(NodeState::PATH);
            }
            current = current->parent;
        }
        std::reverse(result.path.begin(), result.path.end());
    }

    auto endTime = std::chrono::high_resolution_clock::now();
    result.executionTime = std::chrono::duration<float, std::milli>(endTime - startTime).count();

    return result;
}
