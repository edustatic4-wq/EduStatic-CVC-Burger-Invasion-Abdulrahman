export default class SlideEnemy {
    constructor(gameWidth, y) {
        this.gameWidth = gameWidth;
        this.width = 50;
        this.height = 20;
        this.speed = Math.random() * 2 + 2; // Random speed for variety
        this.x = Math.random() < 0.5 ? -this.width : gameWidth; // Start off-screen
        if (this.x > 0) this.speed = -this.speed; // Move left if starting on the right
        this.y = y;
        this.markedForDeletion = false;
        this.angle = 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const w = this.width;
        const h = this.height;

        // Sharp, triangular cheese-wedge design
        ctx.fillStyle = '#fca311'; // Main cheese color
        ctx.beginPath();
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        // Darker cheese holes
        ctx.fillStyle = '#fb8500';
        ctx.beginPath();
        ctx.arc(w * 0.3, h * 0.7, 3, 0, Math.PI * 2);
        ctx.arc(w * 0.7, h * 0.6, 4, 0, Math.PI * 2);
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#457b9d';
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.3, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    update() {
        this.x += this.speed;
        if (this.speed > 0 && this.x > this.gameWidth) {
            this.markedForDeletion = true;
        }
        if (this.speed < 0 && this.x < -this.width) {
            this.markedForDeletion = true;
        }
    }
}