import { addAmbientBackdrop, burstFX } from '../ui/GameFX';
import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, GameState, PALETTE, SCENES } from '../config/constants';
import { platformAdapter } from '../platform';
import { saveManager } from '../storage/SaveManager';
import { formatScore, getTextResolution } from '../utils/helpers';

export class GameScene extends Phaser.Scene {
  private state: GameState = 'PLAYING';
  private gfx!: Phaser.GameObjects.Graphics;
  private hudText!: Phaser.GameObjects.Text;
  private size = 4; private walls: boolean[][] = []; private target: number[][] = [];
  private level = 1; private score = 0;
  constructor() { super(SCENES.GAME); }
  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);
    addAmbientBackdrop(this, PALETTE.accent, 14);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (this.state === 'PLAYING') burstFX(this, p.x, p.y, PALETTE.accent, 12); });
    this.state = 'PLAYING'; this.level = 1; this.score = 0;
    this.gfx = this.add.graphics();
    this.hudText = this.add.text(20, 18, '', { fontFamily: GAME_CONSTANTS.MONO_FAMILY, fontSize: '14px', fontStyle: 'bold', color: PALETTE.accentCss }).setResolution(getTextResolution()).setDepth(5);
    const pBtn = this.add.text(this.scale.width - 22, 22, '⏸', { fontSize: '22px', color: '#f8fafc' }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).setDepth(5);
    pBtn.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { e.stopPropagation(); this.pauseGame(); });
    this.loadLevel();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.state !== 'PLAYING' || (p.x > this.scale.width - 70 && p.y < 70)) return;
      const { gx, gy, cell } = this.gridOrigin();
      const c = Math.floor((p.x - gx) / cell); const r = Math.floor((p.y - gy) / cell);
      if (r >= 0 && r < this.size && c >= 0 && c < this.size) { this.toggleCell(r, c); }
    });
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Escape' || e.code === 'KeyP') this.pauseGame(); };
    window.addEventListener('keydown', onKey); this.events.once('shutdown', () => window.removeEventListener('keydown', onKey));
    platformAdapter.reportGameStart(); this.expose();
  }
  private loadLevel(): void {
    this.walls = Array.from({ length: this.size }, () => Array(this.size).fill(false));
    this.target = Array.from({ length: this.size }, (_, r) => Array.from({ length: this.size }, (_, c) => (r + c + this.level) % 2 === 0 ? 1 : 0));
    this.render();
  }
  private gridOrigin() {
    const cell = Math.min(82, Math.floor((Math.min(this.scale.width, this.scale.height) - 150) / this.size));
    return { cell, gx: (this.scale.width - cell * this.size) / 2, gy: (this.scale.height - cell * this.size) / 2 + 12 };
  }
  private toggleCell(r: number, c: number): void {
    audioManager.unlock(); audioManager.playClick();
    this.walls[r][c] = !this.walls[r][c];
    const done = this.walls.every((row, ri) => row.every((v, ci) => v === (this.target[ri][ci] === 1)));
    if (done) {
      this.score += 120; this.level += 1;
      if (this.level > 4) {
        this.state = 'GAME_OVER';
        const isNewBest = saveManager.recordRun(this.score, this.score, 0);
        platformAdapter.reportScore(this.score);
        this.scene.launch(SCENES.GAME_OVER, { score: this.score, bestScore: saveManager.getBestScore(), isNewBest, label: 'GARDEN BALANCED!' });
      } else this.time.delayedCall(250, () => this.loadLevel());
    }
    this.render(); this.expose();
  }
  public pauseGame(): void { if (this.state !== 'PLAYING') return; this.state = 'PAUSED'; this.scene.pause(); this.scene.launch(SCENES.PAUSE); this.expose(); }
  public resumeFromPause(): void { if (this.state !== 'PAUSED') return; this.state = 'PLAYING'; this.scene.resume(); this.expose(); }
  private render(): void {
    const { cell, gx, gy } = this.gridOrigin();
    const g = this.gfx; g.clear(); 
    for (let r = 0; r < this.size; r++) for (let c = 0; c < this.size; c++) {
      const x = gx + c * cell; const y = gy + r * cell;
      const needShade = this.target[r][c] === 1; const hasWall = this.walls[r][c];
      g.fillStyle(hasWall ? 0x1e293b : needShade ? 0x064e3b : PALETTE.panel, 1).fillRoundedRect(x + 4, y + 4, cell - 8, cell - 8, 12);
      g.lineStyle(2, hasWall === needShade ? PALETTE.accent : 0x334155, 0.9).strokeRoundedRect(x + 4, y + 4, cell - 8, cell - 8, 12);
      if (needShade && !hasWall) g.fillStyle(PALETTE.accentLight, 0.85).fillCircle(x + cell / 2, y + cell / 2, 10);
      if (hasWall) g.fillStyle(0x475569, 1).fillRoundedRect(x + 16, y + 16, cell - 32, cell - 32, 6);
    }
    this.hudText.setText(`BED ${this.level}/4 · TAP SHADED FLOWERS · SCORE ${formatScore(this.score)}`);
  }
  private expose(): void { (window as unknown as Record<string, unknown>).__SHADOW_GARDEN__ = { state: this.state, score: this.score, level: this.level }; }
}

