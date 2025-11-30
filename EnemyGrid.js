import Enemy from './Enemy.js';

export default class EnemyGrid {
    constructor(gameWidth, level) {
        this.gameWidth = gameWidth;
        this.x = 0;
        this.y = 30;
        this.width = 0;
        let baseSpeed = 1 + (level - 1) * 0.15; // Base speed scaling
        if (level === 4 || level === 5 || level === 7) {
            this.speed = baseSpeed * 2;
        } else {
            this.speed = baseSpeed;
        }
        this.enemies = [];
        this.createEnemies(level);
    }

    createEnemies(level) {
        const columns = 10;
        const maxRows = Math.min(2 + Math.floor(level / 2), 6);
        const minRows = Math.max(1, Math.floor(maxRows / 2)); // Ensure at least 1 row in the middle
        const enemySpacing = 15;
        for (let c = 0; c < columns; c++) {
            // Calculate how many rows this column should have
            const distanceFromCenter = Math.abs(c - (columns - 1) / 2);
            const maxDistance = (columns - 1) / 2;
            const rowCount = minRows + Math.round((maxRows - minRows) * (distanceFromCenter / maxDistance));
            
            for (let r = 0; r < rowCount; r++) {
                const enemyWidth = 44;
                const enemyHeight = 32;
                let x = c * (enemyWidth + enemySpacing);
                let y = r * (enemyHeight + enemySpacing) + this.y;
                this.enemies.push(new Enemy(x, y));
            }
        }
        
        // Calculate the initial width of the grid
        const lastEnemyInRow = this.enemies[columns - 1];
        this.width = lastEnemyInRow.x + lastEnemyInRow.width;
    }

    draw(ctx) {
        this.enemies.forEach(enemy => enemy.draw(ctx));
    }

    update() {
        this.x += this.speed;

        // Check for wall collision and reverse direction
        if (this.x + this.width >= this.gameWidth || this.x <= 0) {
            this.speed *= -1;
            this.enemies.forEach(enemy => {
                enemy.y += 30;
            });
        }
        // Update individual enemy positions based on the grid's position
        this.enemies.forEach(enemy => {
            enemy.x += this.speed;
        });
        // Filter out deleted enemies
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
    }
}