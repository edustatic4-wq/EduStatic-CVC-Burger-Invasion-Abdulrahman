# Burger Miss Penalty System - Every 3 Misses = 1 Life

## Current Implementation
The game currently has a life loss system where each missed burger or burger collision costs 1 life.

## Required Changes

### 1. Track Missed Burgers
Already added to main.js:
```javascript
let missedBurgersCount = 0; // Track burgers that reached bottom
```

### 2. Modify Burger Miss Logic
Find where burgers reach the bottom (likely in Burger class or game loop) and replace:
```javascript
// OLD CODE (loses 1 life per burger):
lives--;
playMissSound();
```

WITH:
```javascript
// NEW CODE (loses 1 life per 3 burgers):
missedBurgersCount++;

if (missedBurgersCount >= 3) {
    lives--;
    missedBurgersCount = 0; // Reset counter
    playMissSound();
    // Show message: "3 BURGERS MISSED! -1 LIFE"
} else {
    // Show warning: `${3 - missedBurgersCount} MORE MISSES = -1 LIFE`
}
```

### 3. Reset Counter on Game Start
In `startGame()` function, add:
```javascript
missedBurgersCount = 0;
```

### 4. Visual Indicator (Optional Enhancement)
Add a UI element to show missed burger progress:
```html
<div class="missed-indicator">
    <span>Misses: <span id="missed-count">0</span>/3</span>
</div>
```

Update in game loop:
```javascript
document.getElementById('missed-count').textContent = missedBurgersCount;
```

## Benefits
- More forgiving gameplay for younger children
- Allows players to make mistakes without instant punishment  
- Adds strategic element - players can take calculated risks
- Better difficulty curve

## File Locations
- Main logic: `/main.js` (search for where `lives--` appears or where burgers go off-screen)
- UI updates: `/index.html` for visual indicator (optional)
- Styling: `/style.css` for missed burger counter (optional)

## Implementation Status
✅ Variable declared (`missedBurgersCount`)
⏳ Logic needs to be updated where burgers reach bottom/miss
⏳ Reset on game start
⏳ Visual indicator (optional)
