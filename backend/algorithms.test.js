const test = require("node:test");
const assert = require("node:assert/strict");
const { runAllocation } = require("../src/utils/algorithms");

test("First Fit allocates to the first suitable block", () => {
  const result = runAllocation("first_fit", [100, 500, 200], [180]);
  assert.equal(result.allocations[0].block, 2);
  assert.equal(result.remainingBlocks[1], 320);
});

test("Best Fit chooses the smallest suitable block", () => {
  const result = runAllocation("best_fit", [100, 500, 200, 300], [180]);
  assert.equal(result.allocations[0].block, 3);
});

test("Worst Fit chooses the largest suitable block", () => {
  const result = runAllocation("worst_fit", [100, 500, 200, 300], [180]);
  assert.equal(result.allocations[0].block, 2);
});

test("A process too large for every block is not allocated", () => {
  const result = runAllocation("first_fit", [100, 200], [500]);
  assert.equal(result.allocations[0].status, "Not Allocated");
  assert.equal(result.allocations[0].block, null);
});

test("Invalid sizes are rejected", () => {
  assert.throws(() => runAllocation("first_fit", [100, -1], [20]));
});
