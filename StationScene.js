// ── Map layout ─────────────────────────────────────────────────────────────
// 0=wall 1=floor 2=window 7=bay-floor
const STATION_MAP = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,0],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [0,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,4,7,7,7,7,7,7,7,7,7,7,7,0],  // row 8: door at col 12
  [0,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,0],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [0,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,0],
  [2,1,1,1,1,1,1,1,1,1,1,1,0,7,7,7,7,7,7,7,7,7,7,7,2],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];

const TS   = 32;   // tile size
const GW   = 800;
const GH   = 576;

const TERMINALS = [
  { id: 'fuel',  col: 3,  row: 4,  label: 'FUEL CALC',       color: 0x2563eb },
  { id: 'nav',   col: 8,  row: 11, label: 'NAVIGATION',      color: 0x7c3aed },
  { id: 'life',  col: 3,  row: 15, label: 'LIFE SUPPORT',    color: 0xd97706 },
];
const DOOR_COL  = 12; const DOOR_ROW  = 8;
const SHIP_COL  = 20; const SHIP_ROW  = 8;
const PLAYER_COL = 5; const PLAYER_ROW = 8;
const TOTAL_TIME = 10 * 60 * 1000;   // 10 minutes in ms

class StationScene extends Phaser.Scene {
  constructor() { super('Station'); }

  init(data) {
    this.playerName    = data.playerName || 'Cadet';
    this.timeRemaining = TOTAL_TIME;
    this.playerLocked  = false;
    this.doorOpen      = false;
    this.solvedCount   = 0;
    this.terminalData  = {};
    TERMINALS.forEach(t => { this.terminalData[t.id] = { solved: false, sprite: null, label: null, prompt: null }; });
  }

  create() {
    this._buildMap();
    this._createPlayer();
    this._createTerminals();
    this._createDoor();
    this._createShip();
    this._createHUD();
    this._createAnimations();
    this._setupInput();
    this._setupEvents();
    this._startAmbient();
  }

  // ── Map ──────────────────────────────────────────────────────────
  _buildMap() {
    this.wallGroup = this.physics.add.staticGroup();

    for (let r = 0; r < STATION_MAP.length; r++) {
      for (let c = 0; c < STATION_MAP[r].length; c++) {
        const type = STATION_MAP[r][c];
        const x = c * TS + TS / 2;
        const y = r * TS + TS / 2;

        // Visual tile
        let key;
        switch (type) {
          case 0: key = 'wall'; break;
          case 2: key = 'window'; break;
          case 7: key = 'floor-bay'; break;
          case 4: key = 'floor'; break;  // door tile shows floor underneath
          default: key = 'floor';
        }
        this.add.image(x, y, key).setDepth(0);

        // Physics blocker
        if (type === 0 || type === 2) {
          const w = this.wallGroup.create(x, y, 'wall').setVisible(false).setAlpha(0);
          w.refreshBody();
        }
      }
    }

    // The map array already handles the middle dividing wall (col 12 = tile type 0)
    // via the main loop above. No additional pass needed.
  }

  // ── Player ───────────────────────────────────────────────────────
  _createPlayer() {
    const sx = PLAYER_COL * TS + TS / 2;
    const sy = PLAYER_ROW * TS + TS / 2;
    this.player = this.physics.add.sprite(sx, sy, 'astro', 1).setDepth(10);
    this.player.setSize(14, 18).setOffset(5, 10);
    this.player.setCollideWorldBounds(true);
    this.lastDir = 'down';
    this.physics.add.collider(this.player, this.wallGroup);
  }

  _createAnimations() {
    const anim = (key, frames, rate) => {
      if (!this.anims.exists(key)) {
        this.anims.create({
          key, repeat: -1, frameRate: rate,
          frames: this.anims.generateFrameNumbers('astro', { frames })
        });
      }
    };
    anim('walk-down',  [0,1,2,1], 8);
    anim('walk-up',    [3,4,5,4], 8);
    anim('walk-left',  [6,7,8,7], 8);
    anim('walk-right', [9,10,11,10], 8);
    if (!this.anims.exists('idle-down'))
      this.anims.create({ key: 'idle-down', frames: [{ key: 'astro', frame: 1 }], frameRate: 1 });
  }

  // ── Terminals ─────────────────────────────────────────────────────
  _createTerminals() {
    TERMINALS.forEach(def => {
      const x = def.col * TS + TS / 2;
      const y = def.row * TS + TS / 2;
      const td = this.terminalData[def.id];

      td.sprite = this.physics.add.staticImage(x, y - 4, 'terminal').setDepth(5);
      td.sprite.setSize(28, 36);
      td.sprite.refreshBody();

      // Label above
      td.label = this.add.text(x, y - 32, def.label, {
        fontSize: '9px', fontFamily: 'monospace', color: '#94a3b8',
        backgroundColor: '#020810cc', padding: { x: 3, y: 1 }
      }).setOrigin(0.5, 1).setDepth(20);

      // Interaction prompt (hidden by default)
      td.prompt = this.add.text(x, y - 52, '[ E ] ACCESS', {
        fontSize: '10px', fontFamily: 'monospace', color: '#00ff88',
        backgroundColor: '#020810cc', padding: { x: 4, y: 2 }
      }).setOrigin(0.5, 1).setDepth(20).setVisible(false);

      this.tweens.add({ targets: td.prompt, alpha: 0.4, duration: 600, yoyo: true, repeat: -1 });

      // Glow tween on terminal screen
      this.tweens.add({ targets: td.sprite, alpha: 0.85, duration: 1200, yoyo: true, repeat: -1 });

      this.physics.add.collider(this.player, td.sprite);
    });
  }

  // ── Door ──────────────────────────────────────────────────────────
  _createDoor() {
    const x = DOOR_COL * TS + TS / 2;
    const y = DOOR_ROW * TS + TS / 2;
    this.doorSprite = this.physics.add.staticImage(x, y, 'door-locked').setDepth(5);
    this.doorSprite.refreshBody();
    this.doorCollider = this.physics.add.collider(this.player, this.doorSprite);

    // Door sign
    this.doorLabel = this.add.text(x, y - 20, 'LOCKED', {
      fontSize: '8px', fontFamily: 'monospace', color: '#ef4444',
      backgroundColor: '#1a0000cc', padding: { x: 3, y: 1 }
    }).setOrigin(0.5).setDepth(20);
  }

  // ── Ship ──────────────────────────────────────────────────────────
  _createShip() {
    const x = SHIP_COL * TS + TS / 2;
    const y = SHIP_ROW * TS + TS / 2;
    this.ship = this.add.image(x, y, 'ship').setDepth(5).setAlpha(0.9);
    // Gentle float
    this.tweens.add({ targets: this.ship, y: y - 4, duration: 1800, yoyo: true, ease: 'Sine.easeInOut', repeat: -1 });

    this.shipPrompt = this.add.text(x, y - 52, '[ E ] LAUNCH', {
      fontSize: '10px', fontFamily: 'monospace', color: '#facc15',
      backgroundColor: '#1a1000cc', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.tweens.add({ targets: this.shipPrompt, alpha: 0.4, duration: 600, yoyo: true, repeat: -1 });

    // Label
    this.add.text(x, y + 50, 'RESCUE SHIP', {
      fontSize: '9px', fontFamily: 'monospace', color: '#94a3b8',
      backgroundColor: '#020810cc', padding: { x: 3, y: 1 }
    }).setOrigin(0.5).setDepth(20);
  }

  // ── HUD ───────────────────────────────────────────────────────────
  _createHUD() {
    this.add.image(400, 18, 'hud-bar').setDepth(50).setAlpha(0.95);

    this.add.text(14, 10, 'OPERATION NOVA', {
      fontSize: '11px', fontFamily: 'monospace', color: '#2563eb', fontStyle: 'bold'
    }).setDepth(51);

    this.countdownText = this.add.text(400, 18, '10:00', {
      fontSize: '20px', fontFamily: 'monospace', color: '#e2e8f0', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(51);

    this.missionText = this.add.text(786, 10, 'TERMINALS: 0 / 3', {
      fontSize: '11px', fontFamily: 'monospace', color: '#94a3b8'
    }).setOrigin(1, 0).setDepth(51);

    this.nameText = this.add.text(400, 558, `CADET: ${this.playerName.toUpperCase()}`, {
      fontSize: '10px', fontFamily: 'monospace', color: '#475569'
    }).setOrigin(0.5).setDepth(51);

    // Alert bar (shown when < 2 min)
    this.alertBar = this.add.rectangle(400, 18, 800, 37, 0xcc0000, 0.08).setDepth(51).setVisible(false);
  }

  // ── Input ─────────────────────────────────────────────────────────
  _setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });
    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
  }

  // ── Scene events ──────────────────────────────────────────────────
  _setupEvents() {
    this.events.on('problemResult', (data) => {
      this.playerLocked = false;
      if (data.correct) {
        const td = this.terminalData[data.terminalId];
        td.solved = true;
        td.sprite.setTexture('terminal-solved');
        td.prompt.setVisible(false);
        td.label.setColor('#10b981');
        this.solvedCount++;
        this._updateMission();
        this._showFloatText(td.sprite.x, td.sprite.y - 60, 'SOLVED! +1', '#10b981');

        logToSheet({
          student: this.playerName,
          terminal: data.terminalId,
          correct: true,
          answer: data.studentAnswer,
          attempts: data.attempts,
          timeLeft: Math.round(this.timeRemaining / 1000)
        });

        if (this.solvedCount >= TERMINALS.length) {
          this.time.delayedCall(600, () => this._openDoor());
        }
      } else {
        logToSheet({
          student: this.playerName,
          terminal: data.terminalId,
          correct: false,
          answer: data.studentAnswer,
          attempts: data.attempts,
          timeLeft: Math.round(this.timeRemaining / 1000)
        });
      }
    });
  }

  _updateMission() {
    this.missionText.setText(`TERMINALS: ${this.solvedCount} / ${TERMINALS.length}`);
    if (this.solvedCount >= TERMINALS.length) {
      this.missionText.setColor('#10b981');
    }
  }

  _openDoor() {
    this.doorOpen = true;
    if (this.doorCollider) this.doorCollider.destroy();
    this.doorSprite.destroy();
    this.add.image(DOOR_COL * TS + TS / 2, DOOR_ROW * TS + TS / 2, 'door-open').setDepth(5);
    this.doorLabel.setText('OPEN').setColor('#10b981');

    this._showFloatText(DOOR_COL * TS + TS / 2, DOOR_ROW * TS, 'LAUNCH BAY UNLOCKED!', '#10b981');

    // Flash green
    const flash = this.add.rectangle(400, 288, 800, 576, 0x00ff44, 0.15).setDepth(60);
    this.tweens.add({ targets: flash, alpha: 0, duration: 600, onComplete: () => flash.destroy() });
  }

  _showFloatText(x, y, msg, color) {
    const t = this.add.text(x, y, msg, {
      fontSize: '14px', fontFamily: 'monospace', color: color, fontStyle: 'bold',
      backgroundColor: '#020810cc', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(80);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1600, ease: 'Power2',
      onComplete: () => t.destroy() });
  }

  // ── Ambient ───────────────────────────────────────────────────────
  _startAmbient() {
    // Particle emitter for engine glow on ship
    const shipX = SHIP_COL * TS + TS / 2;
    const shipY = SHIP_ROW * TS + TS / 2 + 36;
    const emitter = this.add.particles(shipX, shipY, 'particle', {
      speed: { min: 10, max: 30 },
      angle: { min: 80, max: 100 },
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.8, end: 0 },
      lifespan: 500,
      frequency: 80,
      tint: [0xff6600, 0xffcc00, 0xff3300]
    }).setDepth(4);
  }

  // ── Update loop ───────────────────────────────────────────────────
  update(time, delta) {
    if (this.playerLocked) {
      this.player.setVelocity(0);
      return;
    }

    this._updateCountdown(delta);
    this._updateMovement();
    this._checkInteractions();
  }

  _updateCountdown(delta) {
    this.timeRemaining -= delta;
    if (this.timeRemaining <= 0) {
      this.timeRemaining = 0;
      this._gameLose();
      return;
    }

    const mins = Math.floor(this.timeRemaining / 60000);
    const secs = Math.floor((this.timeRemaining % 60000) / 1000);
    this.countdownText.setText(
      `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    );

    if (this.timeRemaining < 120000) {
      this.countdownText.setColor('#ef4444');
      this.alertBar.setVisible(true);
    } else if (this.timeRemaining < 300000) {
      this.countdownText.setColor('#f59e0b');
    }
  }

  _updateMovement() {
    const SPEED = 160;
    const left  = this.cursors.left.isDown  || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;
    const up    = this.cursors.up.isDown    || this.wasd.up.isDown;
    const down  = this.cursors.down.isDown  || this.wasd.down.isDown;

    this.player.setVelocity(0);

    if (left)  { this.player.setVelocityX(-SPEED); this.player.anims.play('walk-left',  true); this.lastDir = 'left'; }
    else if (right) { this.player.setVelocityX(SPEED);  this.player.anims.play('walk-right', true); this.lastDir = 'right'; }
    else if (up)    { this.player.setVelocityY(-SPEED); this.player.anims.play('walk-up',    true); this.lastDir = 'up'; }
    else if (down)  { this.player.setVelocityY(SPEED);  this.player.anims.play('walk-down',  true); this.lastDir = 'down'; }
    else {
      this.player.anims.play('idle-down', true);
    }
  }

  _checkInteractions() {
    const px = this.player.x;
    const py = this.player.y;
    const eJustDown = Phaser.Input.Keyboard.JustDown(this.interactKey);

    // Terminals
    TERMINALS.forEach(def => {
      const td = this.terminalData[def.id];
      if (td.solved) return;
      const tx = def.col * TS + TS / 2;
      const ty = def.row * TS + TS / 2;
      const dist = Phaser.Math.Distance.Between(px, py, tx, ty);

      if (dist < 64) {
        td.prompt.setVisible(true);
        if (eJustDown) {
          this.playerLocked = true;
          this.player.setVelocity(0);
          this.scene.launch('Problem', {
            terminalId: def.id,
            problem: PROBLEMS[def.id],
            playerName: this.playerName
          });
        }
      } else {
        td.prompt.setVisible(false);
      }
    });

    // Ship
    if (this.doorOpen) {
      const sx = SHIP_COL * TS + TS / 2;
      const sy = SHIP_ROW * TS + TS / 2;
      const dist = Phaser.Math.Distance.Between(px, py, sx, sy);
      if (dist < 72) {
        this.shipPrompt.setVisible(true);
        if (eJustDown) {
          this._gameWin();
        }
      } else {
        this.shipPrompt.setVisible(false);
      }
    }
  }

  _gameWin() {
    this.playerLocked = true;
    logToSheet({
      student: this.playerName,
      event: 'win',
      timeLeft: Math.round(this.timeRemaining / 1000),
      terminalsCompleted: this.solvedCount
    });
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Escape', {
        playerName: this.playerName,
        outcome: 'win',
        timeLeft: this.timeRemaining,
        solvedCount: this.solvedCount
      });
    });
  }

  _gameLose() {
    if (this.playerLocked) return;
    this.playerLocked = true;
    logToSheet({
      student: this.playerName,
      event: 'lose',
      terminalsCompleted: this.solvedCount
    });
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Escape', {
        playerName: this.playerName,
        outcome: 'lose',
        timeLeft: 0,
        solvedCount: this.solvedCount
      });
    });
  }
}
