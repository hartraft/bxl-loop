import * as THREE from 'three/webgpu';

// Architectural geometry helpers for the Grand-Place.
// All helpers add meshes to a parent group and return the created mesh.
// Dimensions are in metres. Local frame: +X right, +Y up, +Z toward viewer (facade front).

export function box(parent, w, h, d, x, y, z, material, name = '') {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

export function cylinder(parent, rTop, rBottom, h, x, y, z, material, sides = 12, name = '') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, sides), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

export function sphere(parent, r, x, y, z, material, name = '', wSeg = 10, hSeg = 8) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, wSeg, hSeg), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

export function cone(parent, r, h, x, y, z, material, sides = 8, name = '') {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, sides), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

// Instanced mesh helper: creates an InstancedMesh and fills it from a list of transforms.
// transforms: array of { x, y, z, rx?, ry?, rz?, sx?, sy?, sz? }
export function instanced(parent, geometry, material, transforms, name = '') {
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < transforms.length; i++) {
    const t = transforms[i];
    dummy.position.set(t.x || 0, t.y || 0, t.z || 0);
    dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
    dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.count = transforms.length;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

// Generate a row of window transforms across a facade.
// Returns array of { x, y, z } positions.
export function windowRow(width, y, z, count, margin = 1.4) {
  const transforms = [];
  const usable = width - margin * 2;
  const spacing = count > 1 ? usable / (count - 1) : 0;
  for (let i = 0; i < count; i++) {
    transforms.push({
      x: count > 1 ? -usable / 2 + i * spacing : 0,
      y,
      z,
    });
  }
  return transforms;
}

// Generate a grid of window transforms across multiple floors.
export function windowGrid(width, floors, floorHeight, baseY, z, bays, margin = 1.4) {
  const transforms = [];
  const usable = width - margin * 2;
  const spacing = bays > 1 ? usable / (bays - 1) : 0;
  for (let floor = 0; floor < floors; floor++) {
    const y = baseY + floor * floorHeight;
    for (let bay = 0; bay < bays; bay++) {
      transforms.push({
        x: bays > 1 ? -usable / 2 + bay * spacing : 0,
        y,
        z,
        floor,
        bay,
      });
    }
  }
  return transforms;
}

// Create a gable shape (triangular, stepped, bell, scroll, or neck profile).
// Returns a THREE.Shape for use with ShapeGeometry.
export function gableShape(style, width, height) {
  const s = new THREE.Shape();
  const w2 = width / 2;

  switch (style) {
    case 'stepped':
      s.moveTo(-w2, 0);
      s.lineTo(-w2, 1.2);
      s.lineTo(-w2 + 1.4, 1.2);
      s.lineTo(-w2 + 1.4, 2.4);
      s.lineTo(-w2 + 2.8, 2.4);
      s.lineTo(-w2 + 2.8, 3.6);
      s.lineTo(0, height);
      s.lineTo(w2 - 2.8, 3.6);
      s.lineTo(w2 - 2.8, 2.4);
      s.lineTo(w2 - 1.4, 2.4);
      s.lineTo(w2 - 1.4, 1.2);
      s.lineTo(w2, 1.2);
      s.lineTo(w2, 0);
      break;

    case 'bell':
      s.moveTo(-w2, 0);
      s.quadraticCurveTo(-w2, 2.4, -w2 + 1.8, 2.4);
      s.quadraticCurveTo(0, height + 1, w2 - 1.8, 2.4);
      s.quadraticCurveTo(w2, 2.4, w2, 0);
      break;

    case 'scroll':
      s.moveTo(-w2, 0);
      s.bezierCurveTo(-w2, 3.2, -w2 + 2.4, 3.2, -w2 + 2.4, 2.0);
      s.quadraticCurveTo(-w2 + 2.4, 1.2, 0, height);
      s.quadraticCurveTo(w2 - 2.4, 1.2, w2 - 2.4, 2.0);
      s.bezierCurveTo(w2 - 2.4, 3.2, w2, 3.2, w2, 0);
      break;

    case 'neck':
      s.moveTo(-w2, 0);
      s.lineTo(-w2, 1.4);
      s.quadraticCurveTo(-w2, 3.2, -w2 + 1.8, 3.2);
      s.lineTo(-1.4, 3.2);
      s.lineTo(-1.4, height - 0.8);
      s.lineTo(0, height);
      s.lineTo(1.4, height - 0.8);
      s.lineTo(1.4, 3.2);
      s.lineTo(w2 - 1.8, 3.2);
      s.quadraticCurveTo(w2, 3.2, w2, 1.4);
      s.lineTo(w2, 0);
      break;

    case 'gable':
    default:
      s.moveTo(-w2, 0);
      s.lineTo(0, height);
      s.lineTo(w2, 0);
      break;
  }

  s.closePath();
  return s;
}

// Create a pointed arch shape (Gothic lancet).
export function pointedArchShape(width, height) {
  const s = new THREE.Shape();
  const w2 = width / 2;
  s.moveTo(-w2, 0);
  s.lineTo(-w2, height * 0.6);
  s.quadraticCurveTo(-w2, height, 0, height);
  s.quadraticCurveTo(w2, height, w2, height * 0.6);
  s.lineTo(w2, 0);
  s.closePath();
  return s;
}

// Create a rounded arch shape (Romanesque/baroque).
export function roundArchShape(width, height) {
  const s = new THREE.Shape();
  const w2 = width / 2;
  const archH = Math.min(width / 2, height * 0.4);
  s.moveTo(-w2, 0);
  s.lineTo(-w2, height - archH);
  s.absarc(0, height - archH, w2, Math.PI, 0, true);
  s.lineTo(w2, 0);
  s.closePath();
  return s;
}

// Add a shape as a flat mesh on the facade (at given z depth).
export function shapeMesh(parent, shape, material, x, y, z, name = '') {
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

// Merge all child meshes of a group by material into merged geometries.
// Returns the number of draw calls saved.
// This is a lightweight version - the main merge happens via mergeStaticGeometry.
export function countMeshes(group) {
  let count = 0;
  group.traverse((o) => {
    if (o.isMesh) count++;
  });
  return count;
}

export function countTriangles(group) {
  let tris = 0;
  group.traverse((o) => {
    if (o.isMesh && o.geometry) {
      const g = o.geometry;
      const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
      tris += t * (o.isInstancedMesh ? o.count : 1);
    }
  });
  return tris;
}
