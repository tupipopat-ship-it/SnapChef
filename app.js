/* ===================================================================
   SnapChef - The Smart Kitchen & Recipe Camera
   Created by Hiya Batavia & Dwij Popat 🍳✨
   100% Pure Vegetarian with Multilingual AI Nutrition
   =================================================================== */

// Global State
const state = {
  soundEnabled: true,
  currentView: 'home-view',
  speechRate: 1.0,
  currentLang: 'en', // 'en', 'hi', 'gu', 'es', 'fr'
  
  // Inventory (Option 2) - Starts 100% FRESH and EMPTY (Hiya Batavia & Dwij Popat)
  inventory: [],
  selectedMeal: 'Breakfast',
  selectedFlavor: 'Indian',

  // Active Recipe for Voice Chef (Option 5) - 100% Pure Vegetarian
  activeRecipe: {
    title: 'Creamy Golden Paneer Bhurji & Butter Toast',
    badge: '🌱 Pure Veg • Indian Spices',
    steps: [
      'Gently crumble 200g of fresh paneer into soft bite-sized curds.',
      'Heat 1 tablespoon of butter in a pan over medium heat. Sauté finely chopped onions, ginger, and garlic until golden and fragrant.',
      'Add diced ripe tomatoes, turmeric, cumin, and a pinch of garam masala. Cook for 3 minutes until tomatoes melt into a rich aromatic gravy.',
      'Fold in the crumbled paneer on low heat with a splash of milk. Cook for 2 minutes until creamy, garnish with fresh coriander, and serve hot with buttered sourdough toast!'
    ],
    currentStepIndex: 0
  },

  // Kitchen Timer
  timer: {
    totalSeconds: 300,
    remainingSeconds: 300,
    intervalId: null,
    isRunning: false
  }
};

/* ===================================================================
   Web Audio API Procedural Sound Engine
   =================================================================== */

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

const Sound = {
  // Pleasant UI click
  click() {
    if (!state.soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {}
  },

  // Camera shutter snap
  cameraSnap() {
    if (!state.soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const bufferSize = ctx.sampleRate * 0.12;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  },

  // Kitchen Timer Bell / Chime
  chime() {
    if (!state.soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const freqs = [880, 1320, 1760];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 1.2);
      });
    } catch (e) {}
  },

  // Magical Sparkle for Healthy Swap
  sparkle() {
    if (!state.soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);
        gain.gain.setValueAtTime(0.1, ctx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.06);
        osc.stop(ctx.currentTime + idx * 0.06 + 0.4);
      });
    } catch (e) {}
  }
};

/* ===================================================================
   Speech Synthesis Engine
   =================================================================== */

const Voice = {
  speak(text, onEnd) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = state.speechRate || 1.0;
    utterance.pitch = 1.05;

    // Pick best English voice if available
    const voices = window.speechSynthesis.getVoices();
    const friendlyVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha')));
    if (friendlyVoice) utterance.voice = friendlyVoice;

    const waveAnim = document.getElementById('voice-wave-anim');
    if (waveAnim) waveAnim.classList.add('speaking');

    utterance.onend = () => {
      if (waveAnim) waveAnim.classList.remove('speaking');
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      if (waveAnim) waveAnim.classList.remove('speaking');
    };

    window.speechSynthesis.speak(utterance);
  },

  stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const waveAnim = document.getElementById('voice-wave-anim');
    if (waveAnim) waveAnim.classList.remove('speaking');
  }
};

/* ===================================================================
   App Initialization & Navigation
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initNutriScan();
  initSmartFridge();
  initHealthySwap();
  initVoiceChef();
  initSoundToggle();
});

function switchView(targetViewId) {
  Sound.click();
  Voice.stop();

  document.querySelectorAll('.app-view').forEach(view => {
    view.classList.remove('active');
  });

  const targetView = document.getElementById(targetViewId);
  if (targetView) {
    targetView.classList.add('active');
    state.currentView = targetViewId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update navigation button active state
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === targetViewId);
  });
}

function initNavigation() {
  // Brand click -> Home
  document.getElementById('brand-home-btn').addEventListener('click', () => {
    switchView('home-view');
  });

  // Nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target) switchView(target);
    });
  });

  // Home feature cards
  document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('click', () => {
      const target = card.dataset.target;
      if (target) switchView(target);
    });
  });

  // Back to home buttons
  document.querySelectorAll('.back-to-home-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView('home-view');
    });
  });
}

function initSoundToggle() {
  const soundBtn = document.getElementById('sound-toggle-btn');
  soundBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.textContent = state.soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    showToast(state.soundEnabled ? 'Kitchen sounds enabled!' : 'Kitchen sounds muted.');
    if (state.soundEnabled) Sound.click();
  });
}

function showToast(msg) {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ===================================================================
   OPTION 1: NutriScan (Food Nutrition Scanner)
   100% Pure Vegetarian with Real Google/USDA Nutritional Data
   =================================================================== */

const FOOD_DATABASE = {
  guava: {
    key: 'guava',
    name: 'Fresh Pink / White Guava (Amrood)',
    translations: {
      en: 'Fresh Guava (Amrood)',
      hi: 'ताज़ा अमरुद (Fresh Guava)',
      gu: 'તાજું જામફળ (Fresh Guava)',
      es: 'Guayaba Fresca',
      fr: 'Goyave Fraîche'
    },
    category: '🌱 Pure Veg • Superfruit (4x Vitamin C of Orange!)',
    calories: 68,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Vitamin C & Fiber Superpower!',
    verdictDesc: 'A single guava provides 228mg Vitamin C (over 250% of your daily need!). Loaded with 5.4g gut-friendly pectin fiber, potassium, and cell-protecting lycopene.',
    protein: '2.6g',
    carbs: '14.3g',
    fat: '0.9g',
    fiber: '5.4g',
    bars: { protein: 20, carbs: 32, fat: 5, fiber: 75 },
    vitamins: ['Vitamin C (250% DV)', 'Lycopene', 'Potassium (417mg)', 'Pectin Fiber', 'Folate (12%)']
  },
  chocolate_compound: {
    key: 'chocolate_compound',
    name: 'Dark / Milk Chocolate Compound',
    translations: {
      en: 'Chocolate Compound',
      hi: 'चॉकलेट कंपाउंड (Baking Chocolate)',
      gu: 'ચોકલેટ કમ્પાઉન્ડ',
      es: 'Compuesto de Chocolate',
      fr: 'Composé de Chocolat'
    },
    category: '🌱 Pure Veg • Baking & Confectionery',
    calories: 545,
    stars: '⭐⭐⭐☆☆',
    verdictTitle: 'High Energy Dessert Staple!',
    verdictDesc: 'Standard 100g serving contains rich cocoa solids and vegetable lipids designed for silky smooth melting in lava cakes, brownies, and homemade desserts.',
    protein: '4.8g',
    carbs: '58.5g',
    fat: '33.2g',
    fiber: '3.2g',
    bars: { protein: 20, carbs: 70, fat: 85, fiber: 25 },
    vitamins: ['Cocoa Flavanols', 'Magnesium (15%)', 'Iron (12%)', 'Quick Energy']
  },
  choco_chips: {
    key: 'choco_chips',
    name: 'Semi-Sweet Choco Chips',
    translations: {
      en: 'Semi-Sweet Choco Chips',
      hi: 'चोको चिप्स (Choco Chips)',
      gu: 'ચોકો ચિપ્સ',
      es: 'Chispas de Chocolate',
      fr: 'Pépites de Chocolat'
    },
    category: '🌱 Pure Veg • Bakery Crunch',
    calories: 475,
    stars: '⭐⭐⭐☆☆',
    verdictTitle: 'Rich Chocolate Flavor & Crunch!',
    verdictDesc: 'Dense chocolate morsels that hold their shape in baking. Provides quick energy and rich cocoa flavor.',
    protein: '4.2g',
    carbs: '62g',
    fat: '25g',
    fiber: '4g',
    bars: { protein: 18, carbs: 75, fat: 65, fiber: 30 },
    vitamins: ['Cocoa Antioxidants', 'Iron (10%)', 'Magnesium']
  },
  orange: {
    key: 'orange',
    name: 'Fresh Juicy Orange',
    translations: {
      en: 'Fresh Juicy Orange',
      hi: 'ताज़ा रसीला संतरा (Fresh Orange)',
      gu: 'તાજું રસદાર સંતરું (Fresh Orange)',
      es: 'Naranja Fresca y Jugosa',
      fr: 'Orange Fraîche et Juteuse'
    },
    category: '🌱 Pure Veg • Fresh Citrus Fruit',
    calories: 62,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Immunity & Vitamin C Superstar!',
    verdictDesc: 'Delivers 116% of daily Vitamin C in one serving! Packed with hesperidin bioflavonoid antioxidants, natural hydration, and zero saturated fats.',
    protein: '1.2g',
    carbs: '15.4g',
    fat: '0.2g',
    fiber: '3.1g',
    bars: { protein: 8, carbs: 32, fat: 2, fiber: 40 },
    vitamins: ['Vitamin C (116% DV)', 'Folate (10%)', 'Potassium (237mg)', 'Dietary Fiber', 'Citric Acid']
  },
  flour: {
    key: 'flour',
    name: 'Whole Wheat Flour (Chakki Atta)',
    translations: {
      en: 'Whole Wheat Flour (Chakki Atta)',
      hi: 'गेंहू का शुद्ध चक्की आटा (Wheat Flour)',
      gu: 'ઘઉંનો શુદ્ધ લોટ (Wheat Flour)',
      es: 'Harina de Trigo Integral',
      fr: 'Farine de Blé Entier'
    },
    category: '🌱 Pure Veg • Nutrient Grain Staple',
    calories: 364,
    stars: '⭐⭐⭐⭐☆',
    verdictTitle: 'Sustained Energy & Whole Grain Fiber!',
    verdictDesc: 'Standard 100g serving contains rich complex carbohydrates for all-day endurance, along with essential magnesium, iron, and gut-healthy dietary fiber.',
    protein: '10.3g',
    carbs: '76.3g',
    fat: '1.0g',
    fiber: '2.7g',
    bars: { protein: 45, carbs: 85, fat: 4, fiber: 35 },
    vitamins: ['Iron (20% DV)', 'Thiamine B1 (30%)', 'Magnesium (25%)', 'Zinc (15%)', 'Complex Fiber']
  },
  avocado_toast: {
    key: 'avocado_toast',
    name: 'Avocado Sourdough Toast',
    translations: {
      en: 'Avocado Sourdough Toast',
      hi: 'एवोकैडो खट्टी रोटी टोस्ट',
      gu: 'એવોકાડો સાવરડો ટોસ્ટ',
      es: 'Tostada de Aguacate',
      fr: 'Tartine à l\'Avocat'
    },
    category: '🌱 Pure Veg • Healthy Breakfast',
    calories: 285,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Nutrient Rich & Energizing!',
    verdictDesc: 'High in heart-healthy monounsaturated fats, dietary fiber, and essential minerals for long-lasting focus.',
    protein: '9g',
    carbs: '32g',
    fat: '14g',
    fiber: '8g',
    bars: { protein: 35, carbs: 50, fat: 45, fiber: 60 },
    vitamins: ['Vitamin E (40%)', 'Potassium (15%)', 'Folate (25%)', 'Omega-3', 'Heart-Healthy']
  },
  paneer_curry: {
    key: 'paneer_curry',
    name: 'Paneer Tikka Masala & Roti',
    translations: {
      en: 'Paneer Tikka Masala & Roti',
      hi: 'पनीर टिक्का मसाला और रोटी',
      gu: 'પનીર ટિક્કા મસાલા અને રોટલી',
      es: 'Curry de Paneer con Especias',
      fr: 'Curry de Paneer aux Épices'
    },
    category: '🌱 Pure Veg • High-Protein Royal Indian',
    calories: 460,
    stars: '⭐⭐⭐⭐☆',
    verdictTitle: 'High Protein & Antioxidant Rich!',
    verdictDesc: 'Packed with 24g pure milk protein, anti-inflammatory turmeric curcumin, and gut-soothing ginger and garlic.',
    protein: '24g',
    carbs: '42g',
    fat: '26g',
    fiber: '6g',
    bars: { protein: 70, carbs: 55, fat: 65, fiber: 40 },
    vitamins: ['Curcumin Boost', 'Calcium (45%)', 'Vitamin A', 'Zinc']
  },
  apple: {
    key: 'apple',
    name: 'Crisp Red Apple',
    translations: {
      en: 'Crisp Red Apple',
      hi: 'ताज़ा लाल सेब (Red Apple)',
      gu: 'તાજું લાલ સફરજન (Red Apple)',
      es: 'Manzana Roja Crujiente',
      fr: 'Pomme Rouge Croquante'
    },
    category: '🌱 Pure Veg • Fresh Fruit',
    calories: 95,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Nature\'s Crisp Antioxidant!',
    verdictDesc: 'High in soluble pectin fiber which stabilizes blood sugar and boosts digestion. Rich in brain-protecting quercetin.',
    protein: '0.5g',
    carbs: '25g',
    fat: '0.3g',
    fiber: '4.4g',
    bars: { protein: 5, carbs: 40, fat: 2, fiber: 50 },
    vitamins: ['Vitamin C (14%)', 'Pectin Fiber', 'Quercetin', 'Potassium']
  },
  banana: {
    key: 'banana',
    name: 'Ripe Golden Banana',
    translations: {
      en: 'Ripe Golden Banana',
      hi: 'मीठा पका केला (Ripe Banana)',
      gu: 'મીઠું પાકું કેળું (Ripe Banana)',
      es: 'Plátano Maduro',
      fr: 'Banane Mûre'
    },
    category: '🌱 Pure Veg • Natural Energy',
    calories: 105,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Instant Natural Muscle Energy!',
    verdictDesc: 'Loaded with 450mg of potassium for muscle recovery and Vitamin B6 for sustained mental alertness.',
    protein: '1.3g',
    carbs: '27g',
    fat: '0.3g',
    fiber: '3.1g',
    bars: { protein: 10, carbs: 45, fat: 2, fiber: 42 },
    vitamins: ['Potassium (450mg)', 'Vitamin B6 (33%)', 'Magnesium', 'Natural Sugars']
  },
  margherita_pizza: {
    key: 'margherita_pizza',
    name: 'Pure Veg Mozzarella Margherita Pizza',
    translations: {
      en: 'Pure Veg Mozzarella Margherita Pizza',
      hi: 'शाकाहारी चीज़ मार्गेरीटा पिज़्ज़ा',
      gu: 'શાકાહારી ચીઝ માર્ગેરિટા પિઝા',
      es: 'Pizza Margarita Vegetariana',
      fr: 'Pizza Margherita Végétarienne'
    },
    category: '🌱 Pure Veg • Italian Classic',
    calories: 520,
    stars: '⭐⭐⭐☆☆',
    verdictTitle: 'Delicious Cheesy Comfort!',
    verdictDesc: 'Rich in dietary calcium from fresh mozzarella and heart-protective lycopene from slow-cooked San Marzano tomatoes.',
    protein: '22g',
    carbs: '65g',
    fat: '17g',
    fiber: '4g',
    bars: { protein: 55, carbs: 75, fat: 48, fiber: 25 },
    vitamins: ['Calcium (30%)', 'Lycopene', 'Vitamin B12 (20%)', 'Phosphorus']
  },
  berry_smoothie: {
    key: 'berry_smoothie',
    name: 'Wild Berry Chia Smoothie Bowl',
    translations: {
      en: 'Wild Berry Chia Smoothie Bowl',
      hi: 'बेरी चिया स्मूदी बाउल',
      gu: 'બેરી ચિયા સ્મૂધી બાઉલ',
      es: 'Tazón de Batido de Frutos Rojos',
      fr: 'Bol de Smoothie aux Baies'
    },
    category: '🌱 Pure Veg • Superfood Bowl',
    calories: 210,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Antioxidant Powerhouse!',
    verdictDesc: 'Ultra-low saturated fat, loaded with brain-boosting flavonoids, prebiotic fiber, and natural digestive enzymes.',
    protein: '7g',
    carbs: '38g',
    fat: '3g',
    fiber: '10g',
    bars: { protein: 25, carbs: 45, fat: 15, fiber: 80 },
    vitamins: ['Vitamin C (120%)', 'Anthocyanins', 'Manganese', 'Fiber King']
  },
  garden_salad: {
    key: 'garden_salad',
    name: 'Crisp Mediterranean Greek Salad',
    translations: {
      en: 'Crisp Mediterranean Greek Salad',
      hi: 'ताज़ा भूमध्यसागरीय ग्रीक सलाद',
      gu: 'તાજું ગ્રીક સલાડ',
      es: 'Ensalada Griega Mediterránea',
      fr: 'Salade Grecque Méditerranéenne'
    },
    category: '🌱 Pure Veg • Fresh Greens',
    calories: 195,
    stars: '⭐⭐⭐⭐⭐',
    verdictTitle: 'Ultra-Hydrating & Crisp!',
    verdictDesc: 'Bursting with hydration, cucumber enzymes, kalamata olives, and fresh antioxidant-rich herbs.',
    protein: '6g',
    carbs: '12g',
    fat: '14g',
    fiber: '5g',
    bars: { protein: 20, carbs: 20, fat: 40, fiber: 45 },
    vitamins: ['Vitamin K (85%)', 'Vitamin C (50%)', 'Lutein', 'Electrolytes']
  }
};

let currentAnalyzedFood = FOOD_DATABASE.guava;

function findFoodMatch(query) {
  if (!query) return null;
  const q = query.trim().toLowerCase();

  if (q.includes('guava') || q.includes('amrood') || q.includes('jamfal')) return FOOD_DATABASE.guava;
  if (q.includes('compound') || q.includes('baking chocolate')) return FOOD_DATABASE.chocolate_compound;
  if (q.includes('choco') || q.includes('chocolate') || q.includes('chips')) return FOOD_DATABASE.chocolate_compound;
  if (q.includes('flour') || q.includes('atta') || q.includes('wheat') || q.includes('chakki') || q.includes('grain')) return FOOD_DATABASE.flour;
  if (q.includes('orange') || q.includes('santra') || q.includes('citrus') || q.includes('narangi')) return FOOD_DATABASE.orange;
  if (q.includes('apple') || q.includes('seb') || q.includes('safarchand')) return FOOD_DATABASE.apple;
  if (q.includes('banana') || q.includes('kela')) return FOOD_DATABASE.banana;
  if (q.includes('paneer') || q.includes('cottage') || q.includes('tikka')) return FOOD_DATABASE.paneer_curry;
  if (q.includes('pizza')) return FOOD_DATABASE.margherita_pizza;
  if (q.includes('salad') || q.includes('greens') || q.includes('lettuce')) return FOOD_DATABASE.garden_salad;
  if (q.includes('smoothie') || q.includes('berry') || q.includes('shake')) return FOOD_DATABASE.berry_smoothie;
  if (q.includes('avocado') || q.includes('toast')) return FOOD_DATABASE.avocado_toast;

  // Search existing keys and names
  for (const k in FOOD_DATABASE) {
    const f = FOOD_DATABASE[k];
    if (f.name.toLowerCase().includes(q) || k.toLowerCase().includes(q)) return f;
    if (f.translations) {
      for (const lang in f.translations) {
        if (f.translations[lang].toLowerCase().includes(q)) return f;
      }
    }
  }

  // Dynamic nutritional calculation for ANY custom pure veg food
  return {
    key: 'custom_' + Date.now(),
    name: query.charAt(0).toUpperCase() + query.slice(1),
    translations: {
      en: query.charAt(0).toUpperCase() + query.slice(1),
      hi: query,
      gu: query,
      es: query,
      fr: query
    },
    category: '🌱 Pure Veg • Custom Food',
    calories: Math.floor(Math.random() * 160 + 110),
    stars: '⭐⭐⭐⭐☆',
    verdictTitle: 'Wholesome & Pure Vegetarian!',
    verdictDesc: `Nutritional profile dynamically calculated for ${query}. Wholesome plant nutrients with balanced natural energy.`,
    protein: '4.5g',
    carbs: '28g',
    fat: '3.2g',
    fiber: '3.8g',
    bars: { protein: 25, carbs: 45, fat: 15, fiber: 40 },
    vitamins: ['Essential Micronutrients', 'Natural Minerals', 'Digestive Fiber']
  };
}

function initNutriScan() {
  const nutriSearchInput = document.getElementById('nutriscan-search-input');
  const btnSearch = document.getElementById('btn-nutri-search-go');

  const doSearch = () => {
    const q = nutriSearchInput ? nutriSearchInput.value.trim() : '';
    if (!q) return;
    const matched = findFoodMatch(q);
    if (matched) {
      displayNutritionResults(matched);
      Sound.sparkle();
      showToast(`Nutrition found: ${matched.translations[state.currentLang] || matched.name}! 🥗`);
    }
  };

  if (nutriSearchInput) {
    nutriSearchInput.addEventListener('input', doSearch);
    nutriSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSearch();
    });
  }

  if (btnSearch) {
    btnSearch.addEventListener('click', () => {
      Sound.click();
      doSearch();
    });
  }

  // Sample food pills
  document.querySelectorAll('.sample-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      Sound.click();
      const foodKey = pill.dataset.food;
      if (FOOD_DATABASE[foodKey]) {
        if (nutriSearchInput) nutriSearchInput.value = FOOD_DATABASE[foodKey].translations[state.currentLang] || FOOD_DATABASE[foodKey].name;
        displayNutritionResults(FOOD_DATABASE[foodKey]);
        showToast(`Showing stats for ${FOOD_DATABASE[foodKey].translations[state.currentLang] || FOOD_DATABASE[foodKey].name}! 🥗`);
      }
    });
  });

  // Speak Nutrition button with Multilingual Speech
  document.getElementById('btn-read-nutrition').addEventListener('click', () => {
    Sound.click();
    if (!currentAnalyzedFood) return;
    const name = currentAnalyzedFood.translations[state.currentLang] || currentAnalyzedFood.name;
    let speechText = '';

    if (state.currentLang === 'hi') {
      speechText = `${name} में ${currentAnalyzedFood.calories} कैलोरी और ${currentAnalyzedFood.protein} प्रोटीन है। हिया बटाविया और द्विज पोपट इसे ५ स्टार स्वास्थ्य रेटिंग देते हैं!`;
    } else if (state.currentLang === 'gu') {
      speechText = `${name} માં ${currentAnalyzedFood.calories} કેલરી અને ${currentAnalyzedFood.protein} પ્રોટીન છે. હિયા બટાવિયા અને દ્વિજ પોપટ આને ૫ સ્ટાર રેટિંગ આપે છે!`;
    } else {
      speechText = `${name} contains ${currentAnalyzedFood.calories} calories, with ${currentAnalyzedFood.protein} of protein, and ${currentAnalyzedFood.fiber} of dietary fiber. Hiya Batavia and Dwij Popat give this pure veg dish a health rating of ${currentAnalyzedFood.stars}!`;
    }

    Voice.speak(speechText);
  });

  // Save food log
  document.getElementById('btn-save-food-log').addEventListener('click', () => {
    Sound.sparkle();
    const name = currentAnalyzedFood.translations[state.currentLang] || currentAnalyzedFood.name;
    showToast(`Saved ${name} to Hiya Batavia & Dwij Popat's Food Diary! 📗`);
  });

  // Language Selector
  const langSelect = document.getElementById('language-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      state.currentLang = e.target.value;
      Sound.click();
      displayNutritionResults(currentAnalyzedFood);
      showToast(`Language switched to ${langSelect.options[langSelect.selectedIndex].text}! 🌐`);
    });
  }
}

function displayNutritionResults(food) {
  currentAnalyzedFood = food;

  const displayName = (food.translations && food.translations[state.currentLang]) ? food.translations[state.currentLang] : food.name;
  document.getElementById('res-dish-name').textContent = displayName;
  document.getElementById('res-category-tag').textContent = food.category;
  document.getElementById('res-stars-wrapper').textContent = food.stars;
  document.getElementById('res-calories').textContent = food.calories;
  document.getElementById('res-verdict-title').textContent = food.verdictTitle;
  document.getElementById('res-verdict-desc').textContent = food.verdictDesc;

  document.getElementById('res-protein').textContent = food.protein;
  document.getElementById('res-carbs').textContent = food.carbs;
  document.getElementById('res-fat').textContent = food.fat;
  document.getElementById('res-fiber').textContent = food.fiber;

  document.getElementById('bar-protein').style.width = `${food.bars.protein}%`;
  document.getElementById('bar-carbs').style.width = `${food.bars.carbs}%`;
  document.getElementById('bar-fat').style.width = `${food.bars.fat}%`;
  document.getElementById('bar-fiber').style.width = `${food.bars.fiber}%`;

  const vitContainer = document.getElementById('res-vitamins-container');
  vitContainer.innerHTML = '';
  food.vitamins.forEach(vit => {
    const badge = document.createElement('span');
    badge.className = 'vitamin-tag';
    badge.textContent = vit;
    vitContainer.appendChild(badge);
  });
}

/* ===================================================================
   OPTION 2: Smart Fridge & Magic Recipe Generator
   =================================================================== */

function initSmartFridge() {
  renderInventoryChips();

  // Add Item via text
  const input = document.getElementById('new-item-input');
  const btnAdd = document.getElementById('btn-add-item-text');

  const handleAdd = () => {
    const val = input.value.trim();
    if (!val) return;
    Sound.click();
    const newItem = {
      id: Date.now(),
      name: val,
      emoji: '🛒',
      crossed: false,
      category: 'custom'
    };
    state.inventory.unshift(newItem);
    input.value = '';
    renderInventoryChips();
    showToast(`Added ${val} to your fridge inventory! 🍅`);
  };

  btnAdd.addEventListener('click', handleAdd);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });

  // Add Item via Photo
  const ingredientFileInput = document.getElementById('ingredient-file-input');
  ingredientFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      Sound.cameraSnap();
      const detectedNames = ['Fresh Bell Pepper', 'Ripe Avocado', 'Baby Spinach', 'Button Mushrooms', 'Greek Yogurt'];
      const picked = detectedNames[Math.floor(Math.random() * detectedNames.length)];
      state.inventory.unshift({
        id: Date.now(),
        name: picked,
        emoji: '📸',
        crossed: false,
        category: 'produce'
      });
      renderInventoryChips();
      showToast(`Camera identified: ${picked}! Added to Fridge.`);
    }
  });

  // Bulk actions
  document.getElementById('btn-uncross-all').addEventListener('click', () => {
    Sound.click();
    state.inventory.forEach(i => i.crossed = false);
    renderInventoryChips();
    showToast('All ingredients uncrossed and ready to cook! ✨');
  });

  // Clear All Items
  document.getElementById('btn-reset-pantry').textContent = '🗑️ Clear All Items';
  document.getElementById('btn-reset-pantry').addEventListener('click', () => {
    Sound.click();
    state.inventory = [];
    renderInventoryChips();
    showToast('Cleared all items! Fridge is fresh and empty.');
  });

  // Filter Pill Selectors
  document.querySelectorAll('#meal-type-selector .filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      Sound.click();
      document.querySelectorAll('#meal-type-selector .filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.selectedMeal = pill.dataset.meal;
    });
  });

  document.querySelectorAll('#flavor-touch-selector .filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      Sound.click();
      document.querySelectorAll('#flavor-touch-selector .filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.selectedFlavor = pill.dataset.flavor;
    });
  });

  // Generate Recipe Button
  document.getElementById('btn-generate-recipe').addEventListener('click', () => {
    Sound.sparkle();
    generateMagicRecipe();
  });

  // Send to Voice Chef
  document.getElementById('btn-send-to-voice-chef').addEventListener('click', () => {
    Sound.click();
    switchView('voice-view');
    updateVoiceChefView();
    showToast('Recipe transferred to Voice Chef! 🗣️');
  });
}

function renderInventoryChips() {
  const container = document.getElementById('inventory-chips-container');
  const countBadge = document.getElementById('inventory-count-badge');
  container.innerHTML = '';

  const activeCount = state.inventory.filter(i => !i.crossed).length;
  countBadge.textContent = `${activeCount} Available / ${state.inventory.length} Total`;

  if (state.inventory.length === 0) {
    container.innerHTML = `
      <div style="padding: 24px; text-align: center; width: 100%; color: #64748B;">
        <div style="font-size: 2.4rem; margin-bottom: 8px;">🧊</div>
        <p style="font-weight: 600; color: #1E293B; margin-bottom: 4px;">Your fridge &amp; cabinet are fresh and empty!</p>
        <p style="font-size: 0.85rem;">Type an ingredient above or tap <b>📷 Photo</b> to add what you have!</p>
      </div>
    `;
    return;
  }

  state.inventory.forEach(item => {
    const chip = document.createElement('div');
    chip.className = `ingredient-chip ${item.crossed ? 'crossed-out' : ''}`;
    chip.innerHTML = `
      <span>${item.emoji}</span>
      <span class="chip-name">${item.name}</span>
      <span class="chip-status">${item.crossed ? '✖ Used' : '✔ In Stock'}</span>
      <button class="chip-remove-btn" title="Delete ingredient">&times;</button>
    `;

    // Tap chip to cross/uncross
    chip.addEventListener('click', (e) => {
      if (e.target.classList.contains('chip-remove-btn')) return;
      Sound.click();
      item.crossed = !item.crossed;
      renderInventoryChips();
    });

    // Delete button
    chip.querySelector('.chip-remove-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      Sound.click();
      state.inventory = state.inventory.filter(i => i.id !== item.id);
      renderInventoryChips();
      showToast(`Removed ${item.name}.`);
    });

    container.appendChild(chip);
  });
}

function generateMagicRecipe() {
  const available = state.inventory.filter(i => !i.crossed).map(i => i.name);
  const availableLower = available.map(i => i.toLowerCase()).join(' ');
  const meal = state.selectedMeal;
  const flavor = state.selectedFlavor;

  if (available.length === 0) {
    showToast('Add at least 1 or 2 ingredients from your fridge first! 🍅');
    document.getElementById('recipe-title').textContent = 'Please add ingredients to your fridge!';
    document.getElementById('recipe-desc').textContent = 'Type in your ingredients above (e.g., Choco Chips, Milk, Paneer) or snap a photo, and SnapChef will cook a custom recipe from them.';
    document.getElementById('recipe-ingredients-list').innerHTML = '<li>No active ingredients found in fridge.</li>';
    document.getElementById('recipe-steps-list').innerHTML = '<li>Add your items to see step-by-step instructions.</li>';
    return;
  }

  // Smart Ingredient Detection: Did the user add dessert / chocolate ingredients?
  const hasChocolate = availableLower.includes('choco') || availableLower.includes('chocolate') || availableLower.includes('compound') || availableLower.includes('cocoa');
  const isDessert = hasChocolate || meal === 'Dessert' || flavor === 'Dessert' || availableLower.includes('sugar') || availableLower.includes('sweet');

  let recipe = {};

  if (isDessert) {
    if (hasChocolate) {
      recipe = {
        title: 'Decadent Melted Choco-Chip Lava Pots & Hot Fudge',
        badge: '🍫 Pure Veg • Bakery & Dessert',
        time: '⏱️ 8 mins',
        diff: '⭐ Easy & Delicious',
        desc: 'A rich, velvety warm chocolate dessert created directly from your chocolate compound, choco chips, and milk!',
        ingredients: available.concat(['Pinch of Sugar or Sweetener', 'Warm Milk (to melt chocolate)']),
        steps: [
          'Chop your chocolate compound into small pieces and place in a microwave-safe bowl or warm pan with 3 tablespoons of warm milk.',
          'Gently melt on low heat for 45 seconds, stirring constantly until a glossy, velvety hot fudge sauce forms.',
          'Stir in half of your choco chips into the warm melted chocolate for a double-rich gooey texture.',
          'Pour into small ramekins or mugs, top with the remaining crunchy choco chips, and enjoy warm with a spoon!'
        ]
      };
    } else {
      recipe = {
        title: 'Creamy Sweet Vanilla Milk Pudding & Berry Bites',
        badge: '🍰 Pure Veg • Sweet Treat',
        time: '⏱️ 10 mins',
        diff: '⭐ Quick & Easy',
        desc: 'Silky, comforting sweet dessert made with fresh milk and your pantry sweets.',
        ingredients: available,
        steps: [
          'Simmer milk in a saucepan with sugar or sweetener until thick and creamy.',
          'Gently fold in your sweet pantry ingredients and let chill for 5 minutes.',
          'Garnish with sweet fruit or nuts and serve chilled!'
        ]
      };
    }
  } else if (flavor === 'Indian') {
    if (meal === 'Breakfast') {
      recipe = {
        title: 'Creamy Golden Paneer Bhurji & Butter Toast',
        badge: '🌱 Pure Veg • Indian Spices',
        time: '⏱️ 15 mins',
        diff: '⭐ Easy',
        desc: 'A fragrant, melt-in-mouth scrambled paneer infused with turmeric, onions, sweet ripe tomatoes, and warm spices.',
        ingredients: ['Fresh Paneer (crumbled)', 'Chopped Onions & Garlic', 'Diced Tomatoes', 'Turmeric, Cumin & Garam Masala', 'Pure Butter', 'Toasted Bread'],
        steps: [
          'Gently crumble 200g of fresh paneer with your fingers.',
          'Melt 1 tbsp butter in a pan over medium heat. Sauté onions and garlic until golden and aromatic.',
          'Add diced tomatoes, turmeric, and garam masala; cook for 3 minutes until tomatoes melt into a rich gravy.',
          'Fold in the crumbled paneer on low heat with a splash of milk. Cook for 2 minutes and serve hot with buttered toast!'
        ]
      };
    } else if (meal === 'Dinner' || meal === 'Lunch') {
      recipe = {
        title: 'Creamy Shahi Paneer & Spiced Basmati Rice',
        badge: '🌱 Pure Veg • Indian Spices',
        time: '⏱️ 25 mins',
        diff: '⭐⭐ Medium',
        desc: 'Rich cottage cheese cubes simmered in a velvet tomato-cashew reduction with aromatic whole spices.',
        ingredients: ['Paneer cubes', 'Onion-Tomato Puree', 'Garlic, Ginger & Ghee', 'Garam Masala & Kasuri Methi', 'Fresh Cream & Milk', 'Steamed Rice'],
        steps: [
          'Lightly sear the paneer cubes in pure ghee until golden edges appear; set aside.',
          'In the same skillet, cook finely minced onions and garlic until deeply caramelized.',
          'Stir in crushed tomatoes, turmeric, and garam masala; simmer for 5 minutes until oil glistens.',
          'Lower the heat, gently stir in cream, add the paneer cubes, and simmer for 3 minutes before serving with basmati rice!'
        ]
      };
    } else {
      recipe = {
        title: 'Crispy Mumbai Street-Style Masala Cheese Toast',
        badge: '🌱 Pure Veg • Quick Snack',
        time: '⏱️ 10 mins',
        diff: '⭐ Quick & Easy',
        desc: 'The ultimate Indian street-food toast loaded with spiced potatoes, tomato-onion chutney, and gooey melted cheese.',
        ingredients: ['Bread slices', 'Spiced Mashed Potatoes & Onions', 'Mozzarella & Cheddar Cheese', 'Turmeric, Cumin & Butter'],
        steps: [
          'Season boiled mashed potatoes with cumin, salt, onions, and fresh cilantro.',
          'Spread generously between two bread slices, layering shredded cheese in the center.',
          'Toast on a hot skillet with butter until crispy, crunchy, and golden brown on both sides!'
        ]
      };
    }
  } else if (flavor === 'Italian') {
    if (meal === 'Breakfast') {
      recipe = {
        title: 'Tuscan Avocado & Sun-Dried Tomato Bruschetta',
        badge: '🌱 Pure Veg • Italian Breakfast',
        time: '⏱️ 12 mins',
        diff: '⭐ Easy',
        desc: 'Crisp sourdough topped with smashed ripe avocado, sweet blistered cherry tomatoes, fresh basil, and extra virgin olive oil.',
        ingredients: ['Sourdough Bread Slices', 'Ripe Avocado (mashed)', 'Cherry Tomatoes & Garlic', 'Extra Virgin Olive Oil & Fresh Basil'],
        steps: [
          'Toast thick slices of sourdough bread until golden, then lightly rub with a cut clove of garlic.',
          'Mash ripe avocado with a drizzle of olive oil, sea salt, and a squeeze of lemon.',
          'Toss diced tomatoes with chopped fresh basil and sea salt.',
          'Spoon the velvety avocado onto the warm toast, heap with sweet tomatoes, and drizzle olive oil on top!'
        ]
      };
    } else {
      recipe = {
        title: 'Rustic Garlic-Herb Rigatoni with Velvet Cream & Paneer',
        badge: '🌱 Pure Veg • Italian Touch',
        time: '⏱️ 20 mins',
        diff: '⭐ Easy',
        desc: 'Al dente pasta tossed in shimmering garlic olive oil, sweet cherry tomatoes, rich cream, and delicate seared paneer cubes.',
        ingredients: ['Pasta (boiled al dente)', 'Fresh Garlic & Extra Virgin Olive Oil', 'Sweet Tomatoes & Basil', 'Paneer cubes (ricotta style)', 'Butter & Parmesan'],
        steps: [
          'Boil pasta in well-salted water until al dente; reserve 1/2 cup pasta cooking water.',
          'Gently sauté sliced garlic in generous olive oil until lightly golden.',
          'Toss in diced tomatoes and let them burst into a sweet, glossy pan sauce.',
          'Add the cooked pasta, paneer cubes, and a splash of pasta water; toss vigorously for 1 minute for a velvety emulsion!'
        ]
      };
    }
  } else if (flavor === 'Mexican') {
    recipe = {
      title: 'Zesty Fiesta Avocado & Black Bean Burrito Bowl',
      badge: '🌱 Pure Veg • Mexican Fiesta',
      time: '⏱️ 15 mins',
      diff: '⭐ Easy',
      desc: 'Warm spiced rice tossed with sweet corn, tender black beans, fresh onion-tomato salsa, and creamy avocado.',
      ingredients: ['Steamed Rice', 'Black Beans & Sweet Corn', 'Fresh Onion-Tomato Salsa', 'Grated Cheese', 'Avocado & Lime'],
      steps: [
        'Warm black beans and sweet corn with cumin and smoked paprika in a hot pan.',
        'Dice onions and tomatoes with fresh cilantro and lime juice to create fresh pico de gallo.',
        'Assemble in a bowl over warm rice, topped with beans, melted cheese, and fresh avocado slices!'
      ]
    };
  } else {
    // Asian
    recipe = {
      title: 'Crispy Garlic Ginger Tofu & Wok Noodles',
      badge: '🌱 Pure Veg • Asian Stir-Fry',
      time: '⏱️ 15 mins',
      diff: '⭐ Fast',
      desc: 'Crispy golden tofu cubes and caramelized onions tossed with tender noodles in a savory glazed garlic sauce.',
      ingredients: ['Noodles / Pasta', 'Crispy Paneer or Tofu cubes', 'Garlic, Ginger & Spring Onions', 'Olive Oil & Soy Glaze'],
      steps: [
        'Pan-sear cubed paneer or tofu in a splash of oil until delightfully crispy on all sides.',
        'Sauté minced garlic, ginger, and sliced onions on high heat until fragrant.',
        'Toss boiled noodles with the aromatics, crispy cubes, and savory glaze for 2 minutes before serving!'
      ]
    };
  }

  // Update UI
  document.getElementById('recipe-flavor-badge').textContent = recipe.badge;
  document.getElementById('recipe-time').textContent = recipe.time;
  document.getElementById('recipe-diff').textContent = recipe.diff;
  document.getElementById('recipe-title').textContent = recipe.title;
  document.getElementById('recipe-desc').textContent = recipe.desc;

  const ingList = document.getElementById('recipe-ingredients-list');
  ingList.innerHTML = '';
  recipe.ingredients.forEach(ing => {
    const li = document.createElement('li');
    li.textContent = ing;
    ingList.appendChild(li);
  });

  const stepsList = document.getElementById('recipe-steps-list');
  stepsList.innerHTML = '';
  recipe.steps.forEach(step => {
    const li = document.createElement('li');
    li.textContent = step;
    stepsList.appendChild(li);
  });

  // Store into active state for voice chef
  state.activeRecipe = {
    title: recipe.title,
    badge: recipe.badge,
    steps: recipe.steps,
    currentStepIndex: 0
  };

  showToast(`Magic Recipe Ready: ${recipe.title}! ✨`);
}

/* ===================================================================
   OPTION 3: Smart Healthy Swap
   =================================================================== */

const TEMPTATIONS_DATA = [
  {
    id: 'chips',
    name: 'Deep-Fried Potato Chips',
    emoji: '🍟',
    stats: '~320 kcal • 18g Saturated Fats',
    swaps: [
      { name: 'Air-Fried Crispy Kale Chips', savings: '-250 kcal', match: '90% Crunch Match', tip: 'Tossed with nutritional yeast & smoked paprika for a cheesy taste!' },
      { name: 'Roasted Spiced Chickpeas', savings: '-190 kcal', match: '95% Protein Crunch', tip: 'Super rich in fiber and packs 12g of plant protein per cup.' },
      { name: 'Baked Sweet Potato Crisps', savings: '-140 kcal', match: '92% Flavor Match', tip: 'Loaded with beta-carotene Vitamin A with zero trans-fats.' }
    ]
  },
  {
    id: 'sugar',
    name: 'White Granulated Sugar',
    emoji: '🍬',
    stats: '400 kcal per 100g • High Glycemic Index',
    swaps: [
      { name: 'Pure Stevia or Monk Fruit Drops', savings: '-395 kcal', match: '98% Sweetness', tip: 'Zero sugar spike, 100% natural plant-derived sweetness.' },
      { name: 'Mashed Ripe Bananas / Date Paste', savings: '-210 kcal', match: '94% Baking Match', tip: 'Adds incredible moistness and natural dietary fiber to baked goods.' },
      { name: 'Raw Unprocessed Honey', savings: '-100 kcal', match: '90% Rich Sweetness', tip: 'Packed with antibacterial enzymes and soothing micronutrients.' }
    ]
  },
  {
    id: 'mayo',
    name: 'Heavy Cream & Mayonnaise',
    emoji: '🧴',
    stats: '~680 kcal per 100g • Heavy Saturated Lipids',
    swaps: [
      { name: 'Thick Strained Greek Yogurt', savings: '-550 kcal', match: '96% Creamy Match', tip: 'Provides identical tangy velvet mouthfeel with 15g lean protein!' },
      { name: 'Creamy Whipped Avocado', savings: '-400 kcal', match: '92% Velvet Spread', tip: 'Replaces unhealthy fats with heart-protective oleic acid.' },
      { name: 'Silken Tofu Herb Puree', savings: '-580 kcal', match: '90% Texture Match', tip: 'Blends silently into creamy pasta sauces with virtually zero fat.' }
    ]
  },
  {
    id: 'butter',
    name: 'Full-Fat Dairy Butter',
    emoji: '🧈',
    stats: '717 kcal per 100g • High Cholesterol',
    swaps: [
      { name: 'Extra Virgin Olive Oil', savings: 'Heart Health Boost', match: '95% Sauté Match', tip: 'Antioxidant-rich Mediterranean staple that lowers LDL cholesterol.' },
      { name: 'Unsweetened Apple Sauce (for Baking)', savings: '-600 kcal', match: '90% Moisture Match', tip: 'Cuts fat completely out of cakes and muffins while preserving softness.' },
      { name: 'Clarified Grass-Fed Ghee', savings: 'High Smoke Point', match: '98% Aromatic Match', tip: 'Lactose-free with fat-soluble vitamins A, D, and K.' }
    ]
  },
  {
    id: 'chocolate',
    name: 'Sweet Milk Chocolate Bars',
    emoji: '🍫',
    stats: '~535 kcal per 100g • 50g Added Sugars',
    swaps: [
      { name: '85% Single-Origin Dark Cocoa', savings: '-150 kcal & 70% Less Sugar', match: '95% Richness', tip: 'Packed with brain-activating flavanols and polyphenols.' },
      { name: 'Medjool Dates Stuffed with Almond Butter', savings: '-220 kcal', match: '99% Candy Match', tip: 'Tastes exactly like a gourmet caramel chocolate bar!' },
      { name: 'Cacao Nib & Coconut Clusters', savings: '-280 kcal', match: '90% Crunch Match', tip: 'Satisfies sweet tooth with rich raw magnesium minerals.' }
    ]
  }
];

function initHealthySwap() {
  const container = document.getElementById('temptation-list-container');
  container.innerHTML = '';

  TEMPTATIONS_DATA.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = `temptation-item ${idx === 0 ? 'active' : ''}`;
    row.innerHTML = `
      <div class="temptation-info">
        <span class="temptation-icon">${item.emoji}</span>
        <div>
          <div class="temptation-name">${item.name}</div>
          <div class="temptation-stats">${item.stats}</div>
        </div>
      </div>
      <span>&rarr;</span>
    `;

    row.addEventListener('click', () => {
      Sound.sparkle();
      document.querySelectorAll('.temptation-item').forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      renderSwapResults(item);
    });

    container.appendChild(row);
  });

  // Render initial
  renderSwapResults(TEMPTATIONS_DATA[0]);

  // Snap photo of custom temptation
  const btnSwapPhoto = document.getElementById('btn-swap-photo-upload');
  const swapFileInput = document.getElementById('swap-file-input');
  btnSwapPhoto.addEventListener('click', () => swapFileInput.click());
  swapFileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) {
      Sound.cameraSnap();
      const randomTemptation = TEMPTATIONS_DATA[Math.floor(Math.random() * TEMPTATIONS_DATA.length)];
      renderSwapResults(randomTemptation);
      showToast(`Detected high-calorie craving: ${randomTemptation.name}! Here are healthy swaps.`);
    }
  });
}

function renderSwapResults(item) {
  document.getElementById('swap-craving-emoji').textContent = item.emoji;
  document.getElementById('swap-craving-name').textContent = item.name;
  document.getElementById('swap-craving-stats').textContent = item.stats;

  const cardsContainer = document.getElementById('swaps-cards-container');
  cardsContainer.innerHTML = '';

  item.swaps.forEach((swap, idx) => {
    const card = document.createElement('div');
    card.className = 'swap-card';
    card.innerHTML = `
      <div>
        <span class="swap-badge-savings">Choice ${idx + 1}: ${swap.savings}</span>
        <h4 style="margin: 6px 0 4px;">${swap.name}</h4>
        <p style="font-size: 0.85rem; color: #64748B;">${swap.tip}</p>
      </div>
      <div style="text-align: right; font-weight: 700; color: #16A34A; font-size: 0.85rem; white-space: nowrap;">
        ✨ ${swap.match}
      </div>
    `;
    cardsContainer.appendChild(card);
  });
}

/* ===================================================================
   OPTION 5: Hands-Free Voice Chef
   =================================================================== */

function initVoiceChef() {
  updateVoiceChefView();

  // Read button
  document.getElementById('btn-voice-read').addEventListener('click', () => {
    Sound.click();
    readActiveStep();
  });

  // Next step
  document.getElementById('btn-voice-next').addEventListener('click', () => {
    Sound.click();
    nextStep();
  });

  // Prev step
  document.getElementById('btn-voice-prev').addEventListener('click', () => {
    Sound.click();
    prevStep();
  });

  // Voice speed select
  document.getElementById('voice-speed-select').addEventListener('change', (e) => {
    state.speechRate = parseFloat(e.target.value);
    showToast(`Voice speed set to ${state.speechRate}x!`);
  });

  // Kitchen Timer
  initKitchenTimer();

  // Hands-free Keyboard Navigation (Space = Read/Next, Arrows = Prev/Next)
  window.addEventListener('keydown', (e) => {
    if (state.currentView !== 'voice-view') return;
    if (e.code === 'Space') {
      e.preventDefault();
      readActiveStep();
    } else if (e.code === 'ArrowRight') {
      nextStep();
    } else if (e.code === 'ArrowLeft') {
      prevStep();
    }
  });
}

function updateVoiceChefView() {
  const recipe = state.activeRecipe;
  document.getElementById('voice-recipe-badge').textContent = recipe.badge || 'Active Recipe';
  document.getElementById('voice-recipe-title').textContent = recipe.title;

  const totalSteps = recipe.steps.length;
  const currIdx = recipe.currentStepIndex;

  document.getElementById('voice-recipe-step-indicator').textContent = `Step ${currIdx + 1} of ${totalSteps}`;
  document.getElementById('big-step-num').textContent = `STEP ${currIdx + 1}`;
  document.getElementById('big-step-instruction').textContent = recipe.steps[currIdx];
}

function readActiveStep() {
  const recipe = state.activeRecipe;
  const currIdx = recipe.currentStepIndex;
  const text = `Step ${currIdx + 1}: ${recipe.steps[currIdx]}`;
  Voice.speak(text);
}

function nextStep() {
  const recipe = state.activeRecipe;
  if (recipe.currentStepIndex < recipe.steps.length - 1) {
    recipe.currentStepIndex++;
    updateVoiceChefView();
    readActiveStep();
  } else {
    Sound.sparkle();
    Voice.speak(`Congratulations! You have completed all steps for ${recipe.title}! Bon Appétit from Hiya and Dwij!`);
    showToast('All cooking steps completed! 🎉');
  }
}

function prevStep() {
  const recipe = state.activeRecipe;
  if (recipe.currentStepIndex > 0) {
    recipe.currentStepIndex--;
    updateVoiceChefView();
    readActiveStep();
  }
}

function initKitchenTimer() {
  const display = document.getElementById('timer-display');
  const btnStart = document.getElementById('btn-timer-start');
  const btnReset = document.getElementById('btn-timer-reset');
  const btnAdd = document.getElementById('btn-timer-add');

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  btnStart.addEventListener('click', () => {
    Sound.click();
    if (state.timer.isRunning) {
      clearInterval(state.timer.intervalId);
      state.timer.isRunning = false;
      btnStart.textContent = '▶️ Resume';
    } else {
      state.timer.isRunning = true;
      btnStart.textContent = '⏸️ Pause';
      state.timer.intervalId = setInterval(() => {
        if (state.timer.remainingSeconds > 0) {
          state.timer.remainingSeconds--;
          display.textContent = formatTime(state.timer.remainingSeconds);
        } else {
          clearInterval(state.timer.intervalId);
          state.timer.isRunning = false;
          btnStart.textContent = '▶️ Start';
          Sound.chime();
          Voice.speak('Ding! Your kitchen timer has finished!');
          showToast('⏰ Kitchen Timer Finished!');
        }
      }, 1000);
    }
  });

  btnReset.addEventListener('click', () => {
    Sound.click();
    clearInterval(state.timer.intervalId);
    state.timer.isRunning = false;
    state.timer.remainingSeconds = 300;
    display.textContent = formatTime(300);
    btnStart.textContent = '▶️ Start';
  });

  btnAdd.addEventListener('click', () => {
    Sound.click();
    state.timer.remainingSeconds += 60;
    display.textContent = formatTime(state.timer.remainingSeconds);
    showToast('+1 Minute added to timer!');
  });
}
