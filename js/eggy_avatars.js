// 蛋仔派對遊樂園 - 依上傳照片打造之可愛 SVG 蛋仔角色與音效引擎

window.EGGY_AVATARS = [
  { id: "char_01", name: "金黃耳機蛋仔", color: "#FFD43B" },
  { id: "char_02", name: "粉紅雙髮髻", color: "#FF87B2" },
  { id: "char_03", name: "太空人蛋仔", color: "#74C0FC" },
  { id: "char_04", name: "紅帽男孩", color: "#FA5252" },
  { id: "char_05", name: "粉衣熊貓", color: "#FFACC7" },
  { id: "char_06", name: "綠色恐龍", color: "#40C057" }
];

const LEGACY_AVATAR_MAP = {
  yellow_dj: "char_01",
  yellow: "char_01",
  princess: "char_02",
  pink: "char_02",
  astro: "char_03",
  cap_yellow: "char_04",
  duck: "char_04",
  party_red: "char_04",
  purple: "char_04",
  panda: "char_05",
  dog: "char_05",
  dino_green: "char_06",
  dino_blue: "char_06",
  mint: "char_06",
  orange: "char_06"
};

window.getAvatarSvg = function (avatarId, outfit, animated = true) {
  const mappedId = LEGACY_AVATAR_MAP[avatarId] || avatarId;
  const found = window.EGGY_AVATARS.find((a) => a.id === mappedId) || window.EGGY_AVATARS[0];
  const hat = outfit?.hat ? window.EGGY_WARDROBE.find((i) => i.id === outfit.hat) : null;
  const face = outfit?.face ? window.EGGY_WARDROBE.find((i) => i.id === outfit.face) : null;
  const aura = outfit?.aura ? window.EGGY_WARDROBE.find((i) => i.id === outfit.aura) : null;
  const src = animated ? `assets/avatars/${found.id}_anim.gif` : `assets/avatars/${found.id}.png`;
  return `
    <span class="eggy-dressed-wrap">
      ${aura ? `<span class="eggy-acc eggy-acc-aura">${aura.icon}</span>` : ""}
      <img src="${src}" alt="${found.name}" class="eggy-photo-avatar" />
      ${hat ? `<span class="eggy-acc eggy-acc-hat">${hat.icon}</span>` : ""}
      ${face ? `<span class="eggy-acc eggy-acc-face">${face.icon}</span>` : ""}
    </span>
  `;
};

window.EGGY_WARDROBE = [
  { id: "hat_crown", slot: "hat", name: "派對皇冠", icon: "👑", price: 0 },
  { id: "hat_bow", slot: "hat", name: "甜美蝴蝶結", icon: "🎀", price: 20 },
  { id: "hat_grad", slot: "hat", name: "學霸博士帽", icon: "🎓", price: 30 },
  { id: "hat_unicorn", slot: "hat", name: "夢幻獨角", icon: "🦄", price: 45 },
  { id: "hat_cap", slot: "hat", name: "潮流鴨舌帽", icon: "🧢", price: 25 },
  { id: "face_blush", slot: "face", name: "閃亮愛心", icon: "💖", price: 0 },
  { id: "face_glasses", slot: "face", name: "星際墨鏡", icon: "🕶️", price: 30 },
  { id: "face_nerd", slot: "face", name: "聰明眼鏡", icon: "🤓", price: 20 },
  { id: "face_star", slot: "face", name: "星星貼紙", icon: "⭐", price: 15 },
  { id: "aura_rocket", slot: "aura", name: "火箭推進", icon: "🚀", price: 40 },
  { id: "aura_wing", slot: "aura", name: "夢幻翅膀", icon: "🦋", price: 50 },
  { id: "aura_rainbow", slot: "aura", name: "彩虹光環", icon: "🌈", price: 60 },
  { id: "aura_trophy", slot: "aura", name: "冠軍獎盃", icon: "🏆", price: 80 }
];

// Web Audio 遊戲音效
window.EggyAudio = (function () {
  let ctx = null;
  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // 首次點擊即解鎖瀏覽器音效
  if (typeof window !== "undefined") {
    const unlock = () => {
      getCtx();
      window.removeEventListener("pointerdown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
  }

  function tone(freq, dur, type = "sine", vol = 0.16, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    gain.gain.setValueAtTime(vol, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + dur);
  }

  return {
    click() {
      tone(680, 0.06, "triangle", 0.12, 0);
    },
    boing() {
      tone(320, 0.08, "sine", 0.18, 0);
      tone(580, 0.15, "sine", 0.18, 0.06);
    },
    whoosh() {
      tone(240, 0.08, "triangle", 0.14, 0);
      tone(420, 0.1, "triangle", 0.14, 0.06);
      tone(640, 0.12, "triangle", 0.14, 0.12);
    },
    coin() {
      tone(987.77, 0.09, "sine", 0.2, 0);     // B5
      tone(1318.51, 0.22, "sine", 0.22, 0.08); // E6 (經典金幣叮咚聲!)
    },
    correct() {
      tone(523.25, 0.1, "triangle", 0.18, 0);
      tone(659.25, 0.1, "triangle", 0.18, 0.07);
      tone(783.99, 0.12, "triangle", 0.2, 0.14);
      tone(1046.5, 0.25, "sine", 0.2, 0.21);
      // 緊接著金幣聲
      tone(1318.51, 0.18, "sine", 0.18, 0.3);
    },
    wrong() {
      tone(300, 0.16, "sawtooth", 0.08, 0);
      tone(220, 0.24, "sawtooth", 0.08, 0.14);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        tone(f, 0.24, "triangle", 0.18, i * 0.08);
      });
    }
  };
})();
