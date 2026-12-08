// 3D 遊戲橋接控制器：管理大廳、關卡切換、虛擬搖桿、UDL 模式與 2D 相容模式切換
(function () {
  const STORAGE_3D_CFG = "eggy_quiz_3d_settings_v1";

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_3D_CFG);
      if (raw) {
        return Object.assign(
          { enabled3d: true, lowPerf: false, focusMode: false, controlMode: "normal", bgmEnabled: true, muted: false },
          JSON.parse(raw)
        );
      }
    } catch (_) {}
    return { enabled3d: true, lowPerf: false, focusMode: false, controlMode: "normal", bgmEnabled: true, muted: false };
  }

  function saveSettings(cfg) {
    try {
      localStorage.setItem(STORAGE_3D_CFG, JSON.stringify(cfg));
    } catch (_) {}
  }

  class Game3DBridge {
    constructor() {
      this.settings = loadSettings();
      this.engine = null;
      this.islandCtrl = null;
      this.currentKind = null; // lobby | island_listen
    }

    canUse3D() {
      return (
        this.settings.enabled3d &&
        typeof window.THREE !== "undefined" &&
        typeof window.Game3DEngine !== "undefined" &&
        window.Game3DEngine.isWebGLSupported()
      );
    }

    updateSettings(patch) {
      this.settings = Object.assign({}, this.settings, patch);
      saveSettings(this.settings);
      if (window.Game3DAudio) {
        window.Game3DAudio.setMuted(this.settings.muted);
        window.Game3DAudio.setBgmEnabled(this.settings.bgmEnabled);
        if (typeof patch.bgmEnabled === "boolean" || typeof patch.muted === "boolean") {
          if (this.settings.bgmEnabled && !this.settings.muted && this.currentKind) {
            window.Game3DAudio.startBgm(this.currentKind === "lobby" ? "lobby" : "island");
          } else {
            window.Game3DAudio.stopBgm();
          }
        }
      }
      if (this.engine) {
        this.engine.options.lowPerf = this.settings.lowPerf;
        this.engine.options.focusMode = this.settings.focusMode;
        this.engine.setControlMode(this.settings.controlMode);
      }
    }

    destroy() {
      if (this.engine) {
        this.engine.destroy();
        this.engine = null;
      }
      this.islandCtrl = null;
      this.currentKind = null;
      window.Game3DAudio?.stopBgm();
    }

    bindJoystick(wrapEl, knobEl) {
      if (!wrapEl || !knobEl) return;
      let activeId = null;
      const maxR = (wrapEl.clientWidth || 110) * 0.36;

      const updateFromPoint = (clientX, clientY) => {
        const rect = wrapEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
        this.engine?.setJoystick(dx / maxR, dy / maxR);
      };

      const reset = () => {
        activeId = null;
        knobEl.style.transform = "translate(0px, 0px)";
        this.engine?.setJoystick(0, 0);
      };

      wrapEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        activeId = e.pointerId;
        updateFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener("pointermove", (e) => {
        if (activeId !== null && e.pointerId === activeId) {
          updateFromPoint(e.clientX, e.clientY);
        }
      });
      window.addEventListener("pointerup", (e) => {
        if (activeId !== null && e.pointerId === e.pointerId) {
          reset();
        }
      });
      window.addEventListener("pointercancel", reset);
    }

    mountLobby(containerEl, student, progress, callbacks = {}) {
      this.destroy();
      if (!this.canUse3D() || !containerEl) return false;

      this.currentKind = "lobby";
      this.engine = new window.Game3DEngine(containerEl, {
        lowPerf: this.settings.lowPerf,
        focusMode: this.settings.focusMode,
        controlMode: this.settings.controlMode,
        onNearInteractable: callbacks.onNearInteractable
      });

      const char = new window.EggyCharacter3D({
        avatarId: student?.avatar || "yellow_dj",
        outfit: progress?.outfit || {},
        isPlayer: true
      });
      this.engine.setPlayer(char, { x: 0, y: 0.3, z: 3.5 });

      window.Game3DLobby.buildLobbyScene(this.engine, {
        onEnterPortal: callbacks.onEnterPortal
      });

      this.engine.start();
      window.Game3DAudio?.setMuted(this.settings.muted);
      window.Game3DAudio?.setBgmEnabled(this.settings.bgmEnabled);
      window.Game3DAudio?.startBgm("lobby");
      return true;
    }

    mountDictationIsland(containerEl, student, progress, totalQuestions, callbacks = {}) {
      return this.mountQuizScene(containerEl, "listen", student, progress, totalQuestions, callbacks);
    }

    mountQuizScene(containerEl, mode, student, progress, totalQuestions, callbacks = {}) {
      this.destroy();
      if (!this.canUse3D() || !containerEl) return false;

      this.currentKind = `island_${mode}`;
      this.engine = new window.Game3DEngine(containerEl, {
        lowPerf: this.settings.lowPerf,
        focusMode: this.settings.focusMode,
        controlMode: this.settings.controlMode,
        onFallRespawn: callbacks.onFallRespawn
      });

      const char = new window.EggyCharacter3D({
        avatarId: student?.avatar || "yellow_dj",
        outfit: progress?.outfit || {},
        isPlayer: true
      });
      this.engine.setPlayer(char, { x: 0, y: 0.4, z: 0 });

      if (mode === "parts") {
        this.islandCtrl = window.Game3DIslands.buildPartsFactoryScene(this.engine, {
          totalQuestions,
          controlMode: this.settings.controlMode,
          onCollectCoin: callbacks.onCollectCoin
        });
      } else if (mode === "puzzle") {
        this.islandCtrl = window.Game3DIslands.buildPuzzleTreasureScene(this.engine, {
          totalQuestions,
          controlMode: this.settings.controlMode,
          onCollectCoin: callbacks.onCollectCoin
        });
      } else {
        this.islandCtrl = window.Game3DIslands.buildDictationIslandScene(this.engine, {
          totalQuestions,
          controlMode: this.settings.controlMode,
          onCollectCoin: callbacks.onCollectCoin
        });
      }

      this.engine.start();
      window.Game3DAudio?.setMuted(this.settings.muted);
      window.Game3DAudio?.setBgmEnabled(this.settings.bgmEnabled);
      window.Game3DAudio?.startBgm("island");
      return true;
    }

    mountWardrobePreview(containerEl, student, progress) {
      this.destroy();
      if (!this.canUse3D() || !containerEl) return false;

      const THREE = window.THREE;
      this.currentKind = "wardrobe";
      this.engine = new window.Game3DEngine(containerEl, {
        lowPerf: this.settings.lowPerf,
        focusMode: this.settings.focusMode,
        controlMode: "assist",
        cameraOffset: { x: 0, y: 1.5, z: 3.3 },
        cameraLookY: 0.92
      });
      this.engine.clearWorld();
      this.engine.scene.background = new THREE.Color(0xfff1f2);
      this.engine.scene.fog = new THREE.FogExp2(0xfff1f2, 0.015);
      this.engine.camera.position.set(0, 1.5, 3.3);

      // 日系可愛粉彩舞台底座與浮空星星／雲朵
      this.engine.addCylinderPlatform(0, -0.45, 0, 1.65, 0.7, 0xfef08a);
      const neonRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.62, 0.06, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xf472b6 })
      );
      neonRing.rotation.x = Math.PI / 2;
      neonRing.position.y = -0.08;
      this.engine.scene.add(neonRing);

      const decoCols = [0xfde047, 0x7dd3fc, 0xf9a8d4, 0x86efac];
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 10),
          new THREE.MeshStandardMaterial({ color: decoCols[i % decoCols.length], roughness: 0.3 })
        );
        orb.position.set(Math.cos(ang) * 2.4, 0.8 + (i % 2) * 0.6, -1.6 + Math.sin(ang) * 0.6);
        this.engine.scene.add(orb);
      }

      const char = new window.EggyCharacter3D({
        avatarId: student?.avatar || "yellow_dj",
        outfit: progress?.outfit || {},
        isPlayer: true
      });
      char.setState("wardrobe");
      this.engine.setPlayer(char, { x: 0, y: 0.05, z: 0 });
      this.engine.setPaused(true);
      this.engine.start();
      return true;
    }

    mountVictoryStage(containerEl, student, progress) {
      this.destroy();
      if (!this.canUse3D() || !containerEl) return false;

      const THREE = window.THREE;
      this.currentKind = "victory";
      this.engine = new window.Game3DEngine(containerEl, {
        lowPerf: this.settings.lowPerf,
        focusMode: this.settings.focusMode,
        controlMode: "assist",
        cameraOffset: { x: 0, y: 1.75, z: 3.8 },
        cameraLookY: 0.95
      });
      this.engine.clearWorld();
      this.engine.scene.background = new THREE.Color(0xfef3c7);
      this.engine.scene.fog = new THREE.FogExp2(0xfef3c7, 0.012);
      this.engine.camera.position.set(0, 1.75, 3.8);

      // 日系歡樂派對頒獎台（粉彩弧形氣球與彩帶）
      this.engine.addCylinderPlatform(0, -0.45, 0, 1.85, 0.8, 0x38bdf8);
      const podiumRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.82, 0.08, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      podiumRim.rotation.x = Math.PI / 2;
      podiumRim.position.y = -0.02;
      this.engine.scene.add(podiumRim);

      const bCols = [0xf472b6, 0xfacc15, 0x4ade80, 0xa78bfa];
      for (let i = 0; i < 4; i++) {
        const bx = (i - 1.5) * 1.4;
        const bal = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 14, 12),
          new THREE.MeshStandardMaterial({ color: bCols[i], roughness: 0.25 })
        );
        bal.position.set(bx, 1.8 + (i % 2) * 0.4, -1.8);
        this.engine.scene.add(bal);
      }

      const char = new window.EggyCharacter3D({
        avatarId: student?.avatar || "yellow_dj",
        outfit: progress?.outfit || {},
        isPlayer: true
      });
      char.setState("dance");
      this.engine.setPlayer(char, { x: 0, y: 0.05, z: 0 });
      this.engine.setPaused(true);
      this.engine.start();

      this.engine.addUpdater((dt, elapsed) => {
        if (Math.floor(elapsed * 2) !== Math.floor((elapsed - dt) * 2)) {
          const cols = [0xfacc15, 0xf472b6, 0x38bdf8, 0x4ade80];
          this.engine.spawnParticles(
            (Math.random() - 0.5) * 2.6,
            2.4,
            (Math.random() - 0.5) * 1.2,
            cols[Math.floor(Math.random() * cols.length)],
            8
          );
        }
      });
      window.Game3DAudio?.playVictory();
      return true;
    }
  }

  window.Game3DBridge = new Game3DBridge();
})();
