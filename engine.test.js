import test from "node:test";
import assert from "node:assert/strict";
import { levels, start, move, transform } from "./engine.js";

const solutions = [
  ["w", "w"],
  ["ww", "ss"],
  ["dw", "sd"],
  ["qdd", "ess", "qdd", "sd"],
  ["eaw", "qdw", "qaw", "qsa"],
];

assert.equal(levels.length, solutions.length);
solutions.forEach((paths, index) => {
  const level = levels[index];
  test(`${level.name}: ${paths.join(" ")}`, () => {
    let state = start(index);
    assert.equal(paths.length, level.pieces.length);
    for (const [i, path] of paths.entries()) {
      assert.deepEqual(state.cells, level.pieces[i]);
      for (const key of path) {
        assert.equal(state.buried, i);
        const next = move(state, key);
        assert.notEqual(next, state);
        state = next;
      }
      assert.equal(state.buried, i + 1);
      assert.equal(state.filled[i].length, level.pieces[i].length);
    }
    assert.deepEqual(state.cells, []);
    assert.deepEqual(state.filled.flat().sort(), [...level.hole].sort());
    assert.equal(move(state, "w"), state);
  });
});

test("rolls pivot on the bottom edge and spins on the right, minimum-y corner", () => {
  const cells = [[3,4,0], [4,4,0], [4,4,1]];
  assert.deepEqual(transform(cells, "w"), [[5,4,1], [5,4,0], [6,4,0]]);
  assert.deepEqual(transform(cells, "e"), [[4,2,0], [4,3,0], [4,3,1]]);
  assert.deepEqual(transform(cells, "q"), [[5,5,0], [5,4,0], [5,4,1]]);
  for (const [forward, reverse] of ["ws", "sw", "ad", "da"]) {
    assert.deepEqual(transform(transform(cells, forward), reverse), cells);
  }
});

test("invalid inputs and rolls crossing the board boundary preserve state", () => {
  const state = start(0);
  assert.equal(move(state, "s"), state);
  assert.equal(move(state, "x"), state);
});

test("a filled row supports the second bar without burying it again", () => {
  const initial = start(0);
  const first = move(initial, "w");
  assert.deepEqual(first.filled, [[[3,4,-1], [4,4,-1], [5,4,-1], [6,4,-1]]]);
  const replay = move({ ...first, cells: initial.cells }, "w");
  assert.deepEqual(replay.cells, transform(initial.cells, "w"));
  assert.equal(replay.buried, 1);
  assert.deepEqual(initial.filled, []);
});
