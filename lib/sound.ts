import { Audio } from 'expo-av';
import { Platform } from 'react-native';

// ─── Web helpers ───────────────────────────────────────────────────────────

function webBeep(freq: number, duration: number, delayMs = 0) {
  setTimeout(() => {
    try {
      const AudioCtx = window.AudioContext ?? (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx  = new AudioCtx();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch { /* AudioContext blocked or unavailable */ }
  }, delayMs);
}

// ─── Native helper ─────────────────────────────────────────────────────────

async function playNativeAsset(asset: number): Promise<void> {
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
  const { sound } = await Audio.Sound.createAsync(asset);
  await sound.playAsync();
  sound.setOnPlaybackStatusUpdate(status => {
    if (status.isLoaded && status.didJustFinish) sound.unloadAsync();
  });
}

// ─── Public API ────────────────────────────────────────────────────────────

// Two ascending tones — bill request
export async function playBillAlert(): Promise<void> {
  if (Platform.OS === 'web') {
    webBeep(660, 0.18);
    webBeep(880, 0.22, 220);
    return;
  }
  try {
    await playNativeAsset(require('../assets/sounds/bill-alert.wav'));
  } catch { /* silent — audio permission denied or device limitation */ }
}

// Three short identical tones — waiter call
export async function playWaiterAlert(): Promise<void> {
  if (Platform.OS === 'web') {
    webBeep(880, 0.12);
    webBeep(880, 0.12, 180);
    webBeep(880, 0.12, 360);
    return;
  }
  try {
    await playNativeAsset(require('../assets/sounds/waiter-alert.wav'));
  } catch { /* silent */ }
}
