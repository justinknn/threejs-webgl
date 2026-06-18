import gsap from 'gsap';

export class UIManager {
  constructor() {
    this.loadingScreen = document.getElementById('loading-screen');
    this.startScreen = document.getElementById('start-screen');
    this.hud = document.getElementById('hud');
    this.panelOverlay = document.getElementById('panel-overlay');
    this.panel = document.getElementById('panel');
    this.panelTitle = document.getElementById('panel-title');
    this.panelContent = document.getElementById('panel-content');
    this.panelIcon = document.getElementById('panel-icon');
    this.panelClose = document.getElementById('panel-close');
    this.poiIndicator = document.getElementById('poi-indicator');
    this.poiName = document.getElementById('poi-name');
    this.dialogBox = document.getElementById('dialog-box');
    this.dialogName = document.getElementById('dialog-name');
    this.dialogText = document.getElementById('dialog-text');
    this.dialogOptions = document.getElementById('dialog-options');
    this.dialogAvatar = document.getElementById('dialog-avatar');
    this.compassDir = document.getElementById('compass-dir');
    this.startBtn = document.getElementById('start-btn');

    this.isPanelOpen = false;
    this.isDialogOpen = false;
    this.onStart = null;
    this.onDialogOption = null;

    this.panelClose.addEventListener('click', () => this.closePanel());
    this.panelOverlay.addEventListener('click', (e) => {
      if (e.target === this.panelOverlay) this.closePanel();
    });
    this.startBtn.addEventListener('click', () => {
      if (this.onStart) this.onStart();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (this.isPanelOpen) this.closePanel();
        if (this.isDialogOpen) this.closeDialog();
      }
    });
  }

  setLoadingProgress(progress) {
    const fill = this.loadingScreen.querySelector('.loader-fill');
    if (fill) fill.style.width = `${progress * 100}%`;
  }

  hideLoading() {
    gsap.to(this.loadingScreen, {
      opacity: 0,
      duration: 0.8,
      onComplete: () => {
        this.loadingScreen.classList.add('hidden');
        this.showStartScreen();
      },
    });
  }

  showStartScreen() {
    this.startScreen.classList.remove('hidden');
    gsap.from('.start-content', { y: 30, opacity: 0, duration: 0.8, ease: 'power2.out' });
  }

  startGame() {
    gsap.to(this.startScreen, {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        this.startScreen.classList.add('hidden');
        this.hud.classList.remove('hidden');
        gsap.from('#hud > *', { opacity: 0, y: 10, duration: 0.5, stagger: 0.1 });
      },
    });
  }

  showPOIIndicator(name) {
    this.poiIndicator.classList.remove('hidden');
    this.poiName.textContent = name;
  }

  hidePOIIndicator() {
    this.poiIndicator.classList.add('hidden');
  }

  openPanel(poiData) {
    this.isPanelOpen = true;
    this.panelIcon.textContent = poiData.icon;
    this.panelTitle.textContent = poiData.title;
    this.panelContent.innerHTML = poiData.content;
    this.panelOverlay.classList.remove('hidden');

    gsap.fromTo(
      this.panel,
      { scale: 0.8, opacity: 0, y: 20 },
      { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.4)' },
    );

    this.panelContent.querySelectorAll('.skill-bar .bar > div').forEach((bar, i) => {
      const width = bar.style.width;
      bar.style.width = '0%';
      gsap.to(bar, { width, duration: 1, delay: 0.3 + i * 0.1, ease: 'power2.out' });
    });
  }

  closePanel() {
    gsap.to(this.panel, {
      scale: 0.9,
      opacity: 0,
      duration: 0.25,
      onComplete: () => {
        this.panelOverlay.classList.add('hidden');
        this.isPanelOpen = false;
      },
    });
  }

  openDialog(npcData, dialog) {
    this.isDialogOpen = true;
    this.dialogAvatar.textContent = npcData.emoji;
    this.dialogName.textContent = npcData.name;
    this.dialogText.textContent = dialog.text;
    this.dialogBox.classList.remove('hidden');

    this.dialogOptions.innerHTML = '';
    dialog.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'dialog-option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        if (this.onDialogOption) this.onDialogOption(i);
      });
      this.dialogOptions.appendChild(btn);
    });

    gsap.from(this.dialogBox, { y: 20, opacity: 0, duration: 0.3 });
  }

  updateDialog(dialog) {
    this.dialogText.textContent = dialog.text;
    this.dialogOptions.innerHTML = '';
    dialog.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'dialog-option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        if (this.onDialogOption) this.onDialogOption(i);
      });
      this.dialogOptions.appendChild(btn);
    });
    gsap.from(this.dialogText, { opacity: 0, y: 5, duration: 0.2 });
  }

  closeDialog() {
    gsap.to(this.dialogBox, {
      opacity: 0,
      y: 10,
      duration: 0.2,
      onComplete: () => {
        this.dialogBox.classList.add('hidden');
        this.isDialogOpen = false;
      },
    });
  }

  updateCompass(angle) {
    const dirs = ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE'];
    const normalized = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const index = Math.round(normalized / (Math.PI / 4)) % 8;
    this.compassDir.textContent = dirs[index];
  }

  isUIBlocking() {
    return this.isPanelOpen || this.isDialogOpen;
  }
}

export class Minimap {
  constructor(canvas, pois, npcs) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.pois = pois;
    this.npcs = npcs;
    this.worldSize = 180;
  }

  render(playerPos, playerAngle) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const scale = w / this.worldSize;

    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(20, 40, 20, 0.85)';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(30, 144, 255, 0.4)';
    ctx.fillRect(w / 2 - 3, 0, 6, h);

    this.pois.forEach((poi) => {
      const x = w / 2 + poi.data.position.x * scale;
      const y = h / 2 + poi.data.position.z * scale;
      ctx.fillStyle = `#${poi.data.color.toString(16).padStart(6, '0')}`;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    this.npcs.forEach((npc) => {
      const x = w / 2 + npc.mesh.position.x * scale;
      const y = h / 2 + npc.mesh.position.z * scale;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    const px = w / 2 + playerPos.x * scale;
    const py = h / 2 + playerPos.z * scale;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerAngle);
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-4, 4);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
