#include "DFSPathFinder.h"
#include <stack>
#include <chrono>
#include <unordered_set>

PathResult DFSPathFinder::findPath(Maze& maze, std::function<void(Node*, const std::vector<Node*>&)> onStep) {
    PathResult result;
    result.found = false;
    result.nodesExplored = 0;

    auto startTime = std::chrono::high_resolution_clock::now();

    Node* start = maze.getStartNode();
    Node* dest = maze.getDestNode();

    if (!start || !dest) {
        return result;
    }

    std::stack<Node*> s;
    std::unordered_set<Node*> visited;

    s.push(start);
    visited.insert(start);
    start->parent = nullptr;

    while (!s.empty()) {
        std::vector<Node*> currentStack;
        std::stack<Node*> tempS = s;
        while (!tempS.empty()) {
            currentStack.push_back(tempS.top());
            tempS.pop();
        }
        std::reverse(currentStack.begin(), currentStack.end());

        Node* current = s.top();
        s.pop();

        if (current == dest) {
            result.found = true;
            break;
        }

        if (current->state != NodeState::START && current->state != NodeState::DESTINATION) {
            current->setState(NodeState::VISITED);
        }
        result.nodesExplored++;

        std::vector<std::pair<int, int>> dirs = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        std::reverse(dirs.begin(), dirs.end());
        for (const auto& dir : dirs) {
            int nx = current->x + dir.first;
            int ny = current->y + dir.second;
            Node* neighbor = maze.getNode(nx, ny);
            if (neighbor && neighbor->state != NodeState::WALL && visited.find(neighbor) == visited.end()) {
                visited.insert(neighbor);
                neighbor->parent = current;
                s.push(neighbor);
                if (neighbor->state != NodeState::START && neighbor->state != NodeState::DESTINATION) {
                    neighbor->setState(NodeState::QUEUE);
                }
            }
        }

        onStep(current, currentStack);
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
