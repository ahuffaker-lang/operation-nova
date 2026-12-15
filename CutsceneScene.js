class CutsceneScene extends Phaser.Scene {
  constructor() { super('Cutscene'); }

  create() {
    this._panel = 0;
    this._playerName = '';
    this._inputActive = false;

    // Background
    this.add.rectangle(400, 288, 800, 576, 0x000000);

    // Animated star field
    this._stars = [];
    for (let i = 0; i < 80; i++) {
      const s = this.add.rectangle(
        Phaser.Math.Between(0, 800),
        Phaser.Math.Between(0, 576),
        Phaser.Math.Between(1, 3),
        Phaser.Math.Between(1, 3),
        0xffffff,
        Phaser.Math.FloatBetween(0.2, 0.9)
      );
      this._stars.push(s);
      this.tweens.add({ targets: s, alpha: 0.1, duration: Phaser.Math.Between(800, 2000), yoyo: true, repeat: -1 });
    }

    this._showPanel0();
  }

  _showPanel0() {
    // Title screen
    this._panel = 0;
    this._clearContent();

    this.add.rectangle(400, 288, 760, 500, 0x020810, 0.95).setStrokeStyle(2, 0x2563eb).setName('content');

    // Warning flash
    const warn = this.add.rectangle(400, 100, 760, 60, 0xcc0000).setName('content');
    this.add.text(400, 100, '⚠  EMERGENCY ALERT  ⚠', {
      fontSize: '22px', fontFamily: 'monospace', color: '#ffffff', fontStyle: 'bold'
    }).setOrigin(0.5).setName('content');
    this.tweens.add({ targets: warn, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });

    // Title
    this.add.text(400, 190, 'OPERATION NOVA', {
      fontSize: '44px', fontFamily: 'monospace', color: '#2563eb', fontStyle: 'bold'
    }).setOrigin(0.5).setName('content');

    this.add.text(400, 240, 'EVACUATE KEPLER-7', {
      fontSize: '22px', fontFamily: 'monospace', color: '#94a3b8'
    }).setOrigin(0.5).setName('content');

    // Story blurb
    const story = [
      'The star Kepler-7 has entered SUPERNOVA SEQUENCE.',
      'All rescue ships are standing by.',
      'Astronaut — this is your mission.',
      '',
      'Enter your name to begin:'
    ];
    story.forEach((line, i) => {
      this.add.text(400, 310 + i * 26, line, {
        fontSize: '14px', fontFamily: 'monospace', color: '#cbd5e1'
      }).setOrigin(0.5).setName('content');
    });

    // Name input box (HTML DOM)
    const inputEl = this.add.dom(400, 440, 'input', {
      background: 'rgba(14,30,54,0.95)',
      border: '2px solid #2563eb',
      color: '#e2e8f0',
      fontSize: '18px',
      fontFamily: 'monospace',
      padding: '8px 16px',
      width: '280px',
      outline: 'none',
      textAlign: 'center',
      borderRadius: '4px'
    }, '').setName('content');
    inputEl.node.setAttribute('placeholder', 'Your name...');
    inputEl.node.setAttribute('maxlength', '20');
    inputEl.node.focus();
    this._inputEl = inputEl;

    const btn = this.add.text(400, 500, '[ BEGIN MISSION ]', {
      fontSize: '18px', fontFamily: 'monospace', color: '#10b981',
      padding: { x: 16, y: 8 }, backgroundColor: '#052e1a'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setName('content');

    btn.on('pointerover', () => btn.setColor('#34d399'));
    btn.on('pointerout', () => btn.setColor('#10b981'));
    btn.on('pointerdown', () => this._startMission());

    this.input.keyboard.on('keydown-ENTER', () => this._startMission());
  }

  _startMission() {
    if (this._panel !== 0) return;
    const name = this._inputEl.node.value.trim();
    if (!name) {
      this._inputEl.node.style.borderColor = '#ef4444';
      this._inputEl.node.focus();
      return;
    }
    this._playerName = name;
    this.input.keyboard.removeAllListeners('keydown-ENTER');
    this._showPanel1();
  }

  _showPanel1() {
    this._panel = 1;
    this._clearContent();

    this.add.rectangle(400, 288, 760, 500, 0x020810, 0.95).setStrokeStyle(2, 0xef4444).setName('content');

    this.add.text(400, 90, 'MISSION BRIEFING', {
      fontSize: '24px', fontFamily: 'monospace', color: '#ef4444', fontStyle: 'bold'
    }).setOrigin(0.5).setName('content');

    // Briefing lines
    const lines = [
      `Astronaut ${this._playerName}, here is your situation:`,
      '',
      '  > Kepler-7 will go SUPERNOVA in 10 minutes.',
      '',
      '  > You are aboard Rescue Station Alpha.',
      '',
      '  > Your escape ship is locked in the LAUNCH BAY.',
      '',
      '  > You must unlock it by solving 3 mission',
      '    calculations at the station terminals.',
      '',
      '  > Each terminal requires a rate/time/distance',
      '    calculation — use d = r × t.',
      '',
      'Complete all 3 terminals, then reach your ship.',
      'Time is running out.',
    ];

    lines.forEach((line, i) => {
      this.add.text(80, 130 + i * 24, line, {
        fontSize: '14px', fontFamily: 'monospace', color: '#cbd5e1'
      }).setName('content');
    });

    const spaceContinue = this.add.text(400, 530, '[ PRESS ENTER TO START ]', {
      fontSize: '16px', fontFamily: 'monospace', color: '#2563eb'
    }).setOrigin(0.5).setName('content');
    this.tweens.add({ targets: spaceContinue, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    this.input.keyboard.on('keydown-ENTER', () => {
      this.input.keyboard.removeAllListeners('keydown-ENTER');
      this.scene.start('Station', { playerName: this._playerName });
    });
    this.input.keyboard.on('keydown-SPACE', () => {
      this.input.keyboard.removeAllListeners('keydown-ENTER');
      this.input.keyboard.removeAllListeners('keydown-SPACE');
      this.scene.start('Station', { playerName: this._playerName });
    });
  }

  _clearContent() {
    // Remove all named 'content' objects
    this.children.list
      .filter(c => c.name === 'content')
      .forEach(c => c.destroy());
  }
}
