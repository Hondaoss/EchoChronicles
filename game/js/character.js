const Character = {
  x: 0, y: 0,
  blinkTimer: 0,
  isBlinking: false,
  animTimer: 0,
  currentAnim: "idle",
  bounceOffset: 0,

  // 自定义形象
  style: {
    hairStyle: 0,      // 0-短发 1-双马尾 2-长直 3-丸子头 4-波浪卷 5-侧马尾
    hairColor: "#4A2C2A",
    eyeColor: "#4A90D9",
    eyeShape: 0,       // 0-圆眼 1-笑眼 2-酷眼 3-星星眼
    outfitTop: 0,      // 0-T恤 1-衬衫 2-连衣裙 3-卫衣 4-背带裤
    outfitColor: "#FF6B6B",
    outfitBottom: 0,   // 0-短裤 1-长裤 2-裙子 0-无(连衣裙)
    shoes: 0,          // 0-运动鞋 1-靴子 2-凉鞋
    accessory: 0,      // 0-无 1-蝴蝶结 2-帽子 3-眼镜 4-耳机 5-猫耳 6-皇冠 7-围巾
  },

  getGrowthLevel(totalEntries) {
    if (totalEntries >= 50) return 5;  // 成年
    if (totalEntries >= 30) return 4;  // 少年
    if (totalEntries >= 15) return 3;  // 儿童
    if (totalEntries >= 5) return 2;   // 幼儿
    return 1;                          // 婴儿
  },

  getScale(level) {
    return [0.35, 0.5, 0.7, 0.85, 1.0][level - 1];
  },

  setPos(x, y) {
    this.x = x;
    this.y = y;
  },

  setStyle(key, value) {
    if (this.style.hasOwnProperty(key)) {
      this.style[key] = value;
    }
  },

  randomStyle() {
    const hairColors = ["#4A2C2A", "#2C1810", "#8B4513", "#1A1A2E", "#D4A574", "#FF6B9D", "#6A5ACD", "#FFD700", "#FF4500"];
    const eyeColors = ["#4A90D9", "#2ECC71", "#8B4513", "#9B59B6", "#E74C3C", "#1A1A2E", "#FFD700", "#FF69B4"];
    const outfitColors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#FF8A65", "#A1887F", "#81C784", "#CE93D8"];
    this.style.hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
    this.style.eyeColor = eyeColors[Math.floor(Math.random() * eyeColors.length)];
    this.style.outfitColor = outfitColors[Math.floor(Math.random() * outfitColors.length)];
    this.style.hairStyle = Math.floor(Math.random() * 6);
    this.style.eyeShape = Math.floor(Math.random() * 4);
    this.style.outfitTop = Math.floor(Math.random() * 5);
    this.style.outfitBottom = Math.floor(Math.random() * 3);
    this.style.shoes = Math.floor(Math.random() * 3);
    this.style.accessory = Math.floor(Math.random() * 8);
  },

  triggerAnim(emotion) {
    const animMap = {
      happy: "dance",
      calm: "sit",
      sad: "cry",
      nostalgic: "dream",
      anxious: "worry",
      surprised: "jump"
    };
    this.currentAnim = animMap[emotion] || "idle";
    this.animTimer = 120;
  },

  update() {
    this.blinkTimer++;
    if (this.blinkTimer > 120 + Math.random() * 60) {
      this.isBlinking = true;
      if (this.blinkTimer > 126) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    if (this.animTimer > 0) {
      this.animTimer--;
      this.bounceOffset = Math.sin(this.animTimer * 0.3) * (this.currentAnim === "dance" ? 6 : 3);
      if (this.animTimer <= 0) {
        this.currentAnim = "idle";
        this.bounceOffset = 0;
      }
    }
  },

  draw(ctx, level) {
    const s = this.getScale(level);
    const bx = this.x, by = this.y;
    const headR = 18 * s;
    const bodyH = 28 * s;
    const legH = 14 * s;

    // Shadow on ground
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.beginPath();
    ctx.ellipse(bx, by + 2, 20 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // === BODY ===
    const bodyTop = by - headR * 1.2 + this.bounceOffset;
    
    // Legs
    ctx.fillStyle = "#8D6E63";
    ctx.fillRect(bx - 6 * s, by - legH * 0.3 + this.bounceOffset, 4 * s, legH);
    ctx.fillRect(bx + 2 * s, by - legH * 0.3 + this.bounceOffset, 4 * s, legH);
    // Shoes
    ctx.fillStyle = "#555";
    ctx.beginPath();
    ctx.ellipse(bx - 4 * s, by + 1, 5 * s, 3 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + 4 * s, by + 1, 5 * s, 3 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Torso
    ctx.fillStyle = this.style.outfitColor;
    const torsoW = 18 * s, torsoH = bodyH;
    ctx.beginPath();
    ctx.roundRect(bx - torsoW/2, bodyTop, torsoW, torsoH, 5 * s);
    ctx.fill();

    // Collar
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(bx - 5 * s, bodyTop + 2 * s, 10 * s, 3 * s, 2 * s);
    ctx.fill();

    // Arms
    ctx.fillStyle = "#FDEBD0";
    const armLen = 14 * s;
    if (this.currentAnim === "dance") {
      const wave = Math.sin(this.animTimer * 0.4) * 20;
      ctx.save();
      ctx.translate(bx - torsoW/2, bodyTop + 5 * s);
      ctx.rotate(-0.5 + wave * 0.02);
      ctx.fillRect(-2 * s, 0, 4 * s, armLen);
      ctx.restore();
      ctx.save();
      ctx.translate(bx + torsoW/2, bodyTop + 5 * s);
      ctx.rotate(0.5 - wave * 0.02);
      ctx.fillRect(-2 * s, 0, 4 * s, armLen);
      ctx.restore();
    } else if (this.currentAnim === "cry") {
      ctx.fillRect(bx - torsoW/2 - 2 * s, bodyTop + 5 * s, 4 * s, armLen);
      ctx.fillRect(bx + torsoW/2 - 2 * s, bodyTop + 5 * s, 4 * s, armLen);
    } else {
      ctx.fillRect(bx - torsoW/2 - 2 * s, bodyTop + 5 * s, 4 * s, armLen);
      ctx.fillRect(bx + torsoW/2 - 2 * s, bodyTop + 5 * s, 4 * s, armLen);
    }

    // === HEAD ===
    const headY = bodyTop - headR * 0.2;

    // Neck
    ctx.fillStyle = "#FDEBD0";
    ctx.fillRect(bx - 4 * s, bodyTop - 2 * s, 8 * s, 5 * s);

    // Head
    ctx.fillStyle = "#FFF8E1";
    ctx.beginPath();
    ctx.arc(bx, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    const hairColor = this.style.hairColor;
    ctx.fillStyle = hairColor;

    if (this.style.hairStyle === 0) {
      // Short hair
      ctx.beginPath();
      ctx.arc(bx, headY - headR * 0.3, headR * 1.1, Math.PI, 0);
      ctx.fill();
      // Bangs
      ctx.fillRect(bx - headR * 0.8, headY - headR * 0.4, headR * 1.6, headR * 0.3);
    } else if (this.style.hairStyle === 1) {
      // Twin tails
      ctx.beginPath();
      ctx.arc(bx, headY - headR * 0.3, headR * 1.1, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(bx - headR * 0.8, headY - headR * 0.4, headR * 1.6, headR * 0.3);
      // Tails
      ctx.fillRect(bx - headR * 0.9, headY - headR * 0.1, 5 * s, 12 * s);
      ctx.fillRect(bx + headR * 0.7, headY - headR * 0.1, 5 * s, 12 * s);
    } else if (this.style.hairStyle === 2) {
      // Long straight
      ctx.beginPath();
      ctx.arc(bx, headY - headR * 0.3, headR * 1.1, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(bx - headR * 0.8, headY - headR * 0.4, headR * 1.6, headR * 0.3);
      ctx.fillRect(bx - headR * 0.7, headY + 2, 4 * s, 16 * s);
      ctx.fillRect(bx + headR * 0.5, headY + 2, 4 * s, 16 * s);
    } else {
      // Bun
      ctx.beginPath();
      ctx.arc(bx, headY - headR * 0.3, headR * 1.1, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(bx - headR * 0.8, headY - headR * 0.4, headR * 1.6, headR * 0.3);
      ctx.beginPath();
      ctx.arc(bx, headY - headR * 0.6, headR * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // === FACE ===
    // Eyes
    const eyeY = headY + 2 * s;
    const eyeSpacing = 6 * s;

    // Eye white
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(bx - eyeSpacing, eyeY, 4 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + eyeSpacing, eyeY, 4 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.currentAnim === "cry" || this.currentAnim === "worry") {
      // Tear/closed eyes
      ctx.strokeStyle = this.style.eyeColor;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(bx - eyeSpacing, eyeY, 3 * s, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx + eyeSpacing, eyeY, 3 * s, Math.PI, 0);
      ctx.stroke();
      if (this.currentAnim === "cry") {
        ctx.fillStyle = "rgba(100,150,255,0.5)";
        ctx.beginPath();
        ctx.arc(bx - eyeSpacing - 2 * s, eyeY + 5 * s, 2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx + eyeSpacing + 2 * s, eyeY + 5 * s, 2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Normal eyes with pupil
      ctx.fillStyle = this.style.eyeColor;
      if (this.isBlinking) {
        ctx.fillRect(bx - eyeSpacing - 3 * s, eyeY - 0.5 * s, 6 * s, 1.5 * s);
        ctx.fillRect(bx + eyeSpacing - 3 * s, eyeY - 0.5 * s, 6 * s, 1.5 * s);
      } else {
        ctx.beginPath();
        ctx.ellipse(bx - eyeSpacing, eyeY, 2.5 * s, 3.5 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bx + eyeSpacing, eyeY, 2.5 * s, 3.5 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // Eye shine
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(bx - eyeSpacing - 1 * s, eyeY - 1.5 * s, 1.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx + eyeSpacing - 1 * s, eyeY - 1.5 * s, 1.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Blush (happy/embarrassed)
    if (this.currentAnim === "dance" || this.currentAnim === "jump") {
      ctx.fillStyle = "rgba(255,100,100,0.2)";
      ctx.beginPath();
      ctx.ellipse(bx - eyeSpacing - 4 * s, eyeY + 4 * s, 3 * s, 2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + eyeSpacing + 4 * s, eyeY + 4 * s, 3 * s, 2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.strokeStyle = "#E57373";
    ctx.lineWidth = 1.5 * s;
    if (this.currentAnim === "happy" || this.currentAnim === "dance") {
      ctx.beginPath();
      ctx.arc(bx, eyeY + 6 * s, 3 * s, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, eyeY + 6 * s, 2 * s, 0, Math.PI);
      ctx.fillStyle = "#E57373";
      ctx.fill();
    } else if (this.currentAnim === "sad" || this.currentAnim === "cry") {
      ctx.beginPath();
      ctx.arc(bx, eyeY + 8 * s, 2 * s, Math.PI, 0);
      ctx.stroke();
    } else if (this.currentAnim === "surprised" || this.currentAnim === "jump") {
      ctx.beginPath();
      ctx.ellipse(bx, eyeY + 6 * s, 2 * s, 3 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#333";
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(bx, eyeY + 6 * s, 2.5 * s, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // === ACCESSORIES ===
    if (this.style.accessory === 1) {
      // Bow
      ctx.fillStyle = "#FF69B4";
      ctx.beginPath();
      ctx.ellipse(bx + headR * 0.6, headY - headR * 0.6, 5 * s, 3 * s, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + headR * 0.6, headY - headR * 0.6, 3 * s, 5 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FF1493";
      ctx.beginPath();
      ctx.arc(bx + headR * 0.6, headY - headR * 0.6, 2 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.style.accessory === 2) {
      // Hat
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.ellipse(bx, headY - headR * 0.9, headR * 0.8, headR * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(bx - headR * 0.5, headY - headR * 1.1, headR * 1.0, headR * 0.3, 2 * s);
      ctx.fill();
    } else if (this.style.accessory === 3) {
      // Glasses
      ctx.strokeStyle = "#666";
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(bx - eyeSpacing, eyeY, 5 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx + eyeSpacing, eyeY, 5 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - eyeSpacing + 5 * s, eyeY);
      ctx.lineTo(bx + eyeSpacing - 5 * s, eyeY);
      ctx.stroke();
    }

    // === AGE INDICATOR (baby extras) ===
    if (level === 1) {
      // Baby pacifier
      ctx.fillStyle = "#4FC3F7";
      ctx.beginPath();
      ctx.arc(bx + 5 * s, eyeY + 8 * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#B0BEC5";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx + 2 * s, eyeY + 8 * s);
      ctx.lineTo(bx - 2 * s, eyeY + 6 * s);
      ctx.stroke();
    }
  }
};

// roundRect polyfill for Canvas
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (r > w / 2) r = w / 2;
    if (r > h / 2) r = h / 2;
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    return this;
  };
}
