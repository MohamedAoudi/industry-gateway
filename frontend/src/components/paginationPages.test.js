import { test } from "node:test";
import assert from "node:assert/strict";
import { getVisiblePages } from "./paginationPages.js";

test("small totals display every page", () => {
  assert.deepEqual(getVisiblePages(1, 0), []);
  assert.deepEqual(getVisiblePages(3, 5), [1, 2, 3, 4, 5]);
});

test("large totals show the beginning, middle, and end with gaps", () => {
  assert.deepEqual(getVisiblePages(1, 23), [1, 2, 3, 4, 5, "end-gap", 23]);
  assert.deepEqual(getVisiblePages(12, 23), [1, "start-gap", 11, 12, 13, "end-gap", 23]);
  assert.deepEqual(getVisiblePages(23, 23), [1, "start-gap", 19, 20, 21, 22, 23]);
});

test("navigation stays bounded and always includes the current page and endpoints", () => {
  for (const total of [1, 2, 7, 8, 23, 100, 10000]) {
    for (let page = 1; page <= total; page++) {
      const pages = getVisiblePages(page, total);
      const numbers = pages.filter((entry) => typeof entry === "number");
      assert.ok(pages.length <= 7);
      assert.ok(numbers.includes(page));
      assert.equal(numbers[0], 1);
      assert.equal(numbers.at(-1), total);
      assert.equal(new Set(numbers).size, numbers.length);
      assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b));
    }
  }
});
