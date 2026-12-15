class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    this._buildTextures();
    this.scene.start('Cutscene');
  }

  _buildTextures() {
    const g = this.make.graphics({ add: false });

    // ── Floor tile (main station) ─────────────────────────────────
    g.fillStyle(0x16213e);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x1e3a5f, 0.7);
    g.strokeRect(0, 0, 32, 32);
    g.fillStyle(0x1e3a5f);
    g.fillCircle(2, 2, 1.5); g.fillCircle(30, 2, 1.5);
    g.fillCircle(2, 30, 1.5); g.fillCircle(30, 30, 1.5);
    g.generateTexture('floor', 32, 32);
    g.clear();

    // ── Floor tile (launch bay) ───────────────────────────────────
    g.fillStyle(0x0d2235);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x1a3550, 0.7);
    g.strokeRect(0, 0, 32, 32);
    // Bay grid lines
    g.lineStyle(1, 0x1a3550, 0.4);
    g.lineBetween(0, 16, 32, 16);
    g.lineBetween(16, 0, 16, 32);
    g.generateTexture('floor-bay', 32, 32);
    g.clear();

    // ── Wall tile ─────────────────────────────────────────────────
    g.fillStyle(0x0a0f1a);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x14263d);
    g.fillRect(2, 2, 28, 28);
    // Tech panel recesses
    g.fillStyle(0x0d1b2a);
    g.fillRect(5, 5, 10, 22);
    g.fillRect(17, 5, 10, 22);
    // Blue trim strip at bottom
    g.fillStyle(0x1e4d7a);
    g.fillRect(0, 29, 32, 3);
    g.generateTexture('wall', 32, 32);
    g.clear();

    // ── Window tile (space outside) ───────────────────────────────
    g.fillStyle(0x020a18);
    g.fillRect(0, 0, 32, 32);
    // Metal frame
    g.lineStyle(3, 0x2a4a6a);
    g.strokeRect(1, 1, 30, 30);
    g.lineStyle(1, 0x1a3050);
    g.strokeRect(4, 4, 24, 24);
    // Stars (fixed positions)
    g.fillStyle(0xffffff);
    [[5,7],[14,4],[23,10],[8,19],[26,22],[11,13],[28,6],[6,27],[20,16],[17,28]].forEach(([x,y]) => {
      g.fillRect(x, y, 1, 1);
    });
    // Dying star (orange-red glow — Kepler-7)
    g.fillStyle(0xff6600, 0.9);
    g.fillCircle(27, 5, 2.5);
    g.fillStyle(0xff9900, 0.5);
    g.fillCircle(27, 5, 4);
    g.generateTexture('window', 32, 32);
    g.clear();

    // ── Terminal (interactive console) ────────────────────────────
    // 32×40 — monitor above a desk
    // Desk base
    g.fillStyle(0x1a3356);
    g.fillRect(0, 24, 32, 16);
    g.lineStyle(1, 0x2a5080);
    g.strokeRect(0, 24, 32, 16);
    // Monitor frame
    g.fillStyle(0x101828);
    g.fillRect(2, 0, 28, 24);
    g.lineStyle(2, 0x2a5080);
    g.strokeRect(2, 0, 28, 24);
    // Screen
    g.fillStyle(0x011a0d);
    g.fillRect(5, 3, 22, 17);
    // Scanlines
    g.fillStyle(0x022c18);
    for (let sy = 3; sy < 20; sy += 2) g.fillRect(5, sy, 22, 1);
    // Green data display
    g.fillStyle(0x00ff44);
    g.fillRect(7, 5, 14, 2);
    g.fillRect(7, 9, 10, 2);
    g.fillRect(7, 13, 17, 2);
    g.fillRect(7, 17, 7, 2);
    // Keyboard
    g.fillStyle(0x1e3d60);
    g.fillRect(6, 26, 20, 8);
    g.fillStyle(0x14293f);
    for (let kx = 7; kx < 25; kx += 4) g.fillRect(kx, 27, 3, 6);
    // Status LED (green = active)
    g.fillStyle(0x00ff44);
    g.fillCircle(27, 27, 2);
    g.generateTexture('terminal', 32, 40);
    g.clear();

    // ── Terminal (solved — green tint) ────────────────────────────
    g.fillStyle(0x1a3356);
    g.fillRect(0, 24, 32, 16);
    g.lineStyle(1, 0x00aa44);
    g.strokeRect(0, 24, 32, 16);
    g.fillStyle(0x101828);
    g.fillRect(2, 0, 28, 24);
    g.lineStyle(2, 0x00aa44);
    g.strokeRect(2, 0, 28, 24);
    g.fillStyle(0x011a0d);
    g.fillRect(5, 3, 22, 17);
    // Checkmark on screen
    g.fillStyle(0x00ff44);
    g.fillRect(10, 12, 3, 5);
    g.fillRect(13, 15, 2, 3);
    g.fillRect(15, 10, 2, 8);
    g.fillStyle(0x1e3d60);
    g.fillRect(6, 26, 20, 8);
    g.fillStyle(0x00ff44);
    g.fillCircle(27, 27, 2);
    g.generateTexture('terminal-solved', 32, 40);
    g.clear();

    // ── Door (locked) ─────────────────────────────────────────────
    g.fillStyle(0x1e3356);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(2, 0xcc2222);
    g.strokeRect(1, 1, 30, 30);
    // Hazard stripes
    g.fillStyle(0xcc2222);
    g.fillRect(0, 0, 32, 4);
    g.fillRect(0, 28, 32, 4);
    // Door panel
    g.fillStyle(0x2d4a7a);
    g.fillRect(4, 4, 24, 24);
    // Lock icon body
    g.fillStyle(0xee2222);
    g.fillRect(10, 15, 12, 10);
    // Lock shackle (arc shape via rect approximation)
    g.fillStyle(0xee2222);
    g.fillRect(10, 12, 3, 5);
    g.fillRect(19, 12, 3, 5);
    g.fillRect(10, 10, 12, 4);
    g.fillStyle(0x2d4a7a);
    g.fillRect(12, 12, 8, 4);
    // Keyhole
    g.fillStyle(0x1e3356);
    g.fillCircle(16, 18, 2);
    g.fillRect(15, 20, 2, 3);
    g.generateTexture('door-locked', 32, 32);
    g.clear();

    // ── Door (open) ───────────────────────────────────────────────
    g.fillStyle(0x16213e);
    g.fillRect(0, 0, 32, 32);
    // Grid like floor
    g.lineStyle(1, 0x1e3a5f, 0.5);
    g.strokeRect(0, 0, 32, 32);
    // Green arrows → passage open
    g.fillStyle(0x00dd55);
    g.fillTriangle(6, 10, 14, 16, 6, 22);
    g.fillTriangle(14, 10, 22, 16, 14, 22);
    g.generateTexture('door-open', 32, 32);
    g.clear();

    // ── Ship ──────────────────────────────────────────────────────
    // 48×72 rocket
    // Thrusters (bottom)
    g.fillStyle(0xff6600);
    g.fillEllipse(24, 68, 20, 10);
    g.fillStyle(0xffcc00);
    g.fillEllipse(24, 65, 12, 8);
    // Fins
    g.fillStyle(0xcc3333);
    g.fillTriangle(10, 56, 18, 42, 18, 56);
    g.fillTriangle(38, 56, 30, 42, 30, 56);
    // Body
    g.fillStyle(0xd8dde8);
    g.fillRect(16, 14, 16, 48);
    // Nose cone
    g.fillStyle(0xe8ecf4);
    g.fillTriangle(16, 14, 32, 14, 24, 2);
    // Cockpit window
    g.fillStyle(0x1a6fa8);
    g.fillEllipse(24, 24, 12, 10);
    g.fillStyle(0x4db8ff, 0.6);
    g.fillEllipse(21, 22, 5, 4);
    // Side detail
    g.fillStyle(0xb0b8cc);
    g.fillRect(16, 36, 2, 10);
    g.fillRect(30, 36, 2, 10);
    // Name stripe
    g.fillStyle(0xcc3333);
    g.fillRect(16, 44, 16, 4);
    g.generateTexture('ship', 48, 72);
    g.clear();

    // ── Particle (fire/explosion) ─────────────────────────────────
    g.fillStyle(0xff6600);
    g.fillCircle(4, 4, 4);
    g.generateTexture('particle', 8, 8);
    g.clear();

    // ── Astronaut spritesheet ─────────────────────────────────────
    // 288×32: 12 frames (24×32 each)
    // Frame layout: DOWN(0-2) UP(3-5) LEFT(6-8) RIGHT(9-11)
    for (let i = 0; i < 12; i++) {
      const dir = Math.floor(i / 3);   // 0=down,1=up,2=left,3=right
      const frame = i % 3;
      const fx = i * 24;
      this._drawAstronaut(g, fx, 0, dir, frame);
    }
    g.generateTexture('astro', 288, 32);
    g.clear();

    // ── HUD bar background ────────────────────────────────────────
    g.fillStyle(0x020810, 0.9);
    g.fillRect(0, 0, 800, 36);
    g.lineStyle(1, 0x2563eb);
    g.lineBetween(0, 36, 800, 36);
    g.generateTexture('hud-bar', 800, 37);
    g.clear();

    // ── Alert flash overlay ───────────────────────────────────────
    g.fillStyle(0xff0000, 0.25);
    g.fillRect(0, 0, 800, 576);
    g.generateTexture('alert-overlay', 800, 576);
    g.clear();

    // Register the 12 individual frames so Phaser uses them as a spritesheet
    const astroTex = this.textures.get('astro');
    for (let i = 0; i < 12; i++) {
      astroTex.add(i, 0, i * 24, 0, 24, 32);
    }

    g.destroy();
  }

  _drawAstronaut(g, ox, oy, dir, frame) {
    // ox,oy = top-left of this 24×32 frame
    const SUIT   = 0xe2e8f0;
    const SUIT2  = 0xbdc6d6;
    const VISOR  = 0x1d4ed8;
    const SHINE  = 0x60a5fa;
    const GLOVE  = 0x374151;
    const BADGE  = 0xef4444;
    const PACK   = 0x94a3b8;

    // Walk cycle: leg offset
    const legL = frame === 0 ? 2 : frame === 2 ? -1 : 0;
    const legR = frame === 0 ? -1 : frame === 2 ? 2 : 0;

    if (dir === 0) {
      // ── Facing DOWN (front view) ──────────────────────
      // Helmet
      g.fillStyle(SUIT);
      g.fillRoundedRect(ox + 5, oy + 1, 14, 13, 6);
      // Visor
      g.fillStyle(VISOR);
      g.fillRect(ox + 7, oy + 5, 10, 5);
      g.fillStyle(SHINE);
      g.fillRect(ox + 8, oy + 6, 3, 2);
      // Body
      g.fillStyle(SUIT);
      g.fillRect(ox + 4, oy + 14, 16, 10);
      // Arms
      g.fillStyle(SUIT2);
      g.fillRect(ox + 1, oy + 14, 3, 9);
      g.fillRect(ox + 20, oy + 14, 3, 9);
      // Gloves
      g.fillStyle(GLOVE);
      g.fillRect(ox + 1, oy + 22, 3, 2);
      g.fillRect(ox + 20, oy + 22, 3, 2);
      // Badge
      g.fillStyle(BADGE);
      g.fillRect(ox + 9, oy + 16, 6, 4);
      // Legs
      g.fillStyle(SUIT2);
      g.fillRect(ox + 5, oy + 24, 5, 6 + legL);
      g.fillRect(ox + 14, oy + 24, 5, 6 + legR);
      // Boots
      g.fillStyle(GLOVE);
      g.fillRect(ox + 4, oy + 29 + legL, 7, 2);
      g.fillRect(ox + 13, oy + 29 + legR, 7, 2);

    } else if (dir === 1) {
      // ── Facing UP (back view) ─────────────────────────
      g.fillStyle(SUIT2);
      g.fillRoundedRect(ox + 5, oy + 1, 14, 13, 6);
      // Backpack
      g.fillStyle(PACK);
      g.fillRect(ox + 7, oy + 4, 10, 8);
      g.fillStyle(0x64748b);
      g.fillRect(ox + 9, oy + 6, 3, 4);
      g.fillRect(ox + 14, oy + 6, 3, 4);
      // Body
      g.fillStyle(SUIT);
      g.fillRect(ox + 4, oy + 14, 16, 10);
      g.fillStyle(SUIT2);
      g.fillRect(ox + 1, oy + 14, 3, 9);
      g.fillRect(ox + 20, oy + 14, 3, 9);
      g.fillStyle(GLOVE);
      g.fillRect(ox + 1, oy + 22, 3, 2);
      g.fillRect(ox + 20, oy + 22, 3, 2);
      g.fillStyle(SUIT2);
      g.fillRect(ox + 5, oy + 24, 5, 6 + legL);
      g.fillRect(ox + 14, oy + 24, 5, 6 + legR);
      g.fillStyle(GLOVE);
      g.fillRect(ox + 4, oy + 29 + legL, 7, 2);
      g.fillRect(ox + 13, oy + 29 + legR, 7, 2);

    } else if (dir === 2) {
      // ── Facing LEFT ───────────────────────────────────
      // Helmet (sideways)
      g.fillStyle(SUIT);
      g.fillEllipse(ox + 11, oy + 8, 14, 15);
      // Visor on left side
      g.fillStyle(VISOR);
      g.fillRect(ox + 4, oy + 5, 7, 6);
      g.fillStyle(SHINE);
      g.fillRect(ox + 5, oy + 6, 2, 2);
      // Body (thinner)
      g.fillStyle(SUIT);
      g.fillRect(ox + 7, oy + 15, 10, 10);
      // One arm visible
      g.fillStyle(SUIT2);
      g.fillRect(ox + 3, oy + 16, 5, 7);
      g.fillStyle(GLOVE);
      g.fillRect(ox + 2, oy + 22, 5, 2);
      // Legs (side walk)
      g.fillStyle(SUIT2);
      g.fillRect(ox + 7, oy + 25, 5, 6 + legL);
      g.fillRect(ox + 12, oy + 25, 5, 6 + legR);
      g.fillStyle(GLOVE);
      g.fillRect(ox + 5, oy + 30 + legL, 7, 2);
      g.fillRect(ox + 10, oy + 30 + legR, 7, 2);

    } else {
      // ── Facing RIGHT ──────────────────────────────────
      g.fillStyle(SUIT);
      g.fillEllipse(ox + 13, oy + 8, 14, 15);
      g.fillStyle(VISOR);
      g.fillRect(ox + 13, oy + 5, 7, 6);
      g.fillStyle(SHINE);
      g.fillRect(ox + 17, oy + 6, 2, 2);
      g.fillStyle(SUIT);
      g.fillRect(ox + 7, oy + 15, 10, 10);
      g.fillStyle(SUIT2);
      g.fillRect(ox + 16, oy + 16, 5, 7);
      g.fillStyle(GLOVE);
      g.fillRect(ox + 17, oy + 22, 5, 2);
      g.fillStyle(SUIT2);
      g.fillRect(ox + 7, oy + 25, 5, 6 + legL);
      g.fillRect(ox + 12, oy + 25, 5, 6 + legR);
      g.fillStyle(GLOVE);
      g.fillRect(ox + 7, oy + 30 + legL, 7, 2);
      g.fillRect(ox + 12, oy + 30 + legR, 7, 2);
    }
  }
}
