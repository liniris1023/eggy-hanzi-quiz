// 3D 原創Q版蛋型角色與動畫狀態機（Three.js）
(function () {
  const AVATAR_COLOR_MAP = {
    yellow_dj: 0xfacc15,
    party_red: 0xf43f5e,
    dino_green: 0x34d399,
    dino_blue: 0x38bdf8,
    princess: 0xf472b6,
    astro: 0xa78bfa,
    panda: 0xf8fafc,
    cap_yellow: 0xfbbf24,
    char_01: 0xfef08a,
    char_02: 0xfda4af,
    char_03: 0x93c5fd,
    char_04: 0x86efac,
    char_05: 0xd8b4fe,
    char_06: 0xfdba74
  };

  class EggyCharacter3D {
    constructor(options = {}) {
      const THREE = window.THREE;
      this.THREE = THREE;
      this.root = new THREE.Group();
      this.visual = new THREE.Group();
      this.root.add(this.visual);

      const baseColor = options.color || AVATAR_COLOR_MAP[options.avatarId] || 0xfacc15;
      this.bodyColor = baseColor;
      this.outfit = Object.assign({ hat: "", face: "", aura: "" }, options.outfit || {});
      this.state = "idle";
      this.stateTimer = 0;
      this.animTime = Math.random() * 10;
      this.blinkTimer = 1.5 + Math.random() * 2.5;
      this.isBlinking = false;
      this.landSquash = 0;

      this._buildMesh(baseColor, options);
      this.applyOutfit(this.outfit);
    }

    _buildMesh(baseColor, options = {}) {
      const THREE = this.THREE;
      // 柔和陰影圓盤
      const shadowGeo = new THREE.CircleGeometry(0.62, 24);
      const shadowMat = new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      this.shadow = new THREE.Mesh(shadowGeo, shadowMat);
      this.shadow.rotation.x = -Math.PI / 2;
      this.shadow.position.y = 0.02;
      this.root.add(this.shadow);

      // 蛋型主體（上略窄、下圓潤，玩具級光澤）
      this.bodyGroup = new THREE.Group();
      this.bodyGroup.position.y = 0.85;
      this.visual.add(this.bodyGroup);

      const bodyGeo = new THREE.SphereGeometry(0.62, 28, 24);
      bodyGeo.scale(1, 1.18, 0.96);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.25,
        metalness: 0.05
      });
      this.bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      this.bodyMesh.castShadow = true;
      this.bodyMesh.receiveShadow = true;
      this.bodyGroup.add(this.bodyMesh);

      // 可愛下半身糖果褲裝
      const pantsGeo = new THREE.SphereGeometry(0.635, 24, 16, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44);
      pantsGeo.scale(1, 1.18, 0.96);
      const pantsColor = options.pantsColor || (baseColor === 0xf43f5e ? 0x38bdf8 : 0xf43f5e);
      const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.32 });
      const pants = new THREE.Mesh(pantsGeo, pantsMat);
      this.bodyGroup.add(pants);

      // 頭頂小呆毛／天線
      const bobbleStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8),
        new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.3 })
      );
      bobbleStem.position.set(0, 0.76, 0);
      const bobbleBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 10, 10),
        new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.25 })
      );
      bobbleBall.position.set(0, 0.85, 0);
      this.bodyGroup.add(bobbleStem, bobbleBall);

      // 玩家頭頂黃色小三角標記（參考蛋仔派對）
      if (options.isPlayer) {
        const marker = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.22, 4),
          new THREE.MeshBasicMaterial({ color: 0xfacc15 })
        );
        marker.rotation.x = Math.PI;
        marker.position.set(0, 1.28, 0);
        this.bodyGroup.add(marker);
        this.playerMarker = marker;
      }

      // 肚皮亮色貼片
      const bellyGeo = new THREE.SphereGeometry(0.42, 20, 16);
      bellyGeo.scale(0.95, 0.92, 0.45);
      const bellyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.5
      });
      const belly = new THREE.Mesh(bellyGeo, bellyMat);
      belly.position.set(0, -0.1, 0.42);
      this.bodyGroup.add(belly);

      // 眼睛與腮紅
      const eyeGeo = new THREE.SphereGeometry(0.075, 14, 12);
      const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
      const hlGeo = new THREE.SphereGeometry(0.024, 8, 8);
      const hlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      this.leftEye = new THREE.Group();
      const le = new THREE.Mesh(eyeGeo, eyeMat);
      const lh = new THREE.Mesh(hlGeo, hlMat);
      lh.position.set(0.022, 0.025, 0.06);
      this.leftEye.add(le, lh);
      this.leftEye.position.set(-0.2, 0.16, 0.54);

      this.rightEye = new THREE.Group();
      const re = new THREE.Mesh(eyeGeo, eyeMat);
      const rh = new THREE.Mesh(hlGeo, hlMat);
      rh.position.set(0.022, 0.025, 0.06);
      this.rightEye.add(re, rh);
      this.rightEye.position.set(0.2, 0.16, 0.54);

      this.bodyGroup.add(this.leftEye, this.rightEye);

      // 腮紅
      const cheekGeo = new THREE.SphereGeometry(0.075, 12, 10);
      cheekGeo.scale(1.2, 0.7, 0.4);
      const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.75 });
      const lc = new THREE.Mesh(cheekGeo, cheekMat);
      lc.position.set(-0.32, 0.04, 0.49);
      const rc = new THREE.Mesh(cheekGeo, cheekMat);
      rc.position.set(0.32, 0.04, 0.49);
      this.bodyGroup.add(lc, rc);

      // 可愛小嘴巴
      const mouthGeo = new THREE.TorusGeometry(0.055, 0.018, 8, 16, Math.PI);
      const mouthMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      this.mouth = new THREE.Mesh(mouthGeo, mouthMat);
      this.mouth.rotation.z = Math.PI;
      this.mouth.position.set(0, 0.05, 0.58);
      this.bodyGroup.add(this.mouth);

      // 雙手
      const armGeo = new THREE.SphereGeometry(0.15, 14, 12);
      armGeo.scale(0.85, 1.35, 0.85);
      const armMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.35 });

      this.leftArm = new THREE.Group();
      this.leftArm.position.set(-0.58, 0.02, 0.04);
      const laMesh = new THREE.Mesh(armGeo, armMat);
      laMesh.position.set(-0.04, -0.1, 0);
      laMesh.castShadow = true;
      this.leftArm.add(laMesh);

      this.rightArm = new THREE.Group();
      this.rightArm.position.set(0.58, 0.02, 0.04);
      const raMesh = new THREE.Mesh(armGeo, armMat);
      raMesh.position.set(0.04, -0.1, 0);
      raMesh.castShadow = true;
      this.rightArm.add(raMesh);

      this.bodyGroup.add(this.leftArm, this.rightArm);

      // 雙腳
      const legGeo = new THREE.SphereGeometry(0.17, 14, 12);
      legGeo.scale(0.95, 0.72, 1.25);
      const legMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });

      this.leftLeg = new THREE.Mesh(legGeo, legMat);
      this.leftLeg.position.set(-0.24, 0.14, 0.04);
      this.leftLeg.castShadow = true;

      this.rightLeg = new THREE.Mesh(legGeo, legMat);
      this.rightLeg.position.set(0.24, 0.14, 0.04);
      this.rightLeg.castShadow = true;

      this.visual.add(this.leftLeg, this.rightLeg);

      // 配件掛載點
      this.hatAnchor = new THREE.Group();
      this.hatAnchor.position.set(0, 0.72, 0);
      this.bodyGroup.add(this.hatAnchor);

      this.faceAnchor = new THREE.Group();
      this.faceAnchor.position.set(0, 0.16, 0.56);
      this.bodyGroup.add(this.faceAnchor);

      this.backAnchor = new THREE.Group();
      this.backAnchor.position.set(0, 0.05, -0.58);
      this.bodyGroup.add(this.backAnchor);

      this.auraAnchor = new THREE.Group();
      this.root.add(this.auraAnchor);
    }

    _clearGroup(g) {
      while (g.children.length > 0) {
        g.remove(g.children[0]);
      }
    }

    applyOutfit(outfit = {}) {
      const THREE = this.THREE;
      this.outfit = Object.assign({}, this.outfit, outfit);
      this._clearGroup(this.hatAnchor);
      this._clearGroup(this.faceAnchor);
      this._clearGroup(this.backAnchor);
      this._clearGroup(this.auraAnchor);

      // 帽子
      if (this.outfit.hat === "hat_crown") {
        const crown = new THREE.Group();
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.2, 0.14, 16),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4, roughness: 0.25 })
        );
        crown.add(base);
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          const tip = new THREE.Mesh(
            new THREE.ConeGeometry(0.06, 0.14, 8),
            new THREE.MeshStandardMaterial({ color: 0xfef08a, metalness: 0.4, roughness: 0.2 })
          );
          tip.position.set(Math.cos(ang) * 0.18, 0.12, Math.sin(ang) * 0.18);
          crown.add(tip);
        }
        this.hatAnchor.add(crown);
      } else if (this.outfit.hat === "hat_unicorn") {
        const horn = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.42, 12),
          new THREE.MeshStandardMaterial({ color: 0xf472b6, metalness: 0.3, roughness: 0.25 })
        );
        horn.position.set(0, 0.12, 0.12);
        horn.rotation.x = 0.25;
        this.hatAnchor.add(horn);
      } else if (this.outfit.hat === "hat_bow") {
        const bowMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 });
        const lb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), bowMat);
        lb.position.set(-0.14, 0, 0);
        lb.rotation.z = 0.25;
        const rb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), bowMat);
        rb.position.set(0.14, 0, 0);
        rb.rotation.z = -0.25;
        this.hatAnchor.add(lb, rb);
      } else if (this.outfit.hat === "hat_grad") {
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.06, 0.55),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
        );
        board.position.y = 0.05;
        this.hatAnchor.add(board);
      } else if (this.outfit.hat === "hat_cap" || this.outfit.hat === "hat_astro") {
        const helmet = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
          new THREE.MeshStandardMaterial({
            color: this.outfit.hat === "hat_astro" ? 0x38bdf8 : 0x2563eb,
            roughness: 0.3
          })
        );
        helmet.position.y = -0.05;
        this.hatAnchor.add(helmet);
      }

      // 臉部飾品
      if (this.outfit.face === "face_glasses" || this.outfit.face === "face_nerd") {
        const glassMat = new THREE.MeshStandardMaterial({
          color: this.outfit.face === "face_nerd" ? 0x334155 : 0x0f172a,
          roughness: 0.15,
          metalness: 0.5
        });
        const lLens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.04), glassMat);
        lLens.position.set(-0.2, 0, 0.02);
        const rLens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.04), glassMat);
        rLens.position.set(0.2, 0, 0.02);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), glassMat);
        this.faceAnchor.add(lLens, rLens, bridge);
      } else if (this.outfit.face === "face_star") {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.08, 0),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.3 })
        );
        star.position.set(0.3, -0.05, 0.02);
        this.faceAnchor.add(star);
      }

      // 背包 / 翅膀 / 光環
      if (this.outfit.back === "back_wings" || this.outfit.aura === "aura_wing") {
        const wingGeo = new THREE.BoxGeometry(0.48, 0.26, 0.06);
        const wingMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.3 });
        const lw = new THREE.Mesh(wingGeo, wingMat);
        lw.position.set(-0.3, 0.08, -0.04);
        lw.rotation.z = 0.38;
        const rw = new THREE.Mesh(wingGeo, wingMat);
        rw.position.set(0.3, 0.08, -0.04);
        rw.rotation.z = -0.38;
        this.backAnchor.add(lw, rw);
      } else if (this.outfit.back === "back_rocket" || this.outfit.aura === "aura_rocket") {
        const pack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 0.45, 12),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
        );
        this.backAnchor.add(pack);
      }

      if (this.outfit.aura && this.outfit.aura !== "aura_wing" && this.outfit.aura !== "aura_rocket") {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.88, 0.045, 10, 32),
          new THREE.MeshBasicMaterial({
            color: this.outfit.aura === "aura_trophy" ? 0xfacc15 : 0xf472b6,
            transparent: true,
            opacity: 0.78
          })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.06;
        this.auraAnchor.add(ring);
      }
    }

    setState(newState, duration = 0) {
      if (this.state !== newState) {
        this.state = newState;
        this.stateTimer = duration;
      } else if (duration > 0) {
        this.stateTimer = duration;
      }
    }

    triggerLand() {
      this.landSquash = 1.0;
    }

    update(dt, heightAboveGround = 0) {
      this.animTime += dt;
      if (this.stateTimer > 0) {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = "idle";
        }
      }

      // 眨眼動畫
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        if (!this.isBlinking) {
          this.isBlinking = true;
          this.blinkTimer = 0.12;
        } else {
          this.isBlinking = false;
          this.blinkTimer = 2.0 + Math.random() * 3.0;
        }
      }
      const eyeScaleY = this.isBlinking ? 0.12 : 1.0;
      this.leftEye.scale.y = eyeScaleY;
      this.rightEye.scale.y = eyeScaleY;

      // 陰影隨高度縮放
      const sFactor = Math.max(0.45, 1 - heightAboveGround * 0.1);
      this.shadow.scale.set(sFactor, sFactor, 1);
      this.shadow.material.opacity = Math.max(0.06, 0.22 - heightAboveGround * 0.03);

      // 落地壓扁彈性恢復
      if (this.landSquash > 0) {
        this.landSquash = Math.max(0, this.landSquash - dt * 5.5);
      }

      // 重置姿態並依狀態套用動畫
      let sx = 1, sy = 1, sz = 1;
      let by = 0.85;
      let brx = 0, bry = 0, brz = 0;
      let lax = 0, laz = 0.25, rax = 0, raz = -0.25;
      let lly = 0.14, rly = 0.14, llz = 0.04, rlz = 0.04;

      const t = this.animTime;

      switch (this.state) {
        case "walk": {
          const f = t * 10;
          by = 0.85 + Math.abs(Math.sin(f)) * 0.08;
          brz = Math.sin(f) * 0.08;
          lax = Math.sin(f) * 0.7;
          rax = -Math.sin(f) * 0.7;
          llz = 0.04 + Math.sin(f) * 0.22;
          rlz = 0.04 - Math.sin(f) * 0.22;
          lly = 0.14 + Math.max(0, Math.cos(f)) * 0.12;
          rly = 0.14 + Math.max(0, -Math.cos(f)) * 0.12;
          break;
        }
        case "run": {
          const f = t * 15;
          by = 0.86 + Math.abs(Math.sin(f)) * 0.12;
          brx = 0.16;
          brz = Math.sin(f) * 0.12;
          lax = Math.sin(f) * 1.1;
          rax = -Math.sin(f) * 1.1;
          llz = 0.04 + Math.sin(f) * 0.32;
          rlz = 0.04 - Math.sin(f) * 0.32;
          lly = 0.14 + Math.max(0, Math.cos(f)) * 0.18;
          rly = 0.14 + Math.max(0, -Math.cos(f)) * 0.18;
          break;
        }
        case "jump": {
          sx = 0.9;
          sy = 1.14;
          sz = 0.9;
          laz = 2.1;
          raz = -2.1;
          lly = 0.22;
          rly = 0.22;
          break;
        }
        case "roll": {
          brx = t * 14;
          by = 0.82;
          break;
        }
        case "wave": {
          brz = Math.sin(t * 4) * 0.06;
          raz = -2.4 + Math.sin(t * 12) * 0.45;
          break;
        }
        case "think": {
          brz = 0.14;
          brx = 0.08;
          rax = -1.2;
          raz = 0.45;
          break;
        }
        case "cheer": {
          const f = t * 10;
          by = 0.88 + Math.abs(Math.sin(f)) * 0.22;
          laz = 2.5 + Math.sin(f) * 0.25;
          raz = -2.5 - Math.sin(f) * 0.25;
          sy = 1 + Math.abs(Math.sin(f)) * 0.08;
          break;
        }
        case "dance": {
          const f = t * 9;
          by = 0.86 + Math.abs(Math.sin(f)) * 0.18;
          bry = Math.sin(t * 4.5) * 0.8;
          brz = Math.sin(f) * 0.15;
          laz = 1.6 + Math.sin(f * 1.5) * 0.8;
          raz = -1.6 + Math.cos(f * 1.5) * 0.8;
          break;
        }
        case "open_chest":
        case "wardrobe": {
          bry = Math.sin(t * 2.5) * 0.35;
          by = 0.86 + Math.sin(t * 5) * 0.05;
          laz = 1.2;
          raz = -1.2;
          break;
        }
        case "sway":
        case "idle":
        default: {
          // 待機呼吸 + 輕微左右搖晃
          sy = 1 + Math.sin(t * 3.2) * 0.035;
          sx = 1 - Math.sin(t * 3.2) * 0.025;
          sz = sx;
          brz = Math.sin(t * 1.8) * 0.045;
          break;
        }
      }

      if (this.landSquash > 0) {
        const sq = this.landSquash * 0.22;
        sy -= sq;
        sx += sq * 0.7;
        sz += sq * 0.7;
        by -= sq * 0.4;
      }

      this.visual.scale.set(sx, sy, sz);
      this.bodyGroup.position.y = by;
      this.bodyGroup.rotation.set(brx, bry, brz);
      this.leftArm.rotation.set(lax, 0, laz);
      this.rightArm.rotation.set(rax, 0, raz);
      this.leftLeg.position.set(-0.24, lly, llz);
      this.rightLeg.position.set(0.24, rly, rlz);

      if (this.auraAnchor.children.length > 0) {
        this.auraAnchor.rotation.y += dt * 1.8;
      }
      if (this.playerMarker) {
        this.playerMarker.position.y = 1.28 + Math.sin(t * 4.5) * 0.08;
        this.playerMarker.rotation.y += dt * 2.2;
      }
    }
  }

  window.EggyCharacter3D = EggyCharacter3D;
})();
