
// MemLab - Memory Management Algorithms

// 1. First Fit
export function firstFit(blocks, processes) {
  const memory = [...blocks];
  const results = [];

  processes.forEach((process, index) => {
    let allocated = -1;

    for (let i = 0; i < memory.length; i++) {
      if (memory[i] >= process) {
        allocated = i;
        memory[i] -= process;
        break;
      }
    }

    results.push({
      process: index + 1,
      size: process,
      block: allocated === -1 ? null : allocated + 1
    });
  });

  return results;
}

// 2. Best Fit
export function bestFit(blocks, processes) {
  const memory = [...blocks];
  const results = [];

  processes.forEach((process, index) => {
    let best = -1;

    for (let i = 0; i < memory.length; i++) {
      if (
        memory[i] >= process &&
        (best === -1 || memory[i] < memory[best])
      ) {
        best = i;
      }
    }

    if (best !== -1) memory[best] -= process;

    results.push({
      process: index + 1,
      size: process,
      block: best === -1 ? null : best + 1
    });
  });

  return results;
}

// 3. Worst Fit
export function worstFit(blocks, processes) {
  const memory = [...blocks];
  const results = [];

  processes.forEach((process, index) => {
    let worst = -1;

    for (let i = 0; i < memory.length; i++) {
      if (
        memory[i] >= process &&
        (worst === -1 || memory[i] > memory[worst])
      ) {
        worst = i;
      }
    }

    if (worst !== -1) memory[worst] -= process;

    results.push({
      process: index + 1,
      size: process,
      block: worst === -1 ? null : worst + 1
    });
  });

  return results;
}

// 4. Next Fit
export function nextFit(blocks, processes) {
  const memory = [...blocks];
  const results = [];
  let lastPosition = 0;

  processes.forEach((process, index) => {
    let allocated = -1;

    for (let count = 0; count < memory.length; count++) {
      const i = (lastPosition + count) % memory.length;

      if (memory[i] >= process) {
        allocated = i;
        memory[i] -= process;
        lastPosition = i;
        break;
      }
    }

    results.push({
      process: index + 1,
      size: process,
      block: allocated === -1 ? null : allocated + 1
    });
  });

  return results;
}

// 5. FIFO Page Replacement
export function fifo(pages, frameCount) {
  const frames = [];
  const steps = [];
  let pointer = 0;
  let faults = 0;

  pages.forEach(page => {
    let hit = frames.includes(page);

    if (!hit) {
      faults++;

      if (frames.length < frameCount) {
        frames.push(page);
      } else {
        frames[pointer] = page;
        pointer = (pointer + 1) % frameCount;
      }
    }

    steps.push({
      page,
      frames: [...frames],
      hit,
      fault: !hit
    });
  });

  return { steps, faults, hits: pages.length - faults };
}

// 6. LRU Page Replacement
export function lru(pages, frameCount) {
  const frames = [];
  const steps = [];
  const lastUsed = new Map();
  let faults = 0;

  pages.forEach((page, index) => {
    const hit = frames.includes(page);

    if (!hit) {
      faults++;

      if (frames.length < frameCount) {
        frames.push(page);
      } else {
        let leastRecent = Infinity;
        let victim = 0;

        frames.forEach((frame, i) => {
          if (lastUsed.get(frame) < leastRecent) {
            leastRecent = lastUsed.get(frame);
            victim = i;
          }
        });

        frames[victim] = page;
      }
    }

    lastUsed.set(page, index);

    steps.push({
      page,
      frames: [...frames],
      hit,
      fault: !hit
    });
  });

  return { steps, faults, hits: pages.length - faults };
}

// 7. Optimal Page Replacement
export function optimal(pages, frameCount) {
  const frames = [];
  const steps = [];
  let faults = 0;

  pages.forEach((page, index) => {
    const hit = frames.includes(page);

    if (!hit) {
      faults++;

      if (frames.length < frameCount) {
        frames.push(page);
      } else {
        let victim = 0;
        let farthest = -1;

        frames.forEach((frame, i) => {
          const nextUse = pages.indexOf(frame, index + 1);

          if (nextUse === -1) {
            victim = i;
            farthest = Infinity;
          } else if (farthest !== Infinity && nextUse > farthest) {
            farthest = nextUse;
            victim = i;
          }
        });

        frames[victim] = page;
      }
    }

    steps.push({
      page,
      frames: [...frames],
      hit,
      fault: !hit
    });
  });

  return { steps, faults, hits: pages.length - faults };
}

// 8. Clock Page Replacement
export function clock(pages, frameCount) {
  const frames = Array(frameCount).fill(null);
  const referenceBits = Array(frameCount).fill(0);
  const steps = [];
  let pointer = 0;
  let faults = 0;

  pages.forEach(page => {
    let position = frames.indexOf(page);
    const hit = position !== -1;

    if (hit) {
      referenceBits[position] = 1;
    } else {
      faults++;

      while (referenceBits[pointer] === 1) {
        referenceBits[pointer] = 0;
        pointer = (pointer + 1) % frameCount;
      }

      frames[pointer] = page;
      referenceBits[pointer] = 1;
      pointer = (pointer + 1) % frameCount;
    }

    steps.push({
      page,
      frames: [...frames],
      hit,
      fault: !hit
    });
  });

  return { steps, faults, hits: pages.length - faults };
}
