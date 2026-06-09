#include "Node.h"

Node::Node(int x, int y) : x(x), y(y), state(NodeState::EMPTY), parent(nullptr) {}

void Node::setState(NodeState newState) {
    state = newState;
}

void Node::draw(sf::RenderWindow& window, float cellSize, float offsetX, float offsetY, bool darkMode) const {
    sf::RectangleShape rect(sf::Vector2f(cellSize - 2, cellSize - 2));
    rect.setPosition(offsetX + x * cellSize + 1, offsetY + y * cellSize + 1);

    sf::Color color;
    switch (state) {
        case NodeState::EMPTY:
            color = darkMode ? sf::Color(30, 30, 30) : sf::Color(240, 240, 240);
            break;
        case NodeState::WALL:
            color = darkMode ? sf::Color(20, 20, 20) : sf::Color(40, 40, 40);
            break;
        case NodeState::START:
            color = sf::Color(0, 200, 100);
            break;
        case NodeState::DESTINATION:
            color = sf::Color(200, 50, 50);
            break;
        case NodeState::VISITED:
            color = sf::Color(50, 150, 200);
            break;
        case NodeState::PATH:
            color = sf::Color(255, 200, 0);
            break;
        case NodeState::QUEUE:
            color = sf::Color(150, 100, 200);
            break;
    }

    rect.setFillColor(color);
    window.draw(rect);
}
