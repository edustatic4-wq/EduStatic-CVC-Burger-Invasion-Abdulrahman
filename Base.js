export default class Base {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.height = 200; // Much taller restaurant
        this.width = gameWidth * 0.9; // Wider building
        this.x = (gameWidth - this.width) / 2; // Centered
        this.y = this.gameHeight - this.height;
        this.attackState = null; // null, 'flashing', 'rebranded', 'sequenceComplete'
        this.attackStartTime = 0;
        this.customerBobOffset = 0;
        this.customerBobDirection = 1;
    }

    draw(ctx) {
        ctx.save();
        
        // Main building structure
        if (this.attackState === 'flashing' || this.attackState === 'rebranded') {
            ctx.fillStyle = '#e63946'; // Takeover Red
        } else {
            ctx.fillStyle = '#ffc300'; // Cheese Yellow
        }
        ctx.fillRect(this.x, this.y, this.width, this.height);
        // --- Diner Style Roof ---
        ctx.fillStyle = '#7b2d26'; // Red roof color
        ctx.beginPath();
        const roofHeight = 50;
        const roofY = this.y - 15; // Start roof higher to overlap main building
        const roofDip = 15;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, roofY + roofDip);
        // Smoother, more continuous curve for the roof
        ctx.quadraticCurveTo(this.x, roofY, this.x + roofDip, roofY);
        ctx.lineTo(this.x + this.width - roofDip, roofY);
        ctx.quadraticCurveTo(this.x + this.width, roofY, this.x + this.width, roofY + roofDip);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.closePath();
        ctx.fill();
        // --- Redesigned Door on the right ---
        const doorWidth = 120;
        const doorHeight = this.height - 40;
        const doorX = this.x + this.width - doorWidth - 50; // 50px from the right edge
        const doorY = this.y + 40;
        // Door Frame
        ctx.fillStyle = '#5C3A21'; // Wood color for frame
        ctx.fillRect(doorX, doorY, doorWidth, doorHeight);
        // Glass Pane
        ctx.fillStyle = 'rgba(173, 216, 230, 0.7)'; // Light blue, semi-transparent for glass
        ctx.fillRect(doorX + 15, doorY + 15, doorWidth - 30, doorHeight - 30);
        // "Aboodi's Burgers" sign on door - Much Larger
        ctx.fillStyle = '#fca311';
        ctx.fillRect(doorX + 20, doorY + 30, doorWidth - 40, 45);
        ctx.fillStyle = '#7b2d26';
        ctx.font = '13px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (this.attackState === 'flashing' || this.attackState === 'rebranded') {
            ctx.fillText('Burger', doorX + doorWidth / 2, doorY + 45);
            ctx.fillText('Bot', doorX + doorWidth / 2, doorY + 60);
        } else {
            ctx.fillText('EduStatic', doorX + doorWidth / 2, doorY + 45);
            ctx.fillText('Burgers', doorX + doorWidth / 2, doorY + 60);
        }
        // Doorknob
        ctx.fillStyle = '#fca311';
        ctx.beginPath();
        ctx.arc(doorX + doorWidth - 20, doorY + doorHeight / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        // --- Redesigned Windows on the left ---
        const drawWindowAndCustomers = (winX, bobOffset, textLine1, textLine2) => {
            const winY = this.y + 50;
            const winWidth = 180;
            const winHeight = 100;
            // Use the same blue as the door for consistency
            ctx.fillStyle = 'rgba(173, 216, 230, 0.8)';
            ctx.fillRect(winX, winY, winWidth, winHeight);
            
            // Add window text
            ctx.fillStyle = '#0d1b2a'; // Dark text for contrast
            ctx.font = '12px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(textLine1, winX + winWidth / 2, winY + 25);
            if(textLine2) {
                ctx.fillText(textLine2, winX + winWidth / 2, winY + 45);
            }
            
            // Customers inside (behind the text)
            ctx.fillStyle = '#2c3e50';
            ctx.beginPath();
            ctx.arc(winX + 50, winY + 75 + bobOffset, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(winX + 130, winY + 70 - bobOffset, 14, 0, Math.PI * 2);
            ctx.fill();
            // Window Frame
            ctx.strokeStyle = '#4a4e69';
            ctx.lineWidth = 6;
            ctx.strokeRect(winX, winY, winWidth, winHeight);
        };
        if (this.attackState === 'flashing' || this.attackState === 'rebranded') {
            drawWindowAndCustomers(this.x + 40, this.customerBobOffset, 'Space Burgers');
            drawWindowAndCustomers(this.x + 250, -this.customerBobOffset, 'Space Burgers');
            drawWindowAndCustomers(this.x + 460, this.customerBobOffset * 0.5, 'Space Burgers');
        } else {
            drawWindowAndCustomers(this.x + 40, this.customerBobOffset, 'EduStatic Beef', 'Burgers');
            drawWindowAndCustomers(this.x + 250, -this.customerBobOffset, 'EduStatic Cheese', 'Burgers');
            drawWindowAndCustomers(this.x + 460, this.customerBobOffset * 0.5, 'EduStatic', 'Juice');
        }
        // --- New Sign Logic ---
        const mainSignWidth = 240;
        const mainSignHeight = 60;
        const mainSignCenterX = this.x + (this.width * 2) / 3; // Position sign 2/3 of the way from the left
        const mainSignCenterY = this.y - mainSignHeight - 60; // Y position of the main sign's center
        // Draw sign post
        const postWidth = 12;
        ctx.fillStyle = '#5C3A21'; // Dark wood color
        ctx.fillRect(mainSignCenterX - postWidth / 2, mainSignCenterY - mainSignHeight / 2, postWidth, this.y - (mainSignCenterY - mainSignHeight / 2));
        
        // Draw Main Sign (Rounded Rectangle)
        if (this.attackState === 'rebranded') {
            ctx.fillStyle = '#e63946'; // Takeover Red
            ctx.strokeStyle = '#780000'; // Darker red border
        } else {
            ctx.fillStyle = '#ffc300'; // Normal Yellow
            ctx.strokeStyle = '#fca311'; // Normal Orange
        }
        ctx.lineWidth = 5;
        ctx.beginPath();
        const signX = mainSignCenterX - mainSignWidth / 2;
        const signY = mainSignCenterY - mainSignHeight / 2;
        ctx.roundRect(signX, signY, mainSignWidth, mainSignHeight, 15);
        ctx.fill();
        ctx.stroke();
        // Main Sign Text
        ctx.fillStyle = '#FFFFFF'; // White text
        ctx.font = '16px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (this.attackState === 'flashing') {
            if (Math.floor(Date.now() / 200) % 2 === 0) ctx.fillStyle = '#f1faee';
            else ctx.fillStyle = '#ffc300'; // Flash to sign's yellow background
            ctx.fillText('EDUSTATIC BURGERS', mainSignCenterX, mainSignCenterY + 2);
        } else if (this.attackState === 'rebranded') {
            if (Math.floor(Date.now() / 200) % 2 === 0) {
                 ctx.fillStyle = '#FFFFFF'; // White text
            } else {
                 ctx.fillStyle = '#e63946'; // Flash to sign's red background
            }
            ctx.fillText('BURGER BOT', mainSignCenterX, mainSignCenterY + 2);
        } else {
            ctx.fillText('EDUSTATIC BURGERS', mainSignCenterX, mainSignCenterY + 2);
        }
        // Draw Sub-Sign ("Grilled Cheese")
        const subSignWidth = 180;
        const subSignHeight = 30;
        const subSignY = mainSignCenterY + mainSignHeight / 2 + subSignHeight / 2 + 15;
        
        // Chains for sub-sign
        ctx.strokeStyle = '#4a4e69';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mainSignCenterX - 60, mainSignCenterY + mainSignHeight / 2);
        ctx.lineTo(mainSignCenterX - 60, subSignY - subSignHeight / 2);
        ctx.moveTo(mainSignCenterX + 60, mainSignCenterY + mainSignHeight / 2);
        ctx.lineTo(mainSignCenterX + 60, subSignY - subSignHeight / 2);
        ctx.stroke();
        
        // Sub-sign rectangle
        ctx.fillStyle = '#a18a74'; // Wood color to match building
        ctx.fillRect(mainSignCenterX - subSignWidth / 2, subSignY - subSignHeight / 2, subSignWidth, subSignHeight);
        ctx.strokeRect(mainSignCenterX - subSignWidth / 2, subSignY - subSignHeight / 2, subSignWidth, subSignHeight);
        
        // Sub-sign text
        if (this.attackState !== 'rebranded') {
            ctx.fillStyle = '#f1faee';
            ctx.font = '11px "Press Start 2P"';
            ctx.fillText('Best Burgers!', mainSignCenterX, subSignY + 2);
        }

        ctx.restore();
    }
    update() {
        if (this.attackState === 'flashing' && Date.now() - this.attackStartTime > 2000) {
            this.attackState = 'rebranded'; // The visual state is now 'rebranded'
        }
        
        // After the full 5 seconds, signal that the sequence is over.
        if (this.attackState === 'rebranded' && Date.now() - this.attackStartTime > 5000) {
            this.attackState = 'sequenceComplete';
        }
        
        // Update customer bobbing animation
        this.customerBobOffset += this.customerBobDirection * 0.1;
        if (Math.abs(this.customerBobOffset) > 2) {
            this.customerBobDirection *= -1;
        }
    }
    startAttackSequence() {
        if (!this.attackState) { // Prevent re-triggering
            this.attackState = 'flashing';
            this.attackStartTime = Date.now();
        }
    }
}