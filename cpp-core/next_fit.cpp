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

    int lastAllocated = 0;

    for (int i = 0; i < processes; i++) {
        int count = 0;
        int j = lastAllocated;

        while (count < blocks) {
            if (blockSize[j] >= processSize[i]) {
                allocation[i] = j;
                blockSize[j] -= processSize[i];
                lastAllocated = j;
                break;
            }

            j = (j + 1) % blocks;
            count++;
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