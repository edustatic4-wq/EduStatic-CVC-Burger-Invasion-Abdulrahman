export default class Asteroid {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.size = Math.random() * 30 + 20; // size between 20 and 50
        this.width = this.size;
        this.height = this.size;
        this.x = Math.random() * this.gameWidth;
        this.y = -this.height; // Start above the screen
        this.speedY = Math.random() * 1.5 + 1; // Falling speed
        this.speedX = Math.random() * 2 - 1;   // Horizontal drift
        this.markedForDeletion = false;

        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;

        // Generate a random shape for the asteroid
        this.shapePoints = [];
        const pointCount = Math.floor(Math.random() * 5) + 5; // 5 to 9 points
        for (let i = 0; i < pointCount; i++) {
            const angle = (i / pointCount) * Math.PI * 2;
            const radius = (this.size / 2) * (Math.random() * 0.4 + 0.8); // Varying radius
            this.shapePoints.push({
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius
            });
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);
        
        ctx.strokeStyle = '#a1a1a1'; // Light grey outline
        ctx.fillStyle = '#696969'; // Dark grey fill
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(this.shapePoints[0].x, this.shapePoints[0].y);
        for (let i = 1; i < this.shapePoints.length; i++) {
            ctx.lineTo(this.shapePoints[i].x, this.shapePoints[i].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;

        // Mark for deletion if it goes off screen
        if (this.y > this.gameHeight) {
            this.markedForDeletion = true;
        }

        // Bounce off side walls
        if (this.x <= 0 || this.x + this.width >= this.gameWidth) {
            this.speedX *= -1;
        }
    }
}