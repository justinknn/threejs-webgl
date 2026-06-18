export const POI_DATA = [
  {
    id: 'about',
    name: 'Lagerfeuer',
    icon: '🔥',
    position: { x: -15, z: -10 },
    color: 0xff6b35,
    radius: 5,
    title: 'Über mich',
    content: `
      <p>Hallo! Ich bin ein leidenschaftlicher <strong>Full-Stack Developer</strong> und 3D-Enthusiast, der digitale Welten zum Leben erweckt.</p>
      <p>Mit über <strong>5 Jahren Erfahrung</strong> in Web-Entwicklung verbinde ich kreatives Design mit robuster Technik — von interaktiven 3D-Erlebnissen bis zu skalierbaren Cloud-Anwendungen.</p>
      <div class="skill-tags">
        <span>JavaScript</span><span>TypeScript</span><span>React</span>
        <span>Three.js</span><span>Node.js</span><span>WebGL</span>
      </div>
      <p class="panel-quote">„Code ist Poesie — und manchmal brüllt sie wie ein T-Rex."</p>
    `,
  },
  {
    id: 'projects',
    name: 'Projekt-Höhle',
    icon: '🏔️',
    position: { x: 35, z: -25 },
    color: 0x8b5cf6,
    radius: 6,
    title: 'Meine Projekte',
    content: `
      <div class="project-card">
        <h3>🌐 Nebula Dashboard</h3>
        <p>Real-time Analytics Dashboard mit WebGL-Visualisierungen und 60fps Performance.</p>
        <span class="tech">React · D3.js · WebSockets</span>
      </div>
      <div class="project-card">
        <h3>🎮 Pixel Quest</h3>
        <p>Multiplayer Browser-Game mit Three.js, Physik-Engine und P2P-Netzwerk.</p>
        <span class="tech">Three.js · Cannon.js · WebRTC</span>
      </div>
      <div class="project-card">
        <h3>🤖 AI Studio</h3>
        <p>ML-Pipeline-Visualisierer mit interaktiven Node-Graphen und Live-Training.</p>
        <span class="tech">Python · TensorFlow · React Flow</span>
      </div>
      <div class="project-card">
        <h3>📱 EcoTrack App</h3>
        <p>Nachhaltigkeits-Tracker mit AR-Features und Gamification-Elementen.</p>
        <span class="tech">React Native · ARKit · Firebase</span>
      </div>
    `,
  },
  {
    id: 'skills',
    name: 'Kristallbrücke',
    icon: '💎',
    position: { x: -2, z: 20 },
    color: 0x06b6d4,
    radius: 5,
    title: 'Skills & Technologien',
    content: `
      <div class="skills-grid">
        <div class="skill-category">
          <h4>Frontend</h4>
          <div class="skill-bar"><span>React / Next.js</span><div class="bar"><div style="width:95%"></div></div></div>
          <div class="skill-bar"><span>Three.js / WebGL</span><div class="bar"><div style="width:90%"></div></div></div>
          <div class="skill-bar"><span>TypeScript</span><div class="bar"><div style="width:92%"></div></div></div>
          <div class="skill-bar"><span>CSS / Animation</span><div class="bar"><div style="width:88%"></div></div></div>
        </div>
        <div class="skill-category">
          <h4>Backend</h4>
          <div class="skill-bar"><span>Node.js</span><div class="bar"><div style="width:90%"></div></div></div>
          <div class="skill-bar"><span>Python</span><div class="bar"><div style="width:85%"></div></div></div>
          <div class="skill-bar"><span>PostgreSQL</span><div class="bar"><div style="width:82%"></div></div></div>
          <div class="skill-bar"><span>Docker / K8s</span><div class="bar"><div style="width:78%"></div></div></div>
        </div>
        <div class="skill-category">
          <h4>3D & Creative</h4>
          <div class="skill-bar"><span>Blender</span><div class="bar"><div style="width:75%"></div></div></div>
          <div class="skill-bar"><span>GSAP</span><div class="bar"><div style="width:88%"></div></div></div>
          <div class="skill-bar"><span>Shader / GLSL</span><div class="bar"><div style="width:70%"></div></div></div>
        </div>
      </div>
    `,
  },
  {
    id: 'experience',
    name: 'Kristallhain',
    icon: '✨',
    position: { x: -30, z: 30 },
    color: 0xa855f7,
    radius: 5,
    title: 'Erfahrung',
    content: `
      <div class="timeline">
        <div class="timeline-item">
          <span class="year">2024 — heute</span>
          <h4>Senior Frontend Developer</h4>
          <p>TechVision GmbH — Leitung des 3D/WebGL Teams, Architektur interaktiver Produkte.</p>
        </div>
        <div class="timeline-item">
          <span class="year">2022 — 2024</span>
          <h4>Full-Stack Developer</h4>
          <p>DigitalCraft AG — Entwicklung von SaaS-Plattformen und Echtzeit-Dashboards.</p>
        </div>
        <div class="timeline-item">
          <span class="year">2020 — 2022</span>
          <h4>Junior Web Developer</h4>
          <p>StartUp Labs — React-Apps, API-Design und erste Three.js Experimente.</p>
        </div>
        <div class="timeline-item">
          <span class="year">2019</span>
          <h4>B.Sc. Informatik</h4>
          <p>Universität — Schwerpunkt Computergrafik & Mensch-Computer-Interaktion.</p>
        </div>
      </div>
    `,
  },
  {
    id: 'contact',
    name: 'Dino-Nest',
    icon: '🥚',
    position: { x: 20, z: 35 },
    color: 0x22c55e,
    radius: 5,
    title: 'Kontakt',
    content: `
      <p>Lust auf ein Projekt zusammen? Ich freue mich über jede Nachricht!</p>
      <div class="contact-links">
        <a href="mailto:hello@dinovalley.dev" class="contact-btn">📧 E-Mail senden</a>
        <a href="https://github.com" target="_blank" class="contact-btn">🐙 GitHub</a>
        <a href="https://linkedin.com" target="_blank" class="contact-btn">💼 LinkedIn</a>
        <a href="https://twitter.com" target="_blank" class="contact-btn">🐦 Twitter / X</a>
      </div>
      <p class="panel-quote">„Der beste Weg, die Zukunft vorherzusagen, ist, sie zu erschaffen."</p>
    `,
  },
];

export const NPC_DATA = [
  {
    id: 'rex',
    name: 'Rex',
    emoji: '🦖',
    color: 0x4ade80,
    position: { x: 10, z: -15 },
    patrol: [
      { x: 10, z: -15 },
      { x: 15, z: -10 },
      { x: 8, z: -5 },
      { x: 5, z: -12 },
    ],
    scale: 1.3,
    dialogs: [
      {
        text: 'Hey Kleiner! Willkommen im Dino Valley! Ich bin Rex, der Wächter dieses Waldes.',
        options: [
          { label: 'Was kann ich hier machen?', next: 1 },
          { label: 'Erzähl mir was über den Entwickler!', next: 2 },
        ],
      },
      {
        text: 'Erkunde die Welt! An besonderen Orten findest du Infos über den Entwickler — Höhle, Lagerfeuer, Kristalle und mehr. Drücke E zum Interagieren!',
        options: [{ label: 'Danke Rex!', next: -1 }],
      },
      {
        text: 'Der Entwickler hier? Ein Genie! Er baut 3D-Welten wie diese und liebt es, Code mit Kreativität zu verbinden. Schau in der Höhle vorbei!',
        options: [{ label: 'Cool, mach ich!', next: -1 }],
      },
    ],
  },
  {
    id: 'tri',
    name: 'Tri',
    emoji: '🦕',
    color: 0xfbbf24,
    position: { x: -25, z: 5 },
    patrol: [
      { x: -25, z: 5 },
      { x: -20, z: 10 },
      { x: -28, z: 15 },
      { x: -30, z: 8 },
    ],
    scale: 0.9,
    dialogs: [
      {
        text: 'Hiii! Ich bin Tri, die neugierigste Dino hier! 🌿',
        options: [
          { label: 'Was ist dein Lieblingsprojekt?', next: 1 },
          { label: 'Kennst du Tipps für die Steuerung?', next: 2 },
        ],
      },
      {
        text: 'Das Nebula Dashboard! Die WebGL-Visualisierungen sind so schön — wie ein Sternenhimmel! ✨',
        options: [{ label: 'Klingt toll!', next: -1 }],
      },
      {
        text: 'Benutze WASD zum Laufen, Shift zum Sprinten, und bewege die Maus für die Kamera. Die Minimap unten rechts zeigt dir alle Orte!',
        options: [{ label: 'Super, danke!', next: -1 }],
      },
    ],
  },
  {
    id: 'spike',
    name: 'Spike',
    emoji: '🦔',
    color: 0xf87171,
    position: { x: 5, z: 25 },
    patrol: [
      { x: 5, z: 25 },
      { x: 10, z: 30 },
      { x: 0, z: 32 },
      { x: -3, z: 28 },
    ],
    scale: 1.1,
    dialogs: [
      {
        text: 'Grrr... Ich bin Spike. Nicht anfassen! ...okay, du siehst harmlos aus.',
        options: [
          { label: 'Was machst du hier?', next: 1 },
          { label: 'Bist du auch ein Entwickler?', next: 2 },
        ],
      },
      {
        text: 'Ich bewache die Kristallbrücke. Die Skills dort sind echt beeindruckend — besonders Three.js!',
        options: [{ label: 'Danke für den Tipp!', next: -1 }],
      },
      {
        text: 'Ha! Nein, ich bin nur ein stacheliger NPC. Aber ich hab gehört, der Entwickler kann Shader programmieren. Respekt.',
        options: [{ label: 'Haha, fair enough!', next: -1 }],
      },
    ],
  },
];
