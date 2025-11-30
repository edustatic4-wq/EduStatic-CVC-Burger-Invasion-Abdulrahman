export default class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.speed = 3;
        this.markedForDeletion = false;
        this.type = type;
        // Set dimensions based on type
        if (this.type === 'shield') {
            this.width = 22;
            this.height = 30;
        } else if (this.type === 'rapidFire') {
            this.width = 25;
            this.height = 28;
        } else {
            this.width = 24;
            this.height = 24;
        }
    }
    draw(ctx) {
        ctx.save();
        switch (this.type) {
            case 'extraLife':
                this.drawExtraLife(ctx);
                break;
            case 'rapidFire':
                this.drawRapidFire(ctx);
                break;
            case 'bomb':
                this.drawBomb(ctx);
                break;
            case 'shield':
                this.drawShield(ctx);
                break;
        }
        ctx.restore();
    }
    drawExtraLife(ctx) {
        ctx.fillStyle = '#33FF57';
        ctx.shadowColor = '#33FF57';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        const radius = this.width / 2;
        ctx.arc(this.x + radius, this.y + radius, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 14px "Press Start 2P"';
        ctx.fillText('1UP', this.x + radius, this.y + radius + 1);
    }
    drawRapidFire(ctx) {
        // Red container for fries
        ctx.fillStyle = '#e63946';
        ctx.fillRect(this.x, this.y + this.height * 0.3, this.width, this.height * 0.7);
        // Fries
        ctx.fillStyle = '#fca311';
        for(let i = 0; i < 5; i++) {
            const fryX = this.x + (this.width * 0.15) + (i * 4);
            const fryHeight = this.height * (0.5 + Math.random() * 0.4);
            ctx.fillRect(fryX, this.y + this.height - fryHeight, 3, fryHeight);
        }
    }
    drawBomb(ctx) {
        // Red soup bowl
        ctx.fillStyle = '#c1121f';
        ctx.beginPath();
        const radius = this.width / 2;
        ctx.arc(this.x + radius, this.y + radius, radius, 0, Math.PI * 2);
        ctx.fill();
        // Darker soup
        ctx.fillStyle = '#780000';
        ctx.beginPath();
        ctx.arc(this.x + radius, this.y + radius, radius * 0.8, 0, Math.PI * 2);
        ctx.fill();
        // Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(this.x + radius * 1.3, this.y + radius * 0.7, radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawShield(ctx) {
        // Bottle
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        // Cap
        ctx.fillStyle = '#808080';
        ctx.fillRect(this.x + this.width * 0.2, this.y - 5, this.width * 0.6, 5);
        // Label
        ctx.fillStyle = '#457b9d';
        ctx.fillRect(this.x, this.y + this.height * 0.2, this.width, this.height * 0.4);
        // Text "SS" for Secret Sauce
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 12px "Press Start 2P"';
        ctx.fillText('SS', this.x + this.width/2, this.y + this.height * 0.42);
    }

    update() {
        this.y += this.speed;
        if (this.y > 600) { // GAME_HEIGHT
            this.markedForDeletion = true;
        }
    }
}