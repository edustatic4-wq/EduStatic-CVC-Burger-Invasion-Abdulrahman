class Star {
    constructor(canvasWidth, canvasHeight) {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.size = Math.random() * 1.5 + 0.5; // Small stars
        this.opacity = Math.random() * 0.5 + 0.2; // Start with some visibility
        this.twinkleSpeed = Math.random() * 0.05; // How fast it twinkles
        this.phase = Math.random() * Math.PI * 2; // Start at a random point in the twinkle cycle
    }

    update() {
        this.phase += this.twinkleSpeed;
        // Use a sine wave for smooth, natural twinkling
        this.opacity = (Math.sin(this.phase) * 0.4) + 0.5; 
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(227, 225, 213, ${this.opacity})`; // Off-white stars
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

export default class Starfield {
    constructor(canvasWidth, canvasHeight, starCount = 150) {
        this.stars = [];
        for (let i = 0; i < starCount; i++) {
            this.stars.push(new Star(canvasWidth, canvasHeight));
        }
    }

    update() {
        this.stars.forEach(star => star.update());
    }

    draw(ctx) {
        ctx.save();
        this.stars.forEach(star => star.draw(ctx));
        ctx.restore();
    }
}