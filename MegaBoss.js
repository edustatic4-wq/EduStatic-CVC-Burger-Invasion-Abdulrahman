import BossProjectile from './BossProjectile.js';
import Enemy from './Enemy.js';
import Laser from './Laser.js';

export default class MegaBoss {
    constructor(x, y, gameWidth, gameHeight, baseY, laserFireSound, laserChargeSound) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.width = 250; // Larger than the normal boss
        this.height = 200; // Larger than the normal boss
        this.x = x - this.width / 2;
        this.y = y;
        this.baseY = baseY;
        this.originalY = y;
        this.markedForDeletion = false;
        
        this.health = 50;
        this.maxHealth = 50;
        this.hitTimer = 0;
        this.hitDuration = 150;
        // Movement state
        this.speedX = 3;
        this.speedY = 0;
        this.movementPattern = 'patrol';
        this.diveTimer = 0;
        this.diveCooldown = 6000;
        this.diveTargetY = 0;
        // Attack state
        this.projectiles = [];
        this.shootTimer = 0;
        this.shootCooldown = 1200; // Shoots faster than normal boss
        this.spawnedEnemies = [];
        this.spawnTimer = 0;
        this.spawnCooldown = 1500; // Spawns twice as fast as normal boss
        this.laser = null;
        this.laserTimer = 0;
        this.laserCooldown = 8000; // Fires laser every 8 seconds
        this.laserFireSound = laserFireSound;
        this.laserChargeSound = laserChargeSound;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.hitTimer > 0 && Math.floor(this.hitTimer / 50) % 2 === 0) {
            // Blinking effect
        } else {
            const w = this.width;
            const h = this.height;

            // --- Mega Boss Design ---
            // Main Chassis - Darker and more menacing
            ctx.fillStyle = '#2c3e50';
            ctx.beginPath();
            ctx.moveTo(w * 0.1, h * 0.1);
            ctx.lineTo(w * 0.9, h * 0.1);
            ctx.quadraticCurveTo(w, h * 0.5, w * 0.9, h * 0.9);
            ctx.lineTo(w * 0.1, h * 0.9);
            ctx.quadraticCurveTo(0, h * 0.5, w * 0.1, h * 0.1);
            ctx.closePath();
            ctx.fill();

            // Large, glowing central eye
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            ctx.ellipse(w / 2, h * 0.4, w * 0.2, h * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();
            const eyePulse = Math.abs(Math.sin(Date.now() / 400));
            ctx.fillStyle = `rgba(255, 100, 100, ${0.5 + eyePulse * 0.5})`;
            ctx.beginPath();
            ctx.ellipse(w / 2, h * 0.4, w * 0.18, h * 0.13, 0, 0, Math.PI * 2);
            ctx.fill();
            // "BURG BOT HQ" Logo
            ctx.fillStyle = '#f1faee';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('BURG BOT', w / 2, h * 0.7);
            ctx.font = '12px "Press Start 2P"';
            ctx.fillText('HQ', w / 2, h * 0.82);
            // Side Cannons
            ctx.fillStyle = '#95a5a6';
            ctx.fillRect(-w * 0.05, h * 0.3, w * 0.15, h * 0.4);
            ctx.fillRect(w * 0.9, h * 0.3, w * 0.15, h * 0.4);
            // Cannon Barrels
            ctx.fillStyle = '#34495e';
            ctx.fillRect(-w * 0.1, h * 0.4, w * 0.1, h * 0.08);
            ctx.fillRect(w, h * 0.4, w * 0.1, h * 0.08);
            ctx.fillRect(-w * 0.1, h * 0.55, w * 0.1, h * 0.08);
            ctx.fillRect(w, h * 0.55, w * 0.1, h * 0.08);

            // Health Bar
            const barWidth = this.width * 0.9;
            const barHeight = 15;
            const barX = (this.width - barWidth) / 2;
            const barY = -barHeight - 15;
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            const healthPercentage = this.health / this.maxHealth;
            ctx.fillStyle = healthPercentage > 0.6 ? '#2ECC71' : healthPercentage > 0.3 ? '#F1C40F' : '#E74C3C';
            ctx.fillRect(barX, barY, barWidth * healthPercentage, barHeight);
        }

        ctx.restore();
        // Draw projectiles
        this.projectiles.forEach(p => p.draw(ctx));
        // Draw laser
        if (this.laser) this.laser.draw(ctx);
    }

    update(deltaTime) {
        if (this.hitTimer > 0) {
            this.hitTimer -= deltaTime;
        }

        this.x += this.speedX;
        if (this.x <= 0 || this.x + this.width >= this.gameWidth) {
            this.speedX *= -1;
        }
        
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnCooldown) {
            this.spawnInvader();
            this.spawnTimer = 0;
        }
        
        this.shootTimer += deltaTime;
        if(this.shootTimer >= this.shootCooldown) {
            this.shoot();
            this.shootTimer = 0;
        }

        this.projectiles.forEach(p => p.update());
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
        this.laserTimer += deltaTime;
        if (this.laserTimer >= this.laserCooldown && !this.laser) {
            this.fireLaser();
            this.laserTimer = 0;
        }
        if (this.laser) {
            this.laser.update(deltaTime);
            if (this.laser.markedForDeletion) {
                this.laser = null;
            }
        }
    }
    
    shoot() {
        // Shoots a spread of three projectiles
        const projX = this.x + this.width / 2 - 11;
        const projY = this.y + this.height * 0.6;
        this.projectiles.push(new BossProjectile(projX - 40, projY, 6, -0.2)); // Left
        this.projectiles.push(new BossProjectile(projX, projY, 6, 0)); // Center
        this.projectiles.push(new BossProjectile(projX + 40, projY, 6, 0.2)); // Right
    }
    fireLaser() {
        this.laser = new Laser(this, this.laserFireSound, this.laserChargeSound);
    }
    spawnInvader() {
        const enemyX = Math.random() < 0.5 ? this.x - 50 : this.x + this.width;
        let spawnY = this.y + this.height / 2;
        
        const enemyRowHeight = 47; // 32 for height + 15 for spacing
        const safeZone = this.baseY - (2 * enemyRowHeight);
        
        // Ensure enemies don't spawn too close to the base
        if (spawnY > safeZone) {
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
}