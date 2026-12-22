export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
export const PALETTE = { bgDeep: 0x07140f, panel: 0x0f261d, accent: 0x10b981, accentLight: 0xa7f3d0, danger: 0xef4444, textPrimary: '#f8fafc', textSecondary: '#cbd5e1', textMuted: '#94a3b8', accentCss: '#10b981' } as const;
export const GAME_CONSTANTS = { GAME_ID: 'GAME-014', TITLE: 'SHADOW GARDEN', STORAGE_KEY: 'shadow_garden_v1', FONT_FAMILY: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif", MONO_FAMILY: "'SF Mono', 'Fira Code', Consolas, monospace" } as const;
export const SCENES = { BOOT: 'BootScene', PRELOAD: 'PreloadScene', MENU: 'MenuScene', GAME: 'GameScene', PAUSE: 'PauseScene', GAME_OVER: 'GameOverScene' } as const;
