export default class Projectile {
    constructor(x, y) {
        this.width = 16;
        this.height = 16;
        this.x = x - this.width / 2; // Center the projectile
        this.y = y;
        this.speed = 8;
        this.markedForDeletion = false;
        this.angle = Math.random() * Math.PI * 2; // Start at a random angle
    }
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.angle);
        const w = this.width;
        const h = this.height;
        // Bread slices
        ctx.fillStyle = '#D2B48C'; // Toasted bread color
        ctx.fillRect(-w / 2, -h / 2, w, h);
        // Melted cheese oozing out
        ctx.fillStyle = '#fca311';
        ctx.fillRect(-w / 2 - 1, -h / 2 + 3, w + 2, h - 6);
        // Grill marks
        ctx.strokeStyle = 'rgba(139, 69, 19, 0.5)'; // Brown, semi-transparent
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h / 4);
        ctx.lineTo(w / 2, h / 4);
        ctx.moveTo(-w / 2, h / 4);
        ctx.lineTo(w / 2, -h / 4);
        ctx.stroke();
        
        ctx.restore();
    }
    update() {
        this.y -= this.speed;
        this.angle += 0.2; // Add rotation
        if (this.y < -this.height) { // Check if fully off-screen
            this.markedForDeletion = true;
        }
    }
}