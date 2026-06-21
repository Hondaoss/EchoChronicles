const SaveSystem = {
  KEY: "echo_chronicles_save",

  getDefault() {
    return {
      crystals: 0,
      day: 1,
      stage: 1,
      totalEntries: 0,
      history: [],
      unlocked: {
        terrain: ["basic"],
        buildings: [],
        weather: [],
        plants: ["grass"]
      },
      islandState: {
        treeSize: 0.3,
        waterLevel: 0,
        flowerCount: 0,
        grassDensity: 0.3,
        hasStream: false,
        hasAnimal: false,
        hasMusic: false
      },
      lastEntryDate: null,
      character: {
        hairStyle: 0,
        hairColor: "#4A2C2A",
        eyeColor: "#4A90D9",
        outfitColor: "#FF6B6B",
        accessory: 0,
        growthLevel: 1
      },
      created: Date.now()
    };
  },

  load() {
    try {
      const data = localStorage.getItem(this.KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // Merge with defaults in case of new fields
        return { ...this.getDefault(), ...parsed };
      }
    } catch (e) {
      console.warn("Save load failed:", e);
    }
    return this.getDefault();
  },

  save(data) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("Save failed:", e);
    }
  },

  addEntry(emotion, text, crystals) {
    const data = this.load();
    const today = new Date().toISOString().split("T")[0];

    data.totalEntries++;
    data.crystals += crystals;

    // Check if new day
    if (data.lastEntryDate !== today) {
      data.day++;
      data.lastEntryDate = today;
    }

    data.history.unshift({
      date: new Date().toISOString(),
      emotion: emotion,
      text: text.substring(0, 80),
      crystals: crystals
    });

    // Keep only last 100 entries
    if (data.history.length > 100) data.history = data.history.slice(0, 100);

    // Update island stage based on total entries
    if (data.totalEntries >= 30) data.stage = 4;
    else if (data.totalEntries >= 15) data.stage = 3;
    else if (data.totalEntries >= 7) data.stage = 2;

    // Update island state based on stage
    data.islandState.treeSize = Math.min(1, 0.3 + data.stage * 0.15);
    data.islandState.waterLevel = data.stage >= 2 ? Math.min(1, (data.stage - 1) * 0.3) : 0;
    data.islandState.flowerCount = Math.min(20, data.totalEntries);
    data.islandState.grassDensity = Math.min(1, 0.3 + data.stage * 0.15);
    data.islandState.hasStream = data.stage >= 2;
    data.islandState.hasAnimal = data.stage >= 3;
    data.islandState.hasMusic = data.stage >= 4;

    // Unlock features
    if (data.stage >= 2 && !data.unlocked.terrain.includes("water")) {
      data.unlocked.terrain.push("water");
      data.unlocked.plants.push("flower");
    }
    if (data.stage >= 3 && !data.unlocked.buildings.includes("hut")) {
      data.unlocked.buildings.push("hut");
      data.unlocked.weather.push("rain");
    }
    if (data.stage >= 4 && !data.unlocked.weather.includes("aurora")) {
      data.unlocked.weather.push("aurora");
      data.unlocked.buildings.push("tower");
    }

    this.save(data);
    return data;
  },

  getStageInfo(stage) {
    const stages = [
      { name: "初芽", desc: "荒芜的小岛开始苏醒...", unlock: "基础花草" },
      { name: "生长", desc: "溪流潺潺，生命绽放", unlock: "水体/花朵" },
      { name: "繁盛", desc: "森林与动物在此安居", unlock: "建筑/天气" },
      { name: "奇迹", desc: "极光与星空共鸣", unlock: "全部内容" }
    ];
    return stages[Math.min(stage - 1, stages.length - 1)];
  }
};

