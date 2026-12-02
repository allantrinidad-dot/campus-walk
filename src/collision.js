// Ground-level collision for the fictional campus. Kit shapes come from local
// placement boxes in development or licensed GLB meshes in the public build.
export class CollisionWorld {
  constructor(bounds = { minX: -55, maxX: 60, minZ: -45, maxZ: 40 }) {
    this.bounds = bounds;
    this.shapes = [];
    this.cells = new Map();
    this.cellSize = 4;
  }

  cellKey(x, z) { return `${x},${z}`; }

  addPolygon(points, id = 'solid') {
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const shape = { type: 'polygon', points, id,
      minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
    this.index(shape);
    return shape;
  }

  addRect(x, z, width, depth, rotation = 0, id = 'building') {
    const c = Math.cos(rotation), s = Math.sin(rotation);
    const corners = [[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]];
    return this.addPolygon(corners.map(([a,b]) => [x+a*c+b*s,z-a*s+b*c]), id);
  }

  addCircle(x, z, radius, id = 'tree') {
    const shape = { type: 'circle', x, z, radius, id,
      minX: x-radius, maxX: x+radius, minZ: z-radius, maxZ: z+radius };
    this.index(shape);
    return shape;
  }

  index(shape) {
    this.shapes.push(shape);
    const pad = 1;
    for (let ix = Math.floor((shape.minX-pad)/this.cellSize); ix <= Math.floor((shape.maxX+pad)/this.cellSize); ix++) {
      for (let iz = Math.floor((shape.minZ-pad)/this.cellSize); iz <= Math.floor((shape.maxZ+pad)/this.cellSize); iz++) {
        const key = this.cellKey(ix,iz);
        if (!this.cells.has(key)) this.cells.set(key,[]);
        this.cells.get(key).push(shape);
      }
    }
  }

  blocked(x, z, radius = .35) {
    const b = this.bounds;
    if (x-radius < b.minX || x+radius > b.maxX || z-radius < b.minZ || z+radius > b.maxZ) return 'campus boundary';
    const nearby = this.cells.get(this.cellKey(Math.floor(x/this.cellSize),Math.floor(z/this.cellSize))) || [];
    for (const shape of nearby) {
      if (x+radius < shape.minX || x-radius > shape.maxX || z+radius < shape.minZ || z-radius > shape.maxZ) continue;
      if (shape.type === 'circle') {
        if ((x-shape.x)**2+(z-shape.z)**2 < (radius+shape.radius)**2) return shape.id;
      } else if (circleTouchesPolygon(x,z,radius,shape.points)) return shape.id;
    }
    return null;
  }

  // Walk along a camera ray until the last clear point. This is conservative:
  // roofs are treated as solid columns, which avoids a camera entering walls.
  cameraDistance(x, z, targetX, targetZ, minimum = .2) {
    const dx = targetX-x, dz = targetZ-z, length = Math.hypot(dx,dz);
    if (!length) return 0;
    const step = .18;
    for (let d = minimum; d <= length; d += step) {
      const t = d/length;
      if (this.blocked(x+dx*t,z+dz*t,.18)) return Math.max(minimum,d-.22);
    }
    return length;
  }
}

function circleTouchesPolygon(x,z,radius,points) {
  let inside = false;
  for (let i=0,j=points.length-1;i<points.length;j=i++) {
    const a=points[i],b=points[j];
    if ((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
    const dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
    if ((x-a[0]-t*dx)**2+(z-a[1]-t*dz)**2 < radius*radius) return true;
  }
  return inside;
}
