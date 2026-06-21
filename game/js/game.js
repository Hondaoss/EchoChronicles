const Game = {
  data: null,
  isProcessing: false,

  init() {
    this.data = SaveSystem.load();
    this.updateUI();
    this.updateStageUI();
    this.renderHistory();
    this.showNotification("🌱 心灵花园已苏醒，分享你的心情吧");
  },

  submitEmotion() {
    if (this.isProcessing) return;
    const input = document.getElementById("emotion-input");
    const text = input.value.trim();
    if (!text) {
      this.showNotification("💭 说点什么吧...");
      return;
    }

    this.isProcessing = true;
    const submitBtn = document.getElementById("submit-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = "🌌 解析中...";

    // Analyze emotion
    const result = EmotionEngine.analyze(text);
    const feedback = EmotionEngine.getFeedback(result);

    // Calculate crystals
    const crystals = Math.max(1, Math.floor(result.strength * 5));

    // Trigger character animation
    Character.triggerAnim(feedback.emotion);
    
    // Update character style from save data
    if (this.data.character) {
      Character.style.hairStyle = this.data.character.hairStyle || 0;
      Character.style.hairColor = this.data.character.hairColor || '#4A2C2A';
      Character.style.eyeColor = this.data.character.eyeColor || '#4A90D9';
      Character.style.outfitColor = this.data.character.outfitColor || '#FF6B6B';
      Character.style.accessory = this.data.character.accessory || 0;
      Character.style.eyeShape = this.data.character.eyeShape || 0;
      Character.style.outfitTop = this.data.character.outfitTop || 0;
      Character.style.outfitBottom = this.data.character.outfitBottom || 0;
      Character.style.shoes = this.data.character.shoes || 0;
    }
    
    // Update data

    this.data = SaveSystem.addEntry(feedback.emotion, text, crystals);

    // Visual feedback
    IslandRenderer.triggerEffect(feedback);

    // Show feedback
    this.showEmotionFeedback(feedback, crystals);

    // Update UI
    this.updateUI();
    this.updateStageUI();
    this.renderHistory();

    // Clear input
    input.value = "";

    setTimeout(() => {
      this.isProcessing = false;
      submitBtn.disabled = false;
      submitBtn.textContent = "💫 分享心情";
    }, 1000);
  },

  showEmotionFeedback(feedback, crystals) {
    const overlay = document.getElementById("emotion-feedback");
    const icon = document.getElementById("feedback-icon");
    const name = document.getElementById("feedback-name");
    const intensity = document.getElementById("feedback-intensity");
    const reward = document.getElementById("feedback-reward");

    icon.textContent = feedback.icon;
    name.textContent = feedback.name;
    intensity.textContent = `${feedback.intensity}的${feedback.name}情绪`;
    intensity.style.color = feedback.color;
    reward.textContent = `+${crystals} 💎 情绪结晶`;

    overlay.style.opacity = 1;
    overlay.style.transform = "translateY(0)";

    setTimeout(() => {
      overlay.style.opacity = 0;
      overlay.style.transform = "translateY(-20px)";
    }, 2500);
  },

  updateUI() {
    document.getElementById("crystal-count").textContent = this.data.crystals;
    document.getElementById("day-count").textContent = this.data.day;
    document.getElementById("entry-count").textContent = this.data.totalEntries;
  },

  updateStageUI() {
    const info = SaveSystem.getStageInfo(this.data.stage);
    document.getElementById("stage-name").textContent = `${info.name} (${this.data.stage}/4)`;
    document.getElementById("stage-desc").textContent = info.desc;
    document.getElementById("stage-unlock").textContent = `已解锁: ${info.unlock}`;
  },

  renderHistory() {
    const container = document.getElementById("history-list");
    container.innerHTML = "";

    if (this.data.history.length === 0) {
      container.innerHTML = '<div class="history-empty">还没有记录，分享你的第一条心情吧 🌱</div>';
      return;
    }

    for (const entry of this.data.history.slice(0, 20)) {
      const div = document.createElement("div");
      div.className = "history-item";

      const emo = EmotionEngine.emotions[entry.emotion] || EmotionEngine.emotions.calm;
      const date = new Date(entry.date);
      const timeStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;

      div.innerHTML = `
        <span class="history-emoji">${emo.icon}</span>
        <span class="history-text">"${entry.text}"</span>
        <span class="history-meta">
          <span class="history-time">${timeStr}</span>
          <span class="history-crystals">+${entry.crystals}💎</span>
        </span>
      `;

      container.appendChild(div);
    }
  },

  showNotification(msg) {
    const el = document.getElementById("notification");
    el.textContent = msg;
    el.style.opacity = 1;
    el.style.transform = "translateY(0)";
    setTimeout(() => {
      el.style.opacity = 0;
      el.style.transform = "translateY(-20px)";
    }, 3000);
  },

  clearData() {
    if (confirm("确定要清除所有数据吗？这不可撤销！")) {
      localStorage.removeItem(SaveSystem.KEY);
      this.data = SaveSystem.load();
      this.updateUI();
      this.updateStageUI();
      this.renderHistory();
      this.showNotification("🗑️ 数据已清除，小岛回归初始状态");
    }
  }
};

// ===== Customization Functions =====
function cycleHair() {
  const styles = [0, 1, 2, 3];
  Character.style.hairStyle = styles[(styles.indexOf(Character.style.hairStyle) + 1) % styles.length];
  saveCharacterStyle();
}

function cycleColor(type) {
  const palettes = {
    hair: ["#4A2C2A", "#2C1810", "#8B4513", "#FF6B9D", "#6A5ACD", "#FFD700", "#1A1A2E"],
    eye: ["#4A90D9", "#2ECC71", "#8B4513", "#9B59B6", "#E74C3C", "#1A1A2E", "#FFD700"],
    outfit: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#FF8A65"]
  };
  const key = type;
  const field = key === "hair" ? "hairColor" : key === "eye" ? "eyeColor" : "outfitColor";
  const palette = palettes[key];
  const idx = palette.indexOf(Character.style[field]);
  Character.style[field] = palette[(idx + 1) % palette.length];
  saveCharacterStyle();
}

function cycleAccessory() {
  Character.style.accessory = (Character.style.accessory + 1) % 8;
  saveCharacterStyle();
}

function cycleEyeShape() {
  Character.style.eyeShape = (Character.style.eyeShape + 1) % 4;
  saveCharacterStyle();
}

function cycleOutfitTop() {
  Character.style.outfitTop = (Character.style.outfitTop + 1) % 5;
  saveCharacterStyle();
}

function cycleOutfitBottom() {
  if (Character.style.outfitTop === 2) { Character.style.outfitTop = 0; }
  Character.style.outfitBottom = (Character.style.outfitBottom + 1) % 3;
  saveCharacterStyle();
}

function cycleShoes() {
  Character.style.shoes = (Character.style.shoes + 1) % 3;
  saveCharacterStyle();
}

function randomCharacter() {
  Character.randomStyle();
  saveCharacterStyle();
}

// ===== AI Description Matching =====
function aiMatchDescription() {
  const input = document.getElementById("ai-desc-input");
  const text = input.value.trim();
  if (!text) {
    Game.showNotification("✍️ 输入一个角色描述试试，比如：红发蓝眼的动漫少女");
    return;
  }
  
  Game.showNotification("🤖 正在分析描述...");
  
  // Keyword analysis for character matching
  const result = analyzeDescription(text);
  
  // Apply matched style
  Character.style.hairStyle = result.hairStyle;
  Character.style.hairColor = result.hairColor;
  Character.style.eyeColor = result.eyeColor;
  Character.style.eyeShape = result.eyeShape;
  Character.style.outfitTop = result.outfitTop;
  Character.style.outfitColor = result.outfitColor;
  Character.style.outfitBottom = result.outfitBottom;
  Character.style.shoes = result.shoes;
  Character.style.accessory = result.accessory;
  
  saveCharacterStyle();
  
  const names = {
    0: "短发", 1: "双马尾", 2: "长直", 3: "丸子头", 4: "波浪卷", 5: "侧马尾"
  };
  Game.showNotification("✨ 已匹配: " + names[result.hairStyle] + " + " + result.hairColor + " ✨");
}

function analyzeDescription(text) {
  const lower = text.toLowerCase();
  
  // ===== HAIR STYLE =====
  let hairStyle = 0;
  if (/双马尾|twintail|twin.tail|双子/.test(lower)) hairStyle = 1;
  else if (/长直|长发|long.hair|straight/.test(lower) && !/短/.test(lower)) hairStyle = 2;
  else if (/丸子头|bun/.test(lower)) hairStyle = 3;
  else if (/波浪|卷发|curly|wavy/.test(lower)) hairStyle = 4;
  else if (/侧马尾|ponytail|单马尾/.test(lower)) hairStyle = 5;
  else if (/短发|short/.test(lower)) hairStyle = 0;
  
  // ===== HAIR COLOR =====
  const hairMap = [
    { keywords: ["黑", "dark", "黑色"], color: "#1A1A2E" },
    { keywords: ["棕", "brown", "咖", "褐色"], color: "#8B4513" },
    { keywords: ["金", "yellow", "blond", "e", "金发"], color: "#FFD700" },
    { keywords: ["红", "red", "赤", "红色", "橙"], color: "#FF4500" },
    { keywords: ["粉", "pink", "粉色"], color: "#FF6B9D" },
    { keywords: ["紫", "purple", "紫色", "紫发"], color: "#6A5ACD" },
    { keywords: ["蓝", "blue", "蓝色", "蓝发"], color: "#4A90D9" },
    { keywords: ["白", "white", "银", "silver", "白发"], color: "#D4A574" },
    { keywords: ["茶", "茶色", "亚麻"], color: "#D4A574" },
  ];
  let hairColor = "#4A2C2A"; // default brown/black
  for (const h of hairMap) {
    if (h.keywords.some(k => lower.includes(k))) {
      hairColor = h.color;
      break;
    }
  }
  
  // Special: Asuka match - 明日香
  if (/asuka|ashuka|明日香|アスカ/.test(lower)) {
    hairStyle = 1; // twin tails
    hairColor = "#FF6B00"; // orange-red
  }
  
  // ===== EYE COLOR =====
  const eyeMap = [
    { keywords: ["蓝", "blue", "碧蓝"], color: "#4A90D9" },
    { keywords: ["绿", "green", "翠绿"], color: "#2ECC71" },
    { keywords: ["红", "red", "赤", "血红"], color: "#E74C3C" },
    { keywords: ["紫", "purple", "紫罗兰"], color: "#9B59B6" },
    { keywords: ["金", "gold", "琥珀"], color: "#FFD700" },
    { keywords: ["粉", "pink"], color: "#FF69B4" },
    { keywords: ["黑", "black", "dark"], color: "#1A1A2E" },
    { keywords: ["棕", "brown", "咖", "褐"], color: "#8B4513" },
  ];
  let eyeColor = "#4A90D9";
  for (const e of eyeMap) {
    if (e.keywords.some(k => lower.includes(k))) {
      eyeColor = e.color;
      break;
    }
  }
  
  // ===== EYE SHAPE =====
  let eyeShape = 0;
  if (/星星|star|闪亮/.test(lower)) eyeShape = 3;
  else if (/笑|happy|squint/.test(lower)) eyeShape = 1;
  else if (/酷|cool|冷|narrow/.test(lower)) eyeShape = 2;
  
  // ===== OUTFIT =====
  let outfitTop = 0;
  if (/连衣裙|dress|裙子/.test(lower)) outfitTop = 2;
  else if (/衬衫|shirt|制服/.test(lower)) outfitTop = 1;
  else if (/卫衣|hoodie/.test(lower)) outfitTop = 3;
  else if (/背带|overall/.test(lower)) outfitTop = 4;
  
  let outfitColor = "#FF6B6B";
  const outfitMap = [
    { keywords: ["红", "red", "赤", "红色"], color: "#E53935" },
    { keywords: ["白", "white", "白色"], color: "#FFFFFF" },
    { keywords: ["蓝", "blue", "蓝色"], color: "#2196F3" },
    { keywords: ["黑", "black", "黑色"], color: "#333333" },
    { keywords: ["粉", "pink", "粉色"], color: "#FF69B4" },
    { keywords: ["紫", "purple", "紫色"], color: "#9C27B0" },
    { keywords: ["黄", "yellow", "黄色"], color: "#FFEB3B" },
    { keywords: ["绿", "green", "绿色"], color: "#4CAF50" },
  ];
  for (const o of outfitMap) {
    if (o.keywords.some(k => lower.includes(k))) {
      outfitColor = o.color;
      break;
    }
  }
  
  let outfitBottom = 0;
  if (/裙子|skirt/.test(lower)) outfitBottom = 2;
  else if (/长裤|pants|裤子/.test(lower)) outfitBottom = 1;
  if (outfitTop === 2) outfitBottom = 0; // dress = no separate bottom
  
  // ===== SHOES =====
  let shoes = 0;
  if (/靴|boot/.test(lower)) shoes = 1;
  else if (/凉鞋|sandal|拖鞋/.test(lower)) shoes = 2;
  
  // ===== ACCESSORY =====
  let accessory = 0;
  if (/蝴蝶结|bow|ribbon/.test(lower)) accessory = 1;
  else if (/帽子|hat/.test(lower)) accessory = 2;
  else if (/眼镜|glasses|glass/.test(lower)) accessory = 3;
  else if (/耳机|headphone|earphone/.test(lower)) accessory = 4;
  else if (/猫耳|cat.ear|neko/.test(lower)) accessory = 5;
  else if (/皇冠|crown|tiara/.test(lower)) accessory = 6;
  else if (/围巾|scarf/.test(lower)) accessory = 7;
  
  // Asuka specific: headband/headpiece
  if (/asuka|明日香|アスカ|头箍|发箍/.test(lower)) {
    accessory = 1; // bow-like
  }
  
  return {
    hairStyle, hairColor, eyeColor, eyeShape,
    outfitTop, outfitColor, outfitBottom, shoes, accessory
  };
}


// ===== Photo Color Match =====
function uploadPhoto() {
  document.getElementById("photo-input").click();
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  Game.showNotification("📸 正在分析照片颜色...");
  
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      // Draw image to hidden canvas for color sampling
      const hiddenCanvas = document.createElement("canvas");
      hiddenCanvas.width = 100;
      hiddenCanvas.height = 100;
      const ctx = hiddenCanvas.getContext("2d");
      ctx.drawImage(img, 0, 0, 100, 100);
      
      // Sample colors from different regions
      const imageData = ctx.getImageData(0, 0, 100, 100);
      const pixels = imageData.data;
      
      // Top area (hair sample)
      const hairColor = sampleDominantColor(pixels, 100, 100, 0, 0, 100, 30);
      // Middle area (eye/skin sample)  
      const skinColor = sampleDominantColor(pixels, 100, 100, 0, 30, 100, 40);
      // Bottom area (clothing sample)
      const outfitColor = sampleDominantColor(pixels, 100, 100, 0, 60, 100, 40);
      
      // Match to nearest palette colors
      Character.style.hairColor = nearestColor(hairColor, HAIR_PALETTE);
      Character.style.eyeColor = nearestColor(skinColor, EYE_PALETTE);
      Character.style.outfitColor = nearestColor(outfitColor, OUTFIT_PALETTE);
      
      // Brightness detection for hair style suggestion
      const brightness = getLuminance(hexToRgb(Character.style.hairColor));
      if (brightness > 180) Character.style.hairStyle = 2; // light = long
      else if (brightness > 100) Character.style.hairStyle = 0; // medium = short
      else Character.style.hairStyle = 1; // dark = twin tails
      
      // Show thumbnail
      const thumbnail = document.getElementById("photo-thumbnail");
      thumbnail.src = e.target.result;
      thumbnail.style.display = "block";
      
      saveCharacterStyle();
      Game.showNotification("✨ 已根据照片匹配角色形象！");
      
      // Reset file input
      event.target.value = "";
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Color palettes
const HAIR_PALETTE = ["#1A1A2E", "#4A2C2A", "#2C1810", "#8B4513", "#D4A574", "#FFD700", "#FF4500", "#FF6B9D", "#6A5ACD", "#4A90D9", "#E74C3C", "#FFFFFF"];
const EYE_PALETTE = ["#4A90D9", "#2ECC71", "#8B4513", "#9B59B6", "#E74C3C", "#1A1A2E", "#FFD700", "#FF69B4"];
const OUTFIT_PALETTE = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#FF8A65", "#A1887F", "#81C784", "#CE93D8", "#E53935", "#2196F3", "#333333"];

function sampleDominantColor(pixels, w, h, sx, sy, sw, sh) {
  let rSum = 0, gSum = 0, bSum = 0, count = 0;
  for (let y = sy; y < sy + sh && y < h; y++) {
    for (let x = sx; x < sx + sw && x < w; x++) {
      const idx = (y * w + x) * 4;
      rSum += pixels[idx];
      gSum += pixels[idx + 1];
      bSum += pixels[idx + 2];
      count++;
    }
  }
  return { r: Math.round(rSum / count), g: Math.round(gSum / count), b: Math.round(bSum / count) };
}

function nearestColor(target, palette) {
  let minDist = Infinity;
  let nearest = palette[0];
  for (const color of palette) {
    const c = hexToRgb(color);
    const dist = Math.pow(target.r - c.r, 2) + Math.pow(target.g - c.g, 2) + Math.pow(target.b - c.b, 2);
    if (dist < minDist) {
      minDist = dist;
      nearest = color;
    }
  }
  return nearest;
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

function getLuminance(rgb) {
  return 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
}

function saveCharacterStyle() {
  if (Game && Game.data) {
    Game.data.character = {
      hairStyle: Character.style.hairStyle,
      hairColor: Character.style.hairColor,
      eyeColor: Character.style.eyeColor,
      eyeShape: Character.style.eyeShape,
      outfitTop: Character.style.outfitTop,
      outfitColor: Character.style.outfitColor,
      outfitBottom: Character.style.outfitBottom,
      shoes: Character.style.shoes,
      accessory: Character.style.accessory
    };
    SaveSystem.save(Game.data);
  }
}

// Enter key to submit

document.addEventListener("DOMContentLoaded", () => {
  Game.init();
  IslandRenderer.init("game-canvas");

  document.getElementById("emotion-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      Game.data.character = {
      hairStyle: Character.style.hairStyle,
      hairColor: Character.style.hairColor,
      eyeColor: Character.style.eyeColor,
      outfitColor: Character.style.outfitColor,
      accessory: Character.style.accessory
    };
    SaveSystem.save(Game.data);
    Game.submitEmotion();

    }
  });
});
