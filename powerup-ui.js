// Power-up UI management - separate from canvas to avoid blocking gameplay
const powerupIndicator = document.getElementById('powerup-indicator');
const powerupIcon = document.getElementById('powerup-icon');
const powerupText = document.getElementById('powerup-text');
const powerupTimerFill = document.getElementById('powerup-timer-fill');

export function showPowerUpIndicator(type, duration) {
    powerupIndicator.style.display = 'flex';
    powerupIndicator.className = 'powerup-indicator ' + type;
    
    if (type === 'slowmo') {
        powerupIcon.textContent = '🕐';
        powerupText.textContent = 'SLOW MOTION';
    } else if (type === 'rapidfire') {
        powerupIcon.textContent = '⚡';
        powerupText.textContent = 'RAPID FIRE';
    }
    
    // Start timer animation
    powerupTimerFill.style.width = '100%';
}

export function updatePowerUpIndicator(timeRemaining, totalDuration) {
    const percentage = (timeRemaining / totalDuration) * 100;
    powerupTimerFill.style.width = percentage + '%';
}

export function hidePowerUpIndicator() {
    powerupIndicator.style.display = 'none';
}
