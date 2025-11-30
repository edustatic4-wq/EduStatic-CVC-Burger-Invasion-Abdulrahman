import Enemy from './Enemy.js';

export default class LargeShuttle {
    constructor(gameWidth, gameHeight, dropSound) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.dropSound = dropSound;
        this.width = 150;
        this.height = 80;
        this.x = gameWidth; // Start off-screen to the right
        this.y = 30;

        this.health = 3;
        this.maxHealth = 3;
        this.markedForDeletion = false;
        this.hitTimer = 0;
        this.hitDuration = 200;
        this.spawnedEnemies = [];
        this.hasDroppedEnemies = false; // To ensure enemies are dropped only once per pause
        // State Machine
        this.state = 'entering'; // entering, pausing, leaving, waiting
        this.stateTimer = 0;
        this.pauseDuration = 2000; // 2 seconds
        this.waitDuration = 5000; // 5 seconds
        
        this.targetX = (this.gameWidth - this.width) / 2; // Center of the screen
        
        // Initial Position and Speed
        this.x = this.gameWidth;
        this.speedX = -2;
    }

    takeDamage() {
        this.health--;
        this.hitTimer = this.hitDuration;
        if (this.health <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.hitTimer > 0 && Math.floor(this.hitTimer / 50) % 2 === 0) {
            // Blinking effect when hit
        } else {
            const w = this.width;
            const h = this.height;

            // Main shuttle body - a bulky, imposing shape
            ctx.fillStyle = '#4a4e69'; // Dark, metallic blue-grey
            ctx.beginPath();
            ctx.moveTo(w * 0.1, 0);
            ctx.lineTo(w * 0.9, 0);
            ctx.quadraticCurveTo(w, h * 0.5, w * 0.9, h);
            ctx.lineTo(w * 0.1, h);
            ctx.quadraticCurveTo(0, h * 0.5, w * 0.1, 0);
            ctx.closePath();
            ctx.fill();

            // Cockpit
            ctx.fillStyle = '#e63946'; // Red viewport, like the burger bots
            ctx.beginPath();
            ctx.arc(w * 0.2, h * 0.35, w * 0.1, Math.PI, Math.PI * 2);
            ctx.fill();

            // Engine ports
            ctx.fillStyle = '#fca311'; // Orange glow
            ctx.fillRect(w * 0.8, h * 0.2, w * 0.15, h * 0.15);
            ctx.fillRect(w * 0.8, h * 0.65, w * 0.15, h * 0.15);

            // Troop bay door outline
            ctx.strokeStyle = '#2c3e50';
            ctx.lineWidth = 3;
            ctx.strokeRect(w * 0.3, h * 0.75, w * 0.4, h * 0.2);

            // Health Bar
            const barWidth = this.width * 0.5;
            const barHeight = 8;
            const barX = (this.width - barWidth) / 2;
            const barY = -barHeight - 10;
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            const healthPercentage = this.health / this.maxHealth;
            ctx.fillStyle = '#E74C3C'; // Red for enemy health
            ctx.fillRect(barX, barY, barWidth * healthPercentage, barHeight);
        }

        ctx.restore();
    }

    update(deltaTime) {
        if (this.hitTimer > 0) {
            this.hitTimer -= deltaTime;
        }
        
        this.stateTimer += deltaTime;
        
        switch (this.state) {
            case 'entering':
                this.x += this.speedX;
                if ((this.speedX < 0 && this.x <= this.targetX) || (this.speedX > 0 && this.x >= this.targetX)) {
                    this.x = this.targetX;
                    this.state = 'pausing';
                    this.stateTimer = 0;
                    this.hasDroppedEnemies = false; // Reset for the new pause
                }
                break;
            case 'pausing':
                // Drop enemies once per pause state
                if (!this.hasDroppedEnemies) {
                    const dropZoneX = this.x + (this.width / 2);
                    const dropZoneY = this.y + this.height - 20;
                    // Spawn three enemies, staggered slightly
                    this.spawnedEnemies.push(new Enemy(dropZoneX - 50, dropZoneY));
                    this.spawnedEnemies.push(new Enemy(dropZoneX - 22, dropZoneY + 10)); // Center enemy, slightly lower
                    this.spawnedEnemies.push(new Enemy(dropZoneX + 6, dropZoneY));
                    this.hasDroppedEnemies = true;
                    if (this.dropSound) {
                        this.dropSound.currentTime = 0;
                        this.dropSound.play();
                    }
                }
                
                if (this.stateTimer >= this.pauseDuration) {
                    this.state = 'leaving';
                    this.stateTimer = 0;
                }
                break;
            case 'leaving':
                this.x += this.speedX;
                // If it has left the screen on either side
                if (this.x > this.gameWidth || this.x + this.width < 0) {
                    this.state = 'waiting';
                    this.stateTimer = 0;
                    // Invert speed for re-entry from the other side
                    this.speedX *= -1;
                    // Position it off-screen on the correct side for re-entry
                    this.x = this.speedX > 0 ? -this.width : this.gameWidth;
                }
                break;
            case 'waiting':
                // The shuttle is now off-screen during this state, just waiting for the timer.
                if (this.stateTimer >= this.waitDuration) {
                    this.state = 'entering';
                    this.stateTimer = 0;
                }
                break;
        }
    }
}