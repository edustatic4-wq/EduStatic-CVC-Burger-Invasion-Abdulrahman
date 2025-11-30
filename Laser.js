export default class Laser {
    constructor(boss, fireSound, chargeSound) {
        this.boss = boss; // Reference to the boss that fired it
        this.gameWidth = boss.gameWidth;
        this.gameHeight = boss.gameHeight;
        this.fireSound = fireSound;
        this.chargeSound = chargeSound;
        this.x = boss.x + boss.width / 2; // Fires from the center of the boss horizontally
        this.y = 0; // The laser will span the screen height
        this.chargeDuration = 2000; // 2s to charge
        this.fireDuration = 800;   // 0.8s of active laser beam
        this.fadeDuration = 500;    // 0.5s to fade out
        this.timer = 0;
        this.state = 'charging'; // 'charging', 'firing', 'fading', 'done'
        this.markedForDeletion = false;
        if (this.chargeSound) {
            this.chargeSound.currentTime = 0;
            this.chargeSound.play();
        }
    }

    update(deltaTime) {
        this.timer += deltaTime;
        // Vertically follow the boss while charging to telegraph the attack's position
        if (this.state === 'charging') {
            this.x = this.boss.x + this.boss.width / 2;
        }

        if (this.state === 'charging' && this.timer >= this.chargeDuration) {
            this.state = 'firing';
            this.timer = 0;
            if (this.chargeSound) this.chargeSound.pause(); // Stop the charging loop
            if (this.fireSound) {
                this.fireSound.currentTime = 0;
                this.fireSound.play();
            }
        } else if (this.state === 'firing' && this.timer >= this.fireDuration) {
            this.state = 'fading';
            this.timer = 0;
        } else if (this.state === 'fading' && this.timer >= this.fadeDuration) {
            this.state = 'done';
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        if (this.state === 'done') return;

        ctx.save();
        if (this.state === 'charging') {
            // Draw a thin, pulsing warning line to signal danger
            const pulse = Math.abs(Math.sin(this.timer / 100));
            ctx.fillStyle = `rgba(255, 100, 100, ${0.2 + pulse * 0.7})`;
            ctx.shadowColor = 'rgba(255, 100, 100, 1)';
            ctx.shadowBlur = 10 + pulse * 10;
            ctx.fillRect(this.x - 2, 0, 4, this.gameHeight);
        } else if (this.state === 'firing') {
            // Draw a thick, bright, and destructive laser beam
            ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
            ctx.shadowColor = 'red';
            ctx.shadowBlur = 20;
            ctx.fillRect(this.x - 15, 0, 30, this.gameHeight);
            
            // Inner white core for intensity
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.shadowColor = 'white';
            ctx.shadowBlur = 10;
            ctx.fillRect(this.x - 7, 0, 14, this.gameHeight);
        } else if (this.state === 'fading') {
            // Draw the beam fading out gracefully
            const alpha = 1 - (this.timer / this.fadeDuration);
            ctx.fillStyle = `rgba(255, 0, 0, ${0.8 * alpha})`;
            ctx.fillRect(this.x - 15, 0, 30, this.gameHeight);
            ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * alpha})`;
            ctx.fillRect(this.x - 7, 0, 14, this.gameHeight);
        }
        ctx.restore();
    }
}