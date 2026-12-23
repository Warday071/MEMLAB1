\# Memory Allocation Algorithms - Test Cases



\## 1. First Fit

\- Test normal memory allocation.

\- Test when a process cannot fit in any block.

\- Verify that the first suitable block is selected.



\## 2. Best Fit

\- Test normal memory allocation.

\- Test when a process cannot fit in any block.

\- Verify that the smallest suitable block is selected.



\## 3. Worst Fit

\- Test normal memory allocation.

\- Test when a process cannot fit in any block.

\- Verify that the largest suitable block is selected.



\## 4. Next Fit

\- Test normal memory allocation.

\- Test when a process cannot fit in any block.

\- Verify that searching continues from the previous allocation position.



\## Expected Results

\- Allocated processes must be assigned to suitable memory blocks.

\- A memory block must not be allocated beyond its available size.

\- Processes that cannot fit must display "Not Allocated".

