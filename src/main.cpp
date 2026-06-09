#include "Visualizer.h"

int main() {
    const int mazeWidth = 25;
    const int mazeHeight = 25;
    Visualizer visualizer(mazeWidth, mazeHeight);
    visualizer.run();
    return 0;
}
