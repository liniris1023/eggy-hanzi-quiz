// 3D 遊戲引擎、第三人稱鏡頭、物理碰撞與粒子特效模組（Three.js）
(function () {
  class Game3DEngine {
    constructor(containerEl, options = {}) {
      this.container = containerEl;
      this.options = Object.assign(
        {
          lowPerf: false,
          focusMode: false,
          controlMode: "normal", // assist | normal | challenge
          cameraOffset: { x: 0, y: 6.2, z: 9.5 },
          cameraLookY: 1.1,
          onNearInteractable: null,
          onFallRespawn: null
        },
        options
      );

      this.THREE = window.THREE;
      this.running = false;
      this.paused = false;
      this.rafId = null;
      this.lastTime = 0;

      // 物理與玩家狀態
      this.platforms = []; // { mesh, minX, maxX, minZ, maxZ, topY, type, vx, vz, basePos, range, speed, axis, phase }
      this.obstacles = []; // { mesh, cx, cz, y, radius, speed }
      this.interactables = []; // { id, label, icon, x, y, z, radius, mesh, action }
      this.coins = []; // { mesh, x, y, z, collected, onCollect }
      this.updaters = []; // (dt, elapsed) => void
      this.particles = []; // { mesh, vx, vy, vz, life, maxLife }

      this.player = null;
      this.pos = new this.THREE.Vector3(0, 1, 0);
      this.vel = new this.THREE.Vector3(0, 0, 0);
      this.yaw = 0;
      this.grounded = false;
      this.movementLocked = false;
      this.safePos = new this.THREE.Vector3(0, 1, 0);
      this.autoTarget = null; // { x, y, z, onArrive }
      this.nearInteractable = null;

      // 輸入狀態
      this.keys = {};
      this.joyVec = { x: 0, y: 0 };
      this.jumpPressed = false;
      this.rollTimer = 0;
      this.elapsed = 0;

      this._initRenderer();
      this._bindInputs();
    }

    static isWebGLSupported() {
      try {
        const c = document.createElement("canvas");
        return !!(
          window.WebGLRenderingContext &&
          (c.getContext("webgl") || c.getContext("experimental-webgl"))
        );
      } catch (e) {
        return false;
      }
    }

    _initRenderer() {
      const THREE = this.THREE;
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xcffafe);
      this.scene.fog = new THREE.FogExp2(0xdbeafe, this.options.lowPerf ? 0.01 : 0.008);

      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 220);
      this.camera.position.set(0, 7, 11);

      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.options.lowPerf,
        powerPreference: "high-performance"
      });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(this.options.lowPerf ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = !this.options.lowPerf;
      if (!this.options.lowPerf) {
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      this.container.innerHTML = "";
      this.container.appendChild(this.renderer.domElement);

      // 柔和糖果色光影
      const hemi = new THREE.HemisphereLight(0xffffff, 0xfde68a, 0.92);
      hemi.position.set(0, 30, 0);
      this.scene.add(hemi);

      const dir = new THREE.DirectionalLight(0xfffbeb, 0.85);
      dir.position.set(14, 24, 16);
      if (!this.options.lowPerf) {
        dir.castShadow = true;
        dir.shadow.mapSize.width = 1024;
        dir.shadow.mapSize.height = 1024;
        dir.shadow.camera.near = 2;
        dir.shadow.camera.far = 80;
        const d = 26;
        dir.shadow.camera.left = -d;
        dir.shadow.camera.right = d;
        dir.shadow.camera.top = d;
        dir.shadow.camera.bottom = -d;
      }
      this.scene.add(dir);

      this._onResize = () => {
        if (!this.container || !this.renderer) return;
        const nw = this.container.clientWidth || window.innerWidth;
        const nh = this.container.clientHeight || window.innerHeight;
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      };
      window.addEventListener("resize", this._onResize);
    }

    _bindInputs() {
      this._onKeyDown = (e) => {
        if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
        const k = e.code;
        this.keys[k] = true;
        if (k === "Space") {
          e.preventDefault();
          this.triggerJump();
        } else if (k === "ShiftLeft" || k === "ShiftRight") {
          this.triggerRoll();
        }
      };
      this._onKeyUp = (e) => {
        this.keys[e.code] = false;
      };
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
    }

    setJoystick(x, y) {
      this.joyVec.x = Math.max(-1, Math.min(1, x));
      this.joyVec.y = Math.max(-1, Math.min(1, y));
    }

    triggerJump() {
      if (this.paused) return;
      if (this.grounded) {
        this.vel.y = 11.2;
        this.grounded = false;
        if (this.player) this.player.setState("jump", 0.5);
        window.Game3DAudio?.playJump();
      }
    }

    triggerRoll() {
      if (this.paused || this.rollTimer > 0) return;
      this.rollTimer = 0.45;
      if (this.player) this.player.setState("roll", 0.45);
      window.Game3DAudio?.playJump();
    }

    setPaused(p) {
      this.paused = !!p;
    }

    setMovementLocked(locked) {
      this.movementLocked = !!locked;
      if (this.movementLocked) {
        this.vel.x = 0;
        this.vel.z = 0;
      }
    }

    addCoin(x, y, z, onCollect = null) {
      const THREE = this.THREE;
      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.14, 18),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.25,
          metalness: 0.5,
          roughness: 0.2
        })
      );
      coin.rotation.x = Math.PI / 2;
      coin.position.set(x, y, z);
      this.scene.add(coin);
      this.coins.push({ mesh: coin, x, y, z, collected: false, onCollect });
      return coin;
    }

    setControlMode(mode) {
      this.options.controlMode = mode;
    }

    setPlayer(eggyChar, startPos = { x: 0, y: 1, z: 0 }) {
      if (this.player && this.player.root) {
        this.scene.remove(this.player.root);
      }
      this.player = eggyChar;
      this.pos.set(startPos.x, startPos.y, startPos.z);
      this.safePos.copy(this.pos);
      this.vel.set(0, 0, 0);
      this.player.root.position.copy(this.pos);
      this.scene.add(this.player.root);
    }

    addPlatformBox(x, y, z, w, h, d, color = 0xffffff, extra = {}) {
      const THREE = this.THREE;
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.45,
        metalness: 0.05
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.receiveShadow = true;
      mesh.castShadow = !this.options.lowPerf;
      this.scene.add(mesh);

      const plat = Object.assign(
        {
          mesh,
          w,
          h,
          d,
          minX: x - w / 2,
          maxX: x + w / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          topY: y + h / 2,
          type: "solid", // solid | bounce | moving
          basePos: new THREE.Vector3(x, y, z),
          vx: 0,
          vz: 0
        },
        extra
      );
      this.platforms.push(plat);
      return plat;
    }

    addCylinderPlatform(x, y, z, radius, h, color = 0xfef3c7, extra = {}) {
      const THREE = this.THREE;
      const geo = new THREE.CylinderGeometry(radius, radius * 0.92, h, 28);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.receiveShadow = true;
      mesh.castShadow = !this.options.lowPerf;
      this.scene.add(mesh);

      const plat = Object.assign(
        {
          mesh,
          w: radius * 2,
          h,
          d: radius * 2,
          isCircle: true,
          radius,
          cx: x,
          cz: z,
          topY: y + h / 2,
          type: "solid",
          basePos: new THREE.Vector3(x, y, z),
          vx: 0,
          vz: 0
        },
        extra
      );
      this.platforms.push(plat);
      return plat;
    }

    addInteractable(item) {
      this.interactables.push(item);
    }

    addUpdater(fn) {
      this.updaters.push(fn);
    }

    moveToAuto(x, y, z, onArrive = null, hop = false) {
      this.autoTarget = {
        x,
        y,
        z,
        onArrive,
        hop,
        startX: this.pos.x,
        startY: this.pos.y,
        startZ: this.pos.z,
        progress: 0
      };
    }

    spawnParticles(x, y, z, color = 0xfacc15, count = 16) {
      if (this.options.focusMode) count = Math.min(count, 5);
      if (this.options.lowPerf) count = Math.min(count, 8);
      const THREE = this.THREE;
      const geo = new THREE.SphereGeometry(0.14, 8, 8);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        this.scene.add(mesh);
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 5;
        this.particles.push({
          mesh,
          vx: Math.cos(ang) * spd,
          vy: 3 + Math.random() * 5,
          vz: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.4
        });
      }
    }

    clearWorld() {
      const keep = new Set();
      this.scene.children.forEach((c) => {
        if (c.isLight) keep.add(c);
      });
      this.scene.children.slice().forEach((c) => {
        if (!keep.has(c)) this.scene.remove(c);
      });
      if (this.player && this.player.root) {
        this.scene.add(this.player.root);
      }
      this.platforms = [];
      this.obstacles = [];
      this.interactables = [];
      this.coins = [];
      this.updaters = [];
      this.particles = [];
      this.autoTarget = null;
      this.nearInteractable = null;
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        this.rafId = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this._step(dt);
        this.renderer.render(this.scene, this.camera);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    _step(dt) {
      this.elapsed += dt;

      // 更新場景動畫與移動平台
      for (const p of this.platforms) {
        if (p.type === "moving") {
          const prevX = p.mesh.position.x;
          const prevZ = p.mesh.position.z;
          const offset = Math.sin(this.elapsed * (p.speed || 1.4) + (p.phase || 0)) * (p.range || 2.5);
          if (p.axis === "z") {
            p.mesh.position.z = p.basePos.z + offset;
          } else {
            p.mesh.position.x = p.basePos.x + offset;
          }
          p.vx = (p.mesh.position.x - prevX) / Math.max(dt, 0.001);
          p.vz = (p.mesh.position.z - prevZ) / Math.max(dt, 0.001);
          p.minX = p.mesh.position.x - p.w / 2;
          p.maxX = p.mesh.position.x + p.w / 2;
          p.minZ = p.mesh.position.z - p.d / 2;
          p.maxZ = p.mesh.position.z + p.d / 2;
        }
      }

      for (const fn of this.updaters) {
        fn(dt, this.elapsed);
      }

      // 旋轉金幣並檢查玩家是否跳躍／走過吃到金幣
      for (const c of this.coins) {
        if (c.collected) continue;
        c.mesh.rotation.z += dt * 3.0;
        if (this.player) {
          const dx = this.pos.x - c.x;
          const dy = (this.pos.y + 0.95) - c.y;
          const dz = this.pos.z - c.z;
          if (Math.hypot(dx, dz) <= 1.65 && Math.abs(dy) <= 1.35) {
            c.collected = true;
            c.mesh.visible = false;
            window.Game3DAudio?.playCoin();
            this.spawnParticles(c.x, c.y, c.z, 0xfacc15, 16);
            if (c.onCollect) c.onCollect();
          }
        }
      }

      // 更新粒子
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          this.scene.remove(pt.mesh);
          this.particles.splice(i, 1);
          continue;
        }
        pt.vy -= 14 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.material.opacity = 1 - pt.life / pt.maxLife;
      }

      if (!this.player) return;

      // 玩家移動邏輯（未暫停時）
      let moveX = 0;
      let moveZ = 0;

      if (!this.paused) {
        if (this.autoTarget) {
          const at = this.autoTarget;
          const dx = at.x - at.startX;
          const dz = at.z - at.startZ;
          const totalDist = Math.max(0.1, Math.hypot(dx, dz));
          if (at.hop) {
            at.progress = Math.min(1, at.progress + dt * 1.35);
            const t = at.progress;
            this.pos.x = at.startX + dx * t;
            this.pos.z = at.startZ + dz * t;
            const baseLineY = at.startY + (at.y - at.startY) * t;
            const arc = Math.sin(t * Math.PI) * 2.1;
            this.pos.y = baseLineY + arc;
            this.yaw = Math.atan2(dx, dz);
            this.player.setState(t < 0.9 ? "jump" : "idle");
            if (t >= 1) {
              this.pos.set(at.x, at.y, at.z);
              this.vel.set(0, 0, 0);
              this.grounded = true;
              this.safePos.set(at.x, at.y, at.z);
              this.player.triggerLand();
              window.Game3DAudio?.playLand();
              const cb = at.onArrive;
              this.autoTarget = null;
              if (cb) cb();
            }
            this.player.root.position.copy(this.pos);
            this.player.root.rotation.y = this.yaw;
            this.player.update(dt, Math.max(0, this.pos.y - at.y));
            this._updateCamera(dt);
            return;
          }
          const remDx = at.x - this.pos.x;
          const remDz = at.z - this.pos.z;
          const dist = Math.hypot(remDx, remDz);
          if (dist < 0.35) {
            const cb = at.onArrive;
            this.autoTarget = null;
            if (cb) cb();
          } else {
            moveX = remDx / dist;
            moveZ = remDz / dist;
          }
        } else if (!this.movementLocked) {
          if (this.keys["KeyA"] || this.keys["ArrowLeft"]) moveX -= 1;
          if (this.keys["KeyD"] || this.keys["ArrowRight"]) moveX += 1;
          if (this.keys["KeyW"] || this.keys["ArrowUp"]) moveZ -= 1;
          if (this.keys["KeyS"] || this.keys["ArrowDown"]) moveZ += 1;
          moveX += this.joyVec.x;
          moveZ += this.joyVec.y;
          const mag = Math.hypot(moveX, moveZ);
          if (mag > 1) {
            moveX /= mag;
            moveZ /= mag;
          }
        }

        if (this.rollTimer > 0) this.rollTimer -= dt;
        const speed = this.rollTimer > 0 ? 11.5 : 6.8;
        this.vel.x = moveX * speed;
        this.vel.z = moveZ * speed;

        if (Math.hypot(moveX, moveZ) > 0.1) {
          const targetYaw = Math.atan2(moveX, moveZ);
          let diff = targetYaw - this.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.yaw += diff * Math.min(1, dt * 12);
        }

        // 重力
        this.vel.y -= 28 * dt;
        const prevY = this.pos.y;
        this.pos.x += this.vel.x * dt;
        this.pos.y += this.vel.y * dt;
        this.pos.z += this.vel.z * dt;

        // 平台碰撞判定
        let landedPlat = null;
        let groundY = -999;
        for (const p of this.platforms) {
          let inside = false;
          if (p.isCircle) {
            const d = Math.hypot(this.pos.x - p.cx, this.pos.z - p.cz);
            inside = d <= p.radius + 0.32;
          } else {
            inside =
              this.pos.x >= p.minX - 0.3 &&
              this.pos.x <= p.maxX + 0.3 &&
              this.pos.z >= p.minZ - 0.3 &&
              this.pos.z <= p.maxZ + 0.3;
          }
          if (inside && prevY >= p.topY - 0.35 && this.pos.y <= p.topY + 0.08 && this.vel.y <= 0) {
            if (p.topY > groundY) {
              groundY = p.topY;
              landedPlat = p;
            }
          }
        }

        const wasGrounded = this.grounded;
        if (landedPlat) {
          this.pos.y = groundY;
          if (landedPlat.type === "bounce") {
            this.vel.y = 15.5;
            this.grounded = false;
            this.player.setState("jump", 0.55);
            window.Game3DAudio?.playBounce();
            this.spawnParticles(this.pos.x, this.pos.y, this.pos.z, 0xf472b6, 10);
          } else {
            this.vel.y = 0;
            this.grounded = true;
            if (landedPlat.type === "moving") {
              this.pos.x += landedPlat.vx * dt;
              this.pos.z += landedPlat.vz * dt;
            }
            if (landedPlat.isSafe !== false) {
              this.safePos.set(this.pos.x, groundY + 0.2, this.pos.z);
            }
            if (!wasGrounded) {
              this.player.triggerLand();
              window.Game3DAudio?.playLand();
            }
          }
        } else {
          this.grounded = false;
        }

        // 旋轉障礙物推開（不扣生字測驗分數）
        for (const ob of this.obstacles) {
          const dx = this.pos.x - ob.cx;
          const dz = this.pos.z - ob.cz;
          const dist = Math.hypot(dx, dz);
          if (dist < ob.radius + 0.5 && Math.abs(this.pos.y - ob.y) < 1.3) {
            const nx = dist > 0.01 ? dx / dist : 1;
            const nz = dist > 0.01 ? dz / dist : 0;
            this.pos.x += nx * 0.45;
            this.pos.z += nz * 0.45;
            this.vel.y = Math.max(this.vel.y, 4.5);
          }
        }

        // 掉落安全重生（不扣分）
        if (this.pos.y < -10) {
          this.pos.copy(this.safePos);
          this.vel.set(0, 0, 0);
          if (this.options.onFallRespawn) this.options.onFallRespawn();
        }

        // 動畫狀態切換
        if (this.rollTimer > 0) {
          this.player.setState("roll");
        } else if (!this.grounded) {
          this.player.setState("jump");
        } else if (Math.hypot(moveX, moveZ) > 0.65) {
          this.player.setState("run");
        } else if (Math.hypot(moveX, moveZ) > 0.1) {
          this.player.setState("walk");
        } else if (this.player.state === "walk" || this.player.state === "run" || this.player.state === "jump") {
          this.player.setState("idle");
        }
      }

      // 套用位置與朝向
      this.player.root.position.copy(this.pos);
      this.player.root.rotation.y = this.yaw;
      this.player.update(dt, Math.max(0, this.pos.y - this.safePos.y));

      // 互動點感應
      let nearest = null;
      let bestDist = Infinity;
      for (const inter of this.interactables) {
        const d = Math.hypot(this.pos.x - inter.x, this.pos.z - inter.z);
        if (d <= (inter.radius || 2.8) && d < bestDist) {
          bestDist = d;
          nearest = inter;
        }
      }
      if ((nearest?.id || null) !== (this.nearInteractable?.id || null)) {
        this.nearInteractable = nearest;
        if (this.options.onNearInteractable) this.options.onNearInteractable(nearest);
      }

      // 第三人稱平滑跟隨鏡頭
      this._updateCamera(dt);
    }

    _updateCamera(dt) {
      const off = this.options.cameraOffset || { x: 0, y: 6.2, z: 9.5 };
      const lookY = typeof this.options.cameraLookY === "number" ? this.options.cameraLookY : 1.1;
      const camTargetX = this.pos.x + off.x;
      const camTargetY = this.pos.y + off.y;
      const camTargetZ = this.pos.z + off.z;
      this.camera.position.x += (camTargetX - this.camera.position.x) * Math.min(1, dt * 6);
      this.camera.position.y += (camTargetY - this.camera.position.y) * Math.min(1, dt * 6);
      this.camera.position.z += (camTargetZ - this.camera.position.z) * Math.min(1, dt * 6);
      this.camera.lookAt(this.pos.x, this.pos.y + lookY, this.pos.z - (off.z > 5 ? 0.5 : 0));
    }

    destroy() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this._onResize);
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      if (this.renderer) {
        this.renderer.dispose();
      }
    }
  }

  window.Game3DEngine = Game3DEngine;
})();
