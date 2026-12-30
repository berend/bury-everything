function pit(x, y, width, height) {
  return Array.from({ length: width * height }, (_, i) =>
    [x + i % width, y + Math.floor(i / width), -1]
  );
}

export const levels = [
  {
    name: "Twin Bars",
    hole: pit(3, 3, 4, 2),
    pieces: [4, 3].map(y => [0, 1, 2, 3].map(z => [2, y, z])),
  },
  {
    name: "Elbows",
    hole: pit(4, 3, 3, 2),
    pieces: [
      [[2,3,0], [1,3,0], [2,4,0]],
      [[8,3,0], [9,4,0], [8,4,0]],
    ],
  },
  {
    name: "Lock and Key",
    hole: pit(4, 3, 3, 3),
    pieces: [
      [[3,2,0], [3,1,0], [3,0,0], [3,1,1]],
      [[7,3,2], [7,3,0], [8,3,2], [8,3,1], [8,3,0]],
    ],
  },
  {
    name: "Switchbacks",
    hole: pit(3, 3, 4, 4),
    pieces: [
      [[5,0,0], [5,1,0], [6,1,0], [6,2,0]],
      [[1,6,0], [1,7,0], [2,7,0], [3,7,0]],
      [[5,1,0], [6,1,0], [7,1,0], [7,2,0]],
      [[7,4,2], [7,4,1], [8,4,1], [8,4,0]],
    ],
  },
  {
    name: "Five by Four",
    hole: pit(3, 2, 5, 4),
    pieces: [
      [[7,6,1], [8,6,1], [9,6,1], [8,6,0], [9,6,0]],
      [[6,1,0], [7,1,0], [6,1,1], [7,1,1], [6,1,2]],
      [[1,6,2], [1,6,1], [0,6,1], [1,6,0], [0,6,0]],
      [[7,7,2], [7,7,0], [7,6,2], [7,6,1], [7,6,0]],
    ],
  },
];

export function start(index) {
  return { index, buried: 0, cells: levels[index].pieces[0], filled: [] };
}

export function spinPivot(cells) {
  // The viewer looks along +x, -y. A bounding-box corner can be empty on L shapes.
  const [x, y] = cells.reduce((nearest, cell) =>
    cell[1] - cell[0] > nearest[1] - nearest[0] ? cell : nearest
  );
  return [x, y + 1];
}

export function transform(cells, key) {
  if (!cells.length) return cells;
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const left = Math.min(...xs);
  const right = Math.max(...xs) + 1;
  const front = Math.min(...ys);
  const back = Math.max(...ys) + 1;

  // Reflecting a unit cell across a pivot maps its minimum to the reflected maximum minus one.
  switch (key) {
    case "w": return cells.map(([x, y, z]) => [right + z, y, right - x - 1]);
    case "s": return cells.map(([x, y, z]) => [left - z - 1, y, x - left]);
    case "d": return cells.map(([x, y, z]) => [x, back + z, back - y - 1]);
    case "a": return cells.map(([x, y, z]) => [x, front - z - 1, y - front]);
    case "e":
    case "q": {
      const [px, py] = spinPivot(cells);
      return cells.map(([x, y, z]) => key === "e"
        ? [px + py - y - 1, py + x - px, z]
        : [px + y - py, py + px - x - 1, z]);
    }
    default: return cells;
  }
}

export function move(state, key) {
  const cells = transform(state.cells, key);
  if (cells === state.cells || cells.some(([x, y]) => x < 0 || x >= 10 || y < 0 || y >= 9)) {
    return state;
  }

  const level = levels[state.index];
  const fits = cells.every(([x, y, z]) => {
    const here = ([hx, hy]) => hx === x && hy === y;
    return z === 0 && level.hole.some(here) && !state.filled.some(piece => piece.some(here));
  });
  if (!fits) return { ...state, cells };

  const buried = state.buried + 1;
  return {
    index: state.index,
    buried,
    cells: level.pieces[buried] ?? [],
    filled: [...state.filled, cells.map(([x, y]) => [x, y, -1])],
  };
}
