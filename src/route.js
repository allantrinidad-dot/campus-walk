// The ground anchors follow the visible path network. Each leg begins and ends
// at adjacent waypoints. Reversing a leg preserves the same safe corridor.
export const routeLegs = [
  [[-31, 9], [-31, 19], [-28, 19]],
  [[-28, 19], [-28, 21], [20, 21], [20, 2]],
  [[20, 2], [43, 2]],
  [[43, 2], [43, 5], [29, 15]],
  [[29, 15], [20, 15], [20, 21], [-31, 21], [-31, -15], [-24, -15]],
];

export function routeBetween(from, to) {
  if (from === to) return [];
  const forward = from < to;
  const legs = [];
  if (forward) for (let i = from; i < to; i++) legs.push(routeLegs[i]);
  else for (let i = from - 1; i >= to; i--) legs.push([...routeLegs[i]].reverse());
  return legs.flatMap((leg, index) => index ? leg.slice(1) : leg);
}

export function routeLength(points) {
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(points[i][0]-points[i-1][0], points[i][1]-points[i-1][1]);
  return length;
}

export function pointOnRoute(points, distance) {
  if (!points.length) return null;
  let remaining = Math.max(0, distance);
  for (let i = 1; i < points.length; i++) {
    const a = points[i-1], b = points[i];
    const length = Math.hypot(b[0]-a[0], b[1]-a[1]);
    if (remaining <= length || i === points.length-1) {
      const t = length ? Math.min(1, remaining/length) : 1;
      return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
    }
    remaining -= length;
  }
  return points.at(-1);
}
