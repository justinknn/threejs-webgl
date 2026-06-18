import * as THREE from 'three';
import { getTerrainHeight, fbm } from '../utils/noise.js';

export class Terrain {
  constructor(size = 200, segments = 128) {
    this.size = size;
    this.group = new THREE.Group();

    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = getTerrainHeight(x, z);
      pos.setY(i, h);

      const t = (h + 2) / 12;
      const c = new THREE.Color();
      if (h < -0.5) {
        c.setRGB(0.55, 0.45, 0.3);
      } else if (t < 0.3) {
        c.setRGB(0.2 + t, 0.45 + t * 0.3, 0.15);
      } else if (t < 0.6) {
        c.setRGB(0.15 + t * 0.2, 0.5 + t * 0.1, 0.12);
      } else {
        c.setRGB(0.3 + t * 0.2, 0.55, 0.2);
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.receiveShadow = true;
    this.group.add(this.mesh);

    this.createPath();
  }

  createPath() {
    const pathMat = new THREE.MeshLambertMaterial({ color: 0x8b7355 });
    const points = [];
    for (let z = -80; z <= 80; z += 2) {
      points.push(new THREE.Vector3(-2 + Math.sin(z * 0.05) * 2, 0.15, z));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const pathGeo = new THREE.TubeGeometry(curve, 80, 1.2, 6, false);
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.position.y = 0.1;
    path.castShadow = true;
    this.group.add(path);
  }

  getHeightAt(x, z) {
    return getTerrainHeight(x, z);
  }
}

export class Forest {
  constructor(terrain) {
    this.group = new THREE.Group();
    this.createTrees(terrain);
    this.createRocks(terrain);
    this.createGrass(terrain);
    this.createFlowers(terrain);
  }

  createTrees(terrain) {
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5c3d2e });
    const leafColors = [0x2d6a4f, 0x40916c, 0x52b788, 0x1b4332];

    for (let i = 0; i < 180; i++) {
      const x = (Math.random() - 0.5) * 180;
      const z = (Math.random() - 0.5) * 180;
      const h = terrain.getHeightAt(x, z);
      if (h < 0 || Math.abs(x + 2) < 7) continue;
      if (Math.hypot(x - 35, z + 25) < 10) continue;

      const tree = new THREE.Group();
      const scale = 0.8 + Math.random() * 1.2;
      const trunkH = 2 + Math.random() * 2;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15 * scale, 0.25 * scale, trunkH, 6),
        trunkMat,
      );
      trunk.position.y = trunkH / 2;
      trunk.castShadow = true;
      tree.add(trunk);

      const leafMat = new THREE.MeshLambertMaterial({
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
      });
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.5 * scale, 3 * scale, 7),
        leafMat,
      );
      canopy.position.y = trunkH + 1.2 * scale;
      canopy.castShadow = true;
      tree.add(canopy);

      if (Math.random() > 0.6) {
        const canopy2 = new THREE.Mesh(
          new THREE.ConeGeometry(1.2 * scale, 2.5 * scale, 7),
          leafMat,
        );
        canopy2.position.y = trunkH + 2.5 * scale;
        tree.add(canopy2);
      }

      tree.position.set(x, h, z);
      tree.rotation.y = Math.random() * Math.PI * 2;
      this.group.add(tree);
    }
  }

  createRocks(terrain) {
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x6b6b6b });
    for (let i = 0; i < 40; i++) {
      const x = (Math.random() - 0.5) * 160;
      const z = (Math.random() - 0.5) * 160;
      const h = terrain.getHeightAt(x, z);
      if (h < -0.3) continue;

      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.8, 0),
        rockMat,
      );
      rock.position.set(x, h + 0.2, z);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      rock.scale.y = 0.5 + Math.random() * 0.5;
      rock.castShadow = true;
      this.group.add(rock);
    }
  }

  createGrass(terrain) {
    const grassMat = new THREE.MeshLambertMaterial({
      color: 0x4ade80,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 300; i++) {
      const x = (Math.random() - 0.5) * 160;
      const z = (Math.random() - 0.5) * 160;
      const h = terrain.getHeightAt(x, z);
      if (h < 0) continue;

      const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.6), grassMat);
      blade.position.set(x, h + 0.3, z);
      blade.rotation.y = Math.random() * Math.PI;
      this.group.add(blade);
    }
  }

  createFlowers(terrain) {
    const colors = [0xff6b9d, 0xffd93d, 0xc084fc, 0x60a5fa, 0xfb923c];
    for (let i = 0; i < 80; i++) {
      const x = (Math.random() - 0.5) * 120;
      const z = (Math.random() - 0.5) * 120;
      const h = terrain.getHeightAt(x, z);
      if (h < 0.5) continue;

      const flower = new THREE.Group();
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.4, 4),
        new THREE.MeshLambertMaterial({ color: 0x22c55e }),
      );
      stem.position.y = 0.2;
      flower.add(stem);

      const petal = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        new THREE.MeshLambertMaterial({ color: colors[i % colors.length] }),
      );
      petal.position.y = 0.45;
      flower.add(petal);

      flower.position.set(x, h, z);
      this.group.add(flower);
    }
  }
}

export class River {
  constructor() {
    this.group = new THREE.Group();
    this.time = 0;

    const waterGeo = new THREE.PlaneGeometry(10, 180, 32, 64);
    waterGeo.rotateX(-Math.PI / 2);

    this.waterMat = new THREE.MeshPhongMaterial({
      color: 0x1e90ff,
      transparent: true,
      opacity: 0.75,
      shininess: 100,
      specular: 0x4488ff,
    });

    this.water = new THREE.Mesh(waterGeo, this.waterMat);
    this.water.position.set(-2, -0.3, 0);
    this.group.add(this.water);

    this.createBridge();
    this.createWaterfalls();
  }

  createBridge() {
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x8b6914 });
    const bridge = new THREE.Group();

    for (let i = 0; i < 8; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 0.8), woodMat);
      plank.position.set(-2, 0.5, -14 + i * 4);
      plank.castShadow = true;
      bridge.add(plank);
    }

    [-1.5, 1.5].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 30), woodMat);
      rail.position.set(-2 + x, 1.0, 0);
      bridge.add(rail);
    });

  [-1.2, 1.2].forEach((x) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 6), woodMat);
      post.position.set(-2 + x, 0.6, -14);
      bridge.add(post);
      const post2 = post.clone();
      post2.position.z = 14;
      bridge.add(post2);
    });

    this.group.add(bridge);
  }

  createWaterfalls() {
    const fallMat = new THREE.MeshPhongMaterial({
      color: 0x88ccff,
      transparent: true,
      opacity: 0.6,
    });
    [-45, 45].forEach((z) => {
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(8, 3, 1, 4), fallMat);
      fall.position.set(-2, 1, z);
      fall.rotation.x = -0.3;
      this.group.add(fall);
    });
  }

  update(delta) {
    this.time += delta;
    this.water.position.y = -0.3 + Math.sin(this.time * 2) * 0.05;
    this.waterMat.opacity = 0.7 + Math.sin(this.time * 1.5) * 0.05;
  }
}

export class Cave {
  constructor() {
    this.group = new THREE.Group();
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x4a4a5a });

    const arch = new THREE.Group();
    const left = new THREE.Mesh(new THREE.BoxGeometry(3, 5, 3), rockMat);
    left.position.set(-3, 2.5, 0);
    left.castShadow = true;
    arch.add(left);

    const right = new THREE.Mesh(new THREE.BoxGeometry(3, 5, 3), rockMat);
    right.position.set(3, 2.5, 0);
    right.castShadow = true;
    arch.add(right);

    const top = new THREE.Mesh(new THREE.BoxGeometry(9, 2, 3), rockMat);
    top.position.set(0, 5.5, 0);
    arch.add(top);

    const back = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), rockMat);
    back.position.set(0, 2, -5);
    arch.add(back);

    arch.position.set(35, -1, -25);
    this.group.add(arch);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.3,
    });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 16), glowMat);
    glow.position.set(35, 2, -28);
    this.group.add(glow);
    this.glow = glow;

    const crystals = [];
    const crystalColors = [0xa855f7, 0x06b6d4, 0xec4899];
    for (let i = 0; i < 8; i++) {
      const crystal = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.8 + Math.random() * 0.6, 4),
        new THREE.MeshPhongMaterial({
          color: crystalColors[i % 3],
          emissive: crystalColors[i % 3],
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.8,
        }),
      );
      crystal.position.set(
        33 + Math.random() * 4,
        Math.random() * 2,
        -27 - Math.random() * 3,
      );
      crystal.rotation.set(Math.random(), Math.random(), Math.random());
      this.group.add(crystal);
      crystals.push(crystal);
    }
    this.crystals = crystals;
  }

  update(time) {
    this.glow.material.opacity = 0.2 + Math.sin(time * 2) * 0.1;
    this.crystals.forEach((c, i) => {
      c.rotation.y = time * 0.5 + i;
      c.material.emissiveIntensity = 0.2 + Math.sin(time * 3 + i) * 0.15;
    });
  }
}

export class Campfire {
  constructor(position) {
    this.group = new THREE.Group();
    this.position3 = new THREE.Vector3(position.x, 0, position.z);

    const logMat = new THREE.MeshLambertMaterial({ color: 0x5c3d2e });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 6), logMat);
      log.position.y = 0.1;
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 4) * Math.PI;
      this.group.add(log);
    }

    const fireLight = new THREE.PointLight(0xff6b35, 2, 15);
    fireLight.position.y = 0.8;
    this.group.add(fireLight);
    this.fireLight = fireLight;

    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff4500,
      transparent: true,
      opacity: 0.8,
    });
    this.flames = [];
    for (let i = 0; i < 5; i++) {
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.15 + Math.random() * 0.1, 0.5 + Math.random() * 0.3, 5),
        flameMat.clone(),
      );
      flame.position.set(
        (Math.random() - 0.5) * 0.3,
        0.3 + Math.random() * 0.2,
        (Math.random() - 0.5) * 0.3,
      );
      this.group.add(flame);
      this.flames.push(flame);
    }

    this.group.position.copy(this.position3);
  }

  update(time) {
    this.fireLight.intensity = 1.5 + Math.sin(time * 8) * 0.5;
    this.flames.forEach((f, i) => {
      f.scale.y = 0.8 + Math.sin(time * 10 + i * 2) * 0.3;
      f.position.y = 0.3 + Math.sin(time * 8 + i) * 0.05;
      f.material.opacity = 0.6 + Math.sin(time * 12 + i) * 0.2;
    });
  }
}

export class CrystalGrove {
  constructor(position) {
    this.group = new THREE.Group();
    this.crystals = [];
    const colors = [0xa855f7, 0x06b6d4, 0xec4899, 0x22c55e];

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const r = 2 + Math.random() * 3;
      const crystal = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 1 + Math.random(), 4),
        new THREE.MeshPhongMaterial({
          color: colors[i % 4],
          emissive: colors[i % 4],
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.85,
        }),
      );
      crystal.position.set(Math.cos(angle) * r, 0.5, Math.sin(angle) * r);
      this.group.add(crystal);
      this.crystals.push(crystal);
    }

    const light = new THREE.PointLight(0xa855f7, 1, 12);
    light.position.y = 3;
    this.group.add(light);
    this.light = light;

    this.group.position.set(position.x, 0, position.z);
  }

  update(time) {
    this.crystals.forEach((c, i) => {
      c.rotation.y = time * 0.3 + i * 0.5;
      c.material.emissiveIntensity = 0.3 + Math.sin(time * 2 + i) * 0.2;
    });
    this.light.intensity = 0.8 + Math.sin(time * 1.5) * 0.3;
  }
}

export class DinoNest {
  constructor(position) {
    this.group = new THREE.Group();

    const nestMat = new THREE.MeshLambertMaterial({ color: 0x8b6914 });
    const nest = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.4, 8, 16), nestMat);
    nest.rotation.x = Math.PI / 2;
    nest.position.y = 0.2;
    this.group.add(nest);

    const eggColors = [0xfef3c7, 0xe0f2fe, 0xfce7f3];
    for (let i = 0; i < 3; i++) {
      const egg = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 8, 8),
        new THREE.MeshPhongMaterial({ color: eggColors[i] }),
      );
      egg.scale.set(0.8, 1, 0.8);
      egg.position.set(
        Math.cos(i * 2) * 0.5,
        0.5,
        Math.sin(i * 2) * 0.5,
      );
      this.group.add(egg);
    }

    this.group.position.set(position.x, 0, position.z);
  }
}

export class Fireflies {
  constructor(count = 60) {
    this.group = new THREE.Group();
    this.particles = [];

    const geo = new THREE.SphereGeometry(0.06, 4, 4);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffd93d,
        transparent: true,
        opacity: 0.8,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 100,
        1 + Math.random() * 4,
        (Math.random() - 0.5) * 100,
      );
      this.group.add(mesh);
      this.particles.push({
        mesh,
        speed: 0.3 + Math.random() * 0.5,
        offset: Math.random() * Math.PI * 2,
        baseY: mesh.position.y,
        range: 2 + Math.random() * 3,
      });
    }
  }

  update(time) {
    this.particles.forEach((p) => {
      p.mesh.position.x += Math.sin(time * p.speed + p.offset) * 0.01;
      p.mesh.position.z += Math.cos(time * p.speed + p.offset) * 0.01;
      p.mesh.position.y = p.baseY + Math.sin(time * 2 + p.offset) * 0.5;
      p.mesh.material.opacity = 0.3 + Math.sin(time * 4 + p.offset) * 0.5;
    });
  }
}

export class Sky {
  constructor(scene) {
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 40, 120);

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    sunLight.position.set(50, 80, 30);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 200;
    sunLight.shadow.camera.left = -60;
    sunLight.shadow.camera.right = 60;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -60;
    scene.add(sunLight);

    const ambient = new THREE.AmbientLight(0x8ecae6, 0.5);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x87ceeb, 0x3d5a3d, 0.4);
    scene.add(hemi);

    this.createClouds(scene);
  }

  createClouds(scene) {
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.7,
    });
    this.clouds = [];
    for (let i = 0; i < 12; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(2 + Math.random() * 2, 8, 8),
          cloudMat,
        );
        puff.position.set(j * 2, Math.random() * 0.5, Math.random() * 1.5);
        cloud.add(puff);
      }
      cloud.position.set(
        (Math.random() - 0.5) * 150,
        25 + Math.random() * 10,
        (Math.random() - 0.5) * 150,
      );
      scene.add(cloud);
      this.clouds.push({ cloud, speed: 0.5 + Math.random() * 1 });
    }
  }

  update(time) {
    this.clouds.forEach((c) => {
      c.cloud.position.x += c.speed * 0.01;
      if (c.cloud.position.x > 80) c.cloud.position.x = -80;
    });
  }
}
