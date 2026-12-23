#include <iostream>
using namespace std;

int main() {
    int blockSize[] = {100, 500, 200, 300, 600};
    int processSize[] = {212, 417, 112, 426};

    int blocks = 5;
    int processes = 4;

    int allocation[4];

    for (int i = 0; i < processes; i++) {
        allocation[i] = -1;
    }

    for (int i = 0; i < processes; i++) {
        int bestIndex = -1;

        for (int j = 0; j < blocks; j++) {
            if (blockSize[j] >= processSize[i]) {
                if (bestIndex == -1 || blockSize[j] < blockSize[bestIndex]) {
                    bestIndex = j;
                }
            }
        }

        if (bestIndex != -1) {
            allocation[i] = bestIndex;
            blockSize[bestIndex] -= processSize[i];
        }
    }

    cout << "Process No.\tProcess Size\tBlock No.\n";

    for (int i = 0; i < processes; i++) {
        cout << " " << i + 1 << "\t\t"
             << processSize[i] << "\t\t";

        if (allocation[i] != -1) {
            cout << allocation[i] + 1;
        } else {
            cout << "Not Allocated";
        }

        cout << endl;
    }

    return 0;
}