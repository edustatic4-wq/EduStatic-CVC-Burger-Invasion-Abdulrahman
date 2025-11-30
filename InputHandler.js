export default class InputHandler {
    constructor(player, enemyGrid) {
        this.player = player;
        this.enemyGrid = enemyGrid;
        document.addEventListener('keydown', (event) => {
            switch (event.key) {
                case 'ArrowLeft':
                case 'a':
                    this.player.moveLeft();
                    break;
                case 'ArrowRight':
                case 'd':
                    this.player.moveRight();
                    break;
                case ' ': // Spacebar
                    this.player.shoot(this.enemyGrid);
                    break;
            }
        });

        document.addEventListener('keyup', (event) => {
            switch (event.key) {
                case 'ArrowLeft':
                case 'a':
                    if (this.player.speed < 0) this.player.stop();
                    break;
                case 'ArrowRight':
                case 'd':
                    if (this.player.speed > 0) this.player.stop();
                    break;
            }
        });
        // Touch Controls
        const leftBtn = document.getElementById('touch-left');
        const rightBtn = document.getElementById('touch-right');
        const shootBtn = document.getElementById('touch-shoot');
        let shootInterval = null;
        const handleMoveStart = (direction) => {
            if (direction === 'left') {
                this.player.moveLeft();
            } else {
                this.player.moveRight();
            }
        };
        const handleMoveEnd = (direction) => {
            if (direction === 'left' && this.player.speed < 0) {
                this.player.stop();
            } else if (direction === 'right' && this.player.speed > 0) {
                this.player.stop();
            }
        };
        const handleShootStart = () => {
             this.player.shoot(this.enemyGrid); // Initial shot
             if (shootInterval) clearInterval(shootInterval);
             shootInterval = setInterval(() => {
                 this.player.shoot(this.enemyGrid);
             }, 200); // Continuous fire
        };
        
        const handleShootEnd = () => {
            clearInterval(shootInterval);
            shootInterval = null;
        };
        
        // Touch events
        leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); handleMoveStart('left'); }, { passive: false });
        leftBtn.addEventListener('touchend', (e) => { e.preventDefault(); handleMoveEnd('left'); }, { passive: false });
        rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); handleMoveStart('right'); }, { passive: false });
        rightBtn.addEventListener('touchend', (e) => { e.preventDefault(); handleMoveEnd('right'); }, { passive: false });
        shootBtn.addEventListener('touchstart', (e) => { e.preventDefault(); handleShootStart(); }, { passive: false });
        shootBtn.addEventListener('touchend', (e) => { e.preventDefault(); handleShootEnd(); }, { passive: false });
        // Mouse events (for testing on desktop)
        leftBtn.addEventListener('mousedown', () => handleMoveStart('left'));
        leftBtn.addEventListener('mouseup', () => handleMoveEnd('left'));
        rightBtn.addEventListener('mousedown', () => handleMoveStart('right'));
        rightBtn.addEventListener('mouseup', () => handleMoveEnd('right'));
        shootBtn.addEventListener('mousedown', () => handleShootStart());
        shootBtn.addEventListener('mouseup', () => handleShootEnd());
        shootBtn.addEventListener('mouseleave', () => handleShootEnd());
    }
}