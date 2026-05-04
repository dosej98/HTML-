const plants = [
  { id: "Cactus", icon: "🌵", stages: ["🟤", "🪴", "🌵", "🌵🌸"], info: "Cacti store water in their stems, helping them survive in dry environments." },
  { id: "Sunflower", icon: "🌻", stages: ["🟤", "🌱", "🌿", "🌻"], info: "Sunflowers can turn to follow the sun across the sky." },
  { id: "Fern", icon: "🌿", stages: ["🟤", "🌱", "🌿", "🌿✨"], info: "Ferns are ancient plants and have existed for over 300 million years." },
  { id: "Bonsai", icon: "🌳", stages: ["🟤", "🌱", "🪴", "🌳"], info: "Bonsai is an art form of growing miniature trees in containers." },
  { id: "Orchid", icon: "🌸", stages: ["🟤", "🌱", "🌿", "🌸"], info: "Orchids are one of the largest families of flowering plants." },
  { id: "Aloe Vera", icon: "🪴", stages: ["🟤", "🌱", "🪴", "🪴✨"], info: "Aloe Vera is famous for its soothing gel." },
  { id: "Bamboo", icon: "🎍", stages: ["🟤", "🌱", "🎍", "🎋"], info: "Bamboo is one of the fastest-growing plants in the world." },
  { id: "Rose", icon: "🌹", stages: ["🟤", "🌱", "🌿", "🌹"], info: "Roses are edible and often used in teas and syrups." },
  { id: "Flytrap", icon: "🪴🪰", stages: ["🟤", "🌱", "🪴", "🪴🪰"], info: "The Venus Flytrap catches insects for nutrients." },
  { id: "Tulip", icon: "🌷", stages: ["🟤", "🌱", "🌿", "🌷"], info: "Tulips once became worth more than gold in parts of Europe." },
  { id: "Monstera", icon: "🍃", stages: ["🟤", "🌱", "🪴", "🍃"], info: "Monsteras form natural holes in their leaves." },
  { id: "Strawberry", icon: "🍓", stages: ["🟤", "🌱", "🌿", "🍓"], info: "Strawberries wear their seeds on the outside." },
  { id: "Lavender", icon: "🪻", stages: ["🟤", "🌱", "🌿", "🪻"], info: "Lavender is known for its calming scent." },
  { id: "Mushroom", icon: "🍄", stages: ["🟤", "🍄", "🍄", "🍄✨"], info: "Mushrooms are fungi, not plants." },
  { id: "Pine Tree", icon: "🌲", stages: ["🟤", "🌱", "🌲", "🌲✨"], info: "Pine cones open and close depending on humidity." },

  { id: "Desert Rose", icon: "🏜️🌹", stages: ["🟤", "🌵", "🌵🌹", "🏜️🌹"], info: "A rare hybrid thriving in harsh conditions with beautiful blooms.", isHybrid: true },
  { id: "Solar Snapper", icon: "🌻🦷", stages: ["🟤", "🌱", "🌻", "🌻🦷"], info: "A hybrid that loves the sun and snaps at pests.", isHybrid: true },
  { id: "Spore Fern", icon: "🍄🌿", stages: ["🟤", "🌱", "🌿🍄", "🍄🌿✨"], info: "An ancient hybrid spreading glowing spores.", isHybrid: true }
];

const stageNames = ["Seed", "Sprout", "Mature", "Bloom"];

const MUSIC_URLS = {
  setup: "https://cdn.pixabay.com/download/audio/2022/05/16/audio_0525281867.mp3?filename=calm-background-for-video-121519.mp3",
  game: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3"
};

const defaultMissions = () => ([
  { id: "water_5", desc: "Water 5 times", target: 5, progress: 0, reward: 20, done: false, type: "water" },
  { id: "sun_5", desc: "Use Sunlight 5 times", target: 5, progress: 0, reward: 20, done: false, type: "sun" },
  { id: "fert_2", desc: "Use Fertilizer 2 times", target: 2, progress: 0, reward: 30, done: false, type: "fertilize" },
  { id: "sing_5", desc: "Sing 5 times", target: 5, progress: 0, reward: 20, done: false, type: "sing" }
]);

const baseState = () => ({
  name: "My Plant",
  type: plants.find(p => !p.isHybrid).id,
  health: 100,
  growth: 0,
  stage: 0,
  coins: 20,
  badges: ["🌱 Novice Botanist"],
  lastLogin: Date.now(),
  currentWeather: "clear",
  clickUpgrade: 0,
  waterClicks: 0,
  sunClicks: 0,
  hasSprinkler: false,
  hasFancyPot: false,
  pests: false,
  pestImmunity: 0,
  ticksSurvived: 0,
  activityFeed: [],
  historyLog: [],
  missions: defaultMissions(),
  rank: "Novice",
  manualDarkMode: false,
  simIsNight: false,
  autoThemeAnchor: Date.now(),
  greenhouse: [],
  unlockedHybrids: []
});

let state = baseState();
let selectedPlant = state.type;
let selectedForBreeding = [];
let hasInteracted = false;
let isMusicPlaying = false;

let gameLoop = null;
let incomeLoop = null;
let dayNightLoop = null;

let isListening = false;
let audioContext = null;
let mediaStream = null;
let singListenInterval = null;
let musicWasPlayingBeforeSing = false;

const saveKey = "plantpal_colorful_dark_v1";
const AUTO_THEME_CYCLE_MS = 45000;

const setupMusic = document.getElementById("setup-music");
const bgMusic = document.getElementById("bg-music");

window.addEventListener("load", () => {
  setupMusic.src = MUSIC_URLS.setup;
  bgMusic.src = MUSIC_URLS.game;

  renderPlantSelection();
  changeVolume(document.getElementById("volume-slider").value);

  document.getElementById("setup-screen").classList.remove("hidden");
  document.getElementById("game-screen").classList.add("hidden");

  normalizeThemeState();
  syncAutoNightMode(false);
  applyVisualTheme();
  updateWeatherUI();
  updateUI();

  document.body.addEventListener("click", unlockAudio, { once: true });

  ["missions-modal", "activity-modal", "greenhouse-modal"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener("click", (e) => {
      if (e.target.id === id) {
        if (id === "greenhouse-modal") closeGreenhouse();
        else closeModal(id);
      }
    });
  });
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden || state.manualDarkMode) return;

  syncAutoNightMode();
  updateUI();
  saveGame();
});

window.addEventListener("focus", () => {
  if (state.manualDarkMode) return;

  syncAutoNightMode();
  updateUI();
});

function unlockAudio() {
  hasInteracted = true;
  changeVolume(document.getElementById("volume-slider").value);
}

function normalizeThemeState() {
  state.manualDarkMode = Boolean(state.manualDarkMode);

  const anchor = Number(state.autoThemeAnchor);
  if (Number.isFinite(anchor) && anchor > 0) {
    state.autoThemeAnchor = anchor;
    return;
  }

  const now = Date.now();
  state.autoThemeAnchor = state.simIsNight ? now - AUTO_THEME_CYCLE_MS : now;
}

function isDarkModeActive() {
  return Boolean(state.manualDarkMode || state.simIsNight);
}

function getAutoIsNight(now = Date.now()) {
  normalizeThemeState();
  const elapsed = Math.max(0, now - state.autoThemeAnchor);
  return Math.floor(elapsed / AUTO_THEME_CYCLE_MS) % 2 === 1;
}

function syncAutoNightMode(refreshUI = true) {
  normalizeThemeState();

  if (!state.manualDarkMode) {
    state.simIsNight = getAutoIsNight();
  }

  if (refreshUI) {
    applyVisualTheme();
    updateWeatherUI();
  }
}

function continueSavedGame() {
  const saved = localStorage.getItem(saveKey);

  if (!saved) {
    showToast("No saved game found.");
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    state = { ...baseState(), ...parsed };
    normalizeThemeState();
    syncAutoNightMode(false);
    selectedPlant = state.type || plants.find(p => !p.isHybrid).id;

    document.getElementById("setup-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");

    calculateOfflineProgress();
    applyVisualTheme();
    updateWeatherUI();
    updateUI();
    startLoops();

    if (hasInteracted) {
      playGameMusic();
    }

    showToast("Saved game loaded.");
  } catch (error) {
    console.error(error);
    showToast("Could not load saved game.");
  }
}

function renderPlantSelection() {
  const grid = document.getElementById("plant-grid");
  if (!grid) return;

  grid.innerHTML = "";

  const availablePlants = plants.filter(plant => !plant.isHybrid || state.unlockedHybrids.includes(plant.id));

  availablePlants.forEach((plant, index) => {
    const card = document.createElement("div");
    card.className = `plant-card ${plant.id === selectedPlant || (!selectedPlant && index === 0) ? "selected" : ""}`;
    card.innerHTML = `<span>${plant.icon}</span><h4>${plant.id}</h4>`;

    card.onclick = () => {
      document.querySelectorAll(".plant-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedPlant = plant.id;
    };

    grid.appendChild(card);
  });
}

function startGame() {
  const enteredName = document.getElementById("plant-name").value.trim();

  state = {
    ...baseState(),
    greenhouse: state.greenhouse || [],
    unlockedHybrids: state.unlockedHybrids || [],
    manualDarkMode: state.manualDarkMode,
    simIsNight: state.simIsNight,
    autoThemeAnchor: state.autoThemeAnchor || Date.now()
  };

  normalizeThemeState();
  syncAutoNightMode(false);

  state.type = selectedPlant;
  state.name = enteredName || `My ${selectedPlant}`;

  document.getElementById("setup-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");

  setupMusic.pause();
  setupMusic.currentTime = 0;

  if (hasInteracted) {
    playGameMusic();
  }

  applyVisualTheme();
  updateWeatherUI();
  startLoops();

  addHistory(`[SYS] New plant started: ${state.name} (${state.type}).`);
  showToast("Plant adopted successfully.");
  updateUI();
  saveGame();
}

function startLoops() {
  stopLoops();
  syncAutoNightMode(false);

  gameLoop = setInterval(tickSimulation, 2500);

  incomeLoop = setInterval(() => {
    state.coins += getCoinIncome();
    updateUI();
    saveGame();
  }, 1000);

  dayNightLoop = setInterval(() => {
    if (state.manualDarkMode) return;

    const previousNightState = state.simIsNight;
    syncAutoNightMode();

    if (state.simIsNight !== previousNightState) {
      updateUI();
      saveGame();
    }
  }, 1000);
}

function stopLoops() {
  clearInterval(gameLoop);
  clearInterval(incomeLoop);
  clearInterval(dayNightLoop);

  gameLoop = null;
  incomeLoop = null;
  dayNightLoop = null;
}

function tickSimulation() {
  let decay = 0.8;
  if (state.simIsNight) decay += 0.2;
  if (state.pests) decay *= 2;

  state.health -= decay;
  if (state.health < 0) state.health = 0;

  if (state.pestImmunity > 0) {
    state.pestImmunity--;
  } else if (!state.pests && state.stage > 0 && Math.random() < 0.08) {
    state.pests = true;
    addHistory("[ALERT] Bugs appeared. Plant decay increased.");
    showToast("🐛 Bugs appeared. Use Bug Spray.");
  }

  if (state.hasSprinkler && state.health < 78 && Math.random() > 0.72) {
    state.health = Math.min(100, state.health + 3);
    triggerSprinklerAnimation();
    addHistory("[SYS] Sprinkler auto-watered the plant.");
  }

  state.ticksSurvived++;
  updateRank();

  if (state.ticksSurvived === 100 && !state.badges.includes("⏳ Time Tested")) {
    state.badges.push("⏳ Time Tested");
    addHistory("[ACHIEVEMENT] Time Tested unlocked.");
    showToast("Achievement unlocked: Time Tested");
  }

  checkPlantState();
  updateUI();
  saveGame();
}

function getClicksNeeded() {
  return Math.max(1, 3 - state.clickUpgrade);
}

function getStageMultiplier() {
  return state.stage + 1;
}

function getCoinIncome() {
  const base = 1;
  const upgradeBonus = 1 + state.clickUpgrade * 0.6;
  const stageBonus = getStageMultiplier();
  return Number((base * upgradeBonus * stageBonus).toFixed(1));
}

function care(action) {
  if (state.health <= 0 && action !== "sing") {
    showToast("Your plant has no HP. Try singing or reset.");
  }

  if (action === "water" || action === "sun") {
    if (state.coins < 1) {
      showToast("Not enough coins.");
      return;
    }

    state.coins -= 1;

    if (action === "water") {
      state.waterClicks++;
      updateMissionProgress("water");
      createParticles(document.getElementById("arena"), "💧", 6);
      showToast(`Watered (${state.waterClicks}/${getClicksNeeded()})`);

      if (state.waterClicks >= getClicksNeeded()) {
        state.waterClicks = 0;
        state.health = Math.min(100, state.health + 1);
        addHistory("[ACT] Water cycle completed. +1 HP.");
      }
    }

    if (action === "sun") {
      state.sunClicks++;
      state.growth += state.hasFancyPot ? 2 : 1;
      updateMissionProgress("sun");
      createParticles(document.getElementById("arena"), state.simIsNight ? "🌙" : "☀️", 5);
      showToast(`Light given (${state.sunClicks}/${getClicksNeeded()})`);

      if (state.sunClicks >= getClicksNeeded()) {
        state.sunClicks = 0;
        state.health = Math.min(100, state.health + 1);
        addHistory("[ACT] Light cycle completed. +1 HP.");
      }
    }
  }

  if (action === "fertilize") {
    if (state.coins < 15) {
      showToast("Need 15 coins for fertilizer.");
      return;
    }

    state.coins -= 15;
    state.growth += state.hasFancyPot ? 22 : 18;
    createParticles(document.getElementById("arena"), "✨", 14);
    updateMissionProgress("fertilize");
    addHistory("[ACT] Fertilizer used.");
    showToast("Fertilizer applied.");
  }

  if (action === "sing") {
    state.health = Math.min(100, state.health + 3);
    state.growth += state.hasFancyPot ? 3 : 2;
    updateMissionProgress("sing");
    createParticles(document.getElementById("arena"), "🎵", 7);
    addHistory("[ACT] Sang to the plant.");
    showToast("🎵 Your plant enjoyed the song.");
  }

  if (state.pests && ["water", "sun", "fertilize", "sing"].includes(action)) {
    state.pests = false;
    addHistory("[CLEARED] Pests removed through care.");
  }

  checkGrowth();
  updateRank();
  checkPlantState();
  updateUI();
  saveGame();
}

async function toggleSinging() {
  const btn = document.getElementById("sing-btn");

  if (isListening) {
    isListening = false;
    clearInterval(singListenInterval);

    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
    }

    if (audioContext && audioContext.state !== "closed") {
      await audioContext.close();
    }

    btn.innerHTML = `
      <i class="fa-solid fa-microphone"></i>
      <span>Sing to Wake</span>
      <small>Uses microphone input</small>
    `;
    btn.classList.remove("listening");

    if (musicWasPlayingBeforeSing) {
      bgMusic.play().catch(() => {});
      isMusicPlaying = true;
      updateMusicIcon();
    }

    addHistory("[MIC] Singing stopped.");
    return;
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    isListening = true;

    if (isMusicPlaying) {
      musicWasPlayingBeforeSing = true;
      bgMusic.pause();
      isMusicPlaying = false;
      updateMusicIcon();
    } else {
      musicWasPlayingBeforeSing = false;
    }

    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(mediaStream);

    microphone.connect(analyser);
    analyser.fftSize = 256;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    btn.innerHTML = `
      <i class="fa-solid fa-stop"></i>
      <span>Stop Singing</span>
      <small>Mic is active</small>
    `;
    btn.classList.add("listening");

    addHistory("[MIC] Microphone active. Sing now.");
    showToast("🎤 Sing to wake your plant.");

    let soundFrames = 0;

    singListenInterval = setInterval(() => {
      analyser.getByteFrequencyData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
      const avgVolume = sum / bufferLength;

      if (avgVolume > 20) {
        soundFrames++;

        if (Math.random() > 0.5) {
          createParticles(document.getElementById("arena"), "🎶", 2);
        }

        if (soundFrames >= 5) {
          state.health = Math.min(100, state.health + 5);
          state.growth += state.hasFancyPot ? 4 : 3;
          state.coins += 1;

          createParticles(document.getElementById("arena"), "🎵", 8);
          updateMissionProgress("sing");
          addHistory("[ACT] Plant responded to your singing. +5 HP, +growth, +1 coin.");
          showToast("🎶 Plant awakened by your voice.");

          if (state.pests) {
            state.pests = false;
            addHistory("[CLEARED] Singing scared pests away.");
          }

          checkGrowth();
          updateRank();
          updateUI();
          saveGame();

          soundFrames = 0;
        }
      }
    }, 200);
  } catch (error) {
    showToast("Microphone access denied or unavailable.");
    addHistory("[MIC] Microphone access failed.");
  }
}

function buyItem(item) {
  if (item === "sprinkler") {
    if (state.hasSprinkler) return showToast("Sprinkler already owned.");
    if (state.coins < 50) return showToast("Need 50 coins.");

    state.coins -= 50;
    state.hasSprinkler = true;
    triggerSprinklerAnimation();
    addHistory("[SHOP] Sprinkler purchased.");
    showToast("🚿 Sprinkler purchased.");
  }

  if (item === "repellent") {
    if (state.coins < 30) return showToast("Need 30 coins.");

    state.coins -= 30;
    state.pests = false;
    state.pestImmunity = 40;
    triggerBugSprayAnimation();
    addHistory("[SHOP] Bug Spray used. Pest immunity gained.");
    showToast("🛡️ Bug Spray activated.");
  }

  if (item === "pot") {
    if (state.hasFancyPot) return showToast("Fancy Pot already owned.");
    if (state.coins < 100) return showToast("Need 100 coins.");

    state.coins -= 100;
    state.hasFancyPot = true;
    addHistory("[SHOP] Fancy Pot purchased.");
    showToast("🏺 Fancy Pot purchased.");
  }

  updateUI();
  saveGame();
}

function buyUpgrade(type) {
  if (type !== "clickEfficiency") return;
  if (state.clickUpgrade >= 2) return showToast("Max click upgrade reached.");

  const cost = 40 + state.clickUpgrade * 40;
  if (state.coins < cost) return showToast(`Need ${cost} coins.`);

  state.coins -= cost;
  state.clickUpgrade++;
  addHistory(`[UPGRADE] Click efficiency upgraded to level ${state.clickUpgrade}.`);
  showToast("Upgrade purchased.");
  updateUI();
  saveGame();
}

function checkGrowth() {
  let newStage = 0;

  if (state.growth >= 100) newStage = 3;
  else if (state.growth >= 55) newStage = 2;
  else if (state.growth >= 20) newStage = 1;

  if (newStage > state.stage) {
    state.stage = newStage;
    createParticles(document.getElementById("arena"), "✨", 24);
    addHistory(`[LVL] Plant advanced to ${stageNames[state.stage]} stage.`);
    showToast(`🌱 Reached ${stageNames[state.stage]} stage.`);

    if (state.stage === 3 && !state.badges.includes("🏆 Master Florist")) {
      state.badges.push("🏆 Master Florist");
      state.coins += 50;
      addHistory("[ACHIEVEMENT] Master Florist unlocked. +50 coins.");
    }
  }
}

function updateRank() {
  if (state.stage >= 3) state.rank = "Master Botanist";
  else if (state.stage >= 2) state.rank = "Green Thumb";
  else if (state.stage >= 1) state.rank = "Apprentice";
  else state.rank = "Novice";
}

function checkPlantState() {
  const emojiEl = document.getElementById("plant-emoji");
  if (!emojiEl) return;

  if (state.health <= 0 || state.health < 35) {
    emojiEl.classList.add("wilting");
  } else {
    emojiEl.classList.remove("wilting");
  }
}

function updateMissionProgress(type) {
  state.missions.forEach(mission => {
    if (!mission.done && mission.type === type) {
      mission.progress++;
      if (mission.progress >= mission.target) {
        mission.done = true;
        state.coins += mission.reward;
        addHistory(`[MISSION] Completed: ${mission.desc}. +${mission.reward} coins.`);
        showToast(`Mission complete: ${mission.desc}`);
      }
    }
  });
}

function openMissions() {
  renderMissionsModal();
  document.getElementById("missions-modal").classList.remove("hidden");
}

function openActivityLog() {
  renderActivityModal();
  document.getElementById("activity-modal").classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function renderMissionsModal() {
  const box = document.getElementById("missions-modal-content");
  box.innerHTML = state.missions.map(m => `
    <div class="mission-row ${m.done ? "done" : ""}">
      <div style="font-weight:600;">${m.desc}</div>
      <div class="small mt6">Progress: ${m.progress}/${m.target} • Reward: ${m.reward} coins ${m.done ? "• Completed" : ""}</div>
    </div>
  `).join("");
}

function renderActivityModal() {
  const box = document.getElementById("activity-modal-content");

  if (!state.activityFeed.length) {
    box.innerHTML = '<div class="activity-row">No recent activity yet.</div>';
    return;
  }

  box.innerHTML = [...state.activityFeed].reverse().map(item => `
    <div class="activity-row">
      <div style="font-weight:600;">${item.message}</div>
      <div class="small mt6">${item.time}</div>
    </div>
  `).join("");
}

function openGreenhouse() {
  renderGreenhouse();
  document.getElementById("greenhouse-modal").classList.remove("hidden");
}

function closeGreenhouse() {
  selectedForBreeding = [];
  document.getElementById("greenhouse-modal").classList.add("hidden");
}

function moveToGreenhouse() {
  if (state.stage < 3 || state.health <= 0) return;

  state.greenhouse.push({ type: state.type, name: state.name });
  addHistory(`[GREENHOUSE] ${state.name} moved to the greenhouse.`);
  showToast(`${state.name} moved to the greenhouse.`);

  const preserved = {
    greenhouse: state.greenhouse,
    unlockedHybrids: state.unlockedHybrids,
    manualDarkMode: state.manualDarkMode,
    simIsNight: state.simIsNight,
    autoThemeAnchor: state.autoThemeAnchor
  };

  state = { ...baseState(), ...preserved };
  selectedPlant = plants.find(p => !p.isHybrid).id;

  stopLoops();
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("setup-screen").classList.remove("hidden");
  renderPlantSelection();
  applyVisualTheme();
  saveGame();
}

function renderGreenhouse() {
  const grid = document.getElementById("greenhouse-grid");
  grid.innerHTML = "";

  if (!state.greenhouse.length) {
    grid.innerHTML = '<div class="activity-row">Your greenhouse is empty. Reach Bloom stage and move plants here first.</div>';
    return;
  }

  state.greenhouse.forEach((plant, index) => {
    const data = plants.find(p => p.id === plant.type) || plants[0];
    const card = document.createElement("div");
    card.className = `greenhouse-card ${selectedForBreeding.includes(index) ? "selected" : ""}`;
    card.innerHTML = `
      <div style="font-size:40px;">${data.stages[3]}</div>
      <h4>${plant.name}</h4>
      <div class="small mt6">${plant.type}</div>
    `;

    card.onclick = () => {
      if (selectedForBreeding.includes(index)) {
        selectedForBreeding = selectedForBreeding.filter(i => i !== index);
      } else if (selectedForBreeding.length < 2) {
        selectedForBreeding.push(index);
      }
      renderGreenhouse();
    };

    grid.appendChild(card);
  });
}

function attemptCrossBreed() {
  if (selectedForBreeding.length !== 2) return showToast("Select exactly 2 plants.");
  if (state.coins < 100) return showToast("Need 100 coins to cross-breed.");

  const p1 = state.greenhouse[selectedForBreeding[0]].type;
  const p2 = state.greenhouse[selectedForBreeding[1]].type;
  const combo = [p1, p2].sort().join("+");

  let hybrid = null;
  if (combo === "Cactus+Cactus" || combo === "Cactus+Rose") hybrid = "Desert Rose";
  if (combo === "Flytrap+Sunflower" || combo === "Sunflower+Sunflower") hybrid = "Solar Snapper";
  if (combo === "Fern+Fern" || combo === "Fern+Mushroom") hybrid = "Spore Fern";

  state.coins -= 100;

  if (!hybrid) {
    addHistory("[GREENHOUSE] Cross-breeding failed.");
    showToast("Those plants did not create a hybrid.");
    selectedForBreeding = [];
    renderGreenhouse();
    updateUI();
    saveGame();
    return;
  }

  if (!state.unlockedHybrids.includes(hybrid)) {
    state.unlockedHybrids.push(hybrid);
  }

  addHistory(`[GREENHOUSE] Hybrid unlocked: ${hybrid}.`);
  showToast(`✨ Hybrid unlocked: ${hybrid}`);
  selectedForBreeding = [];
  renderPlantSelection();
  renderGreenhouse();
  updateUI();
  saveGame();
}

function addHistory(message) {
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  state.historyLog.push({ time, message });
  if (state.historyLog.length > 100) state.historyLog.shift();

  state.activityFeed.push({ time, message });
  if (state.activityFeed.length > 30) state.activityFeed.shift();

  renderHistoryLog();
}

function renderHistoryLog() {
  const logBox = document.getElementById("history-log");
  if (!logBox) return;

  logBox.innerHTML = [...state.historyLog].reverse().map(entry =>
    `<div class="log-entry"><span class="log-time">[${entry.time}]</span>${entry.message}</div>`
  ).join("");
}

function showToast(message) {
  const stack = document.getElementById("toast-stack");
  if (!stack) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  stack.appendChild(toast);

  setTimeout(() => toast.remove(), 2400);
}

function createParticles(parent, symbol, count) {
  if (!parent) return;

  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = symbol === "✨" ? "sparkle" : "particle";
    p.textContent = symbol;
    p.style.left = `${20 + Math.random() * 60}%`;
    p.style.top = `${10 + Math.random() * 35}%`;
    p.style.fontSize = `${16 + Math.random() * 14}px`;
    parent.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  }
}

function triggerSprinklerAnimation() {
  const spray = document.getElementById("sprinkler-spray");
  if (!spray) return;

  spray.classList.remove("active");
  void spray.offsetWidth;
  spray.classList.add("active");
}

function triggerBugSprayAnimation() {
  const burst = document.getElementById("bug-burst");
  if (!burst) return;

  burst.classList.remove("active");
  void burst.offsetWidth;
  burst.classList.add("active");
}

function changeVolume(value) {
  const volume = Number(value);
  setupMusic.volume = volume;
  bgMusic.volume = volume;
}

function updateMusicIcon() {
  const btn = document.getElementById("music-btn");
  if (!btn) return;

  btn.innerHTML = isMusicPlaying
    ? '<i class="fa-solid fa-volume-high"></i>'
    : '<i class="fa-solid fa-volume-xmark"></i>';
}

function playGameMusic() {
  if (!hasInteracted) return;

  bgMusic.volume = Number(document.getElementById("volume-slider").value);
  bgMusic.play().then(() => {
    isMusicPlaying = true;
    updateMusicIcon();
  }).catch(() => {
    isMusicPlaying = false;
    updateMusicIcon();
  });
}

function toggleMusic() {
  if (!hasInteracted) {
    showToast("Click anywhere first to unlock browser audio.");
    return;
  }

  if (isMusicPlaying) {
    bgMusic.pause();
    isMusicPlaying = false;
    updateMusicIcon();
    showToast("Music paused.");
  } else {
    bgMusic.play().then(() => {
      isMusicPlaying = true;
      updateMusicIcon();
      showToast("Lofi music playing.");
    }).catch(() => {
      isMusicPlaying = false;
      updateMusicIcon();
      showToast("Audio could not start.");
    });
  }
}

function toggleDarkMode() {
  state.manualDarkMode = !state.manualDarkMode;

  if (!state.manualDarkMode) {
    syncAutoNightMode(false);
  }

  applyVisualTheme();
  updateWeatherUI();
  updateUI();
  showToast(state.manualDarkMode ? "Dark mode enabled." : "Dark mode returned to auto mode.");
  saveGame();
}

function applyVisualTheme() {
  const isDark = isDarkModeActive();
  document.body.classList.toggle("theme-dark", isDark);
  document.body.classList.toggle("theme-day", !isDark);

  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (toggleBtn) {
    toggleBtn.innerHTML = isDark
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }

  const orb = document.getElementById("sky-orb");
  if (orb) orb.textContent = isDark ? "🌙" : "☀️";

  const sceneOrb = document.getElementById("scene-orb");
  if (sceneOrb) sceneOrb.textContent = isDark ? "🌙" : "☀️";

  updateActionLabels();
}

function updateActionLabels() {
  const clicksNeeded = getClicksNeeded();
  const sunLabel = document.getElementById("sun-action-label");
  const sunCostLabel = document.getElementById("sun-cost-label");
  const waterCostLabel = document.getElementById("water-cost-label");
  const isNight = isDarkModeActive();

  if (sunLabel) sunLabel.textContent = isNight ? "Moonlight" : "Sunlight";
  if (sunCostLabel) sunCostLabel.textContent = `Costs 1 coin • ${clicksNeeded} click${clicksNeeded > 1 ? "s" : ""} = 1 HP`;
  if (waterCostLabel) waterCostLabel.textContent = `Costs 1 coin • ${clicksNeeded} click${clicksNeeded > 1 ? "s" : ""} = 1 HP`;

  const sunBtn = document.getElementById("sun-btn");
  if (sunBtn) {
    const icon = isNight ? "moon" : "sun";
    sunBtn.querySelector("i")?.remove();
    sunBtn.insertAdjacentHTML("afterbegin", `<i class="fa-solid fa-${icon}"></i>`);
  }
}

function updateWeatherUI() {
  const weatherText = document.getElementById("weather-text");
  const sceneSkyLabel = document.getElementById("scene-sky-label");

  const isNight = isDarkModeActive();
  const label = isNight ? "Night" : "Clear";
  const sceneLabel = isNight ? "Moonlit Garden" : "Sunny Garden";

  if (weatherText) weatherText.textContent = label;
  if (sceneSkyLabel) sceneSkyLabel.textContent = sceneLabel;
}

function updateUI() {
  const coinCount = document.getElementById("coin-count");
  const displayName = document.getElementById("display-name");
  const plantTypeLine = document.getElementById("plant-type-line");
  const healthFill = document.getElementById("health-fill");
  const healthText = document.getElementById("health-text");
  const growthText = document.getElementById("growth-text");
  const rankVal = document.getElementById("rank-val");
  const stageMultiplier = document.getElementById("stage-multiplier");
  const incomeText = document.getElementById("income-text");
  const clicksNeededText = document.getElementById("clicks-needed-text");
  const plantEmoji = document.getElementById("plant-emoji");
  const stageLabel = document.getElementById("stage-label");
  const plantFact = document.getElementById("plant-fact-display");
  const moodText = document.getElementById("mood-text");
  const pot = document.getElementById("pot-emoji");
  const greenhouseBtn = document.getElementById("btn-greenhouse");
  const badgeList = document.getElementById("badge-list");
  const missionsPreview = document.getElementById("missions-preview");
  const weatherText = document.getElementById("weather-text");

  if (coinCount) coinCount.textContent = Math.floor(state.coins);
  if (displayName) displayName.textContent = state.name;
  if (plantTypeLine) plantTypeLine.textContent = `${state.type} • Current Plant`;

  if (healthFill) {
    healthFill.style.width = `${Math.max(0, Math.min(100, state.health))}%`;

    if (state.health > 60) healthFill.style.background = "var(--health-green)";
    else if (state.health > 30) healthFill.style.background = "var(--accent-gold)";
    else healthFill.style.background = "var(--danger-red)";
  }

  if (healthText) healthText.textContent = `${Math.floor(state.health)}%`;
  if (growthText) growthText.textContent = state.growth;
  if (rankVal) rankVal.textContent = state.rank;
  if (stageMultiplier) stageMultiplier.textContent = `x${getStageMultiplier()}`;
  if (incomeText) incomeText.textContent = getCoinIncome();
  if (clicksNeededText) clicksNeededText.textContent = getClicksNeeded();

  const plantData = plants.find(p => p.id === state.type) || plants[0];
  let displayEmoji = plantData.stages[state.stage];
  if (state.pests && state.health > 0) displayEmoji += " 🐛";
  if (state.health <= 0) displayEmoji = "🪦";

  if (plantEmoji) plantEmoji.textContent = displayEmoji;
  if (stageLabel) stageLabel.textContent = `${state.type} - ${stageNames[state.stage]}`;
  if (plantFact) plantFact.textContent = plantData.info;

  if (document.getElementById("water-cost-label")) {
    document.getElementById("water-cost-label").textContent =
      `Costs 1 coin • ${getClicksNeeded()} click${getClicksNeeded() > 1 ? "s" : ""} = 1 HP`;
  }

  if (document.getElementById("sun-cost-label")) {
    document.getElementById("sun-cost-label").textContent =
      `Costs 1 coin • ${getClicksNeeded()} click${getClicksNeeded() > 1 ? "s" : ""} = 1 HP`;
  }

  if (moodText) {
    if (state.health > 70) moodText.textContent = "Happy";
    else if (state.health > 35) moodText.textContent = "Okay";
    else moodText.textContent = "Weak";
  }

  if (pot) {
    if (state.hasFancyPot && state.health > 0) pot.classList.remove("hidden");
    else pot.classList.add("hidden");
  }

  if (greenhouseBtn) {
    if (state.stage === 3 && state.health > 0) greenhouseBtn.classList.remove("hidden");
    else greenhouseBtn.classList.add("hidden");
  }

  if (badgeList) {
    badgeList.innerHTML = state.badges.map(b => `<div class="inv-item">${b}</div>`).join("");
  }

  if (missionsPreview) {
    missionsPreview.innerHTML = state.missions.slice(0, 4).map(m => `
      <div class="mission-row ${m.done ? "done" : ""}">
        <div style="font-weight:600;">${m.desc}</div>
        <div class="small mt6">${m.progress}/${m.target} ${m.done ? "• Done" : ""}</div>
      </div>
    `).join("");
  }

  if (weatherText) {
    weatherText.textContent = isDarkModeActive() ? "Night" : "Clear";
  }

  updateActionLabels();
  updateMusicIcon();
  updateWeatherUI();
  renderHistoryLog();
  renderMissionsModal();
  renderActivityModal();
  checkPlantState();
}

function saveGame(manual = false) {
  state.lastLogin = Date.now();
  localStorage.setItem(saveKey, JSON.stringify(state));
  if (manual) showToast("Game saved.");
}

function calculateOfflineProgress() {
  const now = Date.now();
  const diffSeconds = Math.floor((now - state.lastLogin) / 1000);

  if (diffSeconds > 30) {
    const lost = Math.min(25, Math.floor(diffSeconds / 30));
    const gained = Math.floor(diffSeconds * getCoinIncome() * 0.25);

    state.health = Math.max(0, state.health - lost);
    state.coins += gained;
    addHistory(`[TIME] Returned after ${diffSeconds}s. Lost ${lost} HP, earned ${gained} passive coins.`);
  }
}

function goBack() {
  stopLoops();

  if (isListening) {
    toggleSinging();
  }

  bgMusic.pause();
  bgMusic.currentTime = 0;
  isMusicPlaying = false;
  updateMusicIcon();

  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("setup-screen").classList.remove("hidden");

  renderPlantSelection();
  saveGame(true);
}

function resetGame() {
  if (confirm("Are you sure you want to wipe all PlantPal data?")) {
    stopLoops();
    localStorage.removeItem(saveKey);
    location.reload();
  }
}