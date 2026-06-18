import * as THREE from 'three';
import {
  Terrain,
  Forest,
  River,
  Cave,
  Campfire,
  CrystalGrove,
  DinoNest,
  Fireflies,
  Sky,
} from './world/Environment.js';
import { Player, CameraController, InputManager } from './player/Player.js';
import { POIManager } from './systems/POIManager.js';
import { NPCManager } from './systems/NPCManager.js';
import { UIManager, Minimap } from './ui/UIManager.js';
import { POI_DATA } from './data/content.js';

class DinoValley {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.clock = new THREE.Clock();
    this.isRunning = false;
    this.time = 0;

    this.initRenderer();
    this.initScene();
    this.initWorld();
    this.initPlayer();
    this.initSystems();
    this.initUI();
    this.setupResize();

    this.simulateLoading();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200,
    );
    this.camera.position.set(0, 10, 15);
    this.sky = new Sky(this.scene);
  }

  initWorld() {
    this.terrain = new Terrain();
    this.scene.add(this.terrain.group);

    this.forest = new Forest(this.terrain);
    this.scene.add(this.forest.group);

    this.river = new River();
    this.scene.add(this.river.group);

    this.cave = new Cave();
    this.scene.add(this.cave.group);

    const aboutPoi = POI_DATA.find((p) => p.id === 'about');
    const expPoi = POI_DATA.find((p) => p.id === 'experience');
    const contactPoi = POI_DATA.find((p) => p.id === 'contact');

    this.campfire = new Campfire(aboutPoi.position);
    this.campfire.group.position.y = this.terrain.getHeightAt(aboutPoi.position.x, aboutPoi.position.z);
    this.scene.add(this.campfire.group);

    this.crystalGrove = new CrystalGrove(expPoi.position);
    this.crystalGrove.group.position.y = this.terrain.getHeightAt(expPoi.position.x, expPoi.position.z);
    this.scene.add(this.crystalGrove.group);

    this.dinoNest = new DinoNest(contactPoi.position);
    this.dinoNest.group.position.y = this.terrain.getHeightAt(contactPoi.position.x, contactPoi.position.z);
    this.scene.add(this.dinoNest.group);

    this.fireflies = new Fireflies(80);
    this.scene.add(this.fireflies.group);
  }

  initPlayer() {
    this.player = new Player(this.terrain);
    this.scene.add(this.player.mesh);
    this.input = new InputManager();
    this.cameraController = new CameraController(this.camera, this.canvas);
  }

  initSystems() {
    this.poiManager = new POIManager(this.scene, this.terrain);
    this.npcManager = new NPCManager(this.scene);
  }

  initUI() {
    this.ui = new UIManager();
    this.minimap = new Minimap(
      document.getElementById('minimap-canvas'),
      this.poiManager.pois,
      this.npcManager.npcs,
    );

    this.ui.onStart = () => {
      this.isRunning = true;
      this.ui.startGame();
      this.canvas.requestPointerLock?.();
    };

    this.activeNPC = null;
    this.ui.onDialogOption = (optionIndex) => {
      if (!this.activeNPC) return;
      const result = this.npcManager.advanceDialog(this.activeNPC, optionIndex);
      if (result?.end) {
        this.ui.closeDialog();
        this.activeNPC = null;
      } else if (result?.dialog) {
        this.ui.updateDialog(result.dialog);
      }
    };
  }

  simulateLoading() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 0.05 + Math.random() * 0.1;
      this.ui.setLoadingProgress(Math.min(progress, 1));
      if (progress >= 1) {
        clearInterval(interval);
        setTimeout(() => this.ui.hideLoading(), 300);
      }
    }, 100);
  }

  setupResize() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  handleInteraction() {
    if (!this.input.consumeInteract()) return;
    if (this.ui.isUIBlocking()) return;

    const poiData = this.poiManager.interact();
    if (poiData) {
      this.ui.openPanel(poiData);
      return;
    }

    const dialogResult = this.npcManager.interact();
    if (dialogResult) {
      this.activeNPC = dialogResult.npc;
      this.ui.openDialog(dialogResult.npc.data, dialogResult.dialog);
    }
  }

  update(delta) {
    if (!this.isRunning) return;

    this.time += delta;

    if (!this.ui.isUIBlocking()) {
      const movement = this.input.getMovement();
      const sprint = this.input.isSprinting();
      this.player.move(movement, this.cameraController.getAngle(), delta, sprint);
      this.handleInteraction();
    }

    const playerPos = this.player.getPosition();
    this.cameraController.update(playerPos, delta);

    this.river.update(delta);
    this.cave.update(this.time);
    this.campfire.update(this.time);
    this.crystalGrove.update(this.time);
    this.fireflies.update(this.time);
    this.sky.update(this.time);

    const nearestPOI = this.poiManager.update(playerPos, this.time);
    if (nearestPOI && !this.ui.isUIBlocking()) {
      this.ui.showPOIIndicator(nearestPOI.data.name);
    } else {
      this.ui.hidePOIIndicator();
    }

    this.npcManager.update(playerPos, delta, this.time);

    this.ui.updateCompass(this.cameraController.getAngle());
    this.minimap.render(playerPos, this.player.mesh.rotation.y);

    this.input.endFrame();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.update(delta);
    this.renderer.render(this.scene, this.camera);
  }

  start() {
    this.animate();
  }
}

const app = new DinoValley();
app.start();
