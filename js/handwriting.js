// 手寫板模組：支援滑鼠/觸控/手寫筆、畫筆/橡皮擦/上一步/清空
// 辨識採雙軌機制：優先呼叫後端 /api/handwrite (Google 繁體手寫辨識)，離線時自動啟用本地字形比對演算法

window.STROKE_COUNT_CACHE = window.STROKE_COUNT_CACHE || {};
window.fetchStrokeCount = async function (ch) {
  if (!ch) return 0;
  if (window.STROKE_COUNT_CACHE[ch]) return window.STROKE_COUNT_CACHE[ch];
  try {
    const resp = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(ch)}.json`);
    if (resp.ok) {
      const data = await resp.json();
      const cnt = Array.isArray(data.strokes) ? data.strokes.length : 0;
      if (cnt > 0) window.STROKE_COUNT_CACHE[ch] = cnt;
      return cnt;
    }
  } catch (_) {}
  return 0;
};

window.HandwritingPad = class HandwritingPad {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d");
    this.mode = "pen"; // 'pen' | 'eraser'
    this.drawing = false;
    this.strokes = []; // 用於重繪與復原: [{ mode, points: [{x, y, t}] }]
    this.currentStroke = null;
    this.startTime = Date.now();
    this.penWidth = 10;
    this.eraserWidth = 24;
    this.traceChar = "";

    this._bindEvents();
    this.resize();
    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(() => {
        const r = this.canvas.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (Math.round(r.width) !== this.logicalWidth || Math.round(r.height) !== this.logicalHeight)) {
          this.resize();
        }
      });
      this._ro.observe(this.canvas);
    }
  }

  setTraceChar(ch) {
    this.traceChar = ch || "";
    this.redraw();
    if (this.traceChar && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (this.traceChar) this.redraw();
      });
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width || 340));
    const h = Math.max(260, Math.round(rect.height || 340));
    this.logicalWidth = w;
    this.logicalHeight = h;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.redraw();
  }

  _getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
    const clientX = touch ? touch.clientX : e.clientX;
    const clientY = touch ? touch.clientY : e.clientY;
    return {
      x: Math.round(clientX - rect.left),
      y: Math.round(clientY - rect.top),
      t: Date.now() - this.startTime
    };
  }

  _bindEvents() {
    this.canvas.style.touchAction = "none";
    this.canvas.style.userSelect = "none";
    this._lastDownType = null;
    this._lastDownTime = 0;

    const isInsideCanvas = (e) => {
      if (!this.canvas || !this.canvas.isConnected) return false;
      if (e.target === this.canvas) return true;
      if (e.target && typeof e.target.closest === "function") {
        if (e.target.closest("button, input, select, textarea, a, .hw-toolbar")) return false;
      }
      const modal = document.querySelector(".eggy-modal-backdrop");
      if (modal && !this.canvas.closest(".eggy-modal-backdrop")) return false;
      const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      const cx = touch ? touch.clientX : e.clientX;
      const cy = touch ? touch.clientY : e.clientY;
      if (typeof cx !== "number" || typeof cy !== "number") return false;
      const rect = this.canvas.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && cx >= rect.left && cx <= rect.right && cy >= rect.top && cy <= rect.bottom;
    };

    const start = (e, src) => {
      if (!this.canvas.isConnected) return;
      if (typeof e.button === "number" && e.button > 0 && src !== "touch") return;
      if (!isInsideCanvas(e)) return;
      if (e.cancelable) e.preventDefault();
      if (src === "pointer" && e.target === this.canvas && typeof e.pointerId === "number") {
        try { this.canvas.setPointerCapture?.(e.pointerId); } catch (_) {}
      }
      this._lastDownType = src;
      this._lastDownTime = Date.now();
      this.drawing = true;
      const pt = this._getPos(e);
      this.currentStroke = { mode: this.mode, points: [pt] };
      this.strokes.push(this.currentStroke);
      this.redraw();
    };

    const move = (e, src) => {
      if (!this.canvas.isConnected) return;
      if (!this.drawing && (e.buttons === 1 || e.which === 1) && isInsideCanvas(e)) {
        start(e, src);
        return;
      }
      if (!this.drawing || !this.currentStroke) return;
      if (this._lastDownType && this._lastDownType !== src) return;
      if (e.cancelable) e.preventDefault();
      const pt = this._getPos(e);
      this.currentStroke.points.push(pt);
      this.redraw();
    };

    const end = () => {
      if (!this.drawing) return;
      this.drawing = false;
      this.currentStroke = null;
    };

    // 使用 window capture 階段監聽，確保任何裝置/瀏覽器/白板環境都不會漏接滑鼠或觸控事件
    window.addEventListener("pointerdown", (e) => {
      if (this.canvas.isConnected) {
        this.canvas.setAttribute("data-last-ev", `pd:${e.button}:${Math.round(e.clientX)},${Math.round(e.clientY)}`);
      }
      start(e, "pointer");
    }, true);
    window.addEventListener("pointermove", (e) => move(e, "pointer"), true);
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);

    window.addEventListener("mousedown", (e) => {
      if (this.canvas.isConnected) {
        this.canvas.setAttribute("data-last-ev", `md:${e.button}:${Math.round(e.clientX)},${Math.round(e.clientY)}`);
      }
      if (this._lastDownType === "pointer" && Date.now() - this._lastDownTime < 600) return;
      start(e, "mouse");
    }, true);
    window.addEventListener("mousemove", (e) => move(e, "mouse"), true);
    window.addEventListener("mouseup", end, true);

    window.addEventListener("touchstart", (e) => {
      if (isInsideCanvas(e) && e.cancelable) e.preventDefault();
      if (this._lastDownType === "pointer" && Date.now() - this._lastDownTime < 600) return;
      start(e, "touch");
    }, { capture: true, passive: false });
    window.addEventListener("touchmove", (e) => {
      if ((this.drawing || isInsideCanvas(e)) && e.cancelable) e.preventDefault();
      move(e, "touch");
    }, { capture: true, passive: false });
    window.addEventListener("touchend", end, true);
    window.addEventListener("touchcancel", end, true);
  }

  setMode(mode) {
    this.mode = mode;
  }

  undo() {
    if (this.strokes.length > 0) {
      this.strokes.pop();
      this.redraw();
    }
  }

  clear() {
    this.strokes = [];
    this.startTime = Date.now();
    this.redraw();
  }

  hasInk() {
    return this.strokes.some((s) => s.mode === "pen" && s.points.length > 0);
  }

  getPenStrokeCount() {
    return this.strokes.filter((s) => s.mode === "pen" && s.points.length > 0).length;
  }

  redraw() {
    if (this.canvas) {
      this.canvas.setAttribute("data-strokes", String(this.strokes.length));
      this.canvas.setAttribute("data-mode", this.mode);
    }
    const ctx = this.ctx;
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    ctx.clearRect(0, 0, w, h);

    // 繪製田字格虛線
    ctx.save();
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.restore();

    // 若啟用描紅底字，繪製加大淺灰標楷體底字方便學生描寫
    if (this.traceChar) {
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
      const fontSize = Math.round(Math.min(w, h) * 1.02);
      ctx.font = `500 ${fontSize}px "DFKai-SB", "標楷體", "BiauKai", "BiauKaiTC", "cwTeXKai", "Kaiti TC", "STKaiti", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.traceChar, w / 2, h / 2 + 2);
      ctx.restore();
    }

    // 繪製筆畫
    for (const stroke of this.strokes) {
      if (!stroke.points.length) continue;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (stroke.mode === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = this.eraserWidth;
        ctx.strokeStyle = "rgba(0,0,0,1)";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = this.penWidth;
        ctx.strokeStyle = "#1E293B";
      }

      ctx.beginPath();
      const pts = stroke.points;
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 1) {
        ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      } else {
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  // 轉換為 Google Handwrite API 所需格式: [[[x1,x2..],[y1,y2..],[t1,t2..]], ...]
  getInkPayload() {
    return this.strokes
      .filter((s) => s.mode === "pen" && s.points.length > 0)
      .map((s) => [
        s.points.map((p) => p.x),
        s.points.map((p) => p.y),
        s.points.map((p) => p.t)
      ]);
  }

  // 取得純筆跡圖像（無虛線）供離線比對或存檔
  getInkDataUrl() {
    const tmp = document.createElement("canvas");
    tmp.width = 160;
    tmp.height = 160;
    const tctx = tmp.getContext("2d");
    tctx.fillStyle = "#FFFFFF";
    tctx.fillRect(0, 0, 160, 160);
    const sx = 160 / this.logicalWidth;
    const sy = 160 / this.logicalHeight;
    for (const stroke of this.strokes) {
      if (!stroke.points.length) continue;
      tctx.save();
      tctx.lineCap = "round";
      tctx.lineJoin = "round";
      tctx.lineWidth = stroke.mode === "eraser" ? 12 : 5;
      tctx.strokeStyle = stroke.mode === "eraser" ? "#FFFFFF" : "#111827";
      tctx.beginPath();
      tctx.moveTo(stroke.points[0].x * sx, stroke.points[0].y * sy);
      for (let i = 1; i < stroke.points.length; i++) {
        tctx.lineTo(stroke.points[i].x * sx, stroke.points[i].y * sy);
      }
      tctx.stroke();
      tctx.restore();
    }
    return tmp.toDataURL("image/png");
  }

  // 進階字形比對：邊界框正規化 + 膨脹重疊度 + 4x4 區塊密度餘弦相似度
  offlineMatch(targetChar) {
    const size = 48;

    const normalizeToBox = (srcCanvas) => {
      const sctx = srcCanvas.getContext("2d");
      const sw = srcCanvas.width;
      const sh = srcCanvas.height;
      const img = sctx.getImageData(0, 0, sw, sh).data;
      let minX = sw, minY = sh, maxX = -1, maxY = -1;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (img[(y * sw + x) * 4] > 60) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      const out = document.createElement("canvas");
      out.width = size;
      out.height = size;
      const octx = out.getContext("2d");
      octx.fillStyle = "#000";
      octx.fillRect(0, 0, size, size);
      if (maxX < minX || maxY < minY) return { mask: new Uint8Array(size * size), count: 0 };

      const bw = Math.max(1, maxX - minX + 1);
      const bh = Math.max(1, maxY - minY + 1);
      const pad = 4;
      const scale = Math.min((size - pad * 2) / bw, (size - pad * 2) / bh);
      const dw = bw * scale;
      const dh = bh * scale;
      const dx = (size - dw) / 2;
      const dy = (size - dh) / 2;
      octx.drawImage(srcCanvas, minX, minY, bw, bh, dx, dy, dw, dh);

      const outData = octx.getImageData(0, 0, size, size).data;
      const mask = new Uint8Array(size * size);
      let count = 0;
      for (let i = 0; i < size * size; i++) {
        if (outData[i * 4] > 65) {
          mask[i] = 1;
          count++;
        }
      }
      return { mask, count };
    };

    const userRaw = document.createElement("canvas");
    userRaw.width = 128;
    userRaw.height = 128;
    const uctx = userRaw.getContext("2d");
    uctx.fillStyle = "#000";
    uctx.fillRect(0, 0, 128, 128);
    const sx = 128 / this.logicalWidth;
    const sy = 128 / this.logicalHeight;
    uctx.lineCap = "round";
    uctx.lineJoin = "round";
    uctx.lineWidth = 7;
    uctx.strokeStyle = "#FFF";
    for (const stroke of this.strokes) {
      if (stroke.mode !== "pen" || !stroke.points.length) continue;
      uctx.beginPath();
      uctx.moveTo(stroke.points[0].x * sx, stroke.points[0].y * sy);
      for (let i = 1; i < stroke.points.length; i++) {
        uctx.lineTo(stroke.points[i].x * sx, stroke.points[i].y * sy);
      }
      uctx.stroke();
    }

    const tmplRaw = document.createElement("canvas");
    tmplRaw.width = 128;
    tmplRaw.height = 128;
    const tctx = tmplRaw.getContext("2d");
    tctx.fillStyle = "#000";
    tctx.fillRect(0, 0, 128, 128);
    tctx.fillStyle = "#FFF";
    tctx.font = `500 96px "DFKai-SB", "標楷體", "BiauKai", "BiauKaiTC", "cwTeXKai", "Kaiti TC", "STKaiti", serif`;
    tctx.textAlign = "center";
    tctx.textBaseline = "middle";
    tctx.fillText(targetChar, 64, 66);

    const user = normalizeToBox(userRaw);
    const tmpl = normalizeToBox(tmplRaw);
    if (user.count < 20 || tmpl.count === 0) return { matched: false, score: 0 };

    // 1. 極嚴格膨脹重疊度 (1px 容錯，確保筆畫不能缺漏或亂撇)
    let hitU = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!user.mask[y * size + x]) continue;
        let near = false;
        for (let dy = -1; dy <= 1 && !near; dy++) {
          for (let dx = -1; dx <= 1 && !near; dx++) {
            const ny = y + dy, nx = x + dx;
            if (ny >= 0 && ny < size && nx >= 0 && nx < size && tmpl.mask[ny * size + nx]) near = true;
          }
        }
        if (near) hitU++;
      }
    }
    let hitT = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!tmpl.mask[y * size + x]) continue;
        let near = false;
        for (let dy = -1; dy <= 1 && !near; dy++) {
          for (let dx = -1; dx <= 1 && !near; dx++) {
            const ny = y + dy, nx = x + dx;
            if (ny >= 0 && ny < size && nx >= 0 && nx < size && user.mask[ny * size + nx]) near = true;
          }
        }
        if (near) hitT++;
      }
    }
    const precision = hitU / user.count;
    const recall = hitT / tmpl.count;

    // 2. 6x6 細部區塊密度餘弦相似度 + 缺漏區塊偵測 (抓出如「夠」少寫一個「夕」)
    const uVec = new Float32Array(36);
    const tVec = new Float32Array(36);
    const uQuad = [0, 0, 0, 0];
    const tQuad = [0, 0, 0, 0];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const bi = Math.floor(y / 8) * 6 + Math.floor(x / 8);
        const qi = (y >= size / 2 ? 2 : 0) + (x >= size / 2 ? 1 : 0);
        if (user.mask[y * size + x]) { uVec[bi] += 1; uQuad[qi] += 1; }
        if (tmpl.mask[y * size + x]) { tVec[bi] += 1; tQuad[qi] += 1; }
      }
    }
    let dot = 0, normU = 0, normT = 0;
    let missedBlocks = 0;
    for (let i = 0; i < 36; i++) {
      dot += uVec[i] * tVec[i];
      normU += uVec[i] * uVec[i];
      normT += tVec[i] * tVec[i];
      if (tVec[i] >= 4 && uVec[i] === 0) {
        missedBlocks += 1;
      }
    }
    const cosine = normU && normT ? dot / (Math.sqrt(normU) * Math.sqrt(normT)) : 0;

    // 3. 四象限缺漏檢查
    let missingQuad = missedBlocks >= 2;
    for (let q = 0; q < 4; q++) {
      const tRatio = tQuad[q] / tmpl.count;
      const uRatio = uQuad[q] / user.count;
      if (tRatio >= 0.11 && uRatio < tRatio * 0.50) {
        missingQuad = true;
      }
    }

    let score = precision * 0.3 + recall * 0.4 + cosine * 0.3;
    if (missedBlocks > 0) score = Math.max(0, score - missedBlocks * 0.08);
    if (missingQuad) score *= 0.68;
    return {
      matched: !missingQuad && missedBlocks <= 1 && score >= 0.78 && precision >= 0.64 && recall >= 0.70 && cosine >= 0.84,
      score,
      precision,
      recall,
      cosine,
      missingQuad,
      missedBlocks,
      penStrokeCount: this.getPenStrokeCount()
    };
  }

  async recognize(targetChar) {
    if (!this.hasInk()) {
      return { ok: false, empty: true, candidates: [] };
    }
    const ink = this.getInkPayload();
    const isLocal = /^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
      window.location.hostname
    );

    if (isLocal) {
      try {
        const resp = await fetch("/api/handwrite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ink,
            width: this.logicalWidth,
            height: this.logicalHeight
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && Array.isArray(data.candidates) && data.candidates.length > 0) {
            return { ok: true, source: "google", candidates: data.candidates };
          }
        }
      } catch (_) {}
    } else {
      // 公開網站模式：使用 text/plain 避免 CORS preflight，直接連線 Google 手寫辨識
      const payload = JSON.stringify({
        options: "enable_pre_space",
        requests: [{
          writing_guide: {
            writing_area_width: this.logicalWidth,
            writing_area_height: this.logicalHeight
          },
          ink,
          language: "zh_TW"
        }]
      });
      for (const ct of ["application/json", "text/plain;charset=UTF-8"]) {
        try {
          const resp = await fetch(
            "https://inputtools.google.com/request?itc=zh-hant-t-i0-handwrit&app=demopage",
            {
              method: "POST",
              headers: { "Content-Type": ct },
              body: payload
            }
          );
          if (resp.ok) {
            const data = await resp.json();
            if (Array.isArray(data) && data[0] === "SUCCESS") {
              return { ok: true, source: "google", candidates: data[1][0][1] || [] };
            }
          }
        } catch (_) {}
      }
    }

    const offline = this.offlineMatch(targetChar);
    return {
      ok: true,
      source: "offline",
      candidates: offline.matched ? [targetChar] : [],
      offlineScore: offline.score
    };
  }
};
