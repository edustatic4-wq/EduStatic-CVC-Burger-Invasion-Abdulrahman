export default class BossProjectile {
    constructor(x, y, speedY = 6, speedX = 0) {
        this.width = 22;
        this.height = 16;
        this.x = x;
        this.y = y;
        this.speedY = speedY;
        this.speedX = speedX;
        this.markedForDeletion = false;
        this.angle = Math.random() * Math.PI * 2;
    }
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.angle);
        const w = this.width;
        const h = this.height;
        // Bottom bun
        ctx.fillStyle = '#D98E2A';
        ctx.fillRect(-w / 2, h * 0.2, w, h * 0.3);
        // Patty
        ctx.fillStyle = '#723412';
        ctx.fillRect(-w / 2, 0, w, h * 0.2);
        // Top Bun
        ctx.fillStyle = '#F2A63B';
        ctx.beginPath();
        ctx.arc(0, -h * 0.1, w / 2, 0, Math.PI, true);
        ctx.fill();
        ctx.restore();
    }
    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.angle += 0.1;
        if (this.y > 600) { // GAME_HEIGHT
            this.markedForDeletion = true;
        }
    }
}