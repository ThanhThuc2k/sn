/* =========================================================================
       1. ƯU TIÊN GẮN SỰ KIỆN MỞ THIỆP ĐẦU TIÊN (KHÔNG BAO GIỜ BỊ CHẶN)
    ========================================================================= */
    const openBtn = document.getElementById('open-btn');
    const introOverlay = document.getElementById('intro-overlay');
    const mainContent = document.getElementById('main-content');

    function openBirthdayCard() {
      introOverlay.classList.add('hidden');
      mainContent.classList.add('visible');

      try {
        if (typeof startMusic === 'function') startMusic();
      } catch (e) {}

      try {
        if (typeof window.resizeCake3D === 'function') {
          window.resizeCake3D();
          setTimeout(window.resizeCake3D, 120);
        }
      } catch (e) {}

      try {
        if (typeof window.triggerBirthdayFireworks === 'function') {
          setTimeout(window.triggerBirthdayFireworks, 220);
        }
      } catch (e) {}
    }

    openBtn.addEventListener('click', openBirthdayCard);

    /* =========================================================================
       2. NHẠC NỀN HAPPY BIRTHDAY (WEB AUDIO API)
    ========================================================================= */
    let audioCtx = null;
    let isMusicPlaying = false;
    let melodyTimer = null;

    const notes = [
      [261.63, 280], [261.63, 280], [293.66, 560], [261.63, 560], [349.23, 560], [329.63, 1000],
      [261.63, 280], [261.63, 280], [293.66, 560], [261.63, 560], [392.00, 560], [349.23, 1000],
      [261.63, 280], [261.63, 280], [523.25, 560], [440.00, 560], [349.23, 560], [329.63, 560], [293.66, 1000],
      [466.16, 280], [466.16, 280], [440.00, 560], [349.23, 560], [392.00, 560], [349.23, 1100]
    ];

    function playTone(freq, duration) {
      if (!audioCtx || !isMusicPlaying) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration / 1000);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration / 1000 + 0.04);
    }

    function startMusic() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      isMusicPlaying = true;
      updateMusicBtn();

      let idx = 0;
      function loop() {
        if (!isMusicPlaying) return;
        const [f, d] = notes[idx];
        playTone(f, d);
        idx = (idx + 1) % notes.length;
        melodyTimer = setTimeout(loop, idx === 0 ? 1500 : d * 0.94);
      }
      clearTimeout(melodyTimer);
      loop();
    }

    function stopMusic() {
      isMusicPlaying = false;
      clearTimeout(melodyTimer);
      updateMusicBtn();
    }

    const musicBtn = document.getElementById('music-btn');
    function updateMusicBtn() {
      musicBtn.textContent = isMusicPlaying ? '🎵 Nhạc nền: Bật' : '🔇 Nhạc nền: Tắt';
    }

    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      try {
        isMusicPlaying ? stopMusic() : startMusic();
      } catch (err) {}
    });

    /* =========================================================================
       3. PHÁO HOA 2D CANVAS
    ========================================================================= */
    const canvas2D = document.getElementById('fx-canvas');
    const ctx = canvas2D.getContext('2d');
    let w = (canvas2D.width = window.innerWidth);
    let h = (canvas2D.height = window.innerHeight);

    window.addEventListener('resize', () => {
      w = canvas2D.width = window.innerWidth;
      h = canvas2D.height = window.innerHeight;
    });

    const particles = [];
    const colors = ['#f3c97b', '#ff6b8b', '#ffffff', '#ffd166', '#a78bfa'];

    function spawnFirework(x, y, count = 48) {
      const mainColor = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = Math.random() * 4.2 + 1.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.016 + 0.013,
          color: Math.random() > 0.3 ? mainColor : colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() * 2.2 + 1
        });
      }
    }

    window.triggerBirthdayFireworks = function () {
      spawnFirework(w * 0.26, h * 0.24, 55);
      setTimeout(() => spawnFirework(w * 0.74, h * 0.24, 55), 220);
    };

    function renderLoop() {
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(renderLoop);
    }
    renderLoop();

    document.getElementById('firework-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      spawnFirework(w * (0.2 + Math.random() * 0.6), h * (0.15 + Math.random() * 0.35), 55);
    });

    document.addEventListener('click', (e) => {
      if (!introOverlay.classList.contains('hidden')) return;
      if (e.target.id === 'cake-3d-canvas') return;
      spawnFirework(e.clientX, e.clientY, 40);
    });

    /* =========================================================================
       4. BÁNH KEM 3D PBR SIÊU CHÂN THỰC (CÓ BẢO VỆ TRY/CATCH)
    ========================================================================= */
    (function init3DCake() {
      try {
        if (typeof THREE === 'undefined') {
          throw new Error('Three.js chưa tải xong');
        }

        const canvas = document.getElementById('cake-3d-canvas');
        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;

        const scene = new THREE.Scene();

        function createStudioEnvMap() {
          const envCanvas = document.createElement('canvas');
          envCanvas.width = 512;
          envCanvas.height = 256;
          const ectx = envCanvas.getContext('2d');

          const grad = ectx.createLinearGradient(0, 0, 0, 256);
          grad.addColorStop(0, '#2a223d');
          grad.addColorStop(0.5, '#13111c');
          grad.addColorStop(1, '#09080e');
          ectx.fillStyle = grad;
          ectx.fillRect(0, 0, 512, 256);

          const lights = [
            { x: 110, y: 55, r: 55, color: 'rgba(255, 240, 215, 0.95)' },
            { x: 390, y: 65, r: 65, color: 'rgba(255, 195, 215, 0.75)' },
            { x: 256, y: 30, r: 45, color: 'rgba(255, 255, 255, 0.85)' },
            { x: 80, y: 185, r: 40, color: 'rgba(243, 201, 123, 0.5)' }
          ];
          lights.forEach((l) => {
            const rg = ectx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r);
            rg.addColorStop(0, l.color);
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ectx.fillStyle = rg;
            ectx.fillRect(0, 0, 512, 256);
          });

          const tex = new THREE.CanvasTexture(envCanvas);
          tex.mapping = THREE.EquirectangularReflectionMapping;
          return tex;
        }
        scene.environment = createStudioEnvMap();

        const camera = new THREE.PerspectiveCamera(34, 1.5, 0.1, 100);
        camera.position.set(0, 3.15, 6.2);
        camera.lookAt(0, 1.05, 0);

        const hemiLight = new THREE.HemisphereLight(0xfff4e6, 0x1a1429, 0.75);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.55);
        keyLight.position.set(3.8, 6.5, 4.2);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 16;
        const d = 2.6;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xff8fab, 0.85);
        rimLight.position.set(-4.2, 3.8, -3.5);
        scene.add(rimLight);

        function createButtercreamBumpTexture() {
          const c = document.createElement('canvas');
          c.width = 512;
          c.height = 256;
          const g = c.getContext('2d');
          g.fillStyle = '#808080';
          g.fillRect(0, 0, 512, 256);

          for (let y = 0; y < 256; y += 3) {
            const shade = 120 + Math.sin(y * 0.25) * 14 + (Math.random() - 0.5) * 10;
            g.fillStyle = `rgb(${shade},${shade},${shade})`;
            g.fillRect(0, y, 512, 2);
          }
          for (let i = 0; i < 1800; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 256;
            const r = Math.random() * 1.4 + 0.3;
            g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.22)';
            g.beginPath();
            g.arc(x, y, r, 0, Math.PI * 2);
            g.fill();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(3, 1);
          return tex;
        }

        function createMarbleTexture() {
          const c = document.createElement('canvas');
          c.width = 512;
          c.height = 512;
          const g = c.getContext('2d');
          g.fillStyle = '#f4f1ea';
          g.fillRect(0, 0, 512, 512);

          g.lineWidth = 1.6;
          for (let i = 0; i < 22; i++) {
            g.strokeStyle = i % 3 === 0 ? 'rgba(212, 175, 55, 0.28)' : 'rgba(150, 145, 160, 0.22)';
            g.beginPath();
            let x = Math.random() * 512;
            let y = 0;
            g.moveTo(x, y);
            while (y < 512) {
              y += 18;
              x += (Math.random() - 0.48) * 24;
              g.lineTo(x, y);
            }
            g.stroke();
          }
          return new THREE.CanvasTexture(c);
        }

        function createStrawberryTextures() {
          const colorC = document.createElement('canvas');
          const bumpC = document.createElement('canvas');
          colorC.width = bumpC.width = 256;
          colorC.height = bumpC.height = 256;
          const cg = colorC.getContext('2d');
          const bg = bumpC.getContext('2d');

          const grad = cg.createLinearGradient(0, 0, 0, 256);
          grad.addColorStop(0, '#ff6b6b');
          grad.addColorStop(0.25, '#d90429');
          grad.addColorStop(0.85, '#9b001d');
          grad.addColorStop(1, '#6b0014');
          cg.fillStyle = grad;
          cg.fillRect(0, 0, 256, 256);

          bg.fillStyle = '#808080';
          bg.fillRect(0, 0, 256, 256);

          const rows = 14;
          const cols = 18;
          for (let r = 1; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
              const x = ((col + (r % 2) * 0.5) / cols) * 256;
              const y = (r / rows) * 256;

              bg.fillStyle = '#303030';
              bg.beginPath();
              bg.ellipse(x, y, 4.2, 5.5, 0, 0, Math.PI * 2);
              bg.fill();

              bg.fillStyle = '#e5e5e5';
              bg.beginPath();
              bg.ellipse(x, y, 1.8, 2.8, 0, 0, Math.PI * 2);
              bg.fill();

              cg.fillStyle = '#ffd166';
              cg.beginPath();
              cg.ellipse(x, y, 1.6, 2.6, 0, 0, Math.PI * 2);
              cg.fill();
            }
          }
          return {
            map: new THREE.CanvasTexture(colorC),
            bumpMap: new THREE.CanvasTexture(bumpC)
          };
        }

        const buttercreamBump = createButtercreamBumpTexture();
        const marbleTex = createMarbleTexture();
        const berryTex = createStrawberryTextures();

        const cakeGroup = new THREE.Group();
        scene.add(cakeGroup);

        const goldMat = new THREE.MeshStandardMaterial({
          color: 0xf3c97b,
          metalness: 0.88,
          roughness: 0.2
        });
        const marbleMat = new THREE.MeshStandardMaterial({
          map: marbleTex,
          roughness: 0.25,
          metalness: 0.05
        });

        const footBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.1, 48), goldMat);
        footBase.position.y = 0.05;
        footBase.receiveShadow = true;
        cakeGroup.add(footBase);

        const footStem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.28, 36), goldMat);
        footStem.position.y = 0.22;
        footStem.castShadow = true;
        cakeGroup.add(footStem);

        const plateDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.86, 0.09, 64), marbleMat);
        plateDisc.position.y = 0.39;
        plateDisc.receiveShadow = true;
        plateDisc.castShadow = true;
        cakeGroup.add(plateDisc);

        const plateGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.91, 0.025, 16, 64), goldMat);
        plateGoldRim.rotation.x = Math.PI / 2;
        plateGoldRim.position.y = 0.42;
        cakeGroup.add(plateGoldRim);

        function buildCakeTier({ radius, height, yBase, cakeColor, dripColor, pearlColor }) {
          const tierGroup = new THREE.Group();
          tierGroup.position.y = yBase;

          const bevel = 0.06;
          const pts = [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(radius, 0),
            new THREE.Vector2(radius, height - bevel),
            new THREE.Vector2(radius - bevel * 0.4, height - bevel * 0.3),
            new THREE.Vector2(radius - bevel, height),
            new THREE.Vector2(0, height)
          ];
          const bodyGeo = new THREE.LatheGeometry(pts, 64);
          const bodyMat = new THREE.MeshStandardMaterial({
            color: cakeColor,
            bumpMap: buttercreamBump,
            bumpScale: 0.015,
            roughness: 0.62,
            metalness: 0.02
          });
          const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
          bodyMesh.castShadow = true;
          bodyMesh.receiveShadow = true;
          tierGroup.add(bodyMesh);

          const dripR = radius + 0.014;
          const dripTopY = height + 0.012;
          const radialSegs = 96;
          const heightSegs = 16;
          const dripGeo = new THREE.CylinderGeometry(dripR, dripR, 0.42, radialSegs, heightSegs, true);
          const pos = dripGeo.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const vx = pos.getX(i);
            const vy = pos.getY(i);
            const vz = pos.getZ(i);
            const angle = Math.atan2(vz, vx);
            const t = (0.21 - vy) / 0.42;
            const wave =
              Math.sin(angle * 7 + 0.5) * 0.11 +
              Math.cos(angle * 13) * 0.065 +
              Math.sin(angle * 3 - 1.2) * 0.05;
            const dropLen = Math.max(0.06, 0.18 + wave);
            const newY = dripTopY - t * dropLen;
            const bulge = t > 0.75 ? Math.sin(((t - 0.75) / 0.25) * Math.PI) * 0.012 : 0;
            const scale = (dripR + bulge) / dripR;
            pos.setXYZ(i, vx * scale, newY, vz * scale);
          }
          dripGeo.computeVertexNormals();

          const glazeMat = new THREE.MeshStandardMaterial({
            color: dripColor,
            roughness: 0.14,
            metalness: 0.06,
            side: THREE.DoubleSide
          });
          const dripSkirt = new THREE.Mesh(dripGeo, glazeMat);
          dripSkirt.castShadow = true;
          tierGroup.add(dripSkirt);

          const topGlazeCap = new THREE.Mesh(
            new THREE.CircleGeometry(dripR - 0.005, 64),
            glazeMat
          );
          topGlazeCap.rotation.x = -Math.PI / 2;
          topGlazeCap.position.y = dripTopY;
          topGlazeCap.receiveShadow = true;
          tierGroup.add(topGlazeCap);

          const pearlCount = Math.floor(radius * 34);
          const pearlGeo = new THREE.SphereGeometry(0.042, 14, 12);
          const pearlMat = new THREE.MeshStandardMaterial({
            color: pearlColor,
            roughness: 0.35,
            metalness: 0.25
          });
          for (let i = 0; i < pearlCount; i++) {
            const a = (i / pearlCount) * Math.PI * 2;
            const pearl = new THREE.Mesh(pearlGeo, pearlMat);
            pearl.scale.set(1.15, 0.85, 1.0);
            pearl.position.set(
              Math.cos(a) * (radius + 0.025),
              0.035,
              Math.sin(a) * (radius + 0.025)
            );
            pearl.rotation.y = -a;
            pearl.castShadow = true;
            tierGroup.add(pearl);
          }

          return tierGroup;
        }

        const bottomTier = buildCakeTier({
          radius: 1.48,
          height: 0.82,
          yBase: 0.435,
          cakeColor: 0x3b1e26,
          dripColor: 0x1d0d12,
          pearlColor: 0xf3c97b
        });
        cakeGroup.add(bottomTier);

        const topTier = buildCakeTier({
          radius: 1.02,
          height: 0.68,
          yBase: 1.255,
          cakeColor: 0xffe5ec,
          dripColor: 0xe05780,
          pearlColor: 0xfff3e6
        });
        cakeGroup.add(topTier);

        function createStrawberry() {
          const group = new THREE.Group();
          const pts = [];
          for (let i = 0; i <= 20; i++) {
            const t = i / 20;
            const r = Math.sin(Math.pow(t, 0.68) * Math.PI) * 0.165;
            const y = t * 0.34;
            pts.push(new THREE.Vector2(r, y));
          }
          const berryGeo = new THREE.LatheGeometry(pts, 28);
          const berryMat = new THREE.MeshStandardMaterial({
            map: berryTex.map,
            bumpMap: berryTex.bumpMap,
            bumpScale: 0.012,
            roughness: 0.22,
            metalness: 0.04
          });
          const berryMesh = new THREE.Mesh(berryGeo, berryMat);
          berryMesh.castShadow = true;
          group.add(berryMesh);

          const leafMat = new THREE.MeshStandardMaterial({
            color: 0x2d6a4f,
            roughness: 0.55,
            side: THREE.DoubleSide
          });
          for (let i = 0; i < 6; i++) {
            const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 4), leafMat);
            const a = (i / 6) * Math.PI * 2;
            leaf.position.set(Math.cos(a) * 0.055, 0.32, Math.sin(a) * 0.055);
            leaf.rotation.z = -Math.cos(a) * 1.15;
            leaf.rotation.x = Math.sin(a) * 1.15;
            group.add(leaf);
          }
          return group;
        }

        function createBlueberry() {
          const g = new THREE.Group();
          const geo = new THREE.SphereGeometry(0.072, 18, 14);
          geo.scale(1.08, 0.88, 1.08);
          const mat = new THREE.MeshStandardMaterial({
            color: 0x2b2d5c,
            roughness: 0.42,
            metalness: 0.08
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.castShadow = true;
          g.add(mesh);

          const crown = new THREE.Mesh(
            new THREE.TorusGeometry(0.024, 0.008, 8, 12),
            mat
          );
          crown.rotation.x = Math.PI / 2;
          crown.position.y = 0.06;
          g.add(crown);
          return g;
        }

        function createMacaron(colorHex) {
          const g = new THREE.Group();
          const shellMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            roughness: 0.32,
            metalness: 0.05
          });
          const creamMat = new THREE.MeshStandardMaterial({
            color: 0xfff8f0,
            roughness: 0.45
          });
          const shell1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), shellMat);
          shell1.scale.y = 0.48;
          shell1.position.y = 0.025;
          shell1.castShadow = true;

          const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.04, 24), creamMat);

          const shell2 = shell1.clone();
          shell2.rotation.x = Math.PI;
          shell2.position.y = -0.025;

          g.add(shell1, filling, shell2);
          return g;
        }

        const topSurfaceY = 1.945;

        const berryPlacements = [
          { x: -0.56, z: 0.34, rx: 0.38, rz: 0.25, s: 1.05 },
          { x: 0.58, z: 0.3, rx: 0.32, rz: -0.35, s: 1.0 },
          { x: -0.45, z: -0.48, rx: -0.35, rz: 0.3, s: 0.95 },
          { x: 0.48, z: -0.44, rx: -0.3, rz: -0.28, s: 0.98 },
          { x: 0.02, z: 0.64, rx: 0.45, rz: 0.05, s: 0.92 }
        ];
        berryPlacements.forEach((p) => {
          const b = createStrawberry();
          b.position.set(p.x, topSurfaceY + 0.04, p.z);
          b.rotation.set(p.rx, Math.random() * 3, p.rz);
          b.scale.setScalar(p.s);
          cakeGroup.add(b);
        });

        const blueCoords = [
          [-0.34, 0.56], [0.34, 0.55], [-0.66, -0.08],
          [0.65, -0.06], [0.0, -0.66], [-0.22, -0.6], [0.24, -0.58]
        ];
        blueCoords.forEach(([bx, bz]) => {
          const bb = createBlueberry();
          bb.position.set(bx, topSurfaceY + 0.055, bz);
          cakeGroup.add(bb);
        });

        const mac1 = createMacaron(0xffb5a7);
        mac1.position.set(-0.62, 1.36, 0.98);
        mac1.rotation.set(0.55, 0.4, 0.2);
        cakeGroup.add(mac1);

        const mac2 = createMacaron(0xf3c97b);
        mac2.position.set(0.66, 1.36, 0.94);
        mac2.rotation.set(0.55, -0.45, -0.25);
        cakeGroup.add(mac2);

        const flakeGeo = new THREE.PlaneGeometry(0.09, 0.07);
        const flakeMat = new THREE.MeshStandardMaterial({
          color: 0xffd700,
          metalness: 1.0,
          roughness: 0.15,
          side: THREE.DoubleSide
        });
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + 0.3;
          const flake = new THREE.Mesh(flakeGeo, flakeMat);
          flake.position.set(Math.cos(a) * 1.495, 0.65 + (i % 3) * 0.14, Math.sin(a) * 1.495);
          flake.lookAt(0, flake.position.y, 0);
          flake.rotation.z = Math.random() * Math.PI;
          cakeGroup.add(flake);
        }

        const candles = [];
        const candleConfigs = [
          { x: -0.26, z: 0.04, h: 0.56, stripe: 0xf3c97b },
          { x: 0.0, z: -0.08, h: 0.66, stripe: 0xff6b8b },
          { x: 0.26, z: 0.04, h: 0.56, stripe: 0xf3c97b }
        ];

        function createCandleTexture(stripeHex) {
          const c = document.createElement('canvas');
          c.width = 128;
          c.height = 128;
          const g = c.getContext('2d');
          g.fillStyle = '#fffdf9';
          g.fillRect(0, 0, 128, 128);
          g.fillStyle = '#' + stripeHex.toString(16).padStart(6, '0');
          for (let i = -128; i < 256; i += 32) {
            g.beginPath();
            g.moveTo(i, 0);
            g.lineTo(i + 14, 0);
            g.lineTo(i + 142, 128);
            g.lineTo(i + 128, 128);
            g.closePath();
            g.fill();
          }
          const t = new THREE.CanvasTexture(c);
          t.wrapS = THREE.RepeatWrapping;
          t.wrapT = THREE.RepeatWrapping;
          return t;
        }

        const flameCanvas = document.createElement('canvas');
        flameCanvas.width = 128;
        flameCanvas.height = 256;
        const flameContext = flameCanvas.getContext('2d');

        function traceFlameShape(context) {
          context.beginPath();
          context.moveTo(64, 250);
          context.bezierCurveTo(32, 235, 16, 203, 24, 170);
          context.bezierCurveTo(12, 139, 26, 105, 47, 77);
          context.bezierCurveTo(59, 57, 69, 31, 82, 8);
          context.bezierCurveTo(78, 42, 111, 63, 103, 105);
          context.bezierCurveTo(124, 145, 110, 211, 64, 250);
          context.closePath();
        }

        flameContext.save();
        flameContext.filter = 'blur(8px)';
        flameContext.globalAlpha = 0.45;
        flameContext.fillStyle = '#ff741b';
        traceFlameShape(flameContext);
        flameContext.fill();
        flameContext.restore();

        const flameGradient = flameContext.createLinearGradient(0, 8, 0, 250);
        flameGradient.addColorStop(0, 'rgba(255, 91, 13, 0.12)');
        flameGradient.addColorStop(0.16, 'rgba(255, 85, 10, 0.76)');
        flameGradient.addColorStop(0.48, 'rgba(255, 119, 17, 0.96)');
        flameGradient.addColorStop(0.78, 'rgba(255, 178, 45, 0.98)');
        flameGradient.addColorStop(1, 'rgba(255, 228, 131, 0.96)');
        flameContext.fillStyle = flameGradient;
        traceFlameShape(flameContext);
        flameContext.fill();

        flameContext.save();
        flameContext.globalAlpha = 0.92;
        flameContext.beginPath();
        flameContext.moveTo(63, 244);
        flameContext.bezierCurveTo(44, 224, 40, 198, 51, 176);
        flameContext.bezierCurveTo(43, 150, 57, 126, 70, 105);
        flameContext.bezierCurveTo(71, 132, 92, 152, 86, 181);
        flameContext.bezierCurveTo(97, 204, 83, 230, 63, 244);
        flameContext.closePath();
        const coreGradient = flameContext.createLinearGradient(0, 105, 0, 244);
        coreGradient.addColorStop(0, 'rgba(255, 195, 66, 0.16)');
        coreGradient.addColorStop(0.42, 'rgba(255, 225, 125, 0.84)');
        coreGradient.addColorStop(1, 'rgba(255, 255, 218, 0.98)');
        flameContext.fillStyle = coreGradient;
        flameContext.fill();
        flameContext.restore();

        const flameBaseGradient = flameContext.createRadialGradient(64, 243, 1, 64, 243, 23);
        flameBaseGradient.addColorStop(0, 'rgba(170, 214, 255, 0.72)');
        flameBaseGradient.addColorStop(0.45, 'rgba(102, 151, 255, 0.35)');
        flameBaseGradient.addColorStop(1, 'rgba(75, 120, 255, 0)');
        flameContext.fillStyle = flameBaseGradient;
        flameContext.fillRect(40, 220, 48, 36);
        const flameTexture = new THREE.CanvasTexture(flameCanvas);

        const glowCanvas = document.createElement('canvas');
        glowCanvas.width = glowCanvas.height = 128;
        const glowContext = glowCanvas.getContext('2d');
        const glowGradient = glowContext.createRadialGradient(64, 64, 2, 64, 64, 62);
        glowGradient.addColorStop(0, 'rgba(255, 230, 150, 0.72)');
        glowGradient.addColorStop(0.28, 'rgba(255, 145, 45, 0.36)');
        glowGradient.addColorStop(1, 'rgba(255, 90, 20, 0)');
        glowContext.fillStyle = glowGradient;
        glowContext.fillRect(0, 0, 128, 128);
        const flameGlowTexture = new THREE.CanvasTexture(glowCanvas);

        candleConfigs.forEach((cfg, idx) => {
          const cGroup = new THREE.Group();
          cGroup.position.set(cfg.x, topSurfaceY, cfg.z);

          const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.03, 18), goldMat);
          holder.position.y = 0.015;
          cGroup.add(holder);

          const waxMat = new THREE.MeshStandardMaterial({
            map: createCandleTexture(cfg.stripe),
            roughness: 0.38,
            metalness: 0.02
          });
          const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.04, cfg.h, 24), waxMat);
          wax.position.y = cfg.h / 2 + 0.02;
          wax.castShadow = true;
          cGroup.add(wax);

          const wick = new THREE.Mesh(
            new THREE.CylinderGeometry(0.006, 0.008, 0.055, 8),
            new THREE.MeshBasicMaterial({ color: 0x1a1a1a })
          );
          wick.position.y = cfg.h + 0.04;
          cGroup.add(wick);

          const flamePivot = new THREE.Group();
          flamePivot.position.y = cfg.h + 0.055;

          const flame = new THREE.Sprite(new THREE.SpriteMaterial({
            map: flameTexture,
            transparent: true,
            opacity: 0.92,
            depthWrite: false,
            toneMapped: false
          }));
          flame.position.y = 0.12;
          flame.scale.set(0.13, 0.24, 1);
          flame.renderOrder = 2;

          const flameGlow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: flameGlowTexture,
            color: 0xff9a35,
            transparent: true,
            opacity: 0.52,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false
          }));
          flameGlow.position.y = 0.12;
          flameGlow.scale.set(0.24, 0.3, 1);
          flameGlow.renderOrder = 1;
          flamePivot.add(flameGlow, flame);
          cGroup.add(flamePivot);

          const pLight = new THREE.PointLight(0xffaa44, 0.95, 3.6, 2);
          pLight.position.set(0, cfg.h + 0.16, 0);
          cGroup.add(pLight);

          cakeGroup.add(cGroup);
          candles.push({
            flamePivot,
            flame,
            light: pLight,
            phase: idx * 1.7,
            glow: flameGlow,
            topY: topSurfaceY + cfg.h + 0.08,
            worldX: cfg.x,
            worldZ: cfg.z
          });
        });

        const smokeParticles = [];
        const smokeGeo = new THREE.SphereGeometry(0.035, 10, 10);

        function spawn3DSmoke() {
          candles.forEach((c) => {
            for (let i = 0; i < 9; i++) {
              const mat = new THREE.MeshBasicMaterial({
                color: 0xd8dce8,
                transparent: true,
                opacity: 0.55
              });
              const m = new THREE.Mesh(smokeGeo, mat);
              m.position.set(
                c.worldX + (Math.random() - 0.5) * 0.04,
                c.topY + i * 0.035,
                c.worldZ + (Math.random() - 0.5) * 0.04
              );
              cakeGroup.add(m);
              smokeParticles.push({
                mesh: m,
                vx: (Math.random() - 0.5) * 0.004,
                vy: 0.008 + Math.random() * 0.005,
                vz: (Math.random() - 0.5) * 0.004,
                life: 1.0,
                decay: 0.011 + Math.random() * 0.005
              });
            }
          });
        }

        window.resizeCake3D = function () {
          const rect = canvas.parentElement.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          renderer.setSize(rect.width, rect.height, false);
          camera.aspect = rect.width / rect.height;
          camera.updateProjectionMatrix();
        };
        window.resizeCake3D();
        window.addEventListener('resize', window.resizeCake3D);

        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let prevX = 0;
        let rotVelocity = 0.0055;
        let candlesBlown = false;

        const candleBtn = document.getElementById('candle-btn');
        const toast = document.getElementById('toast');

        function toggleCandles3D() {
          candlesBlown = !candlesBlown;
          if (candlesBlown) {
            candles.forEach((c) => {
              c.flamePivot.visible = false;
              c.light.intensity = 0;
            });
            spawn3DSmoke();
            candleBtn.textContent = '✨ Đã thổi nến (Chạm lại để thắp)';
            toast.classList.add('show');
            if (window.triggerBirthdayFireworks) {
              window.triggerBirthdayFireworks();
            }
            setTimeout(() => toast.classList.remove('show'), 4000);
          } else {
            candles.forEach((c) => {
              c.flamePivot.visible = true;
              c.light.intensity = 0.95;
            });
            candleBtn.textContent = '🕯️ Chạm để thổi nến • Kéo để xoay 360°';
          }
        }

        canvas.addEventListener('pointerdown', (e) => {
          isDragging = true;
          startX = prevX = e.clientX;
          startY = e.clientY;
        });

        window.addEventListener('pointermove', (e) => {
          if (!isDragging) return;
          const dx = e.clientX - prevX;
          prevX = e.clientX;
          rotVelocity = dx * 0.012;
          cakeGroup.rotation.y += rotVelocity;
        });

        window.addEventListener('pointerup', (e) => {
          if (!isDragging) return;
          isDragging = false;
          const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
          if (dist < 6) {
            toggleCandles3D();
          }
        });

        candleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleCandles3D();
        });

        const clock = new THREE.Clock();
        function animate3D() {
          requestAnimationFrame(animate3D);
          const t = clock.getElapsedTime();

          if (!isDragging) {
            cakeGroup.rotation.y += rotVelocity;
            rotVelocity += (0.0045 - rotVelocity) * 0.04;
          }

          cakeGroup.position.y = Math.sin(t * 1.6) * 0.025;

          if (!candlesBlown) {
            candles.forEach((c) => {
              const flicker =
                Math.sin(t * 11 + c.phase) * 0.07 +
                Math.sin(t * 19 + c.phase * 1.3) * 0.035 +
                Math.cos(t * 31 + c.phase * 0.7) * 0.02;
              c.flamePivot.scale.set(1 + flicker * 0.8, 1 + flicker * 1.3, 1);
              c.flamePivot.rotation.z =
                Math.sin(t * 7 + c.phase) * 0.1 +
                Math.sin(t * 17 + c.phase) * 0.035;
              c.flamePivot.position.x = Math.sin(t * 13 + c.phase) * 0.006;
              c.flame.material.opacity = 0.9 + flicker * 0.8;
              c.glow.material.opacity = 0.38 + (Math.sin(t * 18 + c.phase) + 1) * 0.09;
              c.glow.scale.set(0.22 + flicker * 0.08, 0.29 + flicker * 0.1, 1);
              c.light.intensity = 0.82 + flicker * 3;
            });
          }

          for (let i = smokeParticles.length - 1; i >= 0; i--) {
            const sp = smokeParticles[i];
            sp.mesh.position.x += sp.vx + Math.sin(t * 4 + i) * 0.0015;
            sp.mesh.position.y += sp.vy;
            sp.mesh.position.z += sp.vz;
            sp.mesh.scale.addScalar(0.018);
            sp.life -= sp.decay;
            sp.mesh.material.opacity = Math.max(0, sp.life * 0.5);

            if (sp.life <= 0) {
              cakeGroup.remove(sp.mesh);
              sp.mesh.material.dispose();
              smokeParticles.splice(i, 1);
            }
          }

          renderer.render(scene, camera);
        }
        animate3D();
      } catch (err) {
        // Fallback nếu thiết bị mất mạng hoặc không hỗ trợ WebGL
        const stage = document.getElementById('cake-stage');
        if (stage) {
          stage.innerHTML = '<div style="font-size: 5.5rem; filter: drop-shadow(0 12px 24px rgba(243,201,123,0.35));">🎂</div>';
        }
      }
    })();
