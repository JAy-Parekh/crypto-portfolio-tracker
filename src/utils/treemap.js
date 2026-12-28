// Squarified treemap: fills a width x height box with tiles whose
// areas match `size`, keeping each tile as close to a square as it can.
// Items must be sorted from biggest to smallest.
const worstRatio = (row, side) => {
  const sum = row.reduce((total, item) => total + item.area, 0);
  const biggest = row[0].area;
  const smallest = row[row.length - 1].area;
  return Math.max((side ** 2 * biggest) / sum ** 2, sum ** 2 / (side ** 2 * smallest));
};

export const buildTreemap = (items, width, height) => {
  const total = items.reduce((sum, item) => sum + item.size, 0);
  if (!total || !width || !height) return [];

  const queue = items.map((item) => ({ ...item, area: (item.size / total) * width * height }));
  const tiles = [];
  let box = { x: 0, y: 0, width, height };

  while (queue.length > 0) {
    const side = Math.min(box.width, box.height);
    const row = [queue.shift()];
    while (queue.length > 0 && worstRatio([...row, queue[0]], side) <= worstRatio(row, side)) {
      row.push(queue.shift());
    }

    const thickness = row.reduce((sum, item) => sum + item.area, 0) / side;
    const vertical = box.width >= box.height;
    let offset = 0;

    for (const item of row) {
      const length = item.area / thickness;
      tiles.push({
        ...item,
        x: vertical ? box.x : box.x + offset,
        y: vertical ? box.y + offset : box.y,
        width: vertical ? thickness : length,
        height: vertical ? length : thickness,
      });
      offset += length;
    }

    box = vertical
      ? { ...box, x: box.x + thickness, width: box.width - thickness }
      : { ...box, y: box.y + thickness, height: box.height - thickness };
  }

  return tiles;
};
