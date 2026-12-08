// 3D 第一關：聽寫跳跳島（浮空平台、彩虹橋機關、金幣收集、三種操作模式支援）
(function () {
  function buildDictationIslandScene(engine, options = {}) {
    const THREE = window.THREE;
    const total = Math.max(1, options.totalQuestions || 5);
    const controlMode = options.controlMode || "normal"; // assist | normal | challenge

    engine.clearWorld();
    engine.scene.background = new THREE.Color(0xcffafe);
    engine.scene.fog = new THREE.FogExp2(0xe0f2fe, 0.007);

    // 糖果雲朵與棒棒糖裝飾（對齊第一關參考圖）
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const lolliCols = [0xf472b6, 0x38bdf8, 0xfacc15, 0x4ade80];
    for (let c = 0; c < total + 2; c++) {
      const side = c % 2 === 0 ? -7.5 : 7.5;
      const cz = -c * 7.5;
      const cloud = new THREE.Group();
      cloud.position.set(side, 0.5 + (c % 2) * 1.4, cz);
      [-0.9, 0, 0.9].forEach((ox, idx) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 1.35 : 0.95, 14, 12), cloudMat);
        puff.position.set(ox, idx === 1 ? 0.25 : 0, 0);
        cloud.add(puff);
      });
      engine.scene.add(cloud);

      // 棒棒糖樹
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      stick.position.set(-side * 0.72, 1.1, cz - 2);
      const candy = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 0.26, 20),
        new THREE.MeshStandardMaterial({ color: lolliCols[c % lolliCols.length], roughness: 0.25 })
      );
      candy.rotation.x = Math.PI / 2;
      candy.position.set(-side * 0.72, 2.4, cz - 2);
      engine.scene.add(stick, candy);
    }

    const islandColors = [0xfef08a, 0xbae6fd, 0xfbcfe8, 0xbbf7d0, 0xddd6fe, 0xfed7aa];
    const platforms = [];
    const bridges = [];
    const beacons = [];

    const spacing = controlMode === "challenge" ? 10.5 : 8.5;

    for (let i = 0; i <= total; i++) {
      const z = -i * spacing;
      const x = i === 0 || i === total ? 0 : (i % 2 === 0 ? -1.1 : 1.1);
      const y = i * 0.45;
      const isGoal = i === total;

      const plat = engine.addCylinderPlatform(
        x,
        y - 0.5,
        z,
        isGoal ? 3.8 : 3.0,
        1.0,
        isGoal ? 0xfacc15 : islandColors[i % islandColors.length]
      );
      platforms.push({ x, y, z, plat });

      // 任務光柱標記
      const beaconGeo = new THREE.CylinderGeometry(0.65, 0.65, 2.2, 16, 1, true);
      const beaconMat = new THREE.MeshBasicMaterial({
        color: isGoal ? 0xfacc15 : 0x38bdf8,
        transparent: true,
        opacity: i === 0 ? 0.35 : 0.14,
        side: THREE.DoubleSide
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(x, y + 1.1, z);
      engine.scene.add(beacon);
      beacons.push(beacon);

      // 可跳躍收集的 3D 金幣
      if (!isGoal) {
        engine.addCoin(x, y + 2.45, z, options.onCollectCoin);
      }

      // 彩虹橋（預設隱藏，答對該題後出現）
      if (i < total) {
        const nextZ = -(i + 1) * spacing;
        const nextX = i + 1 === total ? 0 : ((i + 1) % 2 === 0 ? -1.1 : 1.1);
        const nextY = (i + 1) * 0.45;

        const bridgeGroup = new THREE.Group();
        const steps = 4;
        const rainbowCols = [0xf87171, 0xfacc15, 0x4ade80, 0x38bdf8];
        const bridgePlats = [];

        for (let s = 1; s <= steps; s++) {
          const t = s / (steps + 1);
          const bx = x + (nextX - x) * t;
          const by = y + (nextY - y) * t - 0.18;
          const bz = z + (nextZ - z) * t;
          const bp = engine.addPlatformBox(bx, by, bz, 2.4, 0.32, 1.8, rainbowCols[(s - 1) % 4], {
            isSafe: false
          });
          bp.mesh.visible = false;
          // 暫時移到遠處直到解鎖
          bp.topY = -999;
          bridgePlats.push({ bp, actualTopY: by + 0.16 });
        }

        // 挑戰模式加入旋轉障礙或移動平台
        if (controlMode === "challenge" && i > 0) {
          const midX = (x + nextX) / 2;
          const midY = (y + nextY) / 2 + 0.9;
          const midZ = (z + nextZ) / 2;
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 0.35, 0.35),
            new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 })
          );
          bar.position.set(midX, midY, midZ);
          engine.scene.add(bar);
          engine.addUpdater((dt) => {
            bar.rotation.y += dt * 1.9;
          });
        }

        bridges.push({ bridgeGroup, bridgePlats });
      }
    }

    // 終點勝利皇冠雕像
    const goalPos = platforms[total];
    const trophy = new THREE.Mesh(
      new THREE.ConeGeometry(0.8, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.2 })
    );
    trophy.position.set(goalPos.x, goalPos.y + 1.2, goalPos.z);
    engine.scene.add(trophy);

    // 把玩家放到起點平台
    engine.pos.set(0, 0.5, 0);
    engine.safePos.set(0, 0.5, 0);
    engine.vel.set(0, 0, 0);
    engine.setMovementLocked(true);

    const controller = {
      platforms,
      unlockBridge(idx) {
        const b = bridges[idx];
        if (!b) return;
        b.bridgePlats.forEach((item) => {
          item.bp.mesh.visible = true;
          item.bp.topY = item.actualTopY;
        });
        // 點亮該平台
        const p = platforms[idx];
        if (p && p.plat && p.plat.mesh) {
          p.plat.mesh.material.emissive = new THREE.Color(0x22c55e);
          p.plat.mesh.material.emissiveIntensity = 0.28;
        }
        if (beacons[idx]) {
          beacons[idx].material.color.setHex(0x4ade80);
          beacons[idx].material.opacity = 0.35;
        }
        window.Game3DAudio?.playMechanism();
      },
      celebrateCorrect(idx) {
        const p = platforms[idx] || platforms[0];
        if (controlMode === "challenge") engine.setMovementLocked(false);
        engine.player?.setState("cheer", 1.2);
        engine.spawnParticles(p.x, p.y + 1.5, p.z, 0xfacc15, 22);
        window.Game3DAudio?.playCorrect();
        window.Game3DAudio?.playCoin();
        this.unlockBridge(idx);
      },
      encourageWrong() {
        engine.player?.setState("think", 1.2);
        window.Game3DAudio?.playGentleWrong();
      },
      moveToPlatform(idx, onArrive) {
        const p = platforms[Math.min(idx, platforms.length - 1)];
        if (!p) return;
        engine.setPaused(false);
        engine.setMovementLocked(true);
        engine.moveToAuto(p.x, p.y + 0.3, p.z, () => {
          engine.setMovementLocked(true);
          if (onArrive) onArrive();
        }, true);
      },
      celebrateVictory() {
        const g = platforms[platforms.length - 1];
        engine.player?.setState("dance", 4.0);
        window.Game3DAudio?.playVictory();
        [0xf43f5e, 0xfacc15, 0x38bdf8, 0x4ade80].forEach((c, i) => {
          setTimeout(() => {
            engine.spawnParticles(g.x + (i - 1.5) * 1.2, g.y + 2.5, g.z, c, 24);
          }, i * 220);
        });
      }
    };

    return controller;
  }

  // 第二關：3D 生字部件工廠（輸送帶、機械手臂、升降平台、能量齒輪、工廠燈光）
  function buildPartsFactoryScene(engine, options = {}) {
    const THREE = window.THREE;
    const total = Math.max(1, options.totalQuestions || 5);
    const controlMode = options.controlMode || "normal";

    engine.clearWorld();
    engine.scene.background = new THREE.Color(0xfce7f3);
    engine.scene.fog = new THREE.FogExp2(0xfce7f3, 0.008);

    const spacing = 8.0;
    const platforms = [];
    const lamps = [];
    const arms = [];
    const gears = [];

    // 工廠長條薄荷綠輸送帶主軸（對齊第二關參考圖）
    for (let i = 0; i <= total; i++) {
      const z = -i * spacing;
      const y = 0;
      const isGoal = i === total;

      // 薄荷綠輸送帶段
      const belt = engine.addPlatformBox(
        0,
        -0.4,
        z,
        isGoal ? 6.5 : 5.2,
        0.8,
        isGoal ? 6.5 : spacing - 0.6,
        isGoal ? 0xfacc15 : i % 2 === 0 ? 0x2dd4bf : 0x5eead4
      );
      platforms.push({ x: 0, y: 0, z, plat: belt });

      // 粉紅工廠管道與機台裝飾
      if (!isGoal) {
        const pipe = new THREE.Mesh(
          new THREE.TorusGeometry(4.2, 0.28, 10, 24, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.3 })
        );
        pipe.position.set(0, 0.2, z);
        engine.scene.add(pipe);

        const machine = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 2.4, 2.2),
          new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
        );
        machine.position.set(i % 2 === 0 ? -5.8 : 5.8, 1.0, z);
        const mTop = new THREE.Mesh(
          new THREE.ConeGeometry(1.3, 1.1, 16),
          new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.3 })
        );
        mTop.position.set(i % 2 === 0 ? -5.8 : 5.8, 2.7, z);
        engine.scene.add(machine, mTop);
      }

      // 輸送帶兩側粉橘護欄
      const railMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 });
      const lRail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, spacing - 0.8), railMat);
      lRail.position.set(-2.6, 0.25, z);
      const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, spacing - 0.8), railMat);
      rRail.position.set(2.6, 0.25, z);
      engine.scene.add(lRail, rRail);

      // 機械手臂與工廠燈光（每題站點）
      if (!isGoal) {
        const armGroup = new THREE.Group();
        armGroup.position.set(i % 2 === 0 ? -3.6 : 3.6, 0, z);
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.6, 0.75, 0.7, 16),
          new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35 })
        );
        base.position.y = 0.35;
        const joint = new THREE.Group();
        joint.position.y = 0.8;
        const limb = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 2.2, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
        );
        limb.position.y = 1.0;
        const claw = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 12, 10),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
        );
        claw.position.y = 2.2;
        joint.add(limb, claw);
        armGroup.add(base, joint);
        engine.scene.add(armGroup);
        arms.push({ group: armGroup, joint, active: false, side: i % 2 === 0 ? -1 : 1 });

        // 工廠能量燈
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x000000 })
        );
        lamp.position.set(i % 2 === 0 ? 3.5 : -3.5, 2.8, z);
        engine.scene.add(lamp);
        lamps.push(lamp);

        // 旋轉能量齒輪
        const gear = new THREE.Mesh(
          new THREE.TorusGeometry(0.75, 0.2, 8, 12),
          new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
        );
        gear.position.set(i % 2 === 0 ? 3.5 : -3.5, 1.3, z);
        engine.scene.add(gear);
        gears.push({ mesh: gear, speed: 0.6 });

        engine.addCoin(0, 2.45, z, options.onCollectCoin);
      }
    }

    // 挑戰模式加入升降障礙塊
    if (controlMode === "challenge") {
      for (let i = 1; i < total; i++) {
        engine.addPlatformBox(0, 0.6, -i * spacing + spacing / 2, 1.8, 0.4, 1.4, 0xf43f5e, {
          type: "moving",
          axis: "x",
          range: 1.6,
          speed: 2.0,
          phase: i
        });
      }
    }

    engine.pos.set(0, 0.5, 0);
    engine.safePos.set(0, 0.5, 0);
    engine.vel.set(0, 0, 0);
    engine.setMovementLocked(true);

    engine.addUpdater((dt, elapsed) => {
      gears.forEach((g) => {
        g.mesh.rotation.z += dt * g.speed;
      });
      arms.forEach((a) => {
        if (a.active) {
          a.joint.rotation.z = Math.sin(elapsed * 8) * 0.35 * a.side;
        }
      });
    });

    return {
      platforms,
      celebrateCorrect(idx) {
        const p = platforms[idx] || platforms[0];
        if (controlMode === "challenge") engine.setMovementLocked(false);
        engine.player?.setState("cheer", 1.2);
        engine.spawnParticles(p.x, 1.8, p.z, 0xfacc15, 22);
        window.Game3DAudio?.playMechanism();
        window.Game3DAudio?.playCorrect();
        if (lamps[idx]) {
          lamps[idx].material.color.setHex(0x4ade80);
          lamps[idx].material.emissive = new THREE.Color(0x22c55e);
          lamps[idx].material.emissiveIntensity = 0.6;
        }
        if (arms[idx]) arms[idx].active = true;
        if (gears[idx]) gears[idx].speed = 4.5;
      },
      encourageWrong() {
        engine.player?.setState("think", 1.2);
        window.Game3DAudio?.playGentleWrong();
      },
      moveToPlatform(idx, onArrive) {
        const p = platforms[Math.min(idx, platforms.length - 1)];
        if (!p) return;
        engine.setPaused(false);
        engine.setMovementLocked(true);
        engine.moveToAuto(p.x, p.y + 0.3, p.z, () => {
          engine.setMovementLocked(true);
          if (onArrive) onArrive();
        }, true);
      },
      celebrateVictory() {
        const g = platforms[platforms.length - 1];
        engine.player?.setState("dance", 4.0);
        window.Game3DAudio?.playVictory();
        [0xf43f5e, 0xfacc15, 0x38bdf8, 0x4ade80].forEach((c, i) => {
          setTimeout(() => {
            engine.spawnParticles(g.x + (i - 1.5) * 1.2, 2.5, g.z, c, 24);
          }, i * 220);
        });
      }
    };
  }

  // 第三關：3D 生字拼圖尋寶島（浮空島嶼、寶箱開啟機關、金色光芒）
  function buildPuzzleTreasureScene(engine, options = {}) {
    const THREE = window.THREE;
    const total = Math.max(1, options.totalQuestions || 5);
    const controlMode = options.controlMode || "normal";

    engine.clearWorld();
    engine.scene.background = new THREE.Color(0xbae6fd);
    engine.scene.fog = new THREE.FogExp2(0xbae6fd, 0.007);

    // 蔚藍海洋水面與熱帶棕櫚樹（對齊第三關參考圖）
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 240),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.88 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, -1.6, -45);
    engine.scene.add(ocean);

    const spacing = 9.0;
    const platforms = [];
    const chests = [];
    const islandCols = [0xfde68a, 0x86efac, 0xfde68a, 0x93c5fd, 0xfef08a];

    for (let i = 0; i <= total; i++) {
      const z = -i * spacing;
      const x = i === 0 || i === total ? 0 : (i % 2 === 0 ? -2.0 : 2.0);
      const y = i * 0.35;
      const isGoal = i === total;

      const plat = engine.addCylinderPlatform(
        x,
        y - 0.5,
        z,
        isGoal ? 4.0 : 3.2,
        1.0,
        isGoal ? 0xfacc15 : islandCols[i % islandCols.length]
      );
      platforms.push({ x, y, z, plat });

      // 木箱與熱帶棕櫚樹裝飾
      if (!isGoal) {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.75, 0.75),
          new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 })
        );
        crate.position.set(x + (i % 2 === 0 ? -1.9 : 1.9), y + 0.38, z + 0.8);
        engine.scene.add(crate);

        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.22, 2.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x92400e })
        );
        trunk.position.set(x + (i % 2 === 0 ? -2.2 : 2.2), y + 1.1, z - 1.2);
        const leaves = new THREE.Mesh(
          new THREE.ConeGeometry(1.1, 0.9, 7),
          new THREE.MeshStandardMaterial({ color: 0x22c55e })
        );
        leaves.position.set(x + (i % 2 === 0 ? -2.2 : 2.2), y + 2.3, z - 1.2);
        engine.scene.add(trunk, leaves);
      }

      // 連接島嶼的踩踏石階
      if (i < total) {
        const nx = i + 1 === total ? 0 : ((i + 1) % 2 === 0 ? -2.0 : 2.0);
        const nz = -(i + 1) * spacing;
        const ny = (i + 1) * 0.35;
        for (let s = 1; s <= 3; s++) {
          const t = s / 4;
          engine.addCylinderPlatform(
            x + (nx - x) * t,
            y + (ny - y) * t - 0.35,
            z + (nz - z) * t,
            1.15,
            0.4,
            0xfef9c3
          );
        }
      }

      // 每座題目島嶼放置 3D 寶箱
      if (!isGoal) {
        const chestGroup = new THREE.Group();
        chestGroup.position.set(x + (i % 2 === 0 ? 1.5 : -1.5), y + 0.1, z);

        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.7, 0.8),
          new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.4 })
        );
        body.position.y = 0.35;

        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.7, -0.4);
        const lid = new THREE.Mesh(
          new THREE.BoxGeometry(1.14, 0.32, 0.84),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.35 })
        );
        lid.position.set(0, 0.16, 0.4);
        lidPivot.add(lid);

        chestGroup.add(body, lidPivot);
        engine.scene.add(chestGroup);
        chests.push({ group: chestGroup, lidPivot, opened: false, x: chestGroup.position.x, y: y + 0.8, z });
        engine.addCoin(x, y + 2.45, z, options.onCollectCoin);
      }
    }

    engine.pos.set(0, 0.5, 0);
    engine.safePos.set(0, 0.5, 0);
    engine.vel.set(0, 0, 0);
    engine.setMovementLocked(true);

    engine.addUpdater((dt) => {
      chests.forEach((c) => {
        if (c.opened && c.lidPivot.rotation.x > -1.3) {
          c.lidPivot.rotation.x -= dt * 3.5;
        }
      });
    });

    return {
      platforms,
      celebrateCorrect(idx) {
        if (controlMode === "challenge") engine.setMovementLocked(false);
        engine.player?.setState("open_chest", 1.2);
        window.Game3DAudio?.playChest();
        window.Game3DAudio?.playCorrect();
        const ch = chests[idx];
        if (ch) {
          ch.opened = true;
          engine.spawnParticles(ch.x, ch.y, ch.z, 0xfacc15, 26);
        }
        const p = platforms[idx];
        if (p?.plat?.mesh) {
          p.plat.mesh.material.emissive = new THREE.Color(0xfacc15);
          p.plat.mesh.material.emissiveIntensity = 0.25;
        }
      },
      encourageWrong() {
        engine.player?.setState("think", 1.2);
        window.Game3DAudio?.playGentleWrong();
      },
      moveToPlatform(idx, onArrive) {
        const p = platforms[Math.min(idx, platforms.length - 1)];
        if (!p) return;
        engine.setPaused(false);
        engine.setMovementLocked(true);
        engine.moveToAuto(p.x, p.y + 0.3, p.z, () => {
          engine.setMovementLocked(true);
          if (onArrive) onArrive();
        }, true);
      },
      celebrateVictory() {
        const g = platforms[platforms.length - 1];
        engine.player?.setState("dance", 4.0);
        window.Game3DAudio?.playVictory();
        [0xfacc15, 0x34d399, 0x38bdf8, 0xf472b6].forEach((c, i) => {
          setTimeout(() => {
            engine.spawnParticles(g.x + (i - 1.5) * 1.2, g.y + 2.5, g.z, c, 24);
          }, i * 220);
        });
      }
    };
  }

  window.Game3DIslands = {
    buildDictationIslandScene,
    buildPartsFactoryScene,
    buildPuzzleTreasureScene
  };
})();
