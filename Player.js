import Projectile from './Projectile.js';
const shootSound = new Audio('https://play.rosebud.ai/assets/Retro Gun SingleShot 04.wav?TzeI');
shootSound.volume = 0.2;
export default class Player {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.width = 50;
        this.height = 40;
        this.x = gameWidth / 2 - this.width / 2;
        this.y = gameHeight - this.height - 20;
        this.speed = 0;
        this.maxSpeed = 7;
        this.color = '#ffc300';
        this.projectiles = [];
        this.shootCooldown = 500; // Time between shots in ms
        this.lastShotTime = 0;
        this.rapidFireActive = false;
        this.rapidFireDuration = 5000; // 5 seconds
        this.rapidFireTimer = 0;
        this.shieldActive = false;
        this.shieldDuration = 10000; // 10 seconds
        this.shieldTimer = 0;
        this.invincible = false;
        this.invincibleDuration = 1500; // 1.5 seconds
        this.invincibleTimer = 0;
        this.isExploding = false;
    }
    draw(ctx) {
        ctx.save();
        
        // Draw shield if active
        if (this.shieldActive) {
            ctx.save();
            const shieldRadius = this.width * 0.8;
            const gradient = ctx.createRadialGradient(
                this.x + this.width / 2, this.y + this.height / 2, shieldRadius * 0.6,
                this.x + this.width / 2, this.y + this.height / 2, shieldRadius
            );
            const pulse = Math.abs(Math.sin(Date.now() / 300));
            gradient.addColorStop(0, `rgba(173, 216, 230, ${0.1 + pulse * 0.2})`);
            gradient.addColorStop(1, `rgba(137, 207, 240, ${0.4 + pulse * 0.3})`);
            ctx.fillStyle = gradient;
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + pulse * 0.3})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, shieldRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        if (this.invincible && !this.shieldActive) {
            // Flash the player to show invincibility
            if (Math.floor(Date.now() / 100) % 2 === 0) {
                 ctx.globalAlpha = 0.5;
            }
        }
        if (!this.isExploding) {
            ctx.translate(this.x, this.y);
            this.drawCheeseLouise(ctx);
        }
        ctx.restore();
        // Draw projectiles
        this.projectiles.forEach(p => p.draw(ctx));
    }
    update(deltaTime) {
        this.x += this.speed;
        if (this.x < 10) this.x = 10;
        if (this.x > this.gameWidth - this.width - 10) {
            this.x = this.gameWidth - this.width - 10;
        }
        // Handle rapid fire timer
        if (this.rapidFireActive) {
            this.rapidFireTimer -= deltaTime;
            if (this.rapidFireTimer <= 0) {
                this.rapidFireActive = false;
            }
        }
        // Handle shield timer
        if (this.shieldActive) {
            this.shieldTimer -= deltaTime;
            if (this.shieldTimer <= 0) {
                this.shieldActive = false;
            }
        }
        // Handle invincibility timer
        if (this.invincible) {
            this.invincibleTimer -= deltaTime;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
        // Update projectiles
        this.projectiles.forEach(p => p.update());
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
    }
    drawCheeseLouise(ctx) {
        const w = this.width;
        const h = this.height;
        // Body - Spacesuit
        ctx.fillStyle = '#E0E0E0';
        ctx.beginPath();
        ctx.roundRect(w * 0.1, h * 0.2, w * 0.8, h * 0.8, [10]);
        ctx.fill();
        // Bacon Sash
        ctx.fillStyle = '#C04040';
        ctx.beginPath();
        ctx.moveTo(w * 0.05, h * 0.9);
        ctx.bezierCurveTo(w * 0.3, h * 0.4, w * 0.7, h * 0.6, w * 0.95, h * 0.3);
        ctx.strokeStyle = '#903030';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = '#E0A0A0';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Head - Cheese
        ctx.fillStyle = '#F2A63B';
        ctx.beginPath();
        ctx.roundRect(w * 0.25, h * 0.1, w * 0.5, h * 0.5, [5]);
        ctx.fill();
        
        // Visor
        ctx.fillStyle = '#000000';
        ctx.fillRect(w * 0.3, h * 0.25, w*0.4, h*0.2);
        // Eyes
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(w*0.35, h*0.3, 4, 4);
        ctx.fillRect(w*0.55, h*0.3, 4, 4);
        // Helmet
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.4, w * 0.4, Math.PI, Math.PI * 2);
        ctx.stroke();
        // Hat
        ctx.fillStyle = '#5C3A21';
        ctx.beginPath();
        // Brim
        ctx.ellipse(w / 2, h * 0.15, w * 0.45, h * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        // Crown
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 0.05, w * 0.25, h * 0.1, 0, Math.PI, Math.PI * 2);
        ctx.fill();
    }
    moveLeft() {
        this.speed = -this.maxSpeed;
    }
    moveRight() {
        this.speed = this.maxSpeed;
    }
    stop() {
        this.speed = 0;
    }
    shoot(enemyGrid) {
        const currentTime = Date.now();
        const currentCooldown = this.rapidFireActive ? 150 : this.shootCooldown;
        if (currentTime - this.lastShotTime > currentCooldown) {
            const maxProjectiles = this.rapidFireActive ? 20 : 10; // Allow shooting even if no enemies are present (for boss)
            if (this.projectiles.length < maxProjectiles) {
                const projectile = new Projectile(this.x + this.width / 2, this.y);
                this.projectiles.push(projectile);
                shootSound.currentTime = 0;
                shootSound.play();
                this.lastShotTime = currentTime;
            }
        }
    }
    activateRapidFire() {
        this.rapidFireActive = true;
        this.rapidFireTimer = this.rapidFireDuration;
    }
    activateShield() {
        this.shieldActive = true;
        this.shieldTimer = this.shieldDuration;
    }
    loseLife() {
        if (this.invincible) return false; // Can't lose a life while invincible
        this.invincible = true;
        this.invincibleTimer = this.invincibleDuration;
        return true; // Signal that a life was lost
    }
    explode() {
        this.isExploding = true;
    }
}