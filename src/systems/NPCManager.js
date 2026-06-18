import * as THREE from 'three';
import {
  createDinoCharacter,
  createSpikeDino,
  createTriDino,
  animateDinoWalk,
} from '../characters/DinoCharacter.js';
import { NPC_DATA } from '../data/content.js';
import { getTerrainHeight } from '../utils/noise.js';

export class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
    this.nearestNPC = null;

    NPC_DATA.forEach((data) => {
      const npc = this.createNPC(data);
      this.npcs.push(npc);
      scene.add(npc.mesh);
    });
  }

  createNPC(data) {
    let mesh;
    if (data.id === 'spike') {
      mesh = createSpikeDino(data.color, data.scale);
    } else if (data.id === 'tri') {
      mesh = createTriDino(data.color, data.scale);
    } else {
      mesh = createDinoCharacter({ color: data.color, scale: data.scale });
    }

    mesh.position.set(data.position.x, 0, data.position.z);
    mesh.position.y = getTerrainHeight(data.position.x, data.position.z);

    const bubble = this.createSpeechBubble();
    mesh.add(bubble);
    bubble.visible = false;

    return {
      data,
      mesh,
      bubble,
      patrolIndex: 0,
      patrolTarget: data.patrol[0],
      waitTimer: 0,
      dialogIndex: 0,
      isInDialog: false,
    };
  }

  createSpeechBubble() {
    const group = new THREE.Group();
    group.position.y = 3.5;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.roundRect(10, 10, 236, 44, 12);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('...', 128, 38);

    const tex = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true }),
    );
    sprite.scale.set(3, 0.75, 1);
    group.add(sprite);

    return group;
  }

  update(playerPos, delta, time) {
    let nearest = null;
    let nearestDist = Infinity;

    this.npcs.forEach((npc) => {
      if (!npc.isInDialog) {
        this.patrol(npc, delta);
      }

      const dist = playerPos.distanceTo(npc.mesh.position);
      if (dist < 4 && dist < nearestDist) {
        nearest = npc;
        nearestDist = dist;
      }

      npc.bubble.visible = dist < 6 && !npc.isInDialog;
      if (npc.bubble.visible) {
        npc.bubble.position.y = 3.5 + Math.sin(time * 3) * 0.1;
      }
    });

    this.nearestNPC = nearest;
    return nearest;
  }

  patrol(npc, delta) {
    const target = npc.patrolTarget;
    const pos = npc.mesh.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.5) {
      npc.waitTimer += delta;
      npc.mesh.userData.isWalking = false;
      if (npc.waitTimer > 2) {
        npc.waitTimer = 0;
        npc.patrolIndex = (npc.patrolIndex + 1) % npc.data.patrol.length;
        npc.patrolTarget = npc.data.patrol[npc.patrolIndex];
      }
      return;
    }

    const speed = 2;
    const moveX = (dx / dist) * speed * delta;
    const moveZ = (dz / dist) * speed * delta;
    pos.x += moveX;
    pos.z += moveZ;
    pos.y = getTerrainHeight(pos.x, pos.z);

    const angle = Math.atan2(dx, dz);
    npc.mesh.rotation.y = angle;
    npc.mesh.userData.isWalking = true;
    animateDinoWalk(npc.mesh, speed, delta);
  }

  interact() {
    if (this.nearestNPC) {
      this.nearestNPC.isInDialog = true;
      this.nearestNPC.dialogIndex = 0;
      return {
        npc: this.nearestNPC,
        dialog: this.nearestNPC.data.dialogs[0],
      };
    }
    return null;
  }

  advanceDialog(npc, optionIndex) {
    const dialog = npc.data.dialogs[npc.dialogIndex];
    const option = dialog.options[optionIndex];
    if (!option) return null;

    if (option.next === -1) {
      npc.isInDialog = false;
      npc.dialogIndex = 0;
      return { end: true };
    }

    npc.dialogIndex = option.next;
    return { dialog: npc.data.dialogs[option.next] };
  }

  getNearestNPC() {
    return this.nearestNPC;
  }
}
