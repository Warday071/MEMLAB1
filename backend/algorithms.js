function validateInput(blocks, processes) {
  if (!Array.isArray(blocks) || !Array.isArray(processes)) {
    throw new Error("blocks and processes must both be arrays.");
  }
  if (blocks.length === 0 || processes.length === 0) {
    throw new Error("blocks and processes must not be empty.");
  }
  for (const value of [...blocks, ...processes]) {
    if (!Number.isInteger(value) || value <= 0) {
      throw new Error("All block and process sizes must be positive integers.");
    }
  }
}

function runAllocation(algorithm, blocks, processes) {
  validateInput(blocks, processes);
  const remaining = [...blocks];
  const results = [];

  if (!["first_fit", "best_fit", "worst_fit", "next_fit"].includes(algorithm)) {
    throw new Error("Unsupported algorithm. Use first_fit, best_fit, worst_fit, or next_fit.");
  }

  let nextStart = 0;

  processes.forEach((size, processIndex) => {
    let chosen = -1;

    if (algorithm === "first_fit") {
      chosen = remaining.findIndex((space) => space >= size);
    } else if (algorithm === "best_fit") {
      for (let i = 0; i < remaining.length; i++) {
        if (remaining[i] >= size && (chosen === -1 || remaining[i] < remaining[chosen])) chosen = i;
      }
    } else if (algorithm === "worst_fit") {
      for (let i = 0; i < remaining.length; i++) {
        if (remaining[i] >= size && (chosen === -1 || remaining[i] > remaining[chosen])) chosen = i;
      }
    } else {
      for (let offset = 0; offset < remaining.length; offset++) {
        const i = (nextStart + offset) % remaining.length;
        if (remaining[i] >= size) {
          chosen = i;
          break;
        }
      }
    }

    if (chosen === -1) {
      results.push({ process: processIndex + 1, size, block: null, status: "Not Allocated" });
    } else {
      remaining[chosen] -= size;
      results.push({ process: processIndex + 1, size, block: chosen + 1, status: "Allocated" });
      if (algorithm === "next_fit") nextStart = chosen;
    }
  });

  return {
    algorithm,
    initialBlocks: [...blocks],
    processes: [...processes],
    allocations: results,
    remainingBlocks: remaining
  };
}

module.exports = { runAllocation };
