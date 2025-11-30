// A central place for all sound assets and their configurations.

function createSound(src, volume, loop = false) {
    const sound = new Audio(src);
    sound.volume = volume;
    sound.loop = loop;
    return sound;
}

export const powerUpSound = createSound('https://play.rosebud.ai/assets/Retro PowerUP 23.wav?2yi1', 0.5);
export const shieldUpSound = createSound('https://play.rosebud.ai/assets/Retro Magic Protection 01.wav?ErmH', 0.6);
export const shieldDownSound = createSound('https://play.rosebud.ai/assets/Retro Descending Short 20.wav?rsgb', 0.6);
export const bombSound = createSound('https://play.rosebud.ai/assets/Retro Magic 34.wav?y5xQ', 0.7);
export const bossExplosionSound = createSound('https://play.rosebud.ai/assets/Retro Magic 54.wav?h93f', 0.8);
export const bossHitSound = createSound('https://play.rosebud.ai/assets/Retro PickUp 18.wav?FiJk', 0.5);
export const shootSound = createSound('https://play.rosebud.ai/assets/Retro Gun SingleShot 04.wav?TzeI', 0.2);
export const invaderDestroyedSound = createSound('https://play.rosebud.ai/assets/Retro PickUp Coin 07.wav?3Lvp', 0.4);
export const winSound = createSound('https://play.rosebud.ai/assets/Retro PowerUP StereoUP 05.wav?6rFy', 0.5);
export const coinSound = createSound('https://play.rosebud.ai/assets/Retro PickUp Coin 04.wav?rCVB', 0.5);
export const shuttleDropSound = createSound('https://play.rosebud.ai/assets/Retro Weapon Gun LoFi 03.wav?jxl7', 0.6);
export const laserChargeSound = createSound('https://play.rosebud.ai/assets/Retro PowerUP 09.wav?8JEB', 0.4, true);
export const playerExplosionSound = createSound('https://play.rosebud.ai/assets/Retro Magic 54.wav?h93f', 0.7);