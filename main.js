// CVC Word Learning Game - Cheese Louise Edition!
import Base from './Base.js';
import { showPowerUpIndicator, updatePowerUpIndicator, hidePowerUpIndicator } from './powerup-ui.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const welcomeScreen = document.getElementById('welcome-screen');
const setupScreen = document.getElementById('setup-screen');
const playButton = document.getElementById('play-button');
const playerNameInput = document.getElementById('player-name-input');
const difficultySection = document.getElementById('difficulty-section');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const livesEl = document.getElementById('lives');
const comboEl = document.getElementById('combo');
const comboContainer = document.getElementById('combo-container');
const progressText = document.getElementById('progress-text');
const progressBar = document.getElementById('progress-bar');
const playerNameText = document.getElementById('player-name-text');

// Background music for menus and level 1 only
let menuMusic = null;
let isMusicMuted = false;

// Sound effects volume control
let sfxVolume = 1.0; // 0.0 to 1.0

// Difficulty settings
let selectedDifficulty = 'medium'; // default
const difficultySettings = {
    easy: {
        speedMultiplier: 0.7,
        spawnRateMultiplier: 1.3,
        lives: 5
    },
    medium: {
        speedMultiplier: 1.0,
        spawnRateMultiplier: 1.0,
        lives: 3
    },
    hard: {
        speedMultiplier: 1.4,
        spawnRateMultiplier: 0.75,
        lives: 2
    }
};

// Full HD Resolution - 1920x1080
const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Enable smooth rendering
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';

// Game state
let gameRunning = false;
let score = 0;
let level = 1;
let lives = 3;
let burgers = [];
let wordPopups = [];
let sparkles = [];
let burgerImage = null;
let boyImage = null;
let base = null;
let player = null;
let burstCount = 0; // Track burgers hit for level progression
let projectiles = []; // Player's burger projectiles
let mouseX = GAME_WIDTH / 2;
let mouseY = GAME_HEIGHT / 2;
let wordsLearned = []; // Track words shown in current level
let consecutiveHits = 0; // Track hits in a row
let totalBurgersHit = 0; // Track total burgers hit for boss trigger
let bossBurgers = []; // Multiple boss burger instances
let inBossBattle = false;
let bossProjectiles = []; // Projectiles shot by bosses (tomatoes/fries)
let backgroundMusic = null; // Background music
let powerUps = []; // Active power-ups on screen
let activePowerUp = null; // Currently active power-up effect
let powerUpTimer = 0; // Timer for active power-up duration
let powerUpSpawnTimer = 0; // Timer for spawning power-ups

// Screen shake and particle effects
let screenShake = { x: 0, y: 0, intensity: 0 };
let confettiParticles = [];
let smokeParticles = [];
let displayScore = 0; // For animated score counter

// Missed burgers tracking
let missedBurgersCount = 0; // Track burgers that reached bottom

// Burger Frenzy combo system
let burgerFrenzyActive = false; // Track if frenzy mode is active
let frenzyParticles = []; // Special frenzy particles
const FRENZY_THRESHOLD = 5; // Need 5 consecutive hits to trigger frenzy
const FRENZY_MULTIPLIER = 2; // 2x points during frenzy

// Special items system
let specialItems = []; // Pepsi cans (power-up) and Beef (debuff)
let pepsiPowerActive = false; // Pepsi power-up active
let pepsiPowerTimer = 0; // Timer for Pepsi power duration
let beefDebuffActive = false; // Beef debuff active
let beefDebuffTimer = 0; // Timer for beef debuff duration

// Learning Mode & Progress Tracking
let playerProgress = {}; // Track mastery per word
let currentLevelWords = []; // Words for current level tutorial
let learningModeActive = false; // Whether we're in tutorial mode
let playerName = localStorage.getItem('cvc_player_name') || 'Player';

// Educational content for each level
const LEVEL_LESSONS = {
    1: {
        title: "Simple CVC Words",
        description: "CVC means Consonant-Vowel-Consonant. These are the building blocks of reading!",
        examples: [
            { word: "cat", sounds: "c-a-t", explanation: "C says 'kuh', A says 'ah', T says 'tuh' = CAT!" },
            { word: "dog", sounds: "d-o-g", explanation: "D says 'duh', O says 'ah', G says 'guh' = DOG!" },
            { word: "sun", sounds: "s-u-n", explanation: "S says 'sss', U says 'uh', N says 'nnn' = SUN!" }
        ],
        tip: "Listen to each sound, then blend them together!"
    },
    2: {
        title: "Short Vowel Sounds",
        description: "Practice hearing the short vowel sounds in the middle of each word.",
        examples: [
            { word: "bag", sounds: "b-a-g", explanation: "The A makes a short 'ah' sound like in APPLE" },
            { word: "net", sounds: "n-e-t", explanation: "The E makes a short 'eh' sound like in ELEPHANT" },
            { word: "big", sounds: "b-i-g", explanation: "The I makes a short 'ih' sound like in IGLOO" }
        ],
        tip: "Focus on the vowel in the middle - that's the heart of the word!"
    },
    3: {
        title: "Blending Practice",
        description: "Now we blend sounds together more quickly!",
        examples: [
            { word: "jam", sounds: "j-a-m", explanation: "Blend J and A together 'ja', then add M = JAM!" },
            { word: "pig", sounds: "p-i-g", explanation: "Blend P and I together 'pi', then add G = PIG!" },
            { word: "hot", sounds: "h-o-t", explanation: "Blend H and O together 'ho', then add T = HOT!" }
        ],
        tip: "Try blending two sounds first, then add the last one!"
    },
    4: {
        title: "Consonant Blends",
        description: "Two consonants working together at the start!",
        examples: [
            { word: "flag", sounds: "fl-a-g", explanation: "FL blend + A + G. Say 'fl' quickly together!" },
            { word: "step", sounds: "st-e-p", explanation: "ST blend + E + P. The S and T stick together!" },
            { word: "frog", sounds: "fr-o-g", explanation: "FR blend + O + G. Blend FR smoothly!" }
        ],
        tip: "Keep the consonant blends smooth - don't pause between them!"
    },
    5: {
        title: "Longer Words",
        description: "Break bigger words into syllables and blend them!",
        examples: [
            { word: "rocket", sounds: "rock-et", explanation: "Two syllables: ROCK + ET = ROCKET!" },
            { word: "sunset", sounds: "sun-set", explanation: "Two syllables: SUN + SET = SUNSET!" },
            { word: "tunnel", sounds: "tun-nel", explanation: "Two syllables: TUN + NEL = TUNNEL!" }
        ],
        tip: "Break long words into chunks, say each chunk, then put them together!"
    }
};

// CVC word banks by level
const WORD_BANKS = {
    1: [
        'cat', 'bat', 'map', 'fan', 'pan',
        'red', 'bed', 'leg', 'pen', 'den',
        'sit', 'dip', 'lip', 'pin', 'fin',
        'dog', 'log', 'box', 'pot', 'hop',
        'sun', 'cup', 'tub', 'fun', 'mug'
    ],
    2: [
        'cap', 'bag', 'tap', 'lad', 'pad',
        'net', 'gem', 'men', 'ten', 'set',
        'big', 'dig', 'win', 'hit', 'bit',
        'cot', 'top', 'mop', 'fog', 'pop',
        'nut', 'hug', 'run', 'bug', 'bun'
    ],
    3: [
        'jam', 'rag', 'sand', 'wax', 'tag',
        'bed', 'led', 'peg', 'hem', 'vet',
        'pig', 'rim', 'sip', 'kit', 'fix',
        'hot', 'lot', 'rod', 'cob', 'jot',
        'sun', 'cub', 'rut', 'gum', 'jug'
    ],
    4: [
        'flag', 'trap', 'snap', 'grab', 'clap',
        'step', 'neck', 'fled', 'tell', 'shed',
        'grip', 'trip', 'flip', 'drip', 'chin',
        'frog', 'chop', 'drop', 'mock', 'rock',
        'plug', 'snug', 'drum', 'truck', 'duck'
    ],
    5: [
        'planet', 'dragon', 'jacket', 'magnet', 'camera',
        'better', 'letter', 'shelter', 'helmet', 'feather',
        'cricket', 'mitten', 'ribbon', 'ticket', 'picnic',
        'rocket', 'pocket', 'blossom', 'cotton', 'doctor',
        'sunset', 'puppet', 'cuddle', 'jungle', 'tunnel'
    ]
};

// Picture/Emoji associations for all CVC words (ages 4-8 visual learning)
const WORD_EMOJIS = {
    // Level 1 - Simple CVC Words
    'cat': '🐱', 'bat': '🦇', 'map': '🗺️', 'fan': '🪭', 'pan': '🍳',
    'red': '🔴', 'bed': '🛏️', 'leg': '🦵', 'pen': '🖊️', 'den': '🏠',
    'sit': '💺', 'dip': '🫗', 'lip': '👄', 'pin': '📌', 'fin': '🐟',
    'dog': '🐕', 'log': '🪵', 'box': '📦', 'pot': '🍯', 'hop': '🐰',
    'sun': '☀️', 'cup': '☕', 'tub': '🛁', 'fun': '🎉', 'mug': '☕',
    
    // Level 2 - Short Vowel Sounds
    'cap': '🧢', 'bag': '🎒', 'tap': '🚰', 'lad': '👦', 'pad': '📋',
    'net': '🥅', 'gem': '💎', 'men': '👨', 'ten': '🔟', 'set': '📺',
    'big': '🦣', 'dig': '⛏️', 'win': '🏆', 'hit': '🥊', 'bit': '🍪',
    'cot': '🛏️', 'top': '🔝', 'mop': '🧹', 'fog': '🌫️', 'pop': '🎈',
    'nut': '🥜', 'hug': '🤗', 'run': '🏃', 'bug': '🐛', 'bun': '🍔',
    
    // Level 3 - Blending Practice
    'jam': '🍓', 'rag': '🧽', 'sand': '🏖️', 'wax': '🕯️', 'tag': '🏷️',
    'led': '💡', 'peg': '📍', 'hem': '👗', 'vet': '👨‍⚕️',
    'pig': '🐷', 'rim': '⭕', 'sip': '🥤', 'kit': '🧰', 'fix': '🔧',
    'hot': '🔥', 'lot': '🚗', 'rod': '🎣', 'cob': '🌽', 'jot': '✍️',
    'cub': '🐻', 'rut': '🛞', 'gum': '🍬', 'jug': '🏺',
    
    // Level 4 - Consonant Blends
    'flag': '🚩', 'trap': '🪤', 'snap': '📸', 'grab': '✊', 'clap': '👏',
    'step': '👣', 'neck': '🦒', 'fled': '🏃‍♂️', 'tell': '🗣️', 'shed': '🏚️',
    'grip': '🤝', 'trip': '✈️', 'flip': '🤸', 'drip': '💧', 'chin': '😊',
    'frog': '🐸', 'chop': '🔪', 'drop': '💧', 'mock': '🤡', 'rock': '🪨',
    'plug': '🔌', 'snug': '🛋️', 'drum': '🥁', 'truck': '🚚', 'duck': '🦆',
    
    // Level 5 - Longer Words (2 syllables)
    'planet': '🪐', 'dragon': '🐉', 'jacket': '🧥', 'magnet': '🧲', 'camera': '📷',
    'better': '⬆️', 'letter': '✉️', 'shelter': '🏠', 'helmet': '⛑️', 'feather': '🪶',
    'cricket': '🦗', 'mitten': '🧤', 'ribbon': '🎀', 'ticket': '🎟️', 'picnic': '🧺',
    'rocket': '🚀', 'pocket': '👖', 'blossom': '🌸', 'cotton': '☁️', 'doctor': '👨‍⚕️',
    'sunset': '🌅', 'puppet': '🎭', 'cuddle': '🤗', 'jungle': '🌴', 'tunnel': '🚇'
};

// Get emoji for a word (returns emoji or empty string if not found)
function getWordEmoji(word) {
    return WORD_EMOJIS[word.toLowerCase()] || '❓';
}

// Get current word bank
function getCurrentWords() {
    return WORD_BANKS[level] || WORD_BANKS[1];
}

// Pastel colors for words
const PASTEL_COLORS = [
    '#FFB3BA', // pastel pink
    '#FFDFBA', // pastel peach
    '#FFFFBA', // pastel yellow
    '#BAFFC9', // pastel green
    '#BAE1FF', // pastel blue
    '#E0BBE4', // pastel lavender
    '#FEC8D8', // pastel rose
    '#D4F1F4', // pastel cyan
    '#FFE5B4', // pastel gold
    '#C7CEEA'  // pastel periwinkle
];

// Load images
function loadAssets() {
    return Promise.all([
        loadImage('https://play.rosebud.ai/assets/burger-sprite.png.webp?QcUH'),
        loadImage('https://play.rosebud.ai/assets/Gemini_Generated_Image_1rm7op1rm7op1rm7-removebg-preview.png?IdmU')
    ]).then(([burger, boy]) => {
        burgerImage = burger;
        boyImage = boy;
    });
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

// Player class - The boy avatar
class Player {
    constructor() {
        this.width = 200;
        this.height = 200;
        this.x = GAME_WIDTH / 2 - this.width / 2;
        this.y = GAME_HEIGHT - 280; // Position above the restaurant
        this.targetX = this.x;
        this.shootCooldown = 0;
        this.aimAngle = -Math.PI / 2; // Pointing up initially
    }

    update(mouseX, mouseY) {
        // Smooth movement toward mouse X
        this.targetX = mouseX - this.width / 2;
        this.targetX = Math.max(50, Math.min(GAME_WIDTH - this.width - 50, this.targetX));
        this.x += (this.targetX - this.x) * 0.15;
        
        // Calculate aim angle toward mouse
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        this.aimAngle = Math.atan2(mouseY - centerY, mouseX - centerX);
        
        // Update shoot cooldown
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
    }

    checkBurgerCollision(burger) {
        // Check if burger hits the player
        const playerCenterX = this.x + this.width / 2;
        const playerCenterY = this.y + this.height / 2;
        const burgerCenterX = burger.x + burger.size / 2;
        const burgerCenterY = burger.y + burger.size / 2;
        
        const distance = Math.sqrt(
            Math.pow(playerCenterX - burgerCenterX, 2) +
            Math.pow(playerCenterY - burgerCenterY, 2)
        );
        
        return distance < (this.width / 3 + burger.size * burger.scale / 2);
    }

    shoot() {
        if (this.shootCooldown <= 0) {
            const centerX = this.x + this.width / 2;
            const centerY = this.y + this.height / 3; // Shoot from upper body
            
            // Shoot soda liquid when Pepsi power is active, otherwise shoot burgers
            if (pepsiPowerActive) {
                projectiles.push(new SodaProjectile(centerX, centerY, this.aimAngle));
                this.shootCooldown = 10; // Faster shooting with soda
            } else {
                projectiles.push(new Projectile(centerX, centerY, this.aimAngle));
                this.shootCooldown = 15; // Normal cooldown
            }
            
            playShootSound();
        }
    }

    draw() {
        ctx.save();
        
        // Draw the boy
        if (boyImage) {
            ctx.drawImage(boyImage, this.x, this.y, this.width, this.height);
        }
        
        ctx.restore();
    }
}

// Projectile class - Small burgers shot by the player
class Projectile {
    constructor(x, y, angle) {
        this.x = x;
        this.y = y;
        this.size = 40;
        this.speed = 12;
        this.angle = angle;
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
        this.rotation = angle;
        this.markedForDeletion = false;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += 0.3;
        
        // Remove if off screen
        if (this.x < -50 || this.x > GAME_WIDTH + 50 || 
            this.y < -50 || this.y > GAME_HEIGHT + 50) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        if (burgerImage) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            
            // Draw with glow
            ctx.shadowColor = '#FFD93D';
            ctx.shadowBlur = 15;
            ctx.drawImage(burgerImage, -this.size / 2, -this.size / 2, this.size, this.size);
            
            ctx.restore();
        }
    }

    checkCollision(burger) {
        // Don't allow hits on burgers that are too high (above logo area)
        if (burger.y < 150) {
            return false;
        }
        
        const distance = Math.sqrt(
            Math.pow(this.x - (burger.x + burger.size / 2), 2) +
            Math.pow(this.y - (burger.y + burger.size / 2), 2)
        );
        return distance < (this.size / 2 + burger.size * burger.scale / 2);
    }
}

// Soda Projectile class - Pepsi power-up shoots soda liquid!
class SodaProjectile {
    constructor(x, y, angle) {
        this.x = x;
        this.y = y;
        this.size = 50; // Larger than regular burger projectiles
        this.speed = 15; // Faster than burgers
        this.angle = angle;
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
        this.markedForDeletion = false;
        
        // Soda liquid effects
        this.bubbles = []; // Trailing bubbles
        this.trail = []; // Soda trail positions
        this.wobble = 0; // Wobble animation
        
        // Create initial bubbles
        for (let i = 0; i < 5; i++) {
            this.bubbles.push({
                offsetX: (Math.random() - 0.5) * 20,
                offsetY: (Math.random() - 0.5) * 20,
                size: Math.random() * 8 + 4,
                speed: Math.random() * 0.5 + 0.2,
                life: 1.0
            });
        }
    }

    update() {
        // Store trail position
        this.trail.push({ x: this.x, y: this.y, life: 1.0 });
        if (this.trail.length > 15) {
            this.trail.shift();
        }
        
        // Update trail life
        this.trail.forEach(t => t.life -= 0.07);
        
        this.x += this.vx;
        this.y += this.vy;
        this.wobble += 0.2;
        
        // Update bubbles
        this.bubbles.forEach(bubble => {
            bubble.life -= 0.02;
            if (bubble.life <= 0) {
                // Respawn bubble
                bubble.offsetX = (Math.random() - 0.5) * 20;
                bubble.offsetY = (Math.random() - 0.5) * 20;
                bubble.size = Math.random() * 8 + 4;
                bubble.life = 1.0;
            }
        });
        
        // Remove if off screen
        if (this.x < -50 || this.x > GAME_WIDTH + 50 || 
            this.y < -50 || this.y > GAME_HEIGHT + 50) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        ctx.save();
        
        // Draw trail (soda liquid stream)
        this.trail.forEach((t, i) => {
            if (t.life > 0) {
                const alpha = t.life * 0.6;
                const trailSize = this.size * 0.6 * t.life;
                
                // Gradient for liquid effect
                const gradient = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, trailSize / 2);
                gradient.addColorStop(0, `rgba(0, 100, 200, ${alpha})`);
                gradient.addColorStop(0.5, `rgba(0, 150, 255, ${alpha * 0.7})`);
                gradient.addColorStop(1, `rgba(0, 200, 255, 0)`);
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(t.x, t.y, trailSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        // Main soda liquid blob with wobble
        const wobbleX = Math.sin(this.wobble) * 3;
        const wobbleY = Math.cos(this.wobble * 1.5) * 3;
        
        // Outer glow
        ctx.shadowColor = 'rgba(0, 150, 255, 0.8)';
        ctx.shadowBlur = 25;
        
        // Main liquid blob (dark blue Pepsi color)
        const gradient = ctx.createRadialGradient(
            this.x + wobbleX, this.y + wobbleY, 0,
            this.x + wobbleX, this.y + wobbleY, this.size / 2
        );
        gradient.addColorStop(0, '#1E40AF'); // Dark Pepsi blue
        gradient.addColorStop(0.5, '#2563EB'); // Medium blue
        gradient.addColorStop(1, '#3B82F6'); // Bright blue
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x + wobbleX, this.y + wobbleY, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Highlight/shine on liquid
        ctx.shadowBlur = 0;
        const shineGradient = ctx.createRadialGradient(
            this.x - this.size / 6, this.y - this.size / 6, 0,
            this.x - this.size / 6, this.y - this.size / 6, this.size / 3
        );
        shineGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        shineGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = shineGradient;
        ctx.beginPath();
        ctx.arc(this.x - this.size / 6, this.y - this.size / 6, this.size / 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw bubbles in the soda
        this.bubbles.forEach(bubble => {
            if (bubble.life > 0) {
                const bubbleX = this.x + bubble.offsetX;
                const bubbleY = this.y + bubble.offsetY;
                const alpha = bubble.life * 0.8;
                
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.beginPath();
                ctx.arc(bubbleX, bubbleY, bubble.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        ctx.restore();
    }

    checkCollision(burger) {
        // Don't allow hits on burgers that are too high (above logo area)
        if (burger.y < 150) {
            return false;
        }
        
        const distance = Math.sqrt(
            Math.pow(this.x - (burger.x + burger.size / 2), 2) +
            Math.pow(this.y - (burger.y + burger.size / 2), 2)
        );
        return distance < (this.size / 2 + burger.size * burger.scale / 2);
    }
}

// Boss Burger class - Big challenging burger!
// Boss projectile classes - Tomatoes and Fries
class BossProjectile {
    constructor(x, y, targetX, targetY, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'tomato' or 'fry'
        this.size = type === 'tomato' ? 40 : 30;
        this.markedForDeletion = false;
        this.rotation = 0;
        this.rotationSpeed = type === 'tomato' ? 0.15 : 0.08;
        
        // Calculate velocity toward target
        const angle = Math.atan2(targetY - y, targetX - x);
        const speed = type === 'tomato' ? 5 : 6; // Fries are faster
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        
        // Delete if off screen
        if (this.x < -100 || this.x > GAME_WIDTH + 100 || 
            this.y < -100 || this.y > GAME_HEIGHT + 100) {
            this.markedForDeletion = true;
        }
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (this.type === 'tomato') {
            // Draw tomato
            ctx.shadowColor = 'rgba(239, 68, 68, 0.6)';
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Shine
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(-this.size / 6, -this.size / 6, this.size / 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Stem
            ctx.fillStyle = '#22C55E';
            ctx.fillRect(-3, -this.size / 2 - 8, 6, 10);
        } else {
            // Draw fry
            ctx.shadowColor = 'rgba(251, 191, 36, 0.6)';
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#FBBF24';
            ctx.fillRect(-this.size / 2, -this.size / 1.5, this.size, this.size * 1.3);
            
            // Darker edge
            ctx.fillStyle = '#F59E0B';
            ctx.fillRect(-this.size / 2, -this.size / 1.5, 4, this.size * 1.3);
            ctx.fillRect(this.size / 2 - 4, -this.size / 1.5, 4, this.size * 1.3);
        }
        
        ctx.restore();
    }
    
    checkPlayerCollision() {
        if (!player) return false;
        const playerCenterX = player.x + player.width / 2;
        const playerCenterY = player.y + player.height / 2;
        
        const distance = Math.sqrt(
            Math.pow(this.x - playerCenterX, 2) +
            Math.pow(this.y - playerCenterY, 2)
        );
        
        return distance < (this.size / 2 + player.width / 3);
    }
}

class BossBurger {
    constructor(index = 0, totalBosses = 1) {
        this.size = 300; // Huge!
        
        // Position bosses horizontally across screen
        const spacing = GAME_WIDTH / (totalBosses + 1);
        this.x = spacing * (index + 1) - this.size / 2;
        this.y = 100;
        
        // Reduce HP when there are multiple bosses
        let baseHp = 50;
        if (totalBosses === 2) baseHp = 35;
        else if (totalBosses === 3) baseHp = 25;
        else if (totalBosses >= 4) baseHp = 20;
        
        this.hp = baseHp;
        this.maxHp = baseHp;
        this.speed = 2;
        this.direction = 1;
        this.rotation = 0;
        this.rotationSpeed = 0.02;
        this.scale = 1;
        this.glowPhase = 0;
        this.markedForDeletion = false;
        this.hitFlash = 0;
        this.shootTimer = Math.random() * 60; // Random start time
        this.shootInterval = 90; // Shoot every 1.5 seconds
        this.index = index; // Track which boss this is
        
        // Get a word for this boss
        const words = getCurrentWords();
        this.word = words[Math.floor(Math.random() * words.length)];
    }

    update() {
        // Move left and right
        this.x += this.speed * this.direction;
        if (this.x < 50 || this.x > GAME_WIDTH - this.size - 50) {
            this.direction *= -1;
        }

        this.rotation += this.rotationSpeed;
        this.glowPhase += 0.05;
        
        if (this.hitFlash > 0) {
            this.hitFlash--;
        }

        // Boss shoots projectiles at player!
        this.shootTimer++;
        if (this.shootTimer >= this.shootInterval) {
            this.shootProjectile();
            this.shootTimer = 0;
        }
    }

    shootProjectile() {
        if (!player) return;
        
        // Choose random projectile type
        const type = Math.random() < 0.5 ? 'tomato' : 'fry';
        
        // Shoot from boss center toward player
        const startX = this.x + this.size / 2;
        const startY = this.y + this.size / 2;
        const targetX = player.x + player.width / 2;
        const targetY = player.y + player.height / 2;
        
        bossProjectiles.push(new BossProjectile(startX, startY, targetX, targetY, type));
        
        // Play shoot sound
        playShootSound();
    }

    takeDamage() {
        this.hp--;
        this.hitFlash = 10;
        
        if (this.hp <= 0) {
            this.markedForDeletion = true;
            // Huge explosion
            for (let i = 0; i < 100; i++) {
                sparkles.push(new Sparkle(this.x + this.size / 2, this.y + this.size / 2));
            }
            playPopSound();
            score += 500; // Big score bonus!
            updateUI();
            // endBossBattle will be called when all bosses are defeated
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale, this.scale);
        
        // Flash red when hit
        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + (this.hitFlash % 2) * 0.5;
        }
        
        // Animated glow
        const glowIntensity = 30 + Math.sin(this.glowPhase) * 15;
        ctx.shadowColor = '#FF6B9D';
        ctx.shadowBlur = glowIntensity;
        
        if (burgerImage) {
            ctx.drawImage(burgerImage, -this.size / 2, -this.size / 2, this.size, this.size);
        }
        
        ctx.restore();
        
        // Draw HP bar
        const barWidth = this.size;
        const barHeight = 20;
        const barX = this.x;
        const barY = this.y - 40;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // HP fill
        const hpPercent = this.hp / this.maxHp;
        ctx.fillStyle = hpPercent > 0.5 ? '#4ADE80' : hpPercent > 0.25 ? '#FBBF24' : '#EF4444';
        ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
        
        // Border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // HP text
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px "Fredoka One"';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.hp}/${this.maxHp} HP`, barX + barWidth / 2, barY + barHeight / 2 + 6);
    }

    checkCollision(projectile) {
        const distance = Math.sqrt(
            Math.pow(projectile.x - (this.x + this.size / 2), 2) +
            Math.pow(projectile.y - (this.y + this.size / 2), 2)
        );
        return distance < (projectile.size / 2 + this.size / 2);
    }
}

// Burger class with enhanced HD visuals and multi-level motion patterns
class Burger {
    constructor() {
        // Progressive size reduction by level
        if (level === 1) this.size = 120;
        else if (level === 2) this.size = 100; // Smaller
        else if (level === 3) this.size = 85;  // Even smaller
        else if (level === 4) this.size = 75;  // Quite small
        else this.size = 65; // Level 5: Very small and fast
        
        // Position based on level
        if (level === 3) {
            // Level 3: Start from left or right for diagonal motion
            this.x = Math.random() > 0.5 ? -this.size : GAME_WIDTH;
            this.y = Math.random() * 200;
        } else if (level === 5) {
            // Level 5: Can start from any edge
            const edge = Math.floor(Math.random() * 4);
            if (edge === 0) { // Top
                this.x = Math.random() * GAME_WIDTH;
                this.y = -this.size;
            } else if (edge === 1) { // Right
                this.x = GAME_WIDTH;
                this.y = Math.random() * GAME_HEIGHT;
            } else if (edge === 2) { // Bottom
                this.x = Math.random() * GAME_WIDTH;
                this.y = GAME_HEIGHT;
            } else { // Left
                this.x = -this.size;
                this.y = Math.random() * GAME_HEIGHT;
            }
        } else {
            // Normal top spawn
            this.x = Math.random() * (GAME_WIDTH - this.size - 200) + 100;
            this.y = -this.size;
        }
        
        // Speed based on level - Progressively faster
        // Smaller burgers move faster for increased challenge
        let baseSpeed = 1.2;
        if (level === 2) baseSpeed = 2.2;  // Faster
        if (level === 3) baseSpeed = 3.0;  // Much faster
        if (level === 4) baseSpeed = 3.8;  // Very fast
        if (level === 5) baseSpeed = 4.8;  // Extremely fast
        
        // Apply difficulty multiplier
        const settings = difficultySettings[selectedDifficulty];
        this.speed = (baseSpeed + Math.random() * 0.5) * settings.speedMultiplier;
        
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.06;
        
        // Get word from current level's bank
        const words = getCurrentWords();
        this.word = words[Math.floor(Math.random() * words.length)];
        
        this.markedForDeletion = false;
        this.wobble = 0;
        this.scale = 0.8 + Math.random() * 0.4;
        this.glowPhase = Math.random() * Math.PI * 2;
        
        // Motion pattern variables
        this.tiltSpeed = level === 2 ? (Math.random() - 0.5) * 2 : 0;
        this.tiltDirection = Math.random() > 0.5 ? 1 : -1;
        
        // Level 3: Diagonal motion
        if (level === 3) {
            this.diagonalSpeedX = this.x < GAME_WIDTH / 2 ? this.speed * 0.7 : -this.speed * 0.7;
        }
        
        // Level 4: Zig-zag motion
        if (level === 4) {
            this.zigzagSpeed = 4;
            this.zigzagDirection = Math.random() > 0.5 ? 1 : -1;
            this.zigzagTimer = 0;
            this.zigzagInterval = 40;
        }
        
        // Level 5: Storm motion (move toward center)
        if (level === 5) {
            const centerX = GAME_WIDTH / 2;
            const centerY = GAME_HEIGHT / 2;
            const angle = Math.atan2(centerY - this.y, centerX - this.x);
            this.velocityX = Math.cos(angle) * this.speed;
            this.velocityY = Math.sin(angle) * this.speed;
            this.spiralSpeed = (Math.random() - 0.5) * 3;
        }
    }

    update() {
        this.wobble += 0.08;
        this.glowPhase += 0.05;
        
        // Different motion patterns by level
        if (level === 1) {
            // Level 1: Simple vertical drop
            this.y += this.speed;
        } else if (level === 2) {
            // Level 2: Gentle tilt motion
            this.y += this.speed;
            this.x += this.tiltSpeed * this.tiltDirection;
            
            // Bounce off edges
            if (this.x < 50 || this.x > GAME_WIDTH - this.size - 50) {
                this.tiltDirection *= -1;
            }
        } else if (level === 3) {
            // Level 3: Diagonal motion
            this.y += this.speed;
            this.x += this.diagonalSpeedX;
        } else if (level === 4) {
            // Level 4: Zig-zag motion
            this.y += this.speed;
            this.zigzagTimer++;
            
            if (this.zigzagTimer >= this.zigzagInterval) {
                this.zigzagDirection *= -1;
                this.zigzagTimer = 0;
            }
            
            this.x += this.zigzagSpeed * this.zigzagDirection;
            
            // Bounce off edges
            if (this.x < 50 || this.x > GAME_WIDTH - this.size - 50) {
                this.zigzagDirection *= -1;
            }
        } else if (level === 5) {
            // Level 5: Storm - chaotic movement toward center with spiral
            this.x += this.velocityX;
            this.y += this.velocityY;
            
            // Add spiral motion
            const angle = Math.atan2(this.velocityY, this.velocityX);
            const newAngle = angle + this.spiralSpeed * 0.05;
            const speed = Math.sqrt(this.velocityX ** 2 + this.velocityY ** 2);
            this.velocityX = Math.cos(newAngle) * speed;
            this.velocityY = Math.sin(newAngle) * speed;
        }
        
        this.rotation += this.rotationSpeed;
        
        // Check if burger is off screen (missed)
        const margin = 200;
        if (this.x < -margin || this.x > GAME_WIDTH + margin || 
            this.y < -margin || this.y > GAME_HEIGHT + margin) {
            this.markedForDeletion = true;
            // Lose a life for missing a burger
            lives--;
            consecutiveHits = 0; // Reset combo on miss!
            deactivateBurgerFrenzy(); // End frenzy on miss
            playMissSound(); // Play miss sound effect
            
            // Update progress - missed word
            updateWordProgress(this.word, false);
            
            // Show educational explanation instead of just "MISSED"
            showWordExplanation(this.word, Math.max(100, Math.min(GAME_WIDTH - 100, this.x + this.size / 2)), GAME_HEIGHT - 150);
            
            updateUI();
            if (this.y > GAME_HEIGHT - 200 && this.y < GAME_HEIGHT + 100) {
                showMissedMessage(Math.max(100, Math.min(GAME_WIDTH - 100, this.x + this.size / 2)), GAME_HEIGHT - 100);
            }
            
            // Check for game over
            if (lives <= 0) {
                gameOver();
            }
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale, this.scale);
        
        // Add subtle wobble
        const wobbleOffset = Math.sin(this.wobble) * 5;
        ctx.translate(wobbleOffset, 0);
        
        // Animated glow effect
        const glowIntensity = 15 + Math.sin(this.glowPhase) * 8;
        ctx.shadowColor = 'rgba(255, 217, 61, 0.6)';
        ctx.shadowBlur = glowIntensity;
        
        // Multiple shadow layers for depth
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 8;
        
        if (burgerImage) {
            // Draw glow halo first
            ctx.globalAlpha = 0.3 + Math.sin(this.glowPhase) * 0.1;
            ctx.shadowColor = '#FFD93D';
            ctx.shadowBlur = 30;
            ctx.drawImage(burgerImage, -this.size / 2, -this.size / 2, this.size, this.size);
            
            // Draw main burger
            ctx.globalAlpha = 1;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 15;
            ctx.shadowOffsetY = 10;
            ctx.drawImage(burgerImage, -this.size / 2, -this.size / 2, this.size, this.size);
        }
        
        ctx.restore();
    }

    isClicked(mouseX, mouseY) {
        const actualSize = this.size * this.scale;
        const distance = Math.sqrt(
            Math.pow(mouseX - (this.x + this.size / 2), 2) +
            Math.pow(mouseY - (this.y + this.size / 2), 2)
        );
        return distance < actualSize / 2;
    }
}

// Word Popup class - Enhanced with level-specific effects!
class WordPopup {
    constructor(x, y, word, isMissed = false) {
        this.x = x;
        this.y = y;
        this.originalWord = word.toLowerCase(); // Store lowercase for emoji lookup
        this.word = word.toUpperCase();
        this.emoji = getWordEmoji(word); // Get emoji for this word
        this.scale = 0;
        
        // Much smaller words to avoid blocking gameplay
        const wordLength = word.length;
        let targetScale = 0.45; // Much smaller base size
        if (isMissed) targetScale = 0.35;
        else if (wordLength > 5) targetScale = 0.35; // Even smaller for long words
        else if (level >= 4) targetScale = 0.4; // Adjust for level 4+
        this.targetScale = targetScale;
        
        this.alpha = 1;
        this.lifetime = 0;
        this.maxLifetime = 150;
        this.color = isMissed ? '#FF6B9D' : PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
        this.floatY = 0;
        this.markedForDeletion = false;
        this.pulsePhase = 0;
        this.sparklePhase = 0;
        this.isMissed = isMissed;
        
        // Level 3+: Colorful burst particles
        this.burstParticles = [];
        if (level >= 3 && !isMissed) {
            const particleCount = level === 3 ? 12 : level === 4 ? 16 : 20;
            for (let i = 0; i < particleCount; i++) {
                const angle = (Math.PI * 2 * i) / particleCount;
                const speed = level >= 5 ? 8 : 6;
                this.burstParticles.push({
                    x: 0,
                    y: 0,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
                    alpha: 1,
                    size: level >= 5 ? 8 : 6
                });
            }
        }
        
        // Level 4+: Glowing animated text trail
        this.glowTrail = [];
        if (level >= 4 && !isMissed) {
            this.glowIntensity = 1;
        }
        
        // Level 5: Dynamic motion typography
        this.letterOffsets = [];
        if (level === 5 && !isMissed) {
            for (let i = 0; i < word.length; i++) {
                this.letterOffsets.push({
                    x: 0,
                    y: 0,
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.15 + Math.random() * 0.1
                });
            }
            this.energyFlare = 0;
        }
    }

    update() {
        this.lifetime++;
        this.pulsePhase += 0.1;
        this.sparklePhase += 0.15;
        
        // Elastic scale-up animation
        if (this.scale < this.targetScale) {
            this.scale += (this.targetScale - this.scale) * 0.15;
        } else {
            // Gentle breathing animation
            this.scale = this.targetScale + Math.sin(this.pulsePhase) * 0.05;
        }
        
        // Float up gently with ease
        this.floatY -= level >= 5 ? 2 : 1.5;
        
        // Update burst particles (Level 3+)
        if (this.burstParticles.length > 0) {
            this.burstParticles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.15; // Gravity
                p.vx *= 0.98; // Air resistance
                p.alpha -= 0.02;
            });
        }
        
        // Update letter offsets (Level 5)
        if (this.letterOffsets.length > 0) {
            this.letterOffsets.forEach(offset => {
                offset.phase += offset.speed;
                offset.y = Math.sin(offset.phase) * 15;
                offset.x = Math.cos(offset.phase * 0.5) * 8;
            });
            this.energyFlare += 0.2;
        }
        
        // Fade out in the last 40 frames
        if (this.lifetime > this.maxLifetime - 40) {
            this.alpha -= 0.025;
        }
        
        if (this.lifetime >= this.maxLifetime || this.alpha <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        // Draw burst particles first (Level 3+)
        if (this.burstParticles.length > 0 && this.lifetime < 50) {
            ctx.save();
            ctx.translate(this.x, this.y + this.floatY);
            this.burstParticles.forEach(p => {
                if (p.alpha > 0) {
                    ctx.globalAlpha = p.alpha * this.alpha;
                    ctx.fillStyle = p.color;
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 15;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            ctx.restore();
        }
        
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y + this.floatY);
        ctx.scale(this.scale, this.scale);
        
        // Level 5: Energy flare effect
        if (level === 5 && !this.isMissed && this.lifetime < 30) {
            const flareSize = 200 - this.lifetime * 5;
            const flareAlpha = (30 - this.lifetime) / 30 * 0.3;
            ctx.globalAlpha = flareAlpha * this.alpha;
            const flareGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, flareSize);
            flareGradient.addColorStop(0, this.color);
            flareGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
            flareGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = flareGradient;
            ctx.fillRect(-flareSize, -flareSize, flareSize * 2, flareSize * 2);
            ctx.globalAlpha = this.alpha;
        }
        
        // Adjust font size
        const fontSize = this.isMissed ? 80 : (level >= 5 ? 70 : 100);
        ctx.font = `bold ${fontSize}px "Fredoka One", cursive`;
        const metrics = ctx.measureText(this.word);
        const textWidth = metrics.width;
        const textHeight = fontSize;
        
        // Draw bubble background with multiple layers for depth
        const padding = 70;
        const bubbleWidth = textWidth + padding * 2;
        const bubbleHeight = textHeight + padding * 2;
        
        // Animated outer glow with pulse
        const glowSize = 50 + Math.sin(this.sparklePhase) * 15;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = glowSize;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 70);
        ctx.fill();
        
        // Secondary glow layer
        ctx.shadowColor = '#FFD93D';
        ctx.shadowBlur = 30;
        ctx.globalAlpha = this.alpha * 0.3;
        ctx.fill();
        ctx.globalAlpha = this.alpha;
        
        // Inner highlight with gradient
        ctx.shadowBlur = 0;
        const gradient = ctx.createLinearGradient(0, -bubbleHeight / 2, 0, 0);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight / 1.8, 70);
        ctx.fill();
        
        // Level 4+: Extra glow layer
        if (level >= 4 && !this.isMissed) {
            const extraGlow = 40 + Math.sin(this.sparklePhase * 2) * 20;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = extraGlow;
            ctx.globalAlpha = this.alpha * 0.4;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.roundRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 70);
            ctx.fill();
            ctx.globalAlpha = this.alpha;
        }
        
        // Draw emoji above the word (if available and not a special message)
        if (this.emoji && this.emoji !== '❓' && !this.isMissed) {
            ctx.save();
            ctx.font = `${fontSize * 1.3}px Arial`; // Larger emoji
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowBlur = 0;
            ctx.shadowColor = 'transparent';
            // Emojis render with default color
            ctx.fillText(this.emoji, 0, -bubbleHeight / 2 - 45); // Above the bubble
            ctx.restore();
        }
        
        // Draw white outline (stroke) - thicker for HD
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 14;
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
        ctx.shadowBlur = 8;
        
        // Level 5: Dynamic motion typography - draw each letter separately
        if (level === 5 && !this.isMissed && this.letterOffsets.length > 0) {
            let currentX = -textWidth / 2;
            for (let i = 0; i < this.word.length; i++) {
                const letter = this.word[i];
                const offset = this.letterOffsets[i];
                const letterMetrics = ctx.measureText(letter);
                
                ctx.save();
                ctx.translate(currentX + letterMetrics.width / 2 + offset.x, textHeight / 3.5 + offset.y);
                
                // Stroke
                ctx.strokeText(letter, -letterMetrics.width / 2, 0);
                
                // Fill with animated glow
                ctx.fillStyle = '#fff';
                ctx.shadowColor = this.color;
                ctx.shadowBlur = 15 + Math.sin(offset.phase) * 8;
                ctx.fillText(letter, -letterMetrics.width / 2, 0);
                
                ctx.restore();
                currentX += letterMetrics.width;
            }
        } else {
            // Normal text rendering
            ctx.strokeText(this.word, -textWidth / 2, textHeight / 3.5);
            
            // Draw main text with shadow
            ctx.fillStyle = '#fff';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 5;
            ctx.shadowOffsetY = 5;
            ctx.fillText(this.word, -textWidth / 2, textHeight / 3.5);
        }
        
        // Add sparkle effect
        if (this.lifetime < 30) {
            ctx.shadowBlur = 0;
            ctx.globalAlpha = (30 - this.lifetime) / 30 * this.alpha;
            ctx.fillStyle = '#fff';
            const sparkleCount = 8;
            for (let i = 0; i < sparkleCount; i++) {
                const angle = (Math.PI * 2 * i) / sparkleCount + this.sparklePhase;
                const radius = bubbleWidth / 2 + 30;
                const sx = Math.cos(angle) * radius;
                const sy = Math.sin(angle) * radius;
                ctx.beginPath();
                ctx.arc(sx, sy, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        ctx.restore();
    }
}

// PowerUp class - Collectible boosts
class PowerUp {
    constructor(type) {
        this.type = type; // 'slowmo' or 'rapidfire'
        this.size = 60;
        this.x = Math.random() * (GAME_WIDTH - this.size - 200) + 100;
        this.y = -this.size;
        this.speed = 2;
        this.rotation = 0;
        this.rotationSpeed = 0.05;
        this.glowPhase = 0;
        this.bobPhase = 0;
        this.markedForDeletion = false;
        
        // Type-specific properties
        if (type === 'slowmo') {
            this.color = '#00D9FF'; // Cyan for slow motion
            this.icon = '🕐';
        } else if (type === 'rapidfire') {
            this.color = '#FF6B00'; // Orange for rapid fire
            this.icon = '⚡';
        }
    }

    update() {
        this.y += this.speed;
        this.rotation += this.rotationSpeed;
        this.glowPhase += 0.1;
        this.bobPhase += 0.08;
        
        // Remove if off screen
        if (this.y > GAME_HEIGHT + 50) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        ctx.save();
        const bobOffset = Math.sin(this.bobPhase) * 5;
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2 + bobOffset);
        ctx.rotate(this.rotation);
        
        // Draw larger pulsing collection area hint
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Outer glow
        const glowSize = 30 + Math.sin(this.glowPhase) * 10;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = glowSize;
        
        // Draw circle background
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner white circle
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 2.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw icon (larger for better visibility)
        ctx.globalAlpha = 1;
        ctx.font = `bold ${this.size * 0.7}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, 0, 0);
        
        // Add "Click Me!" text below for clarity
        ctx.restore();
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size + 15 + bobOffset);
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.strokeText('CLICK!', 0, 0);
        ctx.fillText('CLICK!', 0, 0);
        
        ctx.restore();
    }

    isClicked(x, y) {
        // Account for the bobbing animation
        const bobOffset = Math.sin(this.bobPhase) * 5;
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2 + bobOffset;
        const distance = Math.sqrt(
            Math.pow(x - centerX, 2) +
            Math.pow(y - centerY, 2)
        );
        // Much larger hit area for easier collection - using double size as radius
        return distance < this.size * 1.5;
    }
    
    isNearPlayer(playerX, playerY) {
        // Check if power-up is near the player for auto-collection
        const bobOffset = Math.sin(this.bobPhase) * 5;
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2 + bobOffset;
        const distance = Math.sqrt(
            Math.pow(playerX - centerX, 2) +
            Math.pow(playerY - centerY, 2)
        );
        // Auto-collect if within 100 pixels of player
        return distance < 100;
    }
}

// SpecialItem class - Pepsi (power-up) and Beef (debuff)
class SpecialItem {
    constructor(type) {
        this.type = type; // 'pepsi' or 'beef'
        this.size = 70;
        this.x = Math.random() * (GAME_WIDTH - this.size - 200) + 100;
        this.y = -this.size;
        this.speed = 3;
        this.rotation = 0;
        this.rotationSpeed = 0.08;
        this.glowPhase = 0;
        this.markedForDeletion = false;
        this.hitByProjectile = false; // Track if hit by player projectile
        
        if (type === 'pepsi') {
            this.color = '#0055A4'; // Pepsi blue
            this.icon = '🥤';
        } else {
            this.color = '#8B4513'; // Brown for beef
            this.icon = '🥩';
        }
    }

    update() {
        this.y += this.speed;
        this.rotation += this.rotationSpeed;
        this.glowPhase += 0.1;
        
        // Remove if off screen
        if (this.y > GAME_HEIGHT + 50) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
        ctx.rotate(this.rotation);
        
        // Warning glow for beef
        if (this.type === 'beef') {
            const warningGlow = 20 + Math.sin(this.glowPhase * 2) * 10;
            ctx.shadowColor = '#FF0000';
            ctx.shadowBlur = warningGlow;
        } else {
            // Pepsi glow
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 25;
        }
        
        // Draw icon
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, 0, 0);
        
        ctx.restore();
        
        // Draw label
        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size + 20);
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        
        if (this.type === 'pepsi') {
            ctx.fillStyle = '#fff';
            ctx.strokeStyle = '#0055A4';
            ctx.lineWidth = 3;
            ctx.strokeText('SHOOT!', 0, 0);
            ctx.fillText('SHOOT!', 0, 0);
        } else {
            ctx.fillStyle = '#fff';
            ctx.strokeStyle = '#FF0000';
            ctx.lineWidth = 3;
            ctx.strokeText('AVOID!', 0, 0);
            ctx.fillText('AVOID!', 0, 0);
        }
        
        ctx.restore();
    }

    checkCollision(projectile) {
        // Check if projectile hits this item
        const distance = Math.sqrt(
            Math.pow(projectile.x - (this.x + this.size / 2), 2) +
            Math.pow(projectile.y - (this.y + this.size / 2), 2)
        );
        return distance < (projectile.size / 2 + this.size / 2);
    }
}

// Sparkle class with HD particle effects
class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 4; // Larger for HD
        this.speedX = (Math.random() - 0.5) * 6;
        this.speedY = (Math.random() - 0.5) * 6 - 3;
        this.alpha = 1;
        this.color = PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
        this.markedForDeletion = false;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.3;
        this.glowPhase = Math.random() * Math.PI * 2;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.15; // Gravity
        this.speedX *= 0.99; // Air resistance
        this.alpha -= 0.015;
        this.rotation += this.rotationSpeed;
        this.glowPhase += 0.2;
        
        if (this.alpha <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Animated glow
        const glowIntensity = 15 + Math.sin(this.glowPhase) * 8;
        
        // Draw star shape with glow
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = glowIntensity;
        
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const x = Math.cos(angle) * this.size;
            const y = Math.sin(angle) * this.size;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            
            const innerAngle = angle + Math.PI / 5;
            const innerX = Math.cos(innerAngle) * (this.size / 2.5);
            const innerY = Math.sin(innerAngle) * (this.size / 2.5);
            ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();
        
        // Add white center highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Confetti particle class for successful catches
class ConfettiParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 12 + 6;
        this.speedX = (Math.random() - 0.5) * 12;
        this.speedY = Math.random() * -15 - 5;
        this.alpha = 1;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.5;
        this.color = ['#FFD93D', '#FF6B9D', '#9D84B7', '#4ADE80', '#00D9FF'][Math.floor(Math.random() * 5)];
        this.markedForDeletion = false;
        this.shape = Math.random() > 0.5 ? 'square' : 'circle';
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.5; // Gravity
        this.speedX *= 0.98;
        this.rotation += this.rotationSpeed;
        this.alpha -= 0.01;
        
        if (this.alpha <= 0 || this.y > GAME_HEIGHT) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        
        if (this.shape === 'square') {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// Smoke particle class for misses
class SmokeParticle {
    constructor(x, y) {
        this.x = x + (Math.random() - 0.5) * 30;
        this.y = y + (Math.random() - 0.5) * 30;
        this.size = Math.random() * 40 + 30;
        this.speedX = (Math.random() - 0.5) * 2;
        this.speedY = -Math.random() * 3 - 1;
        this.alpha = 0.6;
        this.growth = Math.random() * 2 + 1;
        this.markedForDeletion = false;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.size += this.growth;
        this.alpha -= 0.015;
        this.speedY -= 0.05; // Float upward
        
        if (this.alpha <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = '#666';
        ctx.shadowColor = '#333';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Frenzy particle class for Burger Frenzy mode
class FrenzyParticle {
    constructor(x, y) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 4;
        this.x = x;
        this.y = y;
        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;
        this.size = Math.random() * 15 + 10;
        this.alpha = 1;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.3;
        this.colors = ['#FFD93D', '#FF6B9D', '#9D84B7', '#4ADE80'];
        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
        this.trail = [];
        this.markedForDeletion = false;
    }

    update() {
        // Store trail position
        this.trail.push({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > 5) this.trail.shift();
        
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedX *= 0.98;
        this.speedY *= 0.98;
        this.speedY += 0.2; // Slight gravity
        this.rotation += this.rotationSpeed;
        this.alpha -= 0.02;
        
        if (this.alpha <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw() {
        // Draw trail
        this.trail.forEach((pos, i) => {
            ctx.save();
            ctx.globalAlpha = pos.alpha * (i / this.trail.length) * 0.3;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            const trailSize = this.size * (i / this.trail.length);
            ctx.arc(pos.x, pos.y, trailSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        
        // Draw main particle
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.alpha;
        
        // Glowing effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 20;
        
        // Star shape
        ctx.fillStyle = this.color;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5;
            const radius = i % 2 === 0 ? this.size : this.size * 0.5;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
}

// Screen shake function
function addScreenShake(intensity) {
    screenShake.intensity = Math.max(screenShake.intensity, intensity);
}

function updateScreenShake() {
    if (screenShake.intensity > 0) {
        screenShake.x = (Math.random() - 0.5) * screenShake.intensity;
        screenShake.y = (Math.random() - 0.5) * screenShake.intensity;
        screenShake.intensity *= 0.9;
        
        if (screenShake.intensity < 0.1) {
            screenShake.intensity = 0;
            screenShake.x = 0;
            screenShake.y = 0;
        }
    }
}

// Draw background - Stunning HD pastel sky with parallax
let cloudOffset = 0;
function drawBackground() {
    // Beautiful HD pastel gradient sky with multiple layers
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, '#FFB5E8');    // pastel pink
    gradient.addColorStop(0.25, '#E6D5FF'); // pastel lavender
    gradient.addColorStop(0.5, '#D5E8FF');  // pastel sky blue
    gradient.addColorStop(0.75, '#B4F8C8'); // pastel mint
    gradient.addColorStop(1, '#FBE7C6');    // pastel peach
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    
    // Parallax cloud layers - slow drift
    cloudOffset += 0.1;
    
    // Back layer - slowest, most transparent
    ctx.globalAlpha = 0.15;
    drawCloud(200 + (cloudOffset * 0.3) % GAME_WIDTH, 150, 140);
    drawCloud(800 + (cloudOffset * 0.3) % GAME_WIDTH, 200, 120);
    drawCloud(1400 + (cloudOffset * 0.3) % GAME_WIDTH, 180, 160);
    
    // Middle layer
    ctx.globalAlpha = 0.25;
    drawCloud(300 + (cloudOffset * 0.5) % GAME_WIDTH, 280, 120);
    drawCloud(900 + (cloudOffset * 0.5) % GAME_WIDTH, 240, 130);
    drawCloud(1500 + (cloudOffset * 0.5) % GAME_WIDTH, 320, 110);
    
    // Front layer - fastest, most visible
    ctx.globalAlpha = 0.35;
    drawCloud(150 + (cloudOffset * 0.7) % GAME_WIDTH, 400, 100);
    drawCloud(700 + (cloudOffset * 0.7) % GAME_WIDTH, 380, 115);
    drawCloud(1300 + (cloudOffset * 0.7) % GAME_WIDTH, 420, 95);
    
    ctx.globalAlpha = 1;
}

function drawCloud(x, y, size) {
    ctx.save();
    // Soft blur for clouds
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 20;
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.arc(x + size * 0.6, y - size * 0.3, size * 0.75, 0, Math.PI * 2);
    ctx.arc(x + size * 1.3, y, size * 0.85, 0, Math.PI * 2);
    ctx.arc(x + size * 0.7, y + size * 0.35, size * 0.65, 0, Math.PI * 2);
    ctx.arc(x - size * 0.4, y, size * 0.7, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// Spawn burgers
let spawnTimer = 0;

function getSpawnInterval() {
    // Age-appropriate spawn rates
    let baseInterval;
    if (level === 1) baseInterval = 150; // 2.5 seconds - give young kids time to react
    else if (level === 2) baseInterval = 120; // 2 seconds
    else if (level === 3) baseInterval = 90;  // 1.5 seconds
    else if (level === 4) baseInterval = 70;  // 1.17 seconds
    else if (level === 5) baseInterval = 50;  // 0.83 seconds - challenging!
    else baseInterval = 150;
    
    // Apply difficulty multiplier
    const settings = difficultySettings[selectedDifficulty];
    let interval = Math.floor(baseInterval * settings.spawnRateMultiplier);
    
    // Beef debuff: spawn burgers much faster!
    if (beefDebuffActive) {
        interval = Math.floor(interval * 0.4); // 60% faster spawn rate
    }
    
    return interval;
}

function spawnBurger() {
    burgers.push(new Burger());
    
    // Level 5: Sometimes spawn multiple burgers at once
    if (level === 5 && Math.random() < 0.3) {
        burgers.push(new Burger());
    }
}

// Show missed burger message
function showMissedMessage(x, y) {
    wordPopups.push(new WordPopup(x, y, '💔 MISSED', true));
}

// Show educational explanation for missed word
function showWordExplanation(word, x, y) {
    const explanation = getWordExplanation(word);
    const explanationPopup = new WordPopup(x, y, word.toUpperCase(), false);
    explanationPopup.targetScale = 0.5;
    explanationPopup.maxLifetime = 180; // Show longer for learning
    explanationPopup.color = '#4ADE80'; // Green for educational
    wordPopups.push(explanationPopup);
    
    // Speak the word to help learning
    speakWord(word);
}

// Track mouse movement
canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouseX = (event.clientX - rect.left) * scaleX;
    mouseY = (event.clientY - rect.top) * scaleY;
});

// Handle click/touch - shoot burgers or collect power-ups
function handleClick(event) {
    if (!gameRunning) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (event.clientX - rect.left) * scaleX;
    const clickY = (event.clientY - rect.top) * scaleY;
    
    // Check if clicked on a power-up
    let collectedPowerUp = false;
    for (let i = powerUps.length - 1; i >= 0; i--) {
        if (powerUps[i].isClicked(clickX, clickY)) {
            activatePowerUp(powerUps[i].type);
            powerUps[i].markedForDeletion = true;
            collectedPowerUp = true;
            break;
        }
    }
    
    if (!collectedPowerUp && player) {
        player.shoot();
    }
}

// Handle projectile collisions with falling burgers
function handleProjectileCollisions() {
    // Check boss collisions first
    bossBurgers.forEach(boss => {
        if (boss.markedForDeletion) return;
        
        projectiles.forEach(projectile => {
            if (projectile.markedForDeletion) return;
            
            if (boss.checkCollision(projectile)) {
                projectile.markedForDeletion = true;
                
                // Pepsi Power: Deal extra damage to bosses!
                if (pepsiPowerActive) {
                    boss.takeDamage();
                    boss.takeDamage(); // Double damage with Pepsi!
                    boss.takeDamage();
                } else {
                    boss.takeDamage();
                }
                
                consecutiveHits++;
                
                // Check for Burger Frenzy activation during boss battle
                if (consecutiveHits >= FRENZY_THRESHOLD && !burgerFrenzyActive) {
                    activateBurgerFrenzy();
                }
                
                // Create sparkles
                for (let j = 0; j < 10; j++) {
                    sparkles.push(new Sparkle(projectile.x, projectile.y));
                }
                
                // Create frenzy particles if active
                if (burgerFrenzyActive) {
                    for (let j = 0; j < 15; j++) {
                        frenzyParticles.push(new FrenzyParticle(projectile.x, projectile.y));
                    }
                }
            }
        });
    });
    
    projectiles.forEach(projectile => {
        if (projectile.markedForDeletion) return;
        
        for (let i = burgers.length - 1; i >= 0; i--) {
            const burger = burgers[i];
            if (burger.markedForDeletion) continue;
            
            if (projectile.checkCollision(burger)) {
                // Hit!
                projectile.markedForDeletion = true;
                burger.markedForDeletion = true;
                
                // Track word learned
                if (!wordsLearned.includes(burger.word)) {
                    wordsLearned.push(burger.word);
                }
                
                // Update progress - correct hit
                updateWordProgress(burger.word, true);
                
                // Create word popup
                wordPopups.push(new WordPopup(burger.x + burger.size / 2, burger.y + burger.size / 2, burger.word, false));
                
                // Create sparkles
                for (let j = 0; j < 20; j++) {
                    sparkles.push(new Sparkle(burger.x + burger.size / 2, burger.y + burger.size / 2));
                }
                
                // Increment combo
                consecutiveHits++;
                
                // Check for Burger Frenzy activation (5+ hits)
                if (consecutiveHits >= FRENZY_THRESHOLD && !burgerFrenzyActive) {
                    activateBurgerFrenzy();
                }
                
                // Apply score with frenzy multiplier
                const basePoints = 10;
                const pointsEarned = burgerFrenzyActive ? basePoints * FRENZY_MULTIPLIER : basePoints;
                score += pointsEarned;
                
                // Create bonus point popup during frenzy - positioned well above the word
                if (burgerFrenzyActive) {
                    const bonusPopup = new WordPopup(
                        burger.x + burger.size / 2 + 80, 
                        burger.y + burger.size / 2 - 100, 
                        `+${pointsEarned}! 🔥`, 
                        false
                    );
                    bonusPopup.color = '#FFD93D';
                    bonusPopup.targetScale = 0.5;
                    bonusPopup.maxLifetime = 100; // Shorter lifetime so it doesn't linger
                    wordPopups.push(bonusPopup);
                }
                
                // Create frenzy particles during frenzy mode
                if (burgerFrenzyActive) {
                    for (let j = 0; j < 15; j++) {
                        frenzyParticles.push(new FrenzyParticle(burger.x + burger.size / 2, burger.y + burger.size / 2));
                    }
                    addScreenShake(12); // Extra shake during frenzy
                } else {
                    addScreenShake(8); // Normal shake
                }
                
                burstCount++;
                totalBurgersHit++;
                updateUI();
                
                // Check for level progression FIRST (before boss)
                checkLevelUp();
                
                // Check for boss battle trigger (every 10 burgers hit within level)
                // Only trigger boss if we haven't completed the level yet
                if (burstCount >= 10 && burstCount % 10 === 0 && !inBossBattle && burstCount < getRequiredBurgers()) {
                    startBossBattle();
                }
                
                // Play sound effect
                playPopSound();
                
                break;
            }
        }
    });
    
    // Check special item collisions (Pepsi and Beef)
    specialItems.forEach(item => {
        projectiles.forEach(projectile => {
            if (projectile.markedForDeletion || item.markedForDeletion) return;
            
            if (item.checkCollision(projectile)) {
                projectile.markedForDeletion = true;
                item.markedForDeletion = true;
                
                if (item.type === 'pepsi') {
                    // Pepsi hit - activate power-up!
                    activatePepsiPower();
                } else {
                    // Beef hit - activate debuff!
                    activateBeefDebuff();
                }
                
                // Create explosion
                for (let j = 0; j < 20; j++) {
                    sparkles.push(new Sparkle(item.x + item.size / 2, item.y + item.size / 2));
                }
            }
        });
    });
}

// Activate Burger Frenzy mode
function activateBurgerFrenzy() {
    burgerFrenzyActive = true;
    
    // Show frenzy activation message
    const frenzyMessage = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, '🔥 BURGER FRENZY! 🔥', false);
    frenzyMessage.targetScale = 1.0;
    frenzyMessage.maxLifetime = 90;
    frenzyMessage.color = '#FFD93D';
    wordPopups.push(frenzyMessage);
    
    // Create celebration burst
    for (let i = 0; i < 30; i++) {
        frenzyParticles.push(new FrenzyParticle(GAME_WIDTH / 2, GAME_HEIGHT / 2));
    }
    
    // Screen shake for emphasis
    addScreenShake(15);
    
    // Play pop sound for frenzy activation
    playPopSound();
}

// Deactivate Burger Frenzy mode
function deactivateBurgerFrenzy() {
    if (!burgerFrenzyActive) return;
    
    burgerFrenzyActive = false;
    
    // Show frenzy ended message
    const endMessage = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'FRENZY ENDED', false);
    endMessage.targetScale = 0.7;
    endMessage.maxLifetime = 60;
    endMessage.color = '#FF6B9D';
    wordPopups.push(endMessage);
}

// Activate Pepsi Power (extra damage to bosses + soda shooting!)
function activatePepsiPower() {
    pepsiPowerActive = true;
    pepsiPowerTimer = 300; // 5 seconds at 60fps
    
    // Show power-up message
    const pepsiMessage = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, '🥤 SHOOT SODA! 🥤', false);
    pepsiMessage.targetScale = 1.0;
    pepsiMessage.maxLifetime = 90;
    pepsiMessage.color = '#0055A4';
    wordPopups.push(pepsiMessage);
    
    // Celebration
    for (let i = 0; i < 30; i++) {
        sparkles.push(new Sparkle(GAME_WIDTH / 2, GAME_HEIGHT / 2));
    }
    
    playPopSound();
}

// Activate Beef Debuff (faster burgers)
function activateBeefDebuff() {
    beefDebuffActive = true;
    beefDebuffTimer = 300; // 5 seconds at 60fps
    
    // Show warning message
    const beefMessage = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, '🥩 BEEF CHAOS! 🥩', false);
    beefMessage.targetScale = 1.0;
    beefMessage.maxLifetime = 90;
    beefMessage.color = '#FF0000';
    wordPopups.push(beefMessage);
    
    // Warning effect
    addScreenShake(10);
    playMissSound();
}

// Spawn special items during gameplay
function spawnSpecialItem() {
    // During boss battle, spawn Pepsi cans more frequently
    if (inBossBattle && Math.random() < 0.7) {
        specialItems.push(new SpecialItem('pepsi'));
    }
    // During regular gameplay, occasionally spawn beef (debuff)
    else if (!inBossBattle && Math.random() < 0.3) {
        specialItems.push(new SpecialItem('beef'));
    }
    // Occasionally spawn Pepsi during regular play too
    else if (!inBossBattle && Math.random() < 0.5) {
        specialItems.push(new SpecialItem('pepsi'));
    }
    // Otherwise spawn beef
    else {
        specialItems.push(new SpecialItem('beef'));
    }
}

function startBossBattle() {
    inBossBattle = true;
    
    // Spawn multiple bosses based on level
    // Level 1: 1 boss, Level 2: 2 bosses, Level 3: 3 bosses, Level 4: 4 bosses, Level 5: 4 bosses
    let bossCount = 1;
    if (level === 2) bossCount = 2;
    else if (level === 3) bossCount = 3;
    else if (level >= 4) bossCount = 4;
    
    bossBurgers = [];
    for (let i = 0; i < bossCount; i++) {
        bossBurgers.push(new BossBurger(i, bossCount));
    }
    
    consecutiveHits = 0;
    deactivateBurgerFrenzy(); // End frenzy when boss starts
    
    // Clear existing burgers and projectiles
    burgers = [];
    bossProjectiles = [];
    
    // Show boss message
    const bossMessage = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, `BOSS BATTLE! (${bossCount})`, false);
    bossMessage.targetScale = 1.2;
    bossMessage.maxLifetime = 120;
    bossMessage.color = '#FF6B9D';
    wordPopups.push(bossMessage);
    
    // Celebration
    for (let i = 0; i < 50; i++) {
        sparkles.push(new Sparkle(GAME_WIDTH / 2, GAME_HEIGHT / 2));
    }
}

function endBossBattle() {
    inBossBattle = false;
    bossBurgers = [];
    bossProjectiles = [];
    
    // Show victory message
    const victoryMessage = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'VICTORY!', false);
    victoryMessage.targetScale = 1.2;
    victoryMessage.maxLifetime = 120;
    victoryMessage.color = '#FFD93D';
    wordPopups.push(victoryMessage);
}

function getRequiredBurgers() {
    if (level === 1) return 15;
    if (level === 2) return 20;
    if (level === 3) return 25;
    if (level === 4) return 30;
    if (level === 5) return 35;
    return 999;
}

function checkLevelUp() {
    const requiredBursts = getRequiredBurgers();
    
    if (burstCount >= requiredBursts && level < 5) {
        showLevelCompleteScreen();
    } else if (burstCount >= requiredBursts && level === 5) {
        // Victory! Beat the final level
        showVictoryScreen();
    }
}

function showLevelCompleteScreen() {
    gameRunning = false;
    // Keep music playing during level transitions
    
    // Create level complete overlay
    const overlay = document.createElement('div');
    overlay.id = 'level-complete-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(255, 195, 0, 0.97) 0%, rgba(252, 163, 17, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 200;
        padding: 40px;
    `;
    
    const title = document.createElement('h2');
    title.textContent = `LEVEL ${level} COMPLETE!`;
    title.style.cssText = `
        font-family: 'Fredoka One', cursive;
        font-size: 48px;
        color: #fff;
        text-shadow: 4px 4px 0px #FF6B9D;
        margin-bottom: 30px;
    `;
    
    const wordsTitle = document.createElement('h3');
    wordsTitle.textContent = 'Words You Learned:';
    wordsTitle.style.cssText = `
        font-family: 'Nunito', sans-serif;
        font-size: 32px;
        font-weight: 900;
        color: #fff;
        margin-bottom: 20px;
    `;
    
    const wordsContainer = document.createElement('div');
    wordsContainer.style.cssText = `
        display: flex;
        flex-wrap: wrap;
        gap: 15px;
        justify-content: center;
        max-width: 80%;
        margin-bottom: 30px;
    `;
    
    wordsLearned.forEach(word => {
        const wordBubble = document.createElement('div');
        wordBubble.textContent = word.toUpperCase();
        wordBubble.style.cssText = `
            font-family: 'Fredoka One', cursive;
            font-size: 24px;
            color: #fff;
            background: rgba(255, 107, 157, 0.8);
            padding: 12px 24px;
            border-radius: 30px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            border: 3px solid #fff;
        `;
        wordsContainer.appendChild(wordBubble);
    });
    
    const nextButton = document.createElement('button');
    nextButton.textContent = 'NEXT LEVEL';
    nextButton.style.cssText = `
        font-family: 'Fredoka One', cursive;
        font-size: 32px;
        padding: 20px 50px;
        background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%);
        color: #fff;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        border: 5px solid #fff;
        margin-top: 20px;
    `;
    
    nextButton.onclick = () => {
        document.getElementById('game-container').removeChild(overlay);
        
        // Stop music when leaving level 1 (Simple CVC Words)
        if (level === 1) {
            stopBackgroundMusic();
        }
        
        level++;
        burstCount = 0;
        wordsLearned = [];
        consecutiveHits = 0;
        deactivateBurgerFrenzy(); // End frenzy when level changes
        burgers = [];
        projectiles = [];
        sparkles = [];
        wordPopups = [];
        frenzyParticles = [];
        bossBurgers = [];
        bossProjectiles = [];
        inBossBattle = false;
        spawnTimer = 0;
        updateUI();
        
        // Show mini-game before next level (except after level 5)
        if (level <= 5) {
            showMiniGame();
        }
    };
    
    overlay.appendChild(title);
    overlay.appendChild(wordsTitle);
    overlay.appendChild(wordsContainer);
    overlay.appendChild(nextButton);
    document.getElementById('game-container').appendChild(overlay);
}

function showLevelUpMessage() {
    // Create a special level up popup
    const messages = {
        2: 'LEVEL 2!',
        3: 'LEVEL 3!',
        4: 'LEVEL 4!',
        5: 'LEVEL 5!'
    };
    
    const levelUpPopup = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, messages[level] || `LEVEL ${level}!`, false);
    levelUpPopup.targetScale = 1.5;
    levelUpPopup.maxLifetime = 180;
    levelUpPopup.color = level === 5 ? '#FF6B9D' : '#FFD93D';
    wordPopups.push(levelUpPopup);
    
    // Create celebration sparkles - more for higher levels
    const sparkleCount = level === 5 ? 100 : 50 + (level * 10);
    for (let i = 0; i < sparkleCount; i++) {
        sparkles.push(new Sparkle(GAME_WIDTH / 2, GAME_HEIGHT / 2));
    }
}

function showVictoryScreen() {
    gameRunning = false;
    stopBackgroundMusic(); // Stop music on victory
    
    // Create victory overlay
    const overlay = document.createElement('div');
    overlay.id = 'victory-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(74, 222, 128, 0.97) 0%, rgba(34, 197, 94, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 200;
        padding: 40px;
        animation: fadeIn 0.6s ease-out;
        overflow-y: auto;
    `;
    
    // Certificate container
    const certificate = document.createElement('div');
    certificate.style.cssText = `
        background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
        border: 15px solid #FFD93D;
        border-radius: 20px;
        padding: 50px;
        max-width: 800px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
        position: relative;
        margin-bottom: 30px;
    `;
    
    // Certificate border decoration
    certificate.innerHTML = `
        <div style="border: 5px double #FF6B9D; padding: 40px; border-radius: 10px;">
            <div style="text-align: center;">
                <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #FF6B9D; margin: 0 0 10px 0; text-shadow: 2px 2px 0px #FFD93D;">
                    🏆 Certificate of Achievement 🏆
                </h1>
                <div style="width: 200px; height: 3px; background: linear-gradient(90deg, #FFD93D, #FF6B9D, #9D84B7); margin: 20px auto;"></div>
                
                <p style="font-family: 'Nunito', sans-serif; font-size: 24px; color: #333; margin: 30px 0; font-weight: 700;">
                    This certifies that
                </p>
                
                <h2 style="font-family: 'Fredoka One', cursive; font-size: 56px; color: #9D84B7; margin: 20px 0; text-decoration: underline; text-decoration-color: #FFD93D;">
                    CVC Master
                </h2>
                
                <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 25px 0; line-height: 1.6;">
                    has successfully completed all <strong>5 levels</strong> of<br>
                    <strong style="color: #FF6B9D;">EduStatic CVC Burger Bot Invasion</strong>
                </p>
                
                <div style="background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 50%, #9D84B7 100%); padding: 20px; border-radius: 15px; margin: 30px 0;">
                    <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #fff; margin: 8px 0;">
                        📊 Final Score: ${score}
                    </p>
                    <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #fff; margin: 8px 0;">
                        🍔 Burgers Defeated: ${totalBurgersHit}
                    </p>
                    <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #fff; margin: 8px 0;">
                        ⭐ Lives Remaining: ${lives}
                    </p>
                </div>
                
                <p style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #777; margin: 25px 0;">
                    Awarded on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                
                <div style="display: flex; justify-content: space-around; margin-top: 40px;">
                    <div style="text-align: center;">
                        <div style="width: 180px; border-top: 3px solid #333; padding-top: 10px;">
                            <p style="font-family: 'Nunito', sans-serif; font-size: 16px; color: #555; font-weight: 700; margin: 0;">
                                EduStatic Learning
                            </p>
                        </div>
                    </div>
                    <div style="text-align: center;">
                        <div style="width: 180px; border-top: 3px solid #333; padding-top: 10px;">
                            <p style="font-family: 'Nunito', sans-serif; font-size: 16px; color: #555; font-weight: 700; margin: 0;">
                                Date
                            </p>
                        </div>
                    </div>
                </div>
                
                <div style="margin-top: 30px;">
                    <p style="font-family: 'Fredoka One', cursive; font-size: 20px; color: #4ADE80; margin: 0;">
                        ⭐ You're a Word Master! ⭐
                    </p>
                </div>
            </div>
        </div>
    `;
    
    const restartButton = document.createElement('button');
    restartButton.textContent = 'PLAY AGAIN';
    restartButton.style.cssText = `
        font-family: 'Fredoka One', cursive;
        font-size: 36px;
        padding: 25px 60px;
        background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%);
        color: #fff;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        border: 5px solid #fff;
        transition: transform 0.2s;
    `;
    
    restartButton.onmouseover = () => {
        restartButton.style.transform = 'translateY(-5px) scale(1.05)';
    };
    restartButton.onmouseout = () => {
        restartButton.style.transform = 'translateY(0) scale(1)';
    };
    restartButton.onclick = () => {
        document.getElementById('game-container').removeChild(overlay);
        startGame();
    };
    
    // Add View Progress button to victory screen
    const progressButton = document.createElement('button');
    progressButton.textContent = '📊 VIEW MY PROGRESS';
    progressButton.style.cssText = `
        font-family: 'Fredoka One', cursive;
        font-size: 24px;
        padding: 20px 45px;
        background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
        color: #fff;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        border: 5px solid #fff;
        transition: transform 0.2s;
        margin-left: 15px;
    `;
    
    progressButton.onmouseover = () => {
        progressButton.style.transform = 'translateY(-5px) scale(1.05)';
    };
    progressButton.onmouseout = () => {
        progressButton.style.transform = 'translateY(0) scale(1)';
    };
    progressButton.onclick = () => {
        showProgressTracker();
    };
    
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = 'display: flex; gap: 15px; justify-content: center; align-items: center; flex-wrap: wrap;';
    buttonContainer.appendChild(restartButton);
    buttonContainer.appendChild(progressButton);
    
    overlay.appendChild(certificate);
    overlay.appendChild(buttonContainer);
    document.getElementById('game-container').appendChild(overlay);
}

function gameOver() {
    gameRunning = false;
    stopBackgroundMusic(); // Stop music on game over
    
    // Create game over overlay
    const overlay = document.createElement('div');
    overlay.id = 'gameover-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.97) 0%, rgba(220, 38, 38, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 200;
        padding: 40px;
        animation: fadeIn 0.6s ease-out;
    `;
    
    const title = document.createElement('h2');
    title.textContent = '💔 GAME OVER 💔';
    title.style.cssText = `
        font-family: 'Fredoka One', cursive;
        font-size: 72px;
        color: #fff;
        text-shadow: 4px 4px 0px rgba(0, 0, 0, 0.5);
        margin-bottom: 20px;
    `;
    
    const subtitle = document.createElement('h3');
    subtitle.textContent = 'You ran out of lives!';
    subtitle.style.cssText = `
        font-family: 'Nunito', sans-serif;
        font-size: 32px;
        font-weight: 900;
        color: #fff;
        margin-bottom: 30px;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    `;
    
    const stats = document.createElement('div');
    stats.innerHTML = `
        <p style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #fff; margin: 15px 0; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);">
            🎯 Final Score: ${score}
        </p>
        <p style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #fff; margin: 15px 0; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);">
            📊 Level Reached: ${level}
        </p>
        <p style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #fff; margin: 15px 0; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);">
            🍔 Total Burgers Hit: ${totalBurgersHit}
        </p>
    `;
    stats.style.cssText = `
        text-align: center;
        margin-bottom: 40px;
    `;
    
    const restartButton = document.createElement('button');
    restartButton.textContent = 'TRY AGAIN';
    restartButton.style.cssText = `
        font-family: 'Fredoka One', cursive;
        font-size: 36px;
        padding: 25px 60px;
        background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%);
        color: #fff;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        border: 5px solid #fff;
        transition: transform 0.2s;
    `;
    
    restartButton.onmouseover = () => {
        restartButton.style.transform = 'translateY(-5px) scale(1.05)';
    };
    restartButton.onmouseout = () => {
        restartButton.style.transform = 'translateY(0) scale(1)';
    };
    restartButton.onclick = () => {
        document.getElementById('game-container').removeChild(overlay);
        startGame();
    };
    
    overlay.appendChild(title);
    overlay.appendChild(subtitle);
    overlay.appendChild(stats);
    overlay.appendChild(restartButton);
    document.getElementById('game-container').appendChild(overlay);
}

function playPopSound() {
    // Use the coin sound from the existing game assets
    const sound = new Audio('https://play.rosebud.ai/assets/Retro PickUp Coin 07.wav?3Lvp');
    sound.volume = 0.3 * sfxVolume;
    sound.play().catch(() => {});
}

function playShootSound() {
    // Use different sound for soda vs normal burgers
    if (pepsiPowerActive) {
        // Higher pitched, bubbly sound for soda
        const sound = new Audio('https://play.rosebud.ai/assets/Retro PowerUP 09.wav?8JEB');
        sound.volume = 0.3 * sfxVolume;
        sound.playbackRate = 1.4; // Faster/higher pitch for soda
        sound.play().catch(() => {});
    } else {
        // Normal burger shooting sound
        const sound = new Audio('https://play.rosebud.ai/assets/Retro PowerUP 09.wav?8JEB');
        sound.volume = 0.2 * sfxVolume;
        sound.play().catch(() => {});
    }
}

function playMissSound() {
    // Use descending sound for missing a burger
    const sound = new Audio('https://play.rosebud.ai/assets/Retro Descending Short 20.wav?rsgb');
    sound.volume = 0.3 * sfxVolume;
    sound.play().catch(() => {});
}

function speakWord(word) {
    // Use Web Speech API to speak the word
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.rate = 0.8; // Slower for clarity
        utterance.pitch = 1.1; // Slightly higher pitch for children
        utterance.volume = 1.0;
        
        // Use a voice suitable for children if available
        const voices = window.speechSynthesis.getVoices();
        const childVoice = voices.find(voice => 
            voice.name.includes('Google US English') || 
            voice.name.includes('Microsoft Zira') ||
            voice.lang === 'en-US'
        );
        if (childVoice) {
            utterance.voice = childVoice;
        }
        
        window.speechSynthesis.speak(utterance);
    }
}

function startMenuMusic() {
    // Play background music for welcome, setup, and parent guide screens
    if (!isMusicMuted && !menuMusic) {
        menuMusic = new Audio('https://play.rosebud.ai/assets/EduStatuc-Burger-Bot-Invasion.mp3?BbGu');
        menuMusic.volume = 0.3;
        menuMusic.loop = true;
        menuMusic.play().catch(() => {});
    }
}

function stopMenuMusic() {
    if (menuMusic) {
        menuMusic.pause();
        menuMusic.currentTime = 0;
        menuMusic = null;
    }
}

function startBackgroundMusic() {
    // Only play music during Level 1, then stop so kids can focus
    if (!isMusicMuted && level === 1) {
        if (!backgroundMusic) {
            backgroundMusic = new Audio('https://play.rosebud.ai/assets/EduStatuc-Burger-Bot-Invasion.mp3?BbGu');
            backgroundMusic.volume = 0.25;
            backgroundMusic.loop = true;
            backgroundMusic.play().catch(() => {});
        }
    }
}

function stopBackgroundMusic() {
    if (backgroundMusic) {
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
        backgroundMusic = null;
    }
}

function toggleMusic() {
    isMusicMuted = !isMusicMuted;
    const musicBtn = document.getElementById('music-toggle-btn');
    
    if (isMusicMuted) {
        // Mute all music
        stopMenuMusic();
        stopBackgroundMusic();
        musicBtn.textContent = '🔇';
        musicBtn.classList.add('muted');
        musicBtn.title = 'Music Off - Click to Turn On';
    } else {
        // Unmute and restart appropriate music
        musicBtn.textContent = '🎵';
        musicBtn.classList.remove('muted');
        musicBtn.title = 'Music On - Click to Turn Off';
        
        // Restart music based on current context
        if (gameRunning && level === 1) {
            startBackgroundMusic();
        } else if (!gameRunning) {
            startMenuMusic();
        }
    }
}

function activatePowerUp(type) {
    activePowerUp = type;
    powerUpTimer = 300; // 5 seconds at 60fps
    
    // Play power-up sound
    const sound = new Audio('https://play.rosebud.ai/assets/Retro Magic Protection 01.wav?ErmH');
    sound.volume = 0.4 * sfxVolume;
    sound.play().catch(() => {});
    
    // Show notification
    const message = type === 'slowmo' ? 'SLOW MOTION!' : 'RAPID FIRE!';
    const popup = new WordPopup(GAME_WIDTH / 2, GAME_HEIGHT / 2, message, false);
    popup.targetScale = 0.8;
    popup.maxLifetime = 100;
    popup.color = type === 'slowmo' ? '#00D9FF' : '#FF6B00';
    wordPopups.push(popup);
}

function spawnPowerUp() {
    const types = ['slowmo', 'rapidfire'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    powerUps.push(new PowerUp(randomType));
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;
    
    // Clear and draw background
    drawBackground();
    
    // Draw the EduStatic Burgers restaurant
    if (base) {
        base.update();
        base.draw(ctx);
    }
    
    // Update player
    if (player) {
        player.update(mouseX, mouseY);
        
        // Apply rapid fire effect
        if (activePowerUp === 'rapidfire') {
            player.shootCooldown = Math.max(0, player.shootCooldown - 2); // Triple fire rate
        }
    }
    
    // Update bosses if active
    bossBurgers = bossBurgers.filter(boss => !boss.markedForDeletion);
    bossBurgers.forEach(boss => {
        boss.update();
    });
    
    // Check if all bosses are defeated
    if (inBossBattle && bossBurgers.length === 0) {
        endBossBattle();
    }
    
    // Update boss projectiles
    bossProjectiles = bossProjectiles.filter(proj => !proj.markedForDeletion);
    bossProjectiles.forEach(proj => {
        proj.update();
        
        // Check collision with player
        if (proj.checkPlayerCollision()) {
            proj.markedForDeletion = true;
            lives--;
            consecutiveHits = 0;
            deactivateBurgerFrenzy();
            playMissSound();
            updateUI();
            
            // Show hit message
            showMissedMessage(player.x + player.width / 2, player.y);
            
            // Create explosion effect
            for (let j = 0; j < 15; j++) {
                sparkles.push(new Sparkle(proj.x, proj.y));
            }
            
            // Check for game over
            if (lives <= 0) {
                gameOver();
            }
        }
    });
    
    // Update power-up timer
    if (powerUpTimer > 0) {
        powerUpTimer--;
        if (powerUpTimer <= 0) {
            activePowerUp = null;
        }
    }
    
    // Update Pepsi power timer
    if (pepsiPowerTimer > 0) {
        pepsiPowerTimer--;
        if (pepsiPowerTimer <= 0) {
            pepsiPowerActive = false;
        }
    }
    
    // Update Beef debuff timer
    if (beefDebuffTimer > 0) {
        beefDebuffTimer--;
        if (beefDebuffTimer <= 0) {
            beefDebuffActive = false;
        }
    }
    
    // Spawn power-ups randomly (every 10-15 seconds)
    if (!inBossBattle) {
        powerUpSpawnTimer++;
        if (powerUpSpawnTimer >= 600 + Math.random() * 300) { // 10-15 seconds
            spawnPowerUp();
            powerUpSpawnTimer = 0;
        }
    }
    
    // Spawn special items (Pepsi/Beef) randomly
    // More frequent during boss battle for Pepsi power-ups
    if (Math.random() < (inBossBattle ? 0.008 : 0.003)) {
        spawnSpecialItem();
    }
    
    // Update special items
    specialItems = specialItems.filter(item => !item.markedForDeletion);
    specialItems.forEach(item => {
        // Apply beef debuff speed boost
        if (beefDebuffActive) {
            item.speed *= 1.5; // Temporary speed boost
        }
        item.update();
    });
    
    // Spawn burgers with dynamic interval (not during boss battle)
    if (!inBossBattle) {
        spawnTimer++;
        if (spawnTimer >= getSpawnInterval()) {
            spawnBurger();
            spawnTimer = 0;
        }
    }
    
    // Update power-ups and check for auto-collection
    powerUps = powerUps.filter(p => !p.markedForDeletion);
    powerUps.forEach(powerUp => {
        powerUp.update();
        
        // Auto-collect power-ups near the player
        if (player && powerUp.isNearPlayer(mouseX, mouseY)) {
            activatePowerUp(powerUp.type);
            powerUp.markedForDeletion = true;
        }
    });
    
    // Update and draw burgers (with slow-mo and beef debuff effects)
    burgers = burgers.filter(burger => !burger.markedForDeletion);
    burgers.forEach(burger => {
        const originalSpeed = burger.speed;
        
        // Apply slow motion effect
        if (activePowerUp === 'slowmo') {
            burger.speed *= 0.3; // Slow down to 30% speed
        }
        
        // Apply beef debuff - FASTER burgers!
        if (beefDebuffActive) {
            burger.speed *= 2.0; // Double speed during beef debuff
        }
        
        burger.update();
        burger.speed = originalSpeed; // Restore original speed
        
        // Check if burger hits player
        if (player && player.checkBurgerCollision(burger)) {
            burger.markedForDeletion = true;
            lives--;
            consecutiveHits = 0;
            deactivateBurgerFrenzy(); // End frenzy when hit
            playMissSound();
            updateUI();
            
            // Show hit message
            showMissedMessage(player.x + player.width / 2, player.y);
            
            // Create explosion effect
            for (let j = 0; j < 15; j++) {
                sparkles.push(new Sparkle(burger.x + burger.size / 2, burger.y + burger.size / 2));
            }
            
            // Check for game over
            if (lives <= 0) {
                gameOver();
            }
        }
        
        burger.draw();
    });
    
    // Draw word labels with emojis on burgers
    burgers.forEach(burger => {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Emoji above the burger
        const emoji = getWordEmoji(burger.word);
        ctx.font = '48px Arial'; // Large emoji
        ctx.fillText(emoji, burger.x + burger.size / 2, burger.y - 35);
        
        // Word text below emoji (above burger)
        ctx.font = 'bold 32px "Fredoka One"';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        
        // Shadow for depth
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
        
        const wordText = burger.word.toUpperCase();
        ctx.strokeText(wordText, burger.x + burger.size / 2, burger.y + 10);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillText(wordText, burger.x + burger.size / 2, burger.y + 10);
        
        ctx.restore();
    });
    
    // Draw bosses if active
    bossBurgers.forEach(boss => {
        boss.draw();
        
        // Draw boss word label with emoji
        if (boss.word) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            // Emoji above the boss burger
            const emoji = getWordEmoji(boss.word);
            ctx.font = '64px Arial'; // Larger emoji for boss
            ctx.fillText(emoji, boss.x + boss.size / 2, boss.y - 50);
            
            // Word text
            ctx.font = 'bold 48px "Fredoka One"';
            ctx.fillStyle = '#fff';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 8;
            ctx.lineJoin = 'round';
            
            ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 4;
            ctx.shadowOffsetY = 4;
            
            const wordText = boss.word.toUpperCase();
            ctx.strokeText(wordText, boss.x + boss.size / 2, boss.y + 15);
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
            ctx.fillText(wordText, boss.x + boss.size / 2, boss.y + 15);
            
            ctx.restore();
        }
    });
    
    // Draw boss projectiles
    bossProjectiles.forEach(proj => {
        proj.draw();
    });
    
    // Update and draw projectiles
    projectiles = projectiles.filter(p => !p.markedForDeletion);
    projectiles.forEach(projectile => {
        projectile.update();
        projectile.draw();
    });
    
    // Handle collisions
    handleProjectileCollisions();
    
    // Draw player (on top of projectiles, below words)
    if (player) {
        player.draw();
    }
    
    // Update and draw sparkles (behind words)
    sparkles = sparkles.filter(sparkle => !sparkle.markedForDeletion);
    sparkles.forEach(sparkle => {
        sparkle.update();
        sparkle.draw();
    });
    
    // Spawn ambient frenzy particles during Burger Frenzy mode
    if (burgerFrenzyActive && Math.random() < 0.15) {
        // Spawn from random edges of screen
        const side = Math.floor(Math.random() * 4);
        let x, y;
        switch(side) {
            case 0: // top
                x = Math.random() * GAME_WIDTH;
                y = 0;
                break;
            case 1: // right
                x = GAME_WIDTH;
                y = Math.random() * GAME_HEIGHT;
                break;
            case 2: // bottom
                x = Math.random() * GAME_WIDTH;
                y = GAME_HEIGHT;
                break;
            case 3: // left
                x = 0;
                y = Math.random() * GAME_HEIGHT;
                break;
        }
        frenzyParticles.push(new FrenzyParticle(x, y));
    }
    
    // Update and draw frenzy particles
    frenzyParticles = frenzyParticles.filter(particle => !particle.markedForDeletion);
    frenzyParticles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    // Draw power-ups
    powerUps.forEach(powerUp => {
        powerUp.draw();
    });
    
    // Draw special items (Pepsi and Beef)
    specialItems.forEach(item => {
        item.draw();
    });
    
    // Update and draw word popups (on top)
    wordPopups = wordPopups.filter(popup => !popup.markedForDeletion);
    wordPopups.forEach(popup => {
        popup.update();
        popup.draw();
    });
    
    // Draw Burger Frenzy visual overlay
    if (burgerFrenzyActive) {
        ctx.save();
        // Pulsing orange/yellow tint
        const pulseIntensity = 0.1 + Math.sin(Date.now() * 0.01) * 0.05;
        ctx.fillStyle = `rgba(255, 217, 61, ${pulseIntensity})`;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Frenzy indicator text at top
        ctx.globalAlpha = 0.8 + Math.sin(Date.now() * 0.008) * 0.2;
        ctx.font = 'bold 48px "Fredoka One"';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFD93D';
        ctx.strokeStyle = '#FF6B00';
        ctx.lineWidth = 5;
        ctx.strokeText('🔥 BURGER FRENZY! 🔥', GAME_WIDTH / 2, 100);
        ctx.fillText('🔥 BURGER FRENZY! 🔥', GAME_WIDTH / 2, 100);
        
        ctx.font = 'bold 28px "Fredoka One"';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#FF6B00';
        ctx.lineWidth = 3;
        ctx.strokeText('2X POINTS!', GAME_WIDTH / 2, 140);
        ctx.fillText('2X POINTS!', GAME_WIDTH / 2, 140);
        
        ctx.restore();
    }
    
    // Draw active power-up indicator
    if (activePowerUp) {
        ctx.save();
        ctx.fillStyle = activePowerUp === 'slowmo' ? '#00D9FF' : '#FF6B00';
        ctx.globalAlpha = 0.8;
        ctx.font = '24px "Fredoka One"';
        ctx.textAlign = 'right';
        ctx.fillText(
            activePowerUp === 'slowmo' ? '🕐 SLOW-MO' : '⚡ RAPID FIRE',
            GAME_WIDTH - 30,
            GAME_HEIGHT - 30
        );
        // Timer bar
        const barWidth = 150;
        const barHeight = 10;
        const timePercent = powerUpTimer / 300;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(GAME_WIDTH - 30 - barWidth, GAME_HEIGHT - 20, barWidth, barHeight);
        ctx.fillStyle = activePowerUp === 'slowmo' ? '#00D9FF' : '#FF6B00';
        ctx.fillRect(GAME_WIDTH - 30 - barWidth, GAME_HEIGHT - 20, barWidth * timePercent, barHeight);
        ctx.restore();
    }
    
    // Draw Pepsi Power indicator
    if (pepsiPowerActive) {
        ctx.save();
        ctx.fillStyle = '#0055A4';
        ctx.globalAlpha = 0.9;
        ctx.font = 'bold 32px "Fredoka One"';
        ctx.textAlign = 'left';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.strokeText('🥤 SODA SHOOTING!', 30, 120);
        ctx.fillText('🥤 SODA SHOOTING!', 30, 120);
        
        // Timer bar
        const barWidth = 200;
        const barHeight = 12;
        const timePercent = pepsiPowerTimer / 300;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(30, 130, barWidth, barHeight);
        ctx.fillStyle = '#0055A4';
        ctx.fillRect(30, 130, barWidth * timePercent, barHeight);
        ctx.restore();
    }
    
    // Draw Beef Debuff warning
    if (beefDebuffActive) {
        ctx.save();
        // Pulsing red warning
        const pulseIntensity = 0.15 + Math.sin(Date.now() * 0.015) * 0.1;
        ctx.fillStyle = `rgba(255, 0, 0, ${pulseIntensity})`;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        // Warning text
        ctx.globalAlpha = 0.9 + Math.sin(Date.now() * 0.01) * 0.1;
        ctx.font = 'bold 42px "Fredoka One"';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FF0000';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 5;
        ctx.strokeText('🥩 BEEF CHAOS! 🥩', GAME_WIDTH / 2, 180);
        ctx.fillText('🥩 BEEF CHAOS! 🥩', GAME_WIDTH / 2, 180);
        
        ctx.font = 'bold 24px "Fredoka One"';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeText('FASTER BURGERS!', GAME_WIDTH / 2, 215);
        ctx.fillText('FASTER BURGERS!', GAME_WIDTH / 2, 215);
        
        // Timer bar
        const barWidth = 200;
        const barHeight = 12;
        const timePercent = beefDebuffTimer / 300;
        const barX = GAME_WIDTH / 2 - barWidth / 2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(barX, 225, barWidth, barHeight);
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(barX, 225, barWidth * timePercent, barHeight);
        
        ctx.restore();
    }
    
    requestAnimationFrame(gameLoop);
}

function updateUI() {
    scoreEl.textContent = score;
    levelEl.textContent = level;
    livesEl.textContent = lives;
    comboEl.textContent = consecutiveHits;
    
    // Update progress bar
    const required = getRequiredBurgers();
    const progress = Math.min((burstCount / required) * 100, 100);
    progressBar.style.width = progress + '%';
    progressText.textContent = `Burgers: ${burstCount}/${required}`;
    
    // Show/hide combo counter
    if (consecutiveHits >= 3) {
        comboContainer.style.display = 'flex';
        // Pulse animation on combo - highlight during frenzy
        if (burgerFrenzyActive) {
            comboEl.style.color = '#FFD93D';
            comboEl.style.transform = 'scale(1.2)';
            comboEl.style.textShadow = '0 0 10px #FF6B00, 0 0 20px #FFD93D';
            comboContainer.style.animation = 'frenzyPulse 0.6s ease-in-out infinite';
            comboContainer.style.borderColor = '#FFD93D';
        } else if (consecutiveHits >= 10) {
            comboEl.style.color = '#FFD93D';
            comboEl.style.transform = 'scale(1)';
            comboEl.style.textShadow = 'none';
            comboContainer.style.animation = 'none';
            comboContainer.style.borderColor = '#9D84B7';
        } else if (consecutiveHits >= 7) {
            comboEl.style.color = '#FF6B9D';
            comboEl.style.transform = 'scale(1)';
            comboEl.style.textShadow = 'none';
            comboContainer.style.animation = 'none';
            comboContainer.style.borderColor = '#9D84B7';
        } else {
            comboEl.style.color = '#9D84B7';
            comboEl.style.transform = 'scale(1)';
            comboEl.style.textShadow = 'none';
            comboContainer.style.animation = 'none';
            comboContainer.style.borderColor = '#9D84B7';
        }
    } else {
        comboContainer.style.display = 'none';
        comboContainer.style.animation = 'none';
    }
}

// Load player progress from localStorage
function loadPlayerProgress() {
    const saved = localStorage.getItem('cvc_player_progress');
    if (saved) {
        playerProgress = JSON.parse(saved);
    } else {
        playerProgress = {};
    }
}

// Save player progress to localStorage
function savePlayerProgress() {
    localStorage.setItem('cvc_player_progress', JSON.stringify(playerProgress));
}

// Update progress for a word (correct or incorrect)
function updateWordProgress(word, correct) {
    if (!playerProgress[word]) {
        playerProgress[word] = {
            attempts: 0,
            successes: 0,
            lastAttempt: Date.now(),
            mastered: false
        };
    }
    
    playerProgress[word].attempts++;
    if (correct) {
        playerProgress[word].successes++;
    }
    playerProgress[word].lastAttempt = Date.now();
    
    // Mark as mastered if 3+ successful hits with 80%+ accuracy
    const accuracy = playerProgress[word].successes / playerProgress[word].attempts;
    if (playerProgress[word].successes >= 3 && accuracy >= 0.8) {
        playerProgress[word].mastered = true;
    }
    
    savePlayerProgress();
}

// Get word explanation based on the word
function getWordExplanation(word) {
    // Find which level this word belongs to
    for (let lvl = 1; lvl <= 5; lvl++) {
        if (WORD_BANKS[lvl].includes(word)) {
            const lesson = LEVEL_LESSONS[lvl];
            // Try to find specific example, or return general tip
            const example = lesson.examples.find(ex => ex.word === word);
            if (example) {
                return example.explanation;
            }
            // General explanation based on level
            return lesson.tip;
        }
    }
    return "Keep practicing! Sound out each letter.";
}

// Show learning mode tutorial before level
function showLearningMode() {
    gameRunning = false;
    learningModeActive = true;
    
    const lesson = LEVEL_LESSONS[level];
    currentLevelWords = [...WORD_BANKS[level]];
    
    const overlay = document.createElement('div');
    overlay.id = 'learning-mode-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(157, 132, 183, 0.97) 0%, rgba(255, 107, 157, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 200;
        padding: 40px;
        overflow-y: auto;
        animation: fadeIn 0.6s ease-out;
    `;
    
    overlay.innerHTML = `
        <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 900px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); border: 8px solid #FFD93D;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #9D84B7; margin: 0 0 10px 0;">
                    📚 Level ${level}: ${lesson.title}
                </h1>
                <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 15px 0; line-height: 1.6;">
                    ${lesson.description}
                </p>
            </div>
            
            <div style="background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%); padding: 30px; border-radius: 20px; margin: 30px 0;">
                <h3 style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #fff; margin: 0 0 20px 0; text-align: center;">
                    Let's Learn Together! 🎓
                </h3>
                ${lesson.examples.map((ex, index) => `
                    <div class="example-word-card" data-word="${ex.word}" style="background: rgba(255, 255, 255, 0.95); padding: 20px; border-radius: 15px; margin: 15px 0; border-left: 5px solid #9D84B7; cursor: pointer; transition: all 0.3s; position: relative;">
                        <div style="position: absolute; top: 10px; right: 15px; font-size: 24px; opacity: 0.7;">🔊</div>
                        <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
                            <div style="flex: 0 0 auto; text-align: center;">
                                <div style="font-size: 64px; margin-bottom: 10px;">${getWordEmoji(ex.word)}</div>
                                <span style="font-family: 'Fredoka One', cursive; font-size: 36px; color: #FF6B9D;">
                                    ${ex.word.toUpperCase()}
                                </span>
                            </div>
                            <div style="flex: 1; min-width: 200px;">
                                <div style="font-family: 'Nunito', sans-serif; font-size: 20px; color: #9D84B7; font-weight: 700; margin-bottom: 8px;">
                                    🔊 Sounds: ${ex.sounds}
                                </div>
                                <div style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #555; line-height: 1.5;">
                                    ${ex.explanation}
                                </div>
                            </div>
                        </div>
                        <div style="text-align: center; margin-top: 10px; font-family: 'Nunito', sans-serif; font-size: 14px; color: #9D84B7; font-style: italic;">
                            Click to hear this word! 👆
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="background: rgba(74, 222, 128, 0.2); padding: 25px; border-radius: 15px; border: 3px dashed #4ADE80; margin: 30px 0;">
                <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #4ADE80; margin: 0; text-align: center;">
                    💡 Pro Tip: ${lesson.tip}
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <button id="start-level-btn" style="
                    font-family: 'Fredoka One', cursive;
                    font-size: 32px;
                    padding: 20px 50px;
                    background: linear-gradient(135deg, #4ADE80 0%, #22C55E 100%);
                    color: #fff;
                    border: none;
                    border-radius: 50px;
                    cursor: pointer;
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                    border: 5px solid #fff;
                    transition: transform 0.2s;
                ">
                    START LEVEL ${level}! 🚀
                </button>
            </div>
            
            <div style="text-align: center; margin-top: 20px; display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                <button id="view-progress-btn" style="
                    font-family: 'Nunito', sans-serif;
                    font-size: 18px;
                    padding: 15px 30px;
                    background: transparent;
                    color: #9D84B7;
                    border: 3px solid #9D84B7;
                    border-radius: 30px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-weight: 700;
                ">
                    📊 View My Progress
                </button>
                <button id="view-parent-guide-btn" style="
                    font-family: 'Nunito', sans-serif;
                    font-size: 18px;
                    padding: 15px 30px;
                    background: transparent;
                    color: #4ADE80;
                    border: 3px solid #4ADE80;
                    border-radius: 30px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-weight: 700;
                ">
                    👨‍👩‍👧‍👦 Parent Guide
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(overlay);
    
    // Add event listeners
    document.getElementById('start-level-btn').addEventListener('click', () => {
        document.getElementById('game-container').removeChild(overlay);
        learningModeActive = false;
        gameRunning = true;
        
        // Stop menu music and start game music (only for level 1)
        stopMenuMusic();
        startBackgroundMusic();
        
        // Ensure player name is displayed when gameplay starts - FORCE UPDATE
        const nameElement = document.getElementById('player-name-text');
        if (nameElement) {
            nameElement.textContent = playerName;
            nameElement.style.display = 'inline';
        }
        
        // Also update via playerNameText reference
        if (playerNameText) {
            playerNameText.textContent = playerName;
        }
        
        // Force the parent badge to show
        const nameBadge = document.getElementById('player-name-display');
        if (nameBadge) {
            nameBadge.style.display = 'block';
            nameBadge.style.visibility = 'visible';
            nameBadge.style.opacity = '1';
        }
        
        console.log('Game started - Player name:', playerName); // Debug log
        
        updateUI();
        gameLoop();
    });
    
    document.getElementById('start-level-btn').addEventListener('mouseover', (e) => {
        e.target.style.transform = 'translateY(-5px) scale(1.05)';
    });
    
    document.getElementById('start-level-btn').addEventListener('mouseout', (e) => {
        e.target.style.transform = 'translateY(0) scale(1)';
    });
    
    document.getElementById('view-progress-btn').addEventListener('click', () => {
        showProgressTracker();
    });
    
    document.getElementById('view-progress-btn').addEventListener('mouseover', (e) => {
        e.target.style.background = '#9D84B7';
        e.target.style.color = '#fff';
    });
    
    document.getElementById('view-progress-btn').addEventListener('mouseout', (e) => {
        e.target.style.background = 'transparent';
        e.target.style.color = '#9D84B7';
    });
    
    document.getElementById('view-parent-guide-btn').addEventListener('click', () => {
        showParentGuide(false);
    });
    
    document.getElementById('view-parent-guide-btn').addEventListener('mouseover', (e) => {
        e.target.style.background = '#4ADE80';
        e.target.style.color = '#fff';
    });
    
    document.getElementById('view-parent-guide-btn').addEventListener('mouseout', (e) => {
        e.target.style.background = 'transparent';
        e.target.style.color = '#4ADE80';
    });
    
    // Add click listeners to example word cards to speak them
    const wordCards = document.querySelectorAll('.example-word-card');
    wordCards.forEach(card => {
        card.addEventListener('click', () => {
            const word = card.getAttribute('data-word');
            speakWord(word);
            playPopSound();
            
            // Visual feedback
            card.style.transform = 'scale(1.05)';
            card.style.boxShadow = '0 8px 25px rgba(157, 132, 183, 0.4)';
            setTimeout(() => {
                card.style.transform = 'scale(1)';
                card.style.boxShadow = 'none';
            }, 300);
        });
        
        card.addEventListener('mouseover', () => {
            card.style.transform = 'translateY(-3px)';
            card.style.boxShadow = '0 5px 15px rgba(157, 132, 183, 0.3)';
        });
        
        card.addEventListener('mouseout', () => {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = 'none';
        });
    });
}

// Show progress tracker overlay
function showProgressTracker() {
    const progressOverlay = document.createElement('div');
    progressOverlay.id = 'progress-tracker-overlay';
    progressOverlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 300;
        padding: 40px;
        overflow-y: auto;
    `;
    
    // Calculate statistics
    const allWords = [];
    for (let lvl = 1; lvl <= 5; lvl++) {
        allWords.push(...WORD_BANKS[lvl]);
    }
    
    const masteredWords = allWords.filter(word => playerProgress[word]?.mastered);
    const practicedWords = allWords.filter(word => playerProgress[word] && !playerProgress[word].mastered);
    const newWords = allWords.filter(word => !playerProgress[word]);
    
    const totalAccuracy = allWords.reduce((acc, word) => {
        if (playerProgress[word] && playerProgress[word].attempts > 0) {
            return acc + (playerProgress[word].successes / playerProgress[word].attempts);
        }
        return acc;
    }, 0) / Math.max(1, allWords.filter(w => playerProgress[w]).length);
    
    progressOverlay.innerHTML = `
        <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 1000px; width: 100%; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6); border: 8px solid #9D84B7; max-height: 90vh; overflow-y: auto;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #9D84B7; margin: 0 0 10px 0;">
                    📊 ${playerName}'s Learning Progress
                </h1>
                <p style="font-family: 'Nunito', sans-serif; font-size: 20px; color: #555;">
                    Track your reading journey!
                </p>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px 0;">
                <div style="background: linear-gradient(135deg, #4ADE80 0%, #22C55E 100%); padding: 25px; border-radius: 20px; text-align: center; color: #fff; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                    <div style="font-family: 'Fredoka One', cursive; font-size: 48px; margin-bottom: 10px;">
                        ${masteredWords.length}
                    </div>
                    <div style="font-family: 'Nunito', sans-serif; font-size: 18px; font-weight: 700;">
                        ⭐ Words Mastered
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%); padding: 25px; border-radius: 20px; text-align: center; color: #fff; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                    <div style="font-family: 'Fredoka One', cursive; font-size: 48px; margin-bottom: 10px;">
                        ${practicedWords.length}
                    </div>
                    <div style="font-family: 'Nunito', sans-serif; font-size: 18px; font-weight: 700;">
                        📝 Practicing
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%); padding: 25px; border-radius: 20px; text-align: center; color: #fff; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                    <div style="font-family: 'Fredoka One', cursive; font-size: 48px; margin-bottom: 10px;">
                        ${Math.round(totalAccuracy * 100)}%
                    </div>
                    <div style="font-family: 'Nunito', sans-serif; font-size: 18px; font-weight: 700;">
                        🎯 Accuracy
                    </div>
                </div>
            </div>
            
            <div style="margin: 30px 0;">
                <h3 style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #9D84B7; margin-bottom: 20px;">
                    Words by Level
                </h3>
                ${[1, 2, 3, 4, 5].map(lvl => {
                    const levelWords = WORD_BANKS[lvl];
                    const levelMastered = levelWords.filter(w => playerProgress[w]?.mastered).length;
                    const levelProgress = (levelMastered / levelWords.length) * 100;
                    
                    return `
                        <div style="margin-bottom: 25px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                                <span style="font-family: 'Nunito', sans-serif; font-size: 20px; font-weight: 700; color: #555;">
                                    Level ${lvl}: ${LEVEL_LESSONS[lvl].title}
                                </span>
                                <span style="font-family: 'Fredoka One', cursive; font-size: 18px; color: #9D84B7;">
                                    ${levelMastered}/${levelWords.length}
                                </span>
                            </div>
                            <div style="background: #E5E7EB; height: 20px; border-radius: 10px; overflow: hidden;">
                                <div style="background: linear-gradient(90deg, #4ADE80, #22C55E); height: 100%; width: ${levelProgress}%; transition: width 0.5s;"></div>
                            </div>
                            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 15px;">
                                ${levelWords.slice(0, 10).map(word => {
                                    const wordData = playerProgress[word];
                                    let bgColor = '#E5E7EB';
                                    let textColor = '#999';
                                    let emoji = '📝';
                                    
                                    if (wordData?.mastered) {
                                        bgColor = '#4ADE80';
                                        textColor = '#fff';
                                        emoji = '⭐';
                                    } else if (wordData) {
                                        bgColor = '#FFD93D';
                                        textColor = '#fff';
                                        emoji = '📚';
                                    }
                                    
                                    return `
                                        <span style="
                                            background: ${bgColor};
                                            color: ${textColor};
                                            padding: 8px 15px;
                                            border-radius: 15px;
                                            font-family: 'Nunito', sans-serif;
                                            font-size: 16px;
                                            font-weight: 700;
                                            display: inline-flex;
                                            align-items: center;
                                            gap: 5px;
                                        ">
                                            <span style="font-size: 20px;">${getWordEmoji(word)}</span>
                                            ${emoji} ${word}
                                        </span>
                                    `;
                                }).join('')}
                                ${levelWords.length > 10 ? `<span style="font-family: 'Nunito', sans-serif; color: #999; padding: 8px;">...and ${levelWords.length - 10} more</span>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <button id="close-progress-btn" style="
                    font-family: 'Fredoka One', cursive;
                    font-size: 24px;
                    padding: 15px 40px;
                    background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
                    color: #fff;
                    border: none;
                    border-radius: 50px;
                    cursor: pointer;
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                    border: 5px solid #fff;
                    transition: transform 0.2s;
                ">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(progressOverlay);
    
    document.getElementById('close-progress-btn').addEventListener('click', () => {
        document.getElementById('game-container').removeChild(progressOverlay);
    });
    
    document.getElementById('close-progress-btn').addEventListener('mouseover', (e) => {
        e.target.style.transform = 'translateY(-3px) scale(1.05)';
    });
    
    document.getElementById('close-progress-btn').addEventListener('mouseout', (e) => {
        e.target.style.transform = 'translateY(0) scale(1)';
    });
}

// Mini-game: Word Matching
function showMiniGame() {
    gameRunning = false;
    
    // Choose mini-game type based on level
    const miniGameTypes = ['matching', 'sound', 'spell', 'sort'];
    const gameType = miniGameTypes[(level - 1) % miniGameTypes.length];
    
    if (gameType === 'matching') {
        showWordMatchingGame();
    } else if (gameType === 'sound') {
        showSoundMatchingGame();
    } else if (gameType === 'spell') {
        showSpellingGame();
    } else {
        showWordSortingGame();
    }
}

// Mini-game 1: Word Matching (match word to picture/definition)
function showWordMatchingGame() {
    const previousLevel = level - 1;
    const words = WORD_BANKS[previousLevel].slice(0, 6);
    let matchedPairs = 0;
    let selectedCard = null;
    
    const overlay = document.createElement('div');
    overlay.id = 'minigame-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(255, 217, 61, 0.97) 0%, rgba(255, 107, 157, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 250;
        padding: 40px;
        overflow-y: auto;
        animation: fadeIn 0.6s ease-out;
    `;
    
    // Create word pairs (word and its sounds)
    const pairs = words.map(word => ({
        word: word,
        sound: word.split('').join('-')
    }));
    
    // Shuffle cards
    const cards = [];
    pairs.forEach(pair => {
        cards.push({ type: 'word', value: pair.word, matched: false });
        cards.push({ type: 'sound', value: pair.sound, matched: false });
    });
    cards.sort(() => Math.random() - 0.5);
    
    overlay.innerHTML = `
        <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 1100px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); border: 8px solid #FFD93D;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #FF6B9D; margin: 0 0 10px 0;">
                    🎯 Bonus Challenge: Match the Words!
                </h1>
                <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 15px 0;">
                    Match each word with its sounds
                </p>
                <div style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #9D84B7; margin-top: 15px;">
                    Matched: <span id="match-count">0</span>/${pairs.length}
                </div>
            </div>
            
            <div id="cards-container" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 30px 0;">
                ${cards.map((card, index) => `
                    <div class="match-card" data-index="${index}" style="
                        background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
                        padding: 25px;
                        border-radius: 15px;
                        text-align: center;
                        cursor: pointer;
                        transition: all 0.3s;
                        border: 4px solid transparent;
                        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                        min-height: 100px;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                    ">
                        ${card.type === 'word' ? `<div style="font-size: 36px;">${getWordEmoji(card.value)}</div>` : ''}
                        <span style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #fff;">
                            ${card.type === 'word' ? card.value.toUpperCase() : card.value}
                        </span>
                    </div>
                `).join('')}
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <button id="skip-minigame-btn" style="
                    font-family: 'Nunito', sans-serif;
                    font-size: 18px;
                    padding: 15px 35px;
                    background: rgba(157, 132, 183, 0.2);
                    color: #9D84B7;
                    border: 3px solid #9D84B7;
                    border-radius: 30px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-weight: 700;
                ">
                    Skip Mini-Game →
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(overlay);
    
    // Add card click handlers
    const cardElements = overlay.querySelectorAll('.match-card');
    cardElements.forEach((cardEl, index) => {
        cardEl.addEventListener('click', () => {
            if (cards[index].matched) return;
            
            if (!selectedCard) {
                // First card selected
                selectedCard = { index, card: cards[index], element: cardEl };
                cardEl.style.border = '4px solid #FFD93D';
                cardEl.style.transform = 'scale(1.05)';
            } else if (selectedCard.index === index) {
                // Deselect same card
                selectedCard.element.style.border = '4px solid transparent';
                selectedCard.element.style.transform = 'scale(1)';
                selectedCard = null;
            } else {
                // Second card selected - check match
                const firstCard = selectedCard.card;
                const secondCard = cards[index];
                
                if ((firstCard.type === 'word' && secondCard.type === 'sound' && firstCard.value === secondCard.value.replace(/-/g, '')) ||
                    (firstCard.type === 'sound' && secondCard.type === 'word' && firstCard.value.replace(/-/g, '') === secondCard.value)) {
                    // Match!
                    playPopSound();
                    firstCard.matched = true;
                    secondCard.matched = true;
                    selectedCard.element.style.background = 'linear-gradient(135deg, #4ADE80 0%, #22C55E 100%)';
                    cardEl.style.background = 'linear-gradient(135deg, #4ADE80 0%, #22C55E 100%)';
                    selectedCard.element.style.border = '4px solid #4ADE80';
                    cardEl.style.border = '4px solid #4ADE80';
                    selectedCard.element.style.transform = 'scale(1)';
                    matchedPairs++;
                    document.getElementById('match-count').textContent = matchedPairs;
                    
                    // Speak the word
                    speakWord(firstCard.type === 'word' ? firstCard.value : secondCard.value);
                    
                    if (matchedPairs === pairs.length) {
                        setTimeout(() => {
                            completeMiniGame();
                        }, 1000);
                    }
                } else {
                    // No match
                    playMissSound();
                    cardEl.style.border = '4px solid #FF6B9D';
                    setTimeout(() => {
                        selectedCard.element.style.border = '4px solid transparent';
                        selectedCard.element.style.transform = 'scale(1)';
                        cardEl.style.border = '4px solid transparent';
                    }, 500);
                }
                selectedCard = null;
            }
        });
        
        cardEl.addEventListener('mouseenter', () => {
            if (!cards[index].matched) {
                cardEl.style.transform = 'scale(1.05)';
            }
        });
        
        cardEl.addEventListener('mouseleave', () => {
            if (!cards[index].matched && (!selectedCard || selectedCard.index !== index)) {
                cardEl.style.transform = 'scale(1)';
            }
        });
    });
    
    document.getElementById('skip-minigame-btn').addEventListener('click', () => {
        completeMiniGame();
    });
}

// Mini-game 2: Sound Matching (click the word that starts with a certain sound)
function showSoundMatchingGame() {
    const previousLevel = level - 1;
    const allWords = WORD_BANKS[previousLevel];
    let currentRound = 0;
    let correctAnswers = 0;
    const totalRounds = 5;
    
    function startRound() {
        // Pick a random target sound
        const targetWord = allWords[Math.floor(Math.random() * allWords.length)];
        const targetSound = targetWord[0].toUpperCase();
        
        // Get words with same starting sound and different
        const sameSound = allWords.filter(w => w[0].toUpperCase() === targetSound);
        const diffSound = allWords.filter(w => w[0].toUpperCase() !== targetSound);
        
        // Create options
        const options = [
            sameSound[Math.floor(Math.random() * sameSound.length)],
            diffSound[Math.floor(Math.random() * diffSound.length)],
            diffSound[Math.floor(Math.random() * diffSound.length)]
        ].sort(() => Math.random() - 0.5);
        
        const overlay = document.getElementById('minigame-overlay');
        if (!overlay) return;
        
        overlay.innerHTML = `
            <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 900px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); border: 8px solid #9D84B7;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #9D84B7; margin: 0 0 10px 0;">
                        🔊 Bonus Challenge: Find the Sound!
                    </h1>
                    <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 15px 0;">
                        Round ${currentRound + 1} of ${totalRounds}
                    </p>
                    <div style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #4ADE80; margin-top: 15px;">
                        Correct: ${correctAnswers}
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%); padding: 40px; border-radius: 20px; margin: 30px 0; text-align: center;">
                    <p style="font-family: 'Nunito', sans-serif; font-size: 24px; color: #fff; margin: 0 0 15px 0; font-weight: 700;">
                        Which word starts with the sound:
                    </p>
                    <div style="font-family: 'Fredoka One', cursive; font-size: 72px; color: #fff; margin: 20px 0;">
                        ${targetSound}
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px 0;">
                    ${options.map(word => `
                        <button class="sound-option" data-word="${word}" data-correct="${word[0].toUpperCase() === targetSound}" style="
                            font-family: 'Fredoka One', cursive;
                            font-size: 36px;
                            padding: 30px;
                            background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
                            color: #fff;
                            border: none;
                            border-radius: 20px;
                            cursor: pointer;
                            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                            border: 5px solid #fff;
                            transition: transform 0.2s;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            gap: 10px;
                        ">
                            <div style="font-size: 48px;">${getWordEmoji(word)}</div>
                            ${word.toUpperCase()}
                        </button>
                    `).join('')}
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <button id="skip-minigame-btn" style="
                        font-family: 'Nunito', sans-serif;
                        font-size: 18px;
                        padding: 15px 35px;
                        background: rgba(157, 132, 183, 0.2);
                        color: #9D84B7;
                        border: 3px solid #9D84B7;
                        border-radius: 30px;
                        cursor: pointer;
                        transition: all 0.2s;
                        font-weight: 700;
                    ">
                        Skip Mini-Game →
                    </button>
                </div>
            </div>
        `;
        
        // Add click handlers
        overlay.querySelectorAll('.sound-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const word = btn.getAttribute('data-word');
                const isCorrect = btn.getAttribute('data-correct') === 'true';
                
                if (isCorrect) {
                    playPopSound();
                    speakWord(word);
                    btn.style.background = 'linear-gradient(135deg, #4ADE80 0%, #22C55E 100%)';
                    correctAnswers++;
                    currentRound++;
                    
                    setTimeout(() => {
                        if (currentRound < totalRounds) {
                            startRound();
                        } else {
                            completeMiniGame();
                        }
                    }, 1000);
                } else {
                    playMissSound();
                    btn.style.background = 'linear-gradient(135deg, #FF6B9D 0%, #DC2626 100%)';
                    btn.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        btn.style.transform = 'scale(1)';
                    }, 200);
                }
            });
            
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'translateY(-5px) scale(1.05)';
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translateY(0) scale(1)';
            });
        });
        
        document.getElementById('skip-minigame-btn').addEventListener('click', () => {
            completeMiniGame();
        });
    }
    
    const overlay = document.createElement('div');
    overlay.id = 'minigame-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(157, 132, 183, 0.97) 0%, rgba(124, 108, 161, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 250;
        padding: 40px;
        overflow-y: auto;
        animation: fadeIn 0.6s ease-out;
    `;
    
    document.getElementById('game-container').appendChild(overlay);
    startRound();
}

// Mini-game 3: Spelling Challenge (arrange letters to spell the word)
function showSpellingGame() {
    const previousLevel = level - 1;
    const words = WORD_BANKS[previousLevel].slice(0, 3);
    let currentWordIndex = 0;
    let correctCount = 0;
    
    function startSpelling() {
        const word = words[currentWordIndex];
        const letters = word.split('').sort(() => Math.random() - 0.5);
        let selectedLetters = [];
        
        const overlay = document.getElementById('minigame-overlay');
        if (!overlay) return;
        
        overlay.innerHTML = `
            <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 900px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); border: 8px solid #4ADE80;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #4ADE80; margin: 0 0 10px 0;">
                        ✏️ Bonus Challenge: Spell the Word!
                    </h1>
                    <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 15px 0;">
                        Word ${currentWordIndex + 1} of ${words.length}
                    </p>
                </div>
                
                <div style="background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%); padding: 30px; border-radius: 20px; margin: 30px 0;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <div style="font-size: 80px; margin-bottom: 10px;">${getWordEmoji(word)}</div>
                        <p style="font-family: 'Nunito', sans-serif; font-size: 20px; color: #fff; margin: 0; font-weight: 700;">
                            Arrange the letters to spell this word!
                        </p>
                    </div>
                    <div id="answer-area" style="
                        display: flex;
                        gap: 15px;
                        justify-content: center;
                        min-height: 100px;
                        align-items: center;
                        flex-wrap: wrap;
                    ">
                        ${Array(word.length).fill(0).map((_, i) => `
                            <div class="letter-slot" data-index="${i}" style="
                                width: 80px;
                                height: 80px;
                                background: rgba(255, 255, 255, 0.3);
                                border: 4px dashed #fff;
                                border-radius: 15px;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                font-family: 'Fredoka One', cursive;
                                font-size: 48px;
                                color: #fff;
                            "></div>
                        `).join('')}
                    </div>
                </div>
                
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap; margin: 30px 0;">
                    ${letters.map((letter, i) => `
                        <button class="letter-btn" data-letter="${letter}" data-index="${i}" style="
                            font-family: 'Fredoka One', cursive;
                            font-size: 48px;
                            width: 80px;
                            height: 80px;
                            background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
                            color: #fff;
                            border: none;
                            border-radius: 15px;
                            cursor: pointer;
                            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
                            border: 5px solid #fff;
                            transition: all 0.2s;
                        ">
                            ${letter.toUpperCase()}
                        </button>
                    `).join('')}
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <button id="check-spelling-btn" style="
                        font-family: 'Fredoka One', cursive;
                        font-size: 24px;
                        padding: 15px 40px;
                        background: linear-gradient(135deg, #4ADE80 0%, #22C55E 100%);
                        color: #fff;
                        border: none;
                        border-radius: 50px;
                        cursor: pointer;
                        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                        border: 5px solid #fff;
                        transition: transform 0.2s;
                        margin-right: 15px;
                    ">
                        Check Answer
                    </button>
                    <button id="skip-minigame-btn" style="
                        font-family: 'Nunito', sans-serif;
                        font-size: 18px;
                        padding: 15px 35px;
                        background: rgba(157, 132, 183, 0.2);
                        color: #9D84B7;
                        border: 3px solid #9D84B7;
                        border-radius: 30px;
                        cursor: pointer;
                        transition: all 0.2s;
                        font-weight: 700;
                    ">
                        Skip Mini-Game →
                    </button>
                </div>
            </div>
        `;
        
        // Letter button handlers
        overlay.querySelectorAll('.letter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const letter = btn.getAttribute('data-letter');
                const slots = overlay.querySelectorAll('.letter-slot');
                
                // Find first empty slot
                for (let slot of slots) {
                    if (!slot.textContent) {
                        slot.textContent = letter.toUpperCase();
                        slot.setAttribute('data-letter', letter);
                        btn.style.display = 'none';
                        selectedLetters.push(letter);
                        break;
                    }
                }
            });
            
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'scale(1.1)';
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'scale(1)';
            });
        });
        
        // Slot click to remove letter
        overlay.querySelectorAll('.letter-slot').forEach(slot => {
            slot.addEventListener('click', () => {
                const letter = slot.getAttribute('data-letter');
                if (letter) {
                    slot.textContent = '';
                    slot.removeAttribute('data-letter');
                    // Show button again
                    const btn = overlay.querySelector(`.letter-btn[data-letter="${letter}"][style*="display: none"]`);
                    if (btn) btn.style.display = 'block';
                    selectedLetters = selectedLetters.filter(l => l !== letter);
                }
            });
        });
        
        // Check answer
        document.getElementById('check-spelling-btn').addEventListener('click', () => {
            const answer = Array.from(overlay.querySelectorAll('.letter-slot'))
                .map(slot => slot.getAttribute('data-letter') || '')
                .join('');
            
            if (answer.toLowerCase() === word) {
                playPopSound();
                speakWord(word);
                correctCount++;
                currentWordIndex++;
                
                // Show success feedback
                overlay.querySelectorAll('.letter-slot').forEach(slot => {
                    slot.style.background = 'rgba(74, 222, 128, 0.5)';
                    slot.style.borderColor = '#4ADE80';
                });
                
                setTimeout(() => {
                    if (currentWordIndex < words.length) {
                        startSpelling();
                    } else {
                        completeMiniGame();
                    }
                }, 1500);
            } else {
                playMissSound();
                overlay.querySelectorAll('.letter-slot').forEach(slot => {
                    if (slot.textContent) {
                        slot.style.background = 'rgba(255, 107, 157, 0.5)';
                        slot.style.borderColor = '#FF6B9D';
                    }
                });
                
                setTimeout(() => {
                    overlay.querySelectorAll('.letter-slot').forEach(slot => {
                        slot.style.background = 'rgba(255, 255, 255, 0.3)';
                        slot.style.borderColor = '#fff';
                    });
                }, 500);
            }
        });
        
        document.getElementById('skip-minigame-btn').addEventListener('click', () => {
            completeMiniGame();
        });
    }
    
    const overlay = document.createElement('div');
    overlay.id = 'minigame-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(74, 222, 128, 0.97) 0%, rgba(34, 197, 94, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 250;
        padding: 40px;
        overflow-y: auto;
        animation: fadeIn 0.6s ease-out;
    `;
    
    document.getElementById('game-container').appendChild(overlay);
    startSpelling();
}

// Mini-game 4: Word Sorting (sort words by vowel sound)
function showWordSortingGame() {
    const previousLevel = level - 1;
    const allWords = WORD_BANKS[previousLevel];
    
    // Group by middle vowel
    const vowelGroups = { a: [], e: [], i: [], o: [], u: [] };
    allWords.forEach(word => {
        const middleVowel = word[Math.floor(word.length / 2)].toLowerCase();
        if (vowelGroups[middleVowel]) {
            vowelGroups[middleVowel].push(word);
        }
    });
    
    // Pick two vowels with enough words
    const availableVowels = Object.keys(vowelGroups).filter(v => vowelGroups[v].length >= 3);
    const targetVowel1 = availableVowels[0];
    const targetVowel2 = availableVowels[1];
    
    const wordsToSort = [
        ...vowelGroups[targetVowel1].slice(0, 3),
        ...vowelGroups[targetVowel2].slice(0, 3)
    ].sort(() => Math.random() - 0.5);
    
    let sorted = { [targetVowel1]: [], [targetVowel2]: [] };
    
    const overlay = document.createElement('div');
    overlay.id = 'minigame-overlay';
    overlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(255, 107, 157, 0.97) 0%, rgba(220, 38, 38, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 250;
        padding: 40px;
        overflow-y: auto;
        animation: fadeIn 0.6s ease-out;
    `;
    
    function render() {
        overlay.innerHTML = `
            <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 1100px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); border: 8px solid #FF6B9D;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #FF6B9D; margin: 0 0 10px 0;">
                        📦 Bonus Challenge: Sort the Words!
                    </h1>
                    <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 15px 0;">
                        Drag words to the correct vowel sound bucket
                    </p>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 30px 0;">
                    <div class="vowel-bucket" data-vowel="${targetVowel1}" style="
                        background: linear-gradient(135deg, #FFD93D 0%, #FFA500 100%);
                        padding: 30px;
                        border-radius: 20px;
                        min-height: 250px;
                        border: 5px solid #fff;
                        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                    ">
                        <h3 style="font-family: 'Fredoka One', cursive; font-size: 36px; color: #fff; text-align: center; margin: 0 0 20px 0;">
                            Vowel: ${targetVowel1.toUpperCase()}
                        </h3>
                        <div class="bucket-words" style="display: flex; flex-direction: column; gap: 10px;">
                            ${sorted[targetVowel1].map(word => `
                                <div class="sorted-word" style="
                                    background: rgba(255, 255, 255, 0.9);
                                    padding: 15px;
                                    border-radius: 10px;
                                    font-family: 'Fredoka One', cursive;
                                    font-size: 24px;
                                    color: #555;
                                    text-align: center;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    gap: 10px;
                                ">
                                    <span style="font-size: 28px;">${getWordEmoji(word)}</span>
                                    ${word.toUpperCase()}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="vowel-bucket" data-vowel="${targetVowel2}" style="
                        background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
                        padding: 30px;
                        border-radius: 20px;
                        min-height: 250px;
                        border: 5px solid #fff;
                        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                    ">
                        <h3 style="font-family: 'Fredoka One', cursive; font-size: 36px; color: #fff; text-align: center; margin: 0 0 20px 0;">
                            Vowel: ${targetVowel2.toUpperCase()}
                        </h3>
                        <div class="bucket-words" style="display: flex; flex-direction: column; gap: 10px;">
                            ${sorted[targetVowel2].map(word => `
                                <div class="sorted-word" style="
                                    background: rgba(255, 255, 255, 0.9);
                                    padding: 15px;
                                    border-radius: 10px;
                                    font-family: 'Fredoka One', cursive;
                                    font-size: 24px;
                                    color: #555;
                                    text-align: center;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    gap: 10px;
                                ">
                                    <span style="font-size: 28px;">${getWordEmoji(word)}</span>
                                    ${word.toUpperCase()}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap; margin: 30px 0;">
                    ${wordsToSort.map(word => `
                        <button class="sort-word-btn" data-word="${word}" style="
                            font-family: 'Fredoka One', cursive;
                            font-size: 28px;
                            padding: 20px 35px;
                            background: linear-gradient(135deg, #4ADE80 0%, #22C55E 100%);
                            color: #fff;
                            border: none;
                            border-radius: 15px;
                            cursor: pointer;
                            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
                            border: 5px solid #fff;
                            transition: all 0.2s;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            gap: 8px;
                        ">
                            <div style="font-size: 36px;">${getWordEmoji(word)}</div>
                            ${word.toUpperCase()}
                        </button>
                    `).join('')}
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <button id="skip-minigame-btn" style="
                        font-family: 'Nunito', sans-serif;
                        font-size: 18px;
                        padding: 15px 35px;
                        background: rgba(157, 132, 183, 0.2);
                        color: #9D84B7;
                        border: 3px solid #9D84B7;
                        border-radius: 30px;
                        cursor: pointer;
                        transition: all 0.2s;
                        font-weight: 700;
                    ">
                        Skip Mini-Game →
                    </button>
                </div>
            </div>
        `;
        
        // Word button handlers
        overlay.querySelectorAll('.sort-word-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const word = btn.getAttribute('data-word');
                const middleVowel = word[Math.floor(word.length / 2)].toLowerCase();
                
                // Check if correct vowel
                if (middleVowel === targetVowel1 || middleVowel === targetVowel2) {
                    sorted[middleVowel].push(word);
                    playPopSound();
                    speakWord(word);
                    wordsToSort.splice(wordsToSort.indexOf(word), 1);
                    
                    if (wordsToSort.length === 0) {
                        setTimeout(() => {
                            completeMiniGame();
                        }, 1000);
                    } else {
                        render();
                    }
                }
            });
            
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'scale(1.1)';
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'scale(1)';
            });
        });
        
        document.getElementById('skip-minigame-btn').addEventListener('click', () => {
            completeMiniGame();
        });
    }
    
    document.getElementById('game-container').appendChild(overlay);
    render();
}

// Complete mini-game and proceed to next level
function completeMiniGame() {
    const overlay = document.getElementById('minigame-overlay');
    if (overlay) {
        document.getElementById('game-container').removeChild(overlay);
    }
    
    // Award bonus points with celebration sound
    score += 50;
    playPopSound();
    
    // Play bonus sound effect
    const bonusSound = new Audio('https://play.rosebud.ai/assets/Retro Magic Protection 01.wav?ErmH');
    bonusSound.volume = 0.4 * sfxVolume;
    bonusSound.play().catch(() => {});
    
    updateUI();
    
    // Show learning mode for next level
    showLearningMode();
    showLevelUpMessage();
}

// Show parent guide - can be viewed from setup or pause menu
function showParentGuide(fromGame = false) {
    const guideOverlay = document.createElement('div');
    guideOverlay.id = 'parent-guide-overlay';
    guideOverlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, rgba(74, 222, 128, 0.97) 0%, rgba(34, 197, 94, 0.97) 100%);
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        z-index: 250;
        padding: 40px 20px;
        overflow-y: auto;
        animation: fadeIn 0.6s ease-out;
    `;
    
    guideOverlay.innerHTML = `
        <div style="background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border-radius: 30px; padding: 50px; max-width: 1100px; width: 100%; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4); border: 8px solid #4ADE80; position: relative; margin: 20px 0;">
            <!-- Close Button -->
            <button id="close-guide-btn" style="
                position: absolute;
                top: 20px;
                right: 20px;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                background: linear-gradient(135deg, #FF6B9D 0%, #FF4581 100%);
                color: white;
                border: none;
                font-size: 28px;
                cursor: pointer;
                box-shadow: 0 4px 15px rgba(255, 107, 157, 0.4);
                transition: all 0.3s;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
            ">×</button>
            
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="font-family: 'Fredoka One', cursive; font-size: 48px; color: #4ADE80; margin: 0 0 10px 0;">
                    👨‍👩‍👧‍👦 Parent Guide
                </h1>
                <p style="font-family: 'Nunito', sans-serif; font-size: 22px; color: #555; margin: 15px 0; line-height: 1.6;">
                    Everything you need to know to help your child succeed!
                </p>
            </div>
            
            <!-- What is CVC? Section -->
            <div style="background: linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%); padding: 30px; border-radius: 20px; margin: 30px 0;">
                <h2 style="font-family: 'Fredoka One', cursive; font-size: 32px; color: #fff; margin: 0 0 15px 0; text-align: center;">
                    📖 What are CVC Words?
                </h2>
                <div style="background: rgba(255, 255, 255, 0.95); padding: 25px; border-radius: 15px;">
                    <p style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #555; line-height: 1.8; margin: 0 0 15px 0;">
                        <strong>CVC</strong> stands for <strong>Consonant-Vowel-Consonant</strong>. These are simple three-letter words that are the foundation of reading!
                    </p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-top: 20px;">
                        <div style="background: #FEF3C7; padding: 15px; border-radius: 10px; text-align: center; border: 2px solid #FCD34D;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #D97706; margin: 0;">cat</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #78716C; margin: 5px 0 0 0;">c-a-t</p>
                        </div>
                        <div style="background: #DBEAFE; padding: 15px; border-radius: 10px; text-align: center; border: 2px solid #93C5FD;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #1D4ED8; margin: 0;">dog</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #78716C; margin: 5px 0 0 0;">d-o-g</p>
                        </div>
                        <div style="background: #FED7AA; padding: 15px; border-radius: 10px; text-align: center; border: 2px solid #FB923C;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #C2410C; margin: 0;">sun</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #78716C; margin: 5px 0 0 0;">s-u-n</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- How to Play -->
            <div style="background: linear-gradient(135deg, #FFD93D 0%, #FF6B9D 100%); padding: 30px; border-radius: 20px; margin: 30px 0;">
                <h2 style="font-family: 'Fredoka One', cursive; font-size: 32px; color: #fff; margin: 0 0 20px 0; text-align: center;">
                    🎮 How to Play
                </h2>
                <div style="background: rgba(255, 255, 255, 0.95); padding: 25px; border-radius: 15px; margin-bottom: 20px;">
                    <h3 style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #FF6B9D; margin: 0 0 15px 0;">
                        🎯 Basic Controls
                    </h3>
                    <ul style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #555; line-height: 1.8; margin: 0; padding-left: 25px;">
                        <li><strong>Move mouse</strong> to aim your character</li>
                        <li><strong>Click anywhere</strong> to shoot burgers at falling word burgers</li>
                        <li><strong>Listen carefully</strong> - each word is spoken aloud when hit!</li>
                        <li><strong>Click power-ups</strong> (⚡ and 🕐) to collect them</li>
                        <li><strong>Press ESC</strong> to pause the game anytime</li>
                    </ul>
                </div>
                
                <div style="background: rgba(255, 255, 255, 0.95); padding: 25px; border-radius: 15px;">
                    <h3 style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #9D84B7; margin: 0 0 15px 0;">
                        📚 Educational Features
                    </h3>
                    <ul style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #555; line-height: 1.8; margin: 0; padding-left: 25px;">
                        <li><strong>Pre-Level Tutorials:</strong> Each level starts with phonics lessons teaching key concepts</li>
                        <li><strong>Word Pronunciation:</strong> Every word is spoken aloud to reinforce correct pronunciation</li>
                        <li><strong>Mistake Learning:</strong> When words are missed, educational explanations appear</li>
                        <li><strong>Progress Tracking:</strong> View detailed statistics showing mastered vs. practicing words</li>
                        <li><strong>Mini-Games:</strong> Fun activities between levels reinforce phonics skills</li>
                    </ul>
                </div>
            </div>
            
            <!-- Game Features Grid -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin: 30px 0;">
                <div style="background: rgba(255, 217, 61, 0.2); padding: 25px; border-radius: 15px; border: 3px solid #FFD93D;">
                    <h3 style="font-family: 'Fredoka One', cursive; font-size: 22px; color: #D97706; margin: 0 0 10px 0;">
                        🔥 Burger Frenzy
                    </h3>
                    <p style="font-family: 'Nunito', sans-serif; font-size: 16px; color: #555; line-height: 1.6; margin: 0;">
                        Hit <strong>5 burgers in a row</strong> without missing to activate Frenzy Mode! Earn <strong>2x points</strong> with exciting golden effects and particle explosions.
                    </p>
                </div>
                
                <div style="background: rgba(157, 132, 183, 0.2); padding: 25px; border-radius: 15px; border: 3px solid #9D84B7;">
                    <h3 style="font-family: 'Fredoka One', cursive; font-size: 22px; color: #9D84B7; margin: 0 0 10px 0;">
                        ⚡ Power-Ups
                    </h3>
                    <p style="font-family: 'Nunito', sans-serif; font-size: 16px; color: #555; line-height: 1.6; margin: 0;">
                        <strong>🕐 Slow-Mo:</strong> Slows down falling burgers<br>
                        <strong>⚡ Rapid Fire:</strong> Shoot burgers faster<br>
                        <em>Click to collect when they appear!</em>
                    </p>
                </div>
                
                <div style="background: rgba(255, 107, 157, 0.2); padding: 25px; border-radius: 15px; border: 3px solid #FF6B9D;">
                    <h3 style="font-family: 'Fredoka One', cursive; font-size: 22px; color: #FF6B9D; margin: 0 0 10px 0;">
                        🏆 Boss Battles
                    </h3>
                    <p style="font-family: 'Nunito', sans-serif; font-size: 16px; color: #555; line-height: 1.6; margin: 0;">
                        Every <strong>10 burgers</strong> hit triggers an epic boss battle! Defeat the giant burger for <strong>bonus points and rewards</strong>.
                    </p>
                </div>
            </div>
            
            <!-- Level Progression -->
            <div style="background: linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%); padding: 30px; border-radius: 20px; margin: 30px 0;">
                <h3 style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #fff; margin: 0 0 20px 0; text-align: center;">
                    🎯 5 Educational Levels
                </h3>
                <div style="background: rgba(255, 255, 255, 0.95); padding: 25px; border-radius: 15px;">
                    <div style="display: grid; gap: 15px;">
                        <div style="padding: 15px; background: #F3E8FF; border-left: 5px solid #A78BFA; border-radius: 8px;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 18px; color: #7C3AED; margin: 0 0 5px 0;">Level 1: Simple CVC Words</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Basic three-letter words (cat, dog, sun)</p>
                        </div>
                        <div style="padding: 15px; background: #DBEAFE; border-left: 5px solid #60A5FA; border-radius: 8px;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 18px; color: #2563EB; margin: 0 0 5px 0;">Level 2: Short Vowel Sounds</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Focus on middle vowel sounds</p>
                        </div>
                        <div style="padding: 15px; background: #FED7AA; border-left: 5px solid #FB923C; border-radius: 8px;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 18px; color: #EA580C; margin: 0 0 5px 0;">Level 3: Blending Practice</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Blend sounds together quickly</p>
                        </div>
                        <div style="padding: 15px; background: #FEE2E2; border-left: 5px solid #F87171; border-radius: 8px;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 18px; color: #DC2626; margin: 0 0 5px 0;">Level 4: Consonant Blends</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Words starting with two consonants (flag, step)</p>
                        </div>
                        <div style="padding: 15px; background: #D1FAE5; border-left: 5px solid #34D399; border-radius: 8px;">
                            <p style="font-family: 'Fredoka One', cursive; font-size: 18px; color: #059669; margin: 0 0 5px 0;">Level 5: Longer Words</p>
                            <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Multi-syllable words (rocket, sunset)</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Tips for Parents -->
            <div style="background: rgba(74, 222, 128, 0.2); padding: 30px; border-radius: 20px; border: 3px dashed #4ADE80; margin: 30px 0;">
                <h3 style="font-family: 'Fredoka One', cursive; font-size: 28px; color: #16A34A; margin: 0 0 15px 0; text-align: center;">
                    💡 Tips for Parents
                </h3>
                <ul style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #555; line-height: 2; margin: 0; padding-left: 25px;">
                    <li><strong>Sit with your child</strong> during the first few levels to guide them through the tutorials</li>
                    <li><strong>Encourage sounding out</strong> - say the letter sounds together before shooting</li>
                    <li><strong>Celebrate progress</strong> - review the Progress Tracker regularly to see improvement</li>
                    <li><strong>Practice struggling words</strong> - use the Progress screen to identify words that need more work</li>
                    <li><strong>Keep sessions short</strong> - 10-15 minutes is ideal for young learners (1-2 levels)</li>
                    <li><strong>Review tutorials together</strong> - go through the phonics lessons at the start of each level</li>
                    <li><strong>Use real-world connections</strong> - point out CVC words in books, signs, and everyday life</li>
                    <li><strong>Be patient with mistakes</strong> - errors are learning opportunities! Read the explanations together</li>
                </ul>
            </div>
            
            <!-- Progress Tracking -->
            <div style="background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%); padding: 25px; border-radius: 20px; margin: 30px 0;">
                <h3 style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #fff; margin: 0 0 15px 0; text-align: center;">
                    📊 Track Your Child's Progress
                </h3>
                <p style="font-family: 'Nunito', sans-serif; font-size: 18px; color: #fff; line-height: 1.8; margin: 0; text-align: center;">
                    Click <strong>"View My Progress"</strong> from the menu to see:<br>
                    ⭐ <strong>Mastered Words</strong> (3+ successful hits, 80%+ accuracy)<br>
                    📚 <strong>Practicing Words</strong> (attempted but not yet mastered)<br>
                    📝 <strong>New Words</strong> (not yet encountered)<br>
                    <em style="font-size: 16px; opacity: 0.9; display: block; margin-top: 10px;">Progress is saved automatically!</em>
                </p>
            </div>
            
            <!-- Difficulty Guide -->
            <div style="background: #F9FAFB; padding: 25px; border-radius: 15px; border: 2px solid #E5E7EB; margin: 30px 0;">
                <h3 style="font-family: 'Fredoka One', cursive; font-size: 24px; color: #4ADE80; margin: 0 0 15px 0; text-align: center;">
                    🎚️ Choosing the Right Difficulty
                </h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                    <div style="padding: 20px; background: #DCFCE7; border-radius: 10px; text-align: center;">
                        <p style="font-size: 36px; margin: 0 0 10px 0;">😊</p>
                        <p style="font-family: 'Fredoka One', cursive; font-size: 20px; color: #16A34A; margin: 0 0 5px 0;">EASY</p>
                        <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Ages 4-5<br>5 lives, slower speed</p>
                    </div>
                    <div style="padding: 20px; background: #FEF3C7; border-radius: 10px; text-align: center;">
                        <p style="font-size: 36px; margin: 0 0 10px 0;">😎</p>
                        <p style="font-family: 'Fredoka One', cursive; font-size: 20px; color: #D97706; margin: 0 0 5px 0;">MEDIUM</p>
                        <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Ages 6-7<br>3 lives, normal speed</p>
                    </div>
                    <div style="padding: 20px; background: #FEE2E2; border-radius: 10px; text-align: center;">
                        <p style="font-size: 36px; margin: 0 0 10px 0;">🔥</p>
                        <p style="font-family: 'Fredoka One', cursive; font-size: 20px; color: #DC2626; margin: 0 0 5px 0;">HARD</p>
                        <p style="font-family: 'Nunito', sans-serif; font-size: 14px; color: #555; margin: 0;">Ages 8+<br>2 lives, faster speed</p>
                    </div>
                </div>
            </div>
            
            <!-- Bottom Buttons -->
            <div style="text-align: center; margin-top: 40px; display: flex; gap: 20px; justify-content: center; flex-wrap: wrap;">
                ${fromGame ? '' : `
                <button id="start-playing-btn" style="
                    font-family: 'Fredoka One', cursive;
                    font-size: 32px;
                    padding: 20px 50px;
                    background: linear-gradient(135deg, #4ADE80 0%, #22C55E 100%);
                    color: #fff;
                    border: none;
                    border-radius: 50px;
                    cursor: pointer;
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                    border: 5px solid #fff;
                    transition: transform 0.2s;
                ">
                    Let's Start Learning! 🚀
                </button>`}
                <button id="close-guide-bottom-btn" style="
                    font-family: 'Fredoka One', cursive;
                    font-size: 32px;
                    padding: 20px 50px;
                    background: linear-gradient(135deg, #9D84B7 0%, #7C6BA1 100%);
                    color: #fff;
                    border: none;
                    border-radius: 50px;
                    cursor: pointer;
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
                    border: 5px solid #fff;
                    transition: transform 0.2s;
                ">
                    ${fromGame ? 'Back to Game' : 'Close Guide'}
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(guideOverlay);
    
    // Close button handlers
    const closeGuide = () => {
        const overlay = document.getElementById('parent-guide-overlay');
        if (overlay) {
            document.getElementById('game-container').removeChild(overlay);
        }
    };
    
    document.getElementById('close-guide-btn').addEventListener('click', closeGuide);
    document.getElementById('close-guide-bottom-btn').addEventListener('click', closeGuide);
    
    // Hover effects for close buttons
    [document.getElementById('close-guide-btn'), document.getElementById('close-guide-bottom-btn')].forEach(btn => {
        btn.addEventListener('mouseover', (e) => {
            e.target.style.transform = 'translateY(-5px) scale(1.05)';
        });
        btn.addEventListener('mouseout', (e) => {
            e.target.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Start playing button (only shown when not in game)
    if (!fromGame) {
        const startBtn = document.getElementById('start-playing-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                closeGuide();
                showLearningMode();
                // Menu music continues during learning mode
            });
            
            startBtn.addEventListener('mouseover', (e) => {
                e.target.style.transform = 'translateY(-5px) scale(1.05)';
            });
            
            startBtn.addEventListener('mouseout', (e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
            });
        }
    }
}

function startGame(difficulty = 'medium') {
    selectedDifficulty = difficulty;
    const settings = difficultySettings[difficulty];
    
    // Hide setup screen
    setupScreen.classList.add('hidden');
    
    score = 0;
    level = 1;
    lives = settings.lives;
    burstCount = 0;
    burgers = [];
    wordPopups = [];
    sparkles = [];
    projectiles = [];
    powerUps = [];
    activePowerUp = null;
    powerUpTimer = 0;
    powerUpSpawnTimer = 0;
    spawnTimer = 0;
    wordsLearned = [];
    consecutiveHits = 0;
    totalBurgersHit = 0;
    bossBurgers = [];
    bossProjectiles = [];
    inBossBattle = false;
    burgerFrenzyActive = false;
    frenzyParticles = [];
    specialItems = [];
    pepsiPowerActive = false;
    pepsiPowerTimer = 0;
    beefDebuffActive = false;
    beefDebuffTimer = 0;
    base = new Base(GAME_WIDTH, GAME_HEIGHT);
    player = new Player();
    
    // Load player progress
    loadPlayerProgress();
    
    // Ensure player name is displayed - FORCE UPDATE WITH REDUNDANCY
    const nameElement = document.getElementById('player-name-text');
    if (nameElement) {
        nameElement.textContent = playerName;
        nameElement.style.display = 'inline';
    }
    
    // Also update via playerNameText reference
    if (playerNameText) {
        playerNameText.textContent = playerName;
    }
    
    // Force the parent badge to show
    const nameBadge = document.getElementById('player-name-display');
    if (nameBadge) {
        nameBadge.style.display = 'block';
        nameBadge.style.visibility = 'visible';
        nameBadge.style.opacity = '1';
    }
    
    console.log('Starting game with player name:', playerName); // Debug log
    
    // Always show parent guide after selecting difficulty
    showParentGuide();
    
    updateUI();
}

// Event listener for PLAY button on welcome screen
playButton.addEventListener('click', () => {
    welcomeScreen.classList.add('hidden');
    setupScreen.classList.remove('hidden');
    playerNameInput.focus();
});

// Event listener for player name input (Enter key)
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const name = playerNameInput.value.trim();
        if (name) {
            // Update global playerName variable
            playerName = name;
            
            // Save to localStorage
            localStorage.setItem('cvc_player_name', name);
            
            // Update the UI player name display immediately - TRIPLE REDUNDANCY
            const nameElement = document.getElementById('player-name-text');
            if (nameElement) {
                nameElement.textContent = name;
                nameElement.style.display = 'inline'; // Force display
            }
            
            // Also update via playerNameText reference
            if (playerNameText) {
                playerNameText.textContent = name;
            }
            
            // Force the parent badge to show
            const nameBadge = document.getElementById('player-name-display');
            if (nameBadge) {
                nameBadge.style.display = 'block';
                nameBadge.style.visibility = 'visible';
                nameBadge.style.opacity = '1';
            }
            
            console.log('Player name set to:', name); // Debug log
            
            // Show difficulty section with smooth scroll
            difficultySection.classList.remove('hidden');
            difficultySection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Add pulse animation to name input
            playerNameInput.style.animation = 'none';
            setTimeout(() => {
                playerNameInput.style.animation = 'pulse 0.5s ease-in-out';
            }, 10);
        } else {
            // Shake animation if empty
            playerNameInput.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                playerNameInput.style.animation = 'none';
            }, 500);
        }
    }
});

// Add shake animation to CSS dynamically if needed
const shakeKeyframes = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
if (!document.querySelector('#shake-animation')) {
    const style = document.createElement('style');
    style.id = 'shake-animation';
    style.textContent = shakeKeyframes;
    document.head.appendChild(style);
}

// Event listeners for difficulty buttons
difficultyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const difficulty = btn.getAttribute('data-difficulty');
        startGame(difficulty);
    });
});

// Event listener for progress button on setup screen
const viewProgressSetupBtn = document.getElementById('view-progress-setup-btn');
if (viewProgressSetupBtn) {
    viewProgressSetupBtn.addEventListener('click', () => {
        loadPlayerProgress();
        showProgressTracker();
    });
}

// Event listener for parent guide button
const parentGuideBtn = document.getElementById('parent-guide-btn');
if (parentGuideBtn) {
    parentGuideBtn.addEventListener('click', () => {
        showParentGuide();
    });
}

// Event listener for music toggle button
const musicToggleBtn = document.getElementById('music-toggle-btn');
if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
}

// Event listeners for sound controls
const soundControlsToggle = document.getElementById('sound-controls-toggle');
const soundControlsContent = document.getElementById('sound-controls-content');
const sfxVolumeSlider = document.getElementById('sfx-volume-slider');
const sfxVolumeValue = document.getElementById('sfx-volume-value');

if (soundControlsToggle && soundControlsContent) {
    soundControlsToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        soundControlsContent.classList.toggle('hidden');
    });
    
    // Close sound controls when clicking outside
    document.addEventListener('click', (e) => {
        if (!soundControlsContent.contains(e.target) && e.target !== soundControlsToggle) {
            soundControlsContent.classList.add('hidden');
        }
    });
}

if (sfxVolumeSlider && sfxVolumeValue) {
    // Load saved volume from localStorage
    const savedVolume = localStorage.getItem('cvc_sfx_volume');
    if (savedVolume !== null) {
        sfxVolume = parseFloat(savedVolume);
        sfxVolumeSlider.value = Math.round(sfxVolume * 100);
        sfxVolumeValue.textContent = Math.round(sfxVolume * 100) + '%';
    }
    
    sfxVolumeSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        sfxVolume = value / 100;
        sfxVolumeValue.textContent = value + '%';
        
        // Save to localStorage
        localStorage.setItem('cvc_sfx_volume', sfxVolume.toString());
        
        // Play a sample sound to preview volume
        playPopSound();
    });
}

canvas.addEventListener('click', handleClick);

// Touch support
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleClick(touch);
});

// Load assets and show start screen
loadAssets().then(() => {
    console.log('Assets loaded!');
    // Load player progress on startup
    loadPlayerProgress();
    
    // Load player name from localStorage if exists
    const savedName = localStorage.getItem('cvc_player_name');
    if (savedName) {
        playerName = savedName;
        if (playerNameText) {
            playerNameText.textContent = savedName;
        }
        if (playerNameInput) {
            playerNameInput.value = savedName;
        }
    }
    
    // Start menu music on welcome screen
    startMenuMusic();
}).catch(err => {
    console.error('Error loading assets:', err);
});
