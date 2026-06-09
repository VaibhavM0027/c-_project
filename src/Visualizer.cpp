#include "Visualizer.h"
#include <iostream>
#include <sstream>
#include <thread>
#include <chrono>

Visualizer::Visualizer(int mazeWidth, int mazeHeight)
    : window(sf::VideoMode(800 + sidePanelWidth, 800), "Maze Solver - BFS & DFS"),
      maze(mazeWidth, mazeHeight),
      currentTool(Tool::SELECT_START),
      darkMode(false),
      isRunning(false),
      isPaused(false),
      animationSpeed(50.0f) {

    if (!font.loadFromFile("C:\\Windows\\Fonts\\arial.ttf")) {
        std::cerr << "Failed to load font\n";
    }

    maze.setStartNode(1, 1);
    maze.setDestNode(mazeWidth - 2, mazeHeight - 2);
}

void Visualizer::run() {
    while (window.isOpen()) {
        handleEvents();
        update();
        render();
    }
}

void Visualizer::handleEvents() {
    sf::Event event;
    while (window.pollEvent(event)) {
        if (event.type == sf::Event::Closed) {
            window.close();
        }
        if (event.type == sf::Event::MouseButtonPressed && !isRunning) {
            handleMouseClick(sf::Mouse::getPosition(window));
        }
    }
}

void Visualizer::update() {
}

void Visualizer::render() {
    window.clear(darkMode ? sf::Color(15, 15, 15) : sf::Color(255, 255, 255));
    maze.draw(window, cellSize, 10.0f, 10.0f, darkMode);
    renderSidePanel();
    renderInfoPanel();
    window.display();
}

void Visualizer::handleMouseClick(sf::Vector2i mousePos) {
    float gridWidth = maze.getWidth() * cellSize + 20.0f;
    if (mousePos.x < gridWidth) {
        int x = static_cast<int>((mousePos.x - 10.0f) / cellSize);
        int y = static_cast<int>((mousePos.y - 10.0f) / cellSize);
        Node* node = maze.getNode(x, y);
        if (node) {
            switch (currentTool) {
                case Tool::SELECT_START:
                    if (node->state != NodeState::DESTINATION && node->state != NodeState::WALL) {
                        maze.setStartNode(x, y);
                    }
                    break;
                case Tool::SELECT_DEST:
                    if (node->state != NodeState::START && node->state != NodeState::WALL) {
                        maze.setDestNode(x, y);
                    }
                    break;
                case Tool::ADD_WALL:
                    if (node->state != NodeState::START && node->state != NodeState::DESTINATION) {
                        node->setState(NodeState::WALL);
                    }
                    break;
                case Tool::REMOVE_WALL:
                    if (node->state != NodeState::START && node->state != NodeState::DESTINATION) {
                        node->setState(NodeState::EMPTY);
                    }
                    break;
            }
        }
    }
}

void Visualizer::renderSidePanel() {
    float startX = maze.getWidth() * cellSize + 30.0f;
    float y = 20.0f;

    sf::Text title("Maze Solver", font, 24);
    title.setPosition(startX, y);
    title.setFillColor(darkMode ? sf::Color::White : sf::Color::Black);
    window.draw(title);
    y += 50.0f;

    renderButton("Select Start", y, currentTool == Tool::SELECT_START, [this]() { currentTool = Tool::SELECT_START; });
    y += buttonHeight + buttonSpacing;

    renderButton("Select Destination", y, currentTool == Tool::SELECT_DEST, [this]() { currentTool = Tool::SELECT_DEST; });
    y += buttonHeight + buttonSpacing;

    renderButton("Add Wall", y, currentTool == Tool::ADD_WALL, [this]() { currentTool = Tool::ADD_WALL; });
    y += buttonHeight + buttonSpacing;

    renderButton("Remove Wall", y, currentTool == Tool::REMOVE_WALL, [this]() { currentTool = Tool::REMOVE_WALL; });
    y += buttonHeight + buttonSpacing + 20.0f;

    renderButton("Run BFS", y, false, [this]() { runBFS(); });
    y += buttonHeight + buttonSpacing;

    renderButton("Run DFS", y, false, [this]() { runDFS(); });
    y += buttonHeight + buttonSpacing + 20.0f;

    renderButton("Random Maze", y, false, [this]() {
        resetMazeVisualization();
        maze.generateRandomMaze();
        maze.setStartNode(1, 1);
        maze.setDestNode(maze.getWidth() - 2, maze.getHeight() - 2);
    });
    y += buttonHeight + buttonSpacing;

    renderButton("Recursive Maze", y, false, [this]() {
        resetMazeVisualization();
        maze.generateRecursiveBacktrackingMaze();
        maze.setStartNode(1, 1);
        maze.setDestNode(maze.getWidth() - 2, maze.getHeight() - 2);
    });
    y += buttonHeight + buttonSpacing;

    renderButton("Clear Maze", y, false, [this]() {
        resetMazeVisualization();
        maze.reset();
        maze.setStartNode(1, 1);
        maze.setDestNode(maze.getWidth() - 2, maze.getHeight() - 2);
    });
    y += buttonHeight + buttonSpacing + 20.0f;

    renderButton("Save Maze", y, false, [this]() { saveMaze(); });
    y += buttonHeight + buttonSpacing;

    renderButton("Load Maze", y, false, [this]() { loadMaze(); });
    y += buttonHeight + buttonSpacing + 20.0f;

    renderButton(darkMode ? "Light Mode" : "Dark Mode", y, false, [this]() { darkMode = !darkMode; });
}

void Visualizer::renderButton(const std::string& text, float y, bool isActive, std::function<void()> onClick) {
    float startX = maze.getWidth() * cellSize + 30.0f;
    float buttonWidth = sidePanelWidth - 40.0f;

    sf::RectangleShape button(sf::Vector2f(buttonWidth, buttonHeight));
    button.setPosition(startX, y);

    sf::Vector2i mousePos = sf::Mouse::getPosition(window);
    bool isHovered = mousePos.x >= startX && mousePos.x <= startX + buttonWidth &&
                     mousePos.y >= y && mousePos.y <= y + buttonHeight;

    if (isActive) {
        button.setFillColor(sf::Color(0, 150, 255));
    } else if (isHovered) {
        button.setFillColor(sf::Color(100, 100, 100));
        if (sf::Mouse::isButtonPressed(sf::Mouse::Left) && !isRunning) {
            onClick();
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
        }
    } else {
        button.setFillColor(sf::Color(70, 70, 70));
    }

    window.draw(button);

    sf::Text btnText(text, font, 14);
    btnText.setFillColor(sf::Color::White);
    sf::FloatRect textBounds = btnText.getLocalBounds();
    btnText.setPosition(startX + (buttonWidth - textBounds.width) / 2, y + 8);
    window.draw(btnText);
}

void Visualizer::renderInfoPanel() {
    float startX = 10.0f;
    float y = maze.getHeight() * cellSize + 30.0f;

    std::stringstream ss;
    ss << "Path Length: " << lastResult.path.size() - 1 << " | ";
    ss << "Nodes Explored: " << lastResult.nodesExplored << " | ";
    ss << "Time: " << lastResult.executionTime << " ms";

    sf::Text infoText(ss.str(), font, 16);
    infoText.setPosition(startX, y);
    infoText.setFillColor(darkMode ? sf::Color::White : sf::Color::Black);
    window.draw(infoText);
}

void Visualizer::resetMazeVisualization() {
    lastResult = PathResult{};
    for (int y = 0; y < maze.getHeight(); ++y) {
        for (int x = 0; x < maze.getWidth(); ++x) {
            Node* node = maze.getNode(x, y);
            if (node && node->state != NodeState::START && node->state != NodeState::DESTINATION && node->state != NodeState::WALL) {
                node->setState(NodeState::EMPTY);
                node->parent = nullptr;
            }
        }
    }
}

void Visualizer::runBFS() {
    resetMazeVisualization();
    isRunning = true;
    pathFinder = std::make_unique<BFSPathFinder>();
    lastResult = pathFinder->findPath(maze, [this](Node* current, const std::vector<Node*>& queue) {
        render();
        std::this_thread::sleep_for(std::chrono::milliseconds(static_cast<int>(animationSpeed)));
    });
    isRunning = false;
}

void Visualizer::runDFS() {
    resetMazeVisualization();
    isRunning = true;
    pathFinder = std::make_unique<DFSPathFinder>();
    lastResult = pathFinder->findPath(maze, [this](Node* current, const std::vector<Node*>& stack) {
        render();
        std::this_thread::sleep_for(std::chrono::milliseconds(static_cast<int>(animationSpeed)));
    });
    isRunning = false;
}

void Visualizer::saveMaze() {
    if (maze.saveToFile("maze_save.txt")) {
        std::cout << "Maze saved successfully!\n";
    } else {
        std::cerr << "Failed to save maze\n";
    }
}

void Visualizer::loadMaze() {
    resetMazeVisualization();
    if (maze.loadFromFile("maze_save.txt")) {
        std::cout << "Maze loaded successfully!\n";
    } else {
        std::cerr << "Failed to load maze\n";
    }
}
