export class FreeRoamController {
  constructor(world) {
    this.world = world;
    this.vx = 0;
    this.vz = 0;
  }

  reset() { this.vx = 0; this.vz = 0; }

  update(x, z, horizontal, forward, yaw, delta, running = false) {
    const inputLength = Math.hypot(horizontal,forward);
    const scale = inputLength > 1 ? 1/inputLength : 1;
    const h = horizontal*scale, f = forward*scale;
    const speed = running ? 6.2 : 3.35;
    const goalX = (Math.cos(yaw)*h + Math.sin(yaw)*f)*speed;
    const goalZ = (-Math.sin(yaw)*h + Math.cos(yaw)*f)*speed;
    const blend = 1-Math.exp(-delta*(inputLength>.02?11:14));
    this.vx += (goalX-this.vx)*blend;
    this.vz += (goalZ-this.vz)*blend;
    if (Math.abs(this.vx)<.01) this.vx=0;
    if (Math.abs(this.vz)<.01) this.vz=0;

    const startX=x,startZ=z;
    const steps=Math.max(1,Math.ceil(Math.hypot(this.vx*delta,this.vz*delta)/.16));
    const dx=this.vx*delta/steps,dz=this.vz*delta/steps;
    let collided=false,hit=null;
    for(let i=0;i<steps;i++){
      const hitX=this.world.blocked(x+dx,z,.36);
      if(!hitX)x+=dx;
      else{this.vx=0;collided=true;hit=hitX}
      const hitZ=this.world.blocked(x,z+dz,.36);
      if(!hitZ)z+=dz;
      else{this.vz=0;collided=true;hit=hitZ}
    }
    return { x,z,speed:delta?Math.hypot(x-startX,z-startZ)/delta:0,collided,hit };
  }
}
