import * as THREE from 'three';
import { POI_DATA } from '../data/content.js';

export class POIManager {
  constructor(scene, terrain) {
    this.scene = scene;
    this.terrain = terrain;
    this.pois = [];
    this.nearestPOI = null;
    this.activePOI = null;

    POI_DATA.forEach((data) => {
      const poi = this.createPOIMarker(data);
      this.pois.push(poi);
      scene.add(poi.group);
    });
  }

  createPOIMarker(data) {
    const group = new THREE.Group();
    const h = this.terrain.getHeightAt(data.position.x, data.position.z);
    group.position.set(data.position.x, h, data.position.z);

    const ringGeo = new THREE.RingGeometry(1.5, 2, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: data.color,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.1;
    group.add(ring);

    const beamGeo = new THREE.CylinderGeometry(0.05, 0.05, 6, 8);
    const beamMat = new THREE.MeshBasicMaterial({
      color: data.color,
      transparent: true,
      opacity: 0.3,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 3;
    group.add(beam);

    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 64;
    iconCanvas.height = 64;
    const ctx = iconCanvas.getContext('2d');
    ctx.font = '40px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.icon, 32, 32);

    const iconTex = new THREE.CanvasTexture(iconCanvas);
    const iconMat = new THREE.SpriteMaterial({ map: iconTex, transparent: true });
    const icon = new THREE.Sprite(iconMat);
    icon.position.y = 5;
    icon.scale.set(2, 2, 1);
    group.add(icon);

    const pointLight = new THREE.PointLight(data.color, 0.8, 10);
    pointLight.position.y = 2;
    group.add(pointLight);

  if (data.id === 'about') {
      this.createCampfireDecor(group);
    } else if (data.id === 'contact') {
      this.createNestDecor(group);
    }

    return {
      data,
      group,
      ring,
      beam,
      icon,
      light: pointLight,
      activated: false,
    };
  }

  createCampfireDecor(group) {
    const logMat = new THREE.MeshLambertMaterial({ color: 0x5c3d2e });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.8, 6), logMat);
      log.position.y = 0.08;
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 4) * Math.PI;
      group.add(log);
    }
  }

  createNestDecor(group) {
    const nestMat = new THREE.MeshLambertMaterial({ color: 0x8b6914 });
    const nest = new THREE.Mesh(new THREE.TorusGeometry(1, 0.3, 8, 16), nestMat);
    nest.rotation.x = Math.PI / 2;
    nest.position.y = 0.15;
    group.add(nest);
  }

  update(playerPos, time) {
    let nearest = null;
    let nearestDist = Infinity;

    this.pois.forEach((poi) => {
      const dist = playerPos.distanceTo(poi.group.position);
      poi.ring.material.opacity = 0.3 + Math.sin(time * 3) * 0.15;
      poi.beam.rotation.y = time * 0.5;
      poi.icon.position.y = 4.5 + Math.sin(time * 2) * 0.3;
      poi.light.intensity = 0.5 + Math.sin(time * 2) * 0.3;

      if (dist < poi.data.radius && dist < nearestDist) {
        nearest = poi;
        nearestDist = dist;
      }
    });

    this.nearestPOI = nearest;
    return nearest;
  }

  getNearestPOI() {
    return this.nearestPOI;
  }

  interact() {
    if (this.nearestPOI) {
      this.activePOI = this.nearestPOI;
      return this.nearestPOI.data;
    }
    return null;
  }
}
