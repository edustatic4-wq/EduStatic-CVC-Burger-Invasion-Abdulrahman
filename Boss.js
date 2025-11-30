import BossProjectile from './BossProjectile.js';
import Enemy from './Enemy.js';
export default class Boss {
    constructor(x, y, gameWidth, gameHeight, baseY) {
        this.x = x;
        this.y = y;
        this.originalY = y;
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.baseY = baseY;
        this.width = 176; // 4x normal width
        this.height = 128; // 4x normal height
        this.markedForDeletion = false;
        this.health = 10;
        this.maxHealth = 10;
        // For hit flash effect
        this.hitTimer = 0;
        this.hitDuration = 200; // ms, longer duration for a more visible effect
        // Movement state
        this.speedX = 4;
        this.speedY = 0;
        this.movementPattern = 'patrol'; // 'patrol', 'diving'
        this.diveTimer = 0;
        this.diveCooldown = 5000; // 5 seconds between dives
        this.diveTargetY = 0;
        // Shooting state
        this.projectiles = [];
        this.shootTimer = 0;
        this.shootCooldown = 1500; // 1.5 seconds between shots
        // Spawning state
        this.spawnedEnemies = [];
        this.spawnTimer = 0;
        this.spawnCooldown = 3000; // 3 seconds
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Create a blinking effect by alternating frames
        if (this.hitTimer > 0 && Math.floor(this.hitTimer / 50) % 2 === 0) {
             // On even frames of the timer, do nothing to create the "off" state of the blink
        } else {

        const w = this.width;
        const h = this.height;
        // --- Robotic Boss Burger Design ---
        // Bottom bun / Main Thruster section
        ctx.fillStyle = '#A86E22'; // Darker bun color
        ctx.beginPath();
        ctx.roundRect(0, h * 0.65, w, h * 0.35, [0, 0, 20, 20]);
        ctx.fill();
        // Main Thrusters
        ctx.fillStyle = '#fca311';
        ctx.fillRect(w * 0.2, h * 0.9, w * 0.2, h * 0.1);
        ctx.fillRect(w * 0.6, h * 0.9, w * 0.2, h * 0.1);
        ctx.fillStyle = '#ffdd00';
        ctx.fillRect(w * 0.22, h * 0.95, w * 0.16, h * 0.05);
        ctx.fillRect(w * 0.62, h * 0.95, w * 0.16, h * 0.05);
        // Double Patty / Armored Chassis
        ctx.fillStyle = '#5a2d0c'; // Darker Brown
        ctx.fillRect(w * 0.05, h * 0.55, w * 0.9, h * 0.15);
        ctx.fillStyle = '#723412'; // Lighter Brown
        ctx.fillRect(w * 0.05, h * 0.45, w * 0.9, h * 0.15);
        // Top Bun / Command Deck
        ctx.fillStyle = '#D98E2A'; // Lighter top bun color
        ctx.beginPath();
        ctx.moveTo(w * 0.05, h * 0.4);
        ctx.quadraticCurveTo(w / 2, -h * 0.25, w * 0.95, h * 0.4);
        ctx.closePath();
        ctx.fill();
        // Sesame Seeds
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(w * 0.3, h * 0.15, 5, 5);
        ctx.fillRect(w * 0.45, h * 0.05, 5, 5);
        ctx.fillRect(w * 0.65, h * 0.2, 5, 5);
        
        // Robotic Visor
        ctx.fillStyle = '#e63946'; // Red visor
        ctx.fillRect(w * 0.15, h * 0.15, w * 0.7, h * 0.15);
        // Visor glare
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(w * 0.2, h * 0.17, w * 0.6, h * 0.05);
        
        // Weapon pods on the side
        ctx.fillStyle = '#4a4e69';
        ctx.fillRect(-w * 0.05, h * 0.4, w * 0.1, h * 0.2);
        ctx.fillRect(w * 0.95, h * 0.4, w * 0.1, h * 0.2);

        // Health Bar
        const barWidth = this.width * 0.8;
        const barHeight = 10;
        const barX = this.width * 0.1;
        const barY = -barHeight - 5;
        // Health bar background
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        // Health bar foreground
        const healthPercentage = this.health / this.maxHealth;
        ctx.fillStyle = healthPercentage > 0.5 ? '#2ECC71' : healthPercentage > 0.25 ? '#F1C40F' : '#E74C3C';
        ctx.fillRect(barX, barY, barWidth * healthPercentage, barHeight);
        
        } // Closing the 'else' for the blink effect
        
        ctx.restore();
        // Draw projectiles
        this.projectiles.forEach(p => p.draw(ctx));
    }

    update(deltaTime) {
        if (this.hitTimer > 0) {
            this.hitTimer -= deltaTime;
        }
        // Handle movement patterns
        if (this.movementPattern === 'patrol') {
            this.x += this.speedX;
            // Wall collision
            if (this.x <= 0 || this.x + this.width >= this.gameWidth) {
                this.speedX *= -1;
            }
            // Check if it's time to dive
            this.diveTimer += deltaTime;
            if (this.diveTimer >= this.diveCooldown) {
                this.movementPattern = 'diving';
                this.speedY = 6; // Dive speed
                this.diveTargetY = this.y + 300;
                 if (this.diveTargetY > this.gameHeight - this.height - 100) {
                    this.diveTargetY = this.gameHeight - this.height - 100;
                }
                this.diveTimer = 0; // Reset timer
            }
        } else if (this.movementPattern === 'diving') {
            this.y += this.speedY;
            // If dive is complete, start moving up
            if (this.speedY > 0 && this.y >= this.diveTargetY) {
                this.speedY *= -1;
            }
            // If returned to original position, go back to patrol
            if (this.speedY < 0 && this.y <= this.originalY) {
                this.y = this.originalY;
                this.speedY = 0;
                this.movementPattern = 'patrol';
            }
        }
        // Handle shooting
        this.shootTimer += deltaTime;
        if (this.shootTimer >= this.shootCooldown) {
            this.shoot();
            this.shootTimer = 0;
        }
        // Handle spawning
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnCooldown) {
            this.spawnInvader();
            this.spawnTimer = 0;
        }
        // Update projectiles
        this.projectiles.forEach(p => p.update());
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
    }
    spawnInvader() {
        const enemyX = this.x + this.width / 2 - 22; // Center the new enemy
        let spawnY = this.y + this.height;
        
        // A row of enemies is 32px high with 15px spacing
        const enemyRowHeight = 47; 
        const safeZone = this.baseY - (2 * enemyRowHeight);
        
        // Ensure enemies don't spawn too close to the base, if the baseY is known
        if (this.baseY && spawnY > safeZone) {
            spawnY = safeZone;
        }
        this.spawnedEnemies.push(new Enemy(enemyX, spawnY));
    }
    takeDamage() {
        this.health--;
        this.hitTimer = this.hitDuration;
        if (this.health <= 0) {
            this.markedForDeletion = true;
        }
    }
    shoot() {
        const projectileX = this.x + this.width / 2 - 11; // center projectile
        const projectileY = this.y + this.height;
        this.projectiles.push(new BossProjectile(projectileX, projectileY));
    }
}