const IslandRenderer = {
  canvas: null,
  ctx: null,
  particles: [],
  time: 0,
  currentEffect: null,
  effectTimer: 0,
  weatherState: "sunny",
  zoom: 1.0,
  targetZoom: 1.0,
  panX: 0,
  panY: 0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  panStartX: 0,
  panStartY: 0,
  minZoom: 0.3,
  maxZoom: 3.0,

  cloudOffset: 0,

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", () => this.resize());
    // Zoom controls disabled temporarily

    this.loop();
  },

  resize() {


    this.canvas.width = this.canvas.offsetWidth;
    this.canvas.height = this.canvas.offsetHeight;
  },

  loop() {
    this.time++;
    this.cloudOffset += 0.15;
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  },

  triggerEffect(feedback) {
    this.currentEffect = feedback;
    this.effectTimer = 180;
    // Map emotion to weather
    const weatherMap = {
      happy: "sunny",
      calm: "breeze",
      sad: "rain",
      nostalgic: "twilight",
      anxious: "cloudy",
      surprised: "rainbow"
    };
    this.weatherState = weatherMap[feedback.emotion] || "sunny";

    // Spawn particles
    const count = Math.floor(feedback.strength * 25) + 8;
    for (let i = 0; i < count; i++) {
      this.spawnParticle(feedback);
    }
  },

  spawnParticle(feedback) {
    const emo = feedback.emotion;
    const colors = {
      happy: ["#FFD700", "#FFA500", "#FF6B6B", "#FF69B4"],
      calm: ["#87CEEB", "#98FB98", "#ADD8E6", "#E0FFFF"],
      sad: ["#9370DB", "#6A5ACD", "#B0C4DE", "#87CEEB"],
      nostalgic: ["#FFB6C1", "#FFDAB9", "#DDA0DD", "#FFFACD"],
      anxious: ["#FF6347", "#FF8C00", "#FFA500", "#FFD700"],
      surprised: ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#8B00FF"]
    };
    const palette = colors[emo] || colors.happy;
    this.particles.push({
      x: Math.random() * this.canvas.width,
      y: this.canvas.height * 0.7 + Math.random() * this.canvas.height * 0.3,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -1 - Math.random() * 2,
      size: 4 + Math.random() * 8,
      life: 1,
      decay: 0.008 + Math.random() * 0.008,
      color: palette[Math.floor(Math.random() * palette.length)],
      type: Math.random() > 0.5 ? "flower" : "butterfly"
    });
  },

  update() {
    if (this.effectTimer > 0 && this.currentEffect) {
      this.effectTimer--;
      if (this.time % 4 === 0) this.spawnParticle(this.currentEffect);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx + Math.sin(this.time * 0.03 + i) * 0.3;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    if (this.particles.length > 150) this.particles.splice(0, this.particles.length - 150);
  },

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    // === SKY ===
    let skyTop = "#87CEEB", skyBottom = "#E0F7FA";
    if (this.weatherState === "rain") { skyTop = "#708090"; skyBottom = "#A9A9A9"; }
    else if (this.weatherState === "twilight") { skyTop = "#FFA07A"; skyBottom = "#FFDAB9"; }
    else if (this.weatherState === "cloudy") { skyTop = "#B0C4DE"; skyBottom = "#D3D3D3"; }
    else if (this.weatherState === "rainbow") { skyTop = "#87CEEB"; skyBottom = "#E0F7FA"; }

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.7);

    // === SUN ===
    ctx.save();
    ctx.shadowColor = "#FFD700";
    ctx.shadowBlur = this.weatherState === "rain" ? 10 : 40;
    ctx.fillStyle = "#FFE066";
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.1, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // === CLOUDS ===
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    const cloudPositions = [
      { x: 0.1, y: 0.08, s: 1.0 },
      { x: 0.4, y: 0.05, s: 1.3 },
      { x: 0.7, y: 0.12, s: 0.9 },
      { x: 0.55, y: 0.18, s: 0.7 }
    ];
    if (this.weatherState === "rain" || this.weatherState === "cloudy") {
      ctx.fillStyle = "rgba(150,150,160,0.8)";
    }
    for (const c of cloudPositions) {
      const cx = ((c.x * w) + this.cloudOffset) % (w + 200) - 100;
      const cy = c.y * h;
      const s = c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, 35 * s, 0, Math.PI * 2);
      ctx.arc(cx + 30 * s, cy - 10 * s, 28 * s, 0, Math.PI * 2);
      ctx.arc(cx + 55 * s, cy, 30 * s, 0, Math.PI * 2);
      ctx.arc(cx + 25 * s, cy + 8 * s, 22 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // === RAIN (if weather is rain) ===
    if (this.weatherState === "rain") {
      ctx.strokeStyle = "rgba(180,200,255,0.4)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) {
        const rx = (i * 37 + this.time * 3) % w;
        const ry = (i * 23 + this.time * 8) % (h * 0.7);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 3, ry + 12);
        ctx.stroke();
      }
    }

    // === RAINBOW ===
    if (this.weatherState === "rainbow") {
      const rw = Math.min(w, h) * 0.6;
      const rainbowColors = ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#4B0082", "#8B00FF"];
      for (let i = 0; i < 7; i++) {
        ctx.strokeStyle = rainbowColors[i];
        ctx.lineWidth = 8;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(w * 0.3, h * 0.5, rw - i * 10, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // === GROUND / HILLS ===
    // Far hill
    ctx.fillStyle = "#7EC850";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    ctx.quadraticCurveTo(w * 0.2, h * 0.42, w * 0.4, h * 0.5);
    ctx.quadraticCurveTo(w * 0.6, h * 0.58, w, h * 0.48);
    ctx.lineTo(w, h * 0.7);
    ctx.lineTo(0, h * 0.7);
    ctx.closePath();
    ctx.fill();

    // Mid hill
    ctx.fillStyle = "#5DB848";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.6);
    ctx.quadraticCurveTo(w * 0.35, h * 0.5, w * 0.7, h * 0.58);
    ctx.quadraticCurveTo(w * 0.9, h * 0.62, w, h * 0.56);
    ctx.lineTo(w, h * 0.7);
    ctx.lineTo(0, h * 0.7);
    ctx.closePath();
    ctx.fill();

    // Main lawn
    const grassGrad = ctx.createLinearGradient(0, h * 0.6, 0, h);
    grassGrad.addColorStop(0, "#4CAF50");
    grassGrad.addColorStop(0.5, "#66BB6A");
    grassGrad.addColorStop(1, "#388E3C");
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, h * 0.6, w, h * 0.4);

    // Grass tufts
    ctx.fillStyle = "#43A047";
    for (let i = 0; i < 30; i++) {
      const gx = (i * 47 + 13) % w;
      const gy = h * 0.62 + (i * 19) % (h * 0.35);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 10);
      ctx.lineTo(gx + 3, gy + 2);
      ctx.lineTo(gx + 1, gy - 12);
      ctx.lineTo(gx + 6, gy - 2);
      ctx.closePath();
      ctx.fill();
    }

    // === PATH ===
    ctx.fillStyle = "#D4A574";
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.65);
    ctx.quadraticCurveTo(w * 0.5, h * 0.7, w * 0.48, h * 0.8);
    ctx.lineTo(w * 0.55, h * 0.8);
    ctx.quadraticCurveTo(w * 0.55, h * 0.7, w * 0.52, h * 0.65);
    ctx.closePath();
    ctx.fill();

    // Path stones
    ctx.fillStyle = "#C49A6C";
    for (let i = 0; i < 5; i++) {
      const sy = h * 0.66 + i * (h * 0.03);
      ctx.beginPath();
      ctx.ellipse(w * 0.49 + Math.sin(i) * 5, sy, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // === TREE (right side) ===
    const treeX = w * 0.78, treeY = h * 0.52;
    // Trunk
    ctx.fillStyle = "#8D6E63";
    ctx.beginPath();
    ctx.moveTo(treeX - 8, treeY);
    ctx.lineTo(treeX - 5, treeY - 50);
    ctx.lineTo(treeX + 5, treeY - 50);
    ctx.lineTo(treeX + 8, treeY);
    ctx.closePath();
    ctx.fill();
    // Branches
    ctx.beginPath();
    ctx.moveTo(treeX - 5, treeY - 35);
    ctx.lineTo(treeX - 20, treeY - 30);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#8D6E63";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(treeX + 5, treeY - 40);
    ctx.lineTo(treeX + 18, treeY - 35);
    ctx.stroke();

    // Foliage - big round bushy top
    const leafColor = this.weatherState === "rain" ? "#2E7D32" : "#4CAF50";
    ctx.fillStyle = leafColor;
    ctx.shadowColor = "rgba(76,175,80,0.3)";
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(treeX, treeY - 55, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(treeX - 18, treeY - 45, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(treeX + 18, treeY - 45, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // === HOUSE ===
    const hx = w * 0.38, hy = h * 0.5;
    // House walls
    ctx.fillStyle = "#FFF8E1";
    ctx.fillRect(hx - 45, hy - 5, 90, 65);
    // Wall outline
    ctx.strokeStyle = "#D7CCC8";
    ctx.lineWidth = 2;
    ctx.strokeRect(hx - 45, hy - 5, 90, 65);

    // Roof (triangle)
    ctx.fillStyle = "#E53935";
    ctx.beginPath();
    ctx.moveTo(hx - 55, hy - 5);
    ctx.lineTo(hx, hy - 50);
    ctx.lineTo(hx + 55, hy - 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#B71C1C";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Roof chimney
    ctx.fillStyle = "#8D6E63";
    ctx.fillRect(hx + 20, hy - 45, 12, 20);

    // Door
    ctx.fillStyle = "#8D6E63";
    ctx.fillRect(hx - 8, hy + 20, 16, 40);
    ctx.fillStyle = "#FFD700";
    ctx.beginPath();
    ctx.arc(hx + 4, hy + 42, 3, 0, Math.PI * 2);
    ctx.fill();

    // Windows
    ctx.fillStyle = "#B3E5FC";
    ctx.fillRect(hx - 30, hy + 8, 18, 18);
    ctx.fillRect(hx + 12, hy + 8, 18, 18);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(hx - 30, hy + 8, 18, 18);
    ctx.strokeRect(hx + 12, hy + 8, 18, 18);
    // Window crosses
    ctx.beginPath();
    ctx.moveTo(hx - 21, hy + 8); ctx.lineTo(hx - 21, hy + 26);
    ctx.moveTo(hx - 30, hy + 17); ctx.lineTo(hx - 12, hy + 17);
    ctx.moveTo(hx + 21, hy + 8); ctx.lineTo(hx + 21, hy + 26);
    ctx.moveTo(hx + 12, hy + 17); ctx.lineTo(hx + 30, hy + 17);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Fence
    ctx.strokeStyle = "#A1887F";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const fx = w * 0.1 + i * 25;
      ctx.beginPath();
      ctx.moveTo(fx, h * 0.6);
      ctx.lineTo(fx, h * 0.56);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.58);
    ctx.lineTo(w * 0.1 + 125, h * 0.58);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.565);
    ctx.lineTo(w * 0.1 + 125, h * 0.565);
    ctx.stroke();

    // === FLOWERS ===
    const flowerColors = ["#FF4081", "#FF6F00", "#E040FB", "#FFD600", "#FF5252"];
    for (let i = 0; i < 12 + Math.floor((Game && Game.data ? Game.data.islandState.flowerCount : 0) / 2); i++) {
      const fx = (i * 53 + 7) % (w * 0.6) + w * 0.05;
      const fy = h * 0.62 + (i * 37) % (h * 0.25);
      // Stem
      ctx.strokeStyle = "#388E3C";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx, fy + 12);
      ctx.stroke();
      // Petals
      ctx.fillStyle = flowerColors[i % 5];
      for (let p = 0; p < 5; p++) {
        const angle = (p * 2 * Math.PI / 5) - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(angle) * 3, fy + Math.sin(angle) * 3, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Center
      ctx.fillStyle = "#FFD600";
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // === BUTTERFLY PARTICLES ===
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.life * 0.7;
      if (p.type === "butterfly") {
        ctx.fillStyle = p.color;
        const bw = 5 * p.life, bh = 3 * p.life;
        ctx.beginPath();
        ctx.ellipse(p.x - 3, p.y, bw, bh, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(p.x + 3, p.y, bw, bh, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        // Flower petal
        for (let pp = 0; pp < 5; pp++) {
          const angle = (pp * 2 * Math.PI / 5) + this.time * 0.02;
          ctx.beginPath();
          ctx.arc(p.x + Math.cos(angle) * 3 * p.life, p.y + Math.sin(angle) * 3 * p.life, 2 * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // === CHARACTER (the growing little person) ===
    const charLevel = typeof Game !== "undefined" && Game && Game.data ? 
      Character.getGrowthLevel(Game.data.totalEntries) : 1;
    const charX = w * 0.55, charY = h * 0.6;
    Character.setPos(charX, charY);
    Character.update();
    Character.draw(ctx, charLevel);
    if (charLevel >= 2) {
      ctx.textAlign = "center";
      ctx.font = `${11 * Character.getScale(charLevel)}px "Microsoft YaHei"`;
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.fillText("✨ 小乐", charX, charY - 60 * Character.getScale(charLevel));
    }

    // === EMOTION GLOW OVERLAY ===
    if (this.currentEffect && this.effectTimer > 0) {
      const alpha = Math.min(0.12, this.effectTimer / 180 * 0.12);
      ctx.fillStyle = this.currentEffect.color;
      ctx.globalAlpha = alpha;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }


};



