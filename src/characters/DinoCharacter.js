import * as THREE from 'three';

const DINO_COLORS = {
  body: 0x4ade80,
  belly: 0xbbf7d0,
  eye: 0x1a1a2e,
  pupil: 0xffffff,
};

export function createDinoCharacter(options = {}) {
  const {
    color = DINO_COLORS.body,
    bellyColor = DINO_COLORS.belly,
    scale = 1,
    isPlayer = false,
  } = options;

  const group = new THREE.Group();
  group.name = 'dino';

  const mat = new THREE.MeshLambertMaterial({ color });
  const bellyMat = new THREE.MeshLambertMaterial({ color: bellyColor });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x2d6a4f });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.6), mat);
  body.position.y = 1.2;
  body.castShadow = true;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 1.2), bellyMat);
  belly.position.set(0, 0.9, 0.1);
  group.add(belly);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 1.0), mat);
  head.position.set(0, 1.8, 0.6);
  head.name = 'head';
  head.castShadow = true;
  group.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.6), mat);
  snout.position.set(0, 1.6, 1.2);
  group.add(snout);

  const eyeGeo = new THREE.SphereGeometry(0.12, 8, 8);
  const eyeMat = new THREE.MeshLambertMaterial({ color: DINO_COLORS.eye });
  const pupilMat = new THREE.MeshLambertMaterial({ color: DINO_COLORS.pupil });

  [-0.25, 0.25].forEach((x) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(x, 1.95, 1.0);
    group.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), pupilMat);
    pupil.position.set(x, 1.95, 1.1);
    group.add(pupil);
  });

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 6), mat);
  tail.position.set(0, 1.0, -1.2);
  tail.rotation.x = -Math.PI / 4;
  tail.name = 'tail';
  group.add(tail);

  const legGeo = new THREE.BoxGeometry(0.35, 0.7, 0.4);
  const legPositions = [
    [-0.4, 0.35, 0.5],
    [0.4, 0.35, 0.5],
    [-0.4, 0.35, -0.4],
    [0.4, 0.35, -0.4],
  ];
  const legs = [];
  legPositions.forEach((pos, i) => {
    const leg = new THREE.Mesh(legGeo, darkMat);
    leg.position.set(...pos);
    leg.name = `leg${i}`;
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });

  if (isPlayer) {
    const backSpikes = [];
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), darkMat);
      spike.position.set(0, 1.6 + i * 0.05, -0.3 - i * 0.25);
      group.add(spike);
      backSpikes.push(spike);
    }
    group.userData.backSpikes = backSpikes;
  }

  group.scale.setScalar(scale);
  group.userData.legs = legs;
  group.userData.body = body;
  group.userData.head = head;
  group.userData.tail = tail;
  group.userData.walkPhase = 0;
  group.userData.isWalking = false;

  return group;
}

export function animateDinoWalk(dino, speed, delta) {
  if (!dino.userData.isWalking || speed < 0.1) {
    dino.userData.legs.forEach((leg, i) => {
      leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, 0.1);
    });
    if (dino.userData.tail) {
      dino.userData.tail.rotation.z = THREE.MathUtils.lerp(dino.userData.tail.rotation.z, 0, 0.05);
    }
    return;
  }

  dino.userData.walkPhase += delta * speed * 8;
  const phase = dino.userData.walkPhase;

  dino.userData.legs.forEach((leg, i) => {
    const offset = i < 2 ? 0 : Math.PI;
    leg.rotation.x = Math.sin(phase + offset) * 0.5;
  });

  if (dino.userData.tail) {
    dino.userData.tail.rotation.z = Math.sin(phase * 0.5) * 0.15;
  }

  if (dino.userData.body) {
    dino.userData.body.position.y = 1.2 + Math.abs(Math.sin(phase * 2)) * 0.05;
  }
}

export function createSpikeDino(color = 0xf87171, scale = 1) {
  const group = createDinoCharacter({ color, bellyColor: 0xfecaca, scale });
  for (let i = 0; i < 6; i++) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.5, 4),
      new THREE.MeshLambertMaterial({ color: 0xdc2626 }),
    );
    spike.position.set(0, 1.5 + (i % 2) * 0.1, -0.2 - i * 0.2);
    group.add(spike);
  }
  return group;
}

export function createTriDino(color = 0xfbbf24, scale = 0.9) {
  const group = createDinoCharacter({ color, bellyColor: 0xfef3c7, scale });
  const frill = new THREE.Mesh(
    new THREE.ConeGeometry(0.8, 0.3, 3),
    new THREE.MeshLambertMaterial({ color: 0xf59e0b }),
  );
  frill.position.set(0, 2.0, -0.2);
  frill.rotation.x = -Math.PI / 2;
  group.add(frill);
  return group;
}
