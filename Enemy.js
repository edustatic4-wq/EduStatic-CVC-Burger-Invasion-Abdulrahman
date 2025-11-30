export default class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 44;
        this.height = 32;
        this.color = '#e63946'; // A beefy red color
        this.markedForDeletion = false;
        // This property is now checked in the collision handler.
        // It's null here because regular enemies don't shoot, but could be extended.
        this.projectiles = null; 
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const w = this.width;
        const h = this.height;
        // --- Robot Burger Spaceship Design ---
        // Bottom Bun / Thruster section
        ctx.fillStyle = '#D98E2A';
        ctx.beginPath();
        ctx.roundRect(0, h * 0.7, w, h * 0.3, [0, 0, 10, 10]);
        ctx.fill();
        // Robotic Legs
        ctx.fillStyle = '#4a4e69'; // Dark metal color
        ctx.fillRect(w * 0.2, h * 0.9, w * 0.15, h * 0.2); // Left leg
        ctx.fillRect(w * 0.65, h * 0.9, w * 0.15, h * 0.2); // Right leg
        
        // Patty
        ctx.fillStyle = '#723412'; // Brown patty color
        ctx.fillRect(w * 0.05, h * 0.55, w * 0.9, h * 0.2);
        
        // Lettuce
        ctx.fillStyle = '#5C8E4A'; // Green lettuce color
        ctx.fillRect(w * 0.05, h * 0.45, w * 0.9, h * 0.1);
        // Top Bun / Cockpit section
        ctx.fillStyle = '#F2A63B';
        ctx.beginPath();
        ctx.moveTo(w * 0.05, h * 0.5);
        ctx.quadraticCurveTo(w / 2, -h * 0.2, w * 0.95, h * 0.5);
        ctx.closePath();
        ctx.fill();
        
        // Sesame Seeds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(w * 0.3, h * 0.2, 2, 2);
        ctx.fillRect(w * 0.45, h * 0.1, 2, 2);
        ctx.fillRect(w * 0.65, h * 0.25, 2, 2);
        
        // Cockpit Window
        ctx.fillStyle = '#6C7A89'; // Grey glass color
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.3, w * 0.15, Math.PI, 0);
        ctx.fill();
        // Window Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.3, w * 0.15, Math.PI * 1.1, Math.PI * 1.4);
        ctx.fill();
        ctx.restore();
    }
}