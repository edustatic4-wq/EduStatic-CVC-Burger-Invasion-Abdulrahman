class Particle {
    constructor(x, y, colors, sizeRange) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * sizeRange.range + sizeRange.min;
        this.speedX = Math.random() * 10 - 5;
        this.speedY = Math.random() * 10 - 5;
        // Select a random base hue from the provided color array
        const baseHue = colors[Math.floor(Math.random() * colors.length)];
        // Create variations around that hue
        const hue = baseHue + (Math.random() - 0.5) * 10;
        this.color = `hsl(${hue}, 100%, 60%)`;
        this.life = 120; // Particle lifetime in frames
        this.maxLife = 120;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.05; // a little gravity
        if (this.life > 0) {
            this.life--;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife); // Fade out
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export default class Explosion {
    constructor(x, y, type = 'enemy') {
        this.particles = [];
        this.markedForDeletion = false;
        let particleCount, colors, sizeRange;
        if (type === 'player') {
            particleCount = 200;
            // Player explosion uses their ship colors + white/orange
            colors = [15, 39, 45, 0]; // Mix of oranges, yellows, and white
            sizeRange = { min: 8, range: 22 };
        } else {
            // Default enemy explosion
            particleCount = 100;
            colors = [15, 30]; // HSL hue range (orange to yellow)
            sizeRange = { min: 5, range: 10 };
        }
        for (let i = 0; i < particleCount; i++) {
            this.particles.push(new Particle(x, y, colors, sizeRange));
        }
    }

    update() {
        this.particles.forEach((p, i) => {
            p.update();
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        });

        if (this.particles.length === 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
}