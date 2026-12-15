class EscapeScene extends Phaser.Scene {
  constructor() { super('Escape'); }

  init(data) {
    this.playerName  = data.playerName || 'Cadet';
    this.outcome     = data.outcome;    // 'win' or 'lose'
    this.timeLeft    = data.timeLeft || 0;
    this.solvedCount = data.solvedCount || 0;
  }

  create() {
    this.cameras.main.setBackgroundColor('#000000');

    if (this.outcome === 'win') {
      this._showWin();
    } else {
      this._showLose();
    }
  }

  _showWin() {
    // Star field
    for (let i = 0; i < 100; i++) {
      const s = this.add.rectangle(
        Phaser.Math.Between(0, 800),
        Phaser.Math.Between(0, 576),
        Phaser.Math.Between(1, 3), Phaser.Math.Between(1, 3),
        0xffffff, Phaser.Math.FloatBetween(0.3, 1.0)
      );
      this.tweens.add({ targets: s, alpha: 0.1, duration: Phaser.Math.Between(600, 2000), yoyo: true, repeat: -1 });
    }

    // Animated ship flying across
    const ship = this.add.image(-60, 220, 'ship').setScale(1.5);
    this.tweens.add({ targets: ship, x: 900, duration: 3000, ease: 'Cubic.easeIn' });

    // Red star explosion on left (Kepler-7 going nova)
    const star = this.add.circle(-40, 288, 20, 0xff3300);
    this.tweens.add({
      targets: star, scaleX: 12, scaleY: 12, alpha: 0,
      x: -40, duration: 2500, ease: 'Power2',
      delay: 1200
    });

    // Win text
    const msgs = [
      { y: 100, text: 'MISSION COMPLETE', color: '#10b981', size: '42px' },
      { y: 160, text: `${this.playerName} has escaped Kepler-7!`, color: '#e2e8f0', size: '20px' },
    ];
    msgs.forEach(m => {
      const t = this.add.text(400, m.y, m.text, {
        fontSize: m.size, fontFamily: 'monospace', color: m.color, fontStyle: 'bold'
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: t, alpha: 1, duration: 800, delay: 500 });
    });

    // Score summary
    const minLeft = Math.floor(this.timeLeft / 60000);
    const secLeft = Math.floor((this.timeLeft % 60000) / 1000);
    const timeBonus = Math.round(this.timeLeft / 1000);
    const score = this.solvedCount * 300 + timeBonus;

    const summary = [
      `Terminals solved:    ${this.solvedCount} / 3`,
      `Time remaining:      ${String(minLeft).padStart(2,'0')}:${String(secLeft).padStart(2,'0')}`,
      `Time bonus:          +${timeBonus} pts`,
      ``,
      `TOTAL SCORE:         ${score}`,
    ];

    summary.forEach((line, i) => {
      const t = this.add.text(400, 310 + i * 28, line, {
        fontSize: '16px', fontFamily: 'monospace',
        color: i === 4 ? '#facc15' : '#94a3b8'
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: t, alpha: 1, duration: 600, delay: 1200 + i * 150 });
    });

    this._addPlayAgain(500);
  }

  _showLose() {
    // Red flash
    const flash = this.add.rectangle(400, 288, 800, 576, 0xff0000);
    this.tweens.add({ targets: flash, alpha: 0, duration: 800 });

    // Explosion particles
    for (let i = 0; i < 40; i++) {
      const p = this.add.circle(
        Phaser.Math.Between(100, 700),
        Phaser.Math.Between(100, 400),
        Phaser.Math.Between(4, 20),
        Phaser.Math.Pick([0xff6600, 0xff3300, 0xffcc00, 0xff9900])
      ).setAlpha(0);
      this.tweens.add({
        targets: p, alpha: 1, scaleX: 0, scaleY: 0,
        duration: Phaser.Math.Between(600, 1800),
        delay: Phaser.Math.Between(0, 1000),
        ease: 'Power2'
      });
    }

    const msgs = [
      { y: 160, text: 'MISSION FAILED', color: '#ef4444', size: '42px' },
      { y: 220, text: 'Kepler-7 has gone supernova.', color: '#e2e8f0', size: '18px' },
      { y: 250, text: 'The station was lost.', color: '#94a3b8', size: '16px' },
      { y: 300, text: `Terminals completed: ${this.solvedCount} / 3`, color: '#94a3b8', size: '14px' },
    ];
    msgs.forEach((m, i) => {
      const t = this.add.text(400, m.y, m.text, {
        fontSize: m.size, fontFamily: 'monospace', color: m.color
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: t, alpha: 1, duration: 700, delay: 400 + i * 200 });
    });

    this._addPlayAgain(500);
  }

  _addPlayAgain(delay) {
    const btn = this.add.text(400, 490, '[ PLAY AGAIN ]', {
      fontSize: '20px', fontFamily: 'monospace', color: '#2563eb',
      backgroundColor: '#020810', padding: { x: 20, y: 12 }
    }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setColor('#60a5fa'));
    btn.on('pointerout',  () => btn.setColor('#2563eb'));
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Cutscene'));
    });

    this.tweens.add({ targets: btn, alpha: 1, duration: 600, delay });

    this.input.keyboard.once('keydown-ENTER', () => {
      this.scene.start('Cutscene');
    });
  }
}
