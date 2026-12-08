// Original low-poly student, built from Three.js geometry. Local forward is +Z.
export function createStudentAvatar(THREE) {
  const root = new THREE.Group();
  root.name = 'Campus Walk student';
  const body = new THREE.Group();
  root.add(body);
  const material = color => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true });
  const skin = material(0xb9815f);
  const hair = material(0x292b2c);
  const hoodie = material(0x3d7468);
  const hoodieDark = material(0x28584f);
  const trousers = material(0x414b60);
  const sneaker = material(0xe9dfc8);
  const sole = material(0x9caaa0);
  const pack = material(0x9b654b);
  const packTrim = material(0xd4ad77);
  const eyes = material(0x2c2a29);
  function part(parent, geometry, finish, x, y, z) {
    const mesh = new THREE.Mesh(geometry, finish);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const box = (parent, w, h, d, finish, x, y, z) =>
    part(parent, new THREE.BoxGeometry(w, h, d), finish, x, y, z);
  const sphere = (parent, w, h, d, finish, x, y, z) => {
    const mesh = part(parent, new THREE.SphereGeometry(1, 8, 6), finish, x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  };

  // Clothes and backpack are part of the moving torso.
  box(body, .48, .56, .29, hoodie, 0, 1.21, 0);
  box(body, .5, .11, .31, hoodieDark, 0, .92, 0);
  box(body, .25, .12, .3, hoodieDark, 0, 1.50, -.01);
  box(body, .38, .47, .19, pack, 0, 1.25, -.25);
  box(body, .34, .07, .22, packTrim, 0, 1.47, -.25);
  box(body, .26, .20, .035, packTrim, 0, 1.13, -.36);
  for (const side of [-1, 1]) {
    box(body, .055, .48, .06, packTrim, side * .17, 1.28, .16);
  }
  part(body, new THREE.CylinderGeometry(.075, .085, .13, 8), skin, 0, 1.55, 0);
  sphere(body, .20, .24, .18, skin, 0, 1.76, .025);
  sphere(body, .207, .105, .19, hair, 0, 1.93, -.005);
  box(body, .24, .045, .06, hair, 0, 1.865, .16);
  for (const side of [-1, 1]) sphere(body, .017, .017, .008, eyes, side * .072, 1.78, .194);

  const arms = [];
  const legs = [];
  const knees = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * .31, 1.41, 0);
    body.add(arm);
    box(arm, .17, .39, .19, hoodie, 0, -.19, 0);
    sphere(arm, .077, .09, .075, skin, 0, -.43, 0);
    arms.push(arm);

    const leg = new THREE.Group();
    leg.position.set(side * .145, .94, 0);
    body.add(leg);
    box(leg, .19, .43, .21, trousers, 0, -.22, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -.42, 0);
    leg.add(knee);
    box(knee, .18, .37, .19, trousers, 0, -.18, 0);
    box(knee, .21, .08, .31, sole, 0, -.40, .075);
    box(knee, .205, .125, .31, sneaker, 0, -.33, .075);
    box(knee, .18, .025, .13, packTrim, 0, -.255, .16);
    legs.push(leg);
    knees.push(knee);
  }

  let phase = 0;
  let walkWeight = 0;
  let runWeight = 0;
  let idleTime = 0;
  function update(delta, speed, reducedMotion, running = false, turnRate = 0) {
    idleTime += delta;
    const target = reducedMotion ? 0 : THREE.MathUtils.clamp(speed / 3.4, 0, 1);
    walkWeight = THREE.MathUtils.damp(walkWeight, target, 10, delta);
    runWeight = THREE.MathUtils.damp(runWeight, reducedMotion?0:running?1:0, 8, delta);
    // Run strides cover more ground while both gaits remain tied to world speed.
    phase += Math.min(speed, 7) * delta * (Math.PI * 2 / (1.25 + runWeight*.3));
    for (let i = 0; i < 2; i++) {
      const step = Math.sin(phase + i * Math.PI);
      legs[i].rotation.x = step * (.48+runWeight*.22) * walkWeight;
      knees[i].rotation.x = Math.max(0, -step) * (.32+runWeight*.18) * walkWeight;
      arms[i].rotation.x = -step * (.34+runWeight*.21) * walkWeight;
    }
    body.position.y = reducedMotion ? 0 : Math.abs(Math.sin(phase)) * (.035+runWeight*.03) * walkWeight + Math.sin(idleTime * 1.6) * .012 * (1 - walkWeight);
    body.rotation.z = reducedMotion ? 0 : Math.sin(phase) * .018 * walkWeight + Math.sin(idleTime * .8) * .007 * (1 - walkWeight);
    body.rotation.x = reducedMotion ? 0 : -runWeight*.07;
    body.rotation.y = THREE.MathUtils.damp(body.rotation.y,reducedMotion?0:THREE.MathUtils.clamp(turnRate*.045,-.12,.12),7,delta);
    for(const arm of arms) if(walkWeight<.15)arm.rotation.x=Math.sin(idleTime*1.2)*.025;
    return { phase, walkWeight, runWeight, state: walkWeight > .12 ? runWeight>.55?'running':'walking' : 'idle' };
  }
  return { root, update, setClothingColor: color => { hoodie.color.set(color); hoodieDark.color.set(color).multiplyScalar(.72); } };
}
