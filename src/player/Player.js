import * as THREE from 'three';
import { createDinoCharacter, animateDinoWalk } from '../characters/DinoCharacter.js';
import { getTerrainHeight, isWalkable } from '../utils/noise.js';

export class Player {
  constructor(terrain) {
    this.terrain = terrain;
    this.mesh = createDinoCharacter({ isPlayer: true, scale: 1 });
    this.mesh.position.set(-15, 0, -5);
    this.speed = 8;
    this.sprintMultiplier = 1.6;
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.isMoving = false;
    this.rotationSpeed = 12;

    this.updateHeight();
  }

  updateHeight() {
    const h = this.terrain.getHeightAt(this.mesh.position.x, this.mesh.position.z);
    this.mesh.position.y = h;
  }

  move(input, cameraAngle, delta, sprint = false) {
    const { forward, right } = input;
    if (forward === 0 && right === 0) {
      this.isMoving = false;
      this.mesh.userData.isWalking = false;
      return;
    }

    this.isMoving = true;
    this.mesh.userData.isWalking = true;

    this.direction.set(right, 0, -forward).normalize();
    this.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraAngle);

    const speed = this.speed * (sprint ? this.sprintMultiplier : 1);
    const moveX = this.direction.x * speed * delta;
    const moveZ = this.direction.z * speed * delta;

    const newX = this.mesh.position.x + moveX;
    const newZ = this.mesh.position.z + moveZ;

    const bounds = 90;
    if (Math.abs(newX) > bounds || Math.abs(newZ) > bounds) return;
    if (!isWalkable(newX, newZ)) return;

    this.mesh.position.x = newX;
    this.mesh.position.z = newZ;
    this.updateHeight();

    const targetAngle = Math.atan2(this.direction.x, this.direction.z);
    let currentAngle = this.mesh.rotation.y;
    let diff = targetAngle - currentAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.mesh.rotation.y += diff * Math.min(1, this.rotationSpeed * delta);

    animateDinoWalk(this.mesh, speed, delta);
  }

  getPosition() {
    return this.mesh.position;
  }
}

export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.target = new THREE.Vector3();
    this.offset = new THREE.Vector3(0, 6, 10);
    this.angle = 0;
    this.pitch = 0.3;
    this.minPitch = 0.1;
    this.maxPitch = 1.2;
    this.isDragging = false;
    this.prevMouse = { x: 0, y: 0 };
    this.smoothness = 5;

    this.setupMouse();
  }

  setupMouse() {
    this.domElement.addEventListener('mousedown', (e) => {
      if (e.button === 2 || e.button === 0) {
        this.isDragging = true;
        this.prevMouse = { x: e.clientX, y: e.clientY };
      }
    });
    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.prevMouse.x;
      const dy = e.clientY - this.prevMouse.y;
      this.angle -= dx * 0.005;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.003, this.minPitch, this.maxPitch);
      this.prevMouse = { x: e.clientX, y: e.clientY };
    });
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  update(playerPos, delta) {
    const distance = this.offset.length();
    const camX = playerPos.x + Math.sin(this.angle) * distance * Math.cos(this.pitch);
    const camY = playerPos.y + distance * Math.sin(this.pitch) + 3;
    const camZ = playerPos.z + Math.cos(this.angle) * distance * Math.cos(this.pitch);

    this.target.set(camX, camY, camZ);
    this.camera.position.lerp(this.target, 1 - Math.exp(-this.smoothness * delta));
    this.camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);
  }

  getAngle() {
    return this.angle;
  }
}

export class InputManager {
  constructor() {
    this.keys = {};
    this.interactPressed = false;
    this.interactJustPressed = false;

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyE') this.interactJustPressed = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  getMovement() {
    let forward = 0;
    let right = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) forward = 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) forward = -1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) right = -1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) right = 1;
    return { forward, right };
  }

  isSprinting() {
    return this.keys['ShiftLeft'] || this.keys['ShiftRight'];
  }

  consumeInteract() {
    const pressed = this.interactJustPressed;
    this.interactJustPressed = false;
    return pressed;
  }

  endFrame() {
    this.interactJustPressed = false;
  }
}
