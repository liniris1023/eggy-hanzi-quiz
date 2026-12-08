// 3D 蛋仔派對音效與背景音樂管理模組（純 Web Audio API，無外部音檔相依）
(function () {
  class Game3DAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmEnabled = true;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.ducked = false;
    }

    _ensureCtx() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.muted) this.stopBgm();
    }

    setBgmEnabled(enabled) {
      this.bgmEnabled = !!enabled;
      if (!this.bgmEnabled) this.stopBgm();
    }

    setDuck(ducked) {
      this.ducked = !!ducked;
    }

    _tone(freq, dur, type = "sine", vol = 0.14, delay = 0) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playJump() {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.16);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playLand() {
      this._tone(140, 0.08, "triangle", 0.1);
    }

    playBounce() {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.24);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    }

    playCoin() {
      this._tone(987.77, 0.09, "sine", 0.13, 0);
      this._tone(1318.51, 0.2, "sine", 0.14, 0.08);
    }

    playMechanism() {
      this._tone(330, 0.1, "triangle", 0.12, 0);
      this._tone(440, 0.12, "triangle", 0.12, 0.09);
      this._tone(659.25, 0.2, "sine", 0.13, 0.18);
    }

    playCorrect() {
      this._tone(523.25, 0.12, "sine", 0.15, 0);
      this._tone(659.25, 0.12, "sine", 0.15, 0.1);
      this._tone(783.99, 0.14, "sine", 0.16, 0.2);
      this._tone(1046.5, 0.28, "sine", 0.18, 0.3);
    }

    playGentleWrong() {
      this._tone(349.23, 0.16, "sine", 0.1, 0);
      this._tone(311.13, 0.24, "sine", 0.1, 0.14);
    }

    playChest() {
      [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, 0.18, "triangle", 0.14, i * 0.08);
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.12, 0.24, 0.38, 0.54, 0.68];
      notes.forEach((n, i) => this._tone(n, 0.24, "triangle", 0.16, times[i]));
    }

    startBgm(theme = "lobby") {
      this.stopBgm();
      if (this.muted || !this.bgmEnabled) return;
      const lobbyNotes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
      const islandNotes = [587.33, 739.99, 880, 739.99, 659.25, 783.99, 987.77, 783.99];
      const seq = theme === "island" ? islandNotes : lobbyNotes;
      this.bgmStep = 0;
      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.bgmEnabled) return;
        const vol = this.ducked ? 0.012 : 0.038;
        const freq = seq[this.bgmStep % seq.length];
        this._tone(freq, 0.22, "sine", vol, 0);
        this.bgmStep += 1;
      }, 360);
    }

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.Game3DAudio = new Game3DAudio();
})();
