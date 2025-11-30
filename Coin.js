export default class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.speed = 2.5;
        this.markedForDeletion = false;
        this.animationTimer = 0;
        this.value = 5; // Score bonus
    }

    update(deltaTime) {
        this.y += this.speed;
        this.animationTimer += deltaTime;
        if (this.y > 600) { // GAME_HEIGHT
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        
        // Spinning effect by scaling horizontally
        const scaleX = Math.abs(Math.cos(this.animationTimer / 200));
        ctx.scale(scaleX, 1);

        // Coin body
        ctx.fillStyle = '#FFD700'; // Gold
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Coin inner detail (a simple letter C for Coin)
        ctx.fillStyle = '#FCA311'; // A darker gold/orange for contrast
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 12px "Press Start 2P"';
        // Only draw the C when the coin is facing forward
        if (scaleX > 0.3) {
             ctx.fillText('C', 0, 1);
        }
       
        ctx.restore();
    }
}