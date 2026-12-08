// 3D 蛋仔遊樂園大廳場景：旋轉木馬、摩天輪、跳跳床、彩虹橋、噴水池、氣球、巡邏NPC與九大互動入口
(function () {
  function makeLabelSprite(THREE, text, bgColor = "#ffffff", textColor = "#1e293b") {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 110;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(12, 14, 396, 82, 34);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#facc15";
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = "900 34px 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 210, 56);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(4.2, 1.1, 1);
    return sp;
  }

  const LOBBY_ENTRANCES = [
    { id: "listen", icon: "🏝️", label: "聽寫跳跳島", x: -8.5, z: -7.5, color: 0x38bdf8 },
    { id: "parts", icon: "🏭", label: "生字部件工廠", x: 0, z: -10.5, color: 0xfb923c },
    { id: "puzzle", icon: "🗺️", label: "拼圖尋寶島", x: 8.5, z: -7.5, color: 0x34d399 },
    { id: "shop", icon: "🛍️", label: "蛋仔服裝商店", x: -11.5, z: 1.5, color: 0xf472b6 },
    { id: "wardrobe", icon: "👗", label: "我的更衣室", x: -9.5, z: 8.5, color: 0xa78bfa },
    { id: "tasks", icon: "📋", label: "每日任務看板", x: 0, z: 10.5, color: 0xfacc15 },
    { id: "chest", icon: "🎁", label: "我的寶箱", x: 9.5, z: 8.5, color: 0xfbbf24 },
    { id: "worldmap", icon: "🌍", label: "世界地圖", x: 11.5, z: 1.5, color: 0x60a5fa },
    { id: "trophies", icon: "🏆", label: "個人獎盃區", x: 5.5, z: 10.5, color: 0xfde047 }
  ];

  function buildLobbyScene(engine, options = {}) {
    const THREE = window.THREE;
    engine.clearWorld();
    engine.scene.background = new THREE.Color(0xbae6fd);
    engine.scene.fog = new THREE.FogExp2(0xe0f2fe, engine.options.lowPerf ? 0.006 : 0.007);

    // 主廣場圓形大島
    engine.addCylinderPlatform(0, -1, 0, 16, 2, 0xfef9c3);
    // 內圈糖果草地與同心圓彩繪地板（參考蛋仔派對大廳廣場）
    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(14.8, 14.8, 0.12, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
    );
    grass.position.set(0, 0.04, 0);
    grass.receiveShadow = true;
    engine.scene.add(grass);

    const ringSpecs = [
      { rIn: 3.1, rOut: 4.5, col: 0x38bdf8 },
      { rIn: 5.5, rOut: 7.2, col: 0xf472b6 },
      { rIn: 8.8, rOut: 10.2, col: 0xfacc15 }
    ];
    ringSpecs.forEach((rs) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(rs.rIn, rs.rOut, 36),
        new THREE.MeshStandardMaterial({ color: rs.col, roughness: 0.45, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.11;
      engine.scene.add(ring);
    });

    // 周邊蛋仔樂園商店建築與招牌拱門
    const buildingSpecs = [
      { x: -16, z: -3, w: 4.2, h: 5.5, d: 4.2, col: 0x60a5fa, roof: 0xfacc15 },
      { x: 16, z: -3, w: 4.2, h: 5.8, d: 4.2, col: 0xf472b6, roof: 0x38bdf8 },
      { x: -15, z: 9, w: 3.8, h: 4.8, d: 3.8, col: 0xa78bfa, roof: 0xfef08a },
      { x: 15, z: 9, w: 3.8, h: 4.8, d: 3.8, col: 0x34d399, roof: 0xfb7185 }
    ];
    buildingSpecs.forEach((b) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(b.x, 0, b.z);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.4 })
      );
      body.position.y = b.h / 2;
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.5, 0.7, b.d + 0.5),
        new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.3 })
      );
      roof.position.y = b.h + 0.35;
      bGroup.add(body, roof);
      engine.scene.add(bGroup);
    });

    // 廣場燈柱
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const lx = Math.cos(a) * 12.8;
      const lz = Math.sin(a) * 12.8;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.12, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x64748b })
      );
      pole.position.set(lx, 1.6, lz);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      bulb.position.set(lx, 3.3, lz);
      engine.scene.add(pole, bulb);
    }

    // 中央噴水池
    const fountainBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.6, 0.6, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    fountainBase.position.set(0, 0.35, 0);
    engine.scene.add(fountainBase);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 1.9, 0.65, 24),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.85 })
    );
    water.position.set(0, 0.38, 0);
    engine.scene.add(water);

    const fountainTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.7, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3 })
    );
    fountainTop.position.set(0, 1.0, 0);
    engine.scene.add(fountainTop);

    // 兩個彈性跳跳床
    engine.addCylinderPlatform(-5.5, 0.25, 3.5, 1.5, 0.4, 0xf472b6, { type: "bounce" });
    engine.addCylinderPlatform(5.5, 0.25, 3.5, 1.5, 0.4, 0x38bdf8, { type: "bounce" });

    // 彩虹橋（連向後方浮空觀景平台）
    const rainbowColors = [0xf87171, 0xfb923c, 0xfacc15, 0x4ade80, 0x38bdf8, 0xa78bfa];
    rainbowColors.forEach((col, i) => {
      engine.addPlatformBox(0, 0.25 + i * 0.28, -14 - i * 1.4, 3.8, 0.35, 1.5, col);
    });
    engine.addCylinderPlatform(0, 1.7, -23.5, 3.2, 0.8, 0xfef08a);

    // 摩天輪（左側遠景裝飾）
    const ferrisGroup = new THREE.Group();
    ferrisGroup.position.set(-18, 7.5, -14);
    const wheelRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.5, 0.28, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
    );
    ferrisGroup.add(wheelRing);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.1, 1.1),
        new THREE.MeshStandardMaterial({ color: rainbowColors[i % rainbowColors.length], roughness: 0.4 })
      );
      cab.position.set(Math.cos(ang) * 5.5, Math.sin(ang) * 5.5, 0);
      ferrisGroup.add(cab);
    }
    engine.scene.add(ferrisGroup);

    // 旋轉木馬（右側裝飾）
    const carouselGroup = new THREE.Group();
    carouselGroup.position.set(17.5, 0.3, -12);
    const cBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.5, 24),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
    );
    const cRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.5, 2.2, 24),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 })
    );
    cRoof.position.y = 3.8;
    const cPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 3.5, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15 })
    );
    cPole.position.y = 1.8;
    carouselGroup.add(cBase, cRoof, cPole);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const horse = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 12, 10),
        new THREE.MeshStandardMaterial({ color: rainbowColors[i % rainbowColors.length] })
      );
      horse.position.set(Math.cos(a) * 2.2, 1.4, Math.sin(a) * 2.2);
      carouselGroup.add(horse);
    }
    engine.scene.add(carouselGroup);

    // 漂浮氣球
    const balloons = [];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 16, 14),
        new THREE.MeshStandardMaterial({ color: rainbowColors[i % rainbowColors.length], roughness: 0.25 })
      );
      b.scale.set(1, 1.2, 1);
      const bx = Math.cos(ang) * 14.2;
      const bz = Math.sin(ang) * 14.2;
      const by = 4.2 + (i % 3) * 0.9;
      b.position.set(bx, by, bz);
      engine.scene.add(b);
      balloons.push({ mesh: b, baseY: by, phase: i * 0.8 });
    }

    // 九大互動入口傳送門
    const portalRings = [];
    LOBBY_ENTRANCES.forEach((ent) => {
      const group = new THREE.Group();
      group.position.set(ent.x, 0.1, ent.z);

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.85, 0.22, 24),
        new THREE.MeshStandardMaterial({ color: ent.color, roughness: 0.3 })
      );
      group.add(pad);

      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.16, 10, 24, Math.PI),
        new THREE.MeshStandardMaterial({ color: ent.color, emissive: ent.color, emissiveIntensity: 0.25 })
      );
      arch.position.y = 0.2;
      group.add(arch);

      const label = makeLabelSprite(THREE, `${ent.icon} ${ent.label}`);
      label.position.set(0, 2.7, 0);
      group.add(label);

      engine.scene.add(group);
      portalRings.push(arch);

      engine.addInteractable({
        id: ent.id,
        icon: ent.icon,
        label: ent.label,
        x: ent.x,
        y: 0.1,
        z: ent.z,
        radius: 2.6,
        action: () => options.onEnterPortal?.(ent.id)
      });
    });

    // 4隻巡邏蛋仔 NPC（不同顏色與裝扮）
    const npcs = [];
    if (window.EggyCharacter3D) {
      const npc1 = new window.EggyCharacter3D({ avatarId: "dino_green", outfit: { hat: "hat_cap" } });
      const npc2 = new window.EggyCharacter3D({ avatarId: "princess", outfit: { hat: "hat_crown" } });
      const npc3 = new window.EggyCharacter3D({ avatarId: "astro", outfit: { face: "face_glasses" } });
      const npc4 = new window.EggyCharacter3D({ avatarId: "party_red", outfit: { hat: "hat_bow" } });
      engine.scene.add(npc1.root, npc2.root, npc3.root, npc4.root);
      npcs.push({ char: npc1, radius: 4.8, speed: 0.45, phase: 0 });
      npcs.push({ char: npc2, radius: 6.4, speed: -0.35, phase: 1.6 });
      npcs.push({ char: npc3, radius: 7.8, speed: 0.3, phase: 3.1 });
      npcs.push({ char: npc4, radius: 5.2, speed: -0.4, phase: 4.7 });
    }

    engine.addUpdater((dt, elapsed) => {
      if (!engine.options.focusMode) {
        ferrisGroup.rotation.z += dt * 0.25;
        carouselGroup.rotation.y += dt * 0.6;
        balloons.forEach((b) => {
          b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.8 + b.phase) * 0.45;
        });
      }
      npcs.forEach((n) => {
        const ang = elapsed * n.speed + n.phase;
        const nx = Math.cos(ang) * n.radius;
        const nz = Math.sin(ang) * n.radius;
        n.char.root.position.set(nx, 0.12, nz);
        n.char.root.rotation.y = Math.atan2(-Math.sin(ang) * n.speed, Math.cos(ang) * n.speed);
        n.char.setState("walk");
        n.char.update(dt, 0);
      });
    });
  }

  window.Game3DLobby = {
    LOBBY_ENTRANCES,
    buildLobbyScene
  };
})();
