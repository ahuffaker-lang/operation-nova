class ProblemScene extends Phaser.Scene {
  constructor() { super({ key: 'Problem', active: false }); }

  init(data) {
    this.terminalId  = data.terminalId;
    this.problem     = data.problem;
    this.playerName  = data.playerName;
    this.attempts    = 0;
    this.hintShown   = false;
    this._answered   = false;
  }

  create() {
    const W = 800, H = 576;

    // ── Dark overlay behind panel ─────────────────────────────────
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.65);

    // ── Main panel ────────────────────────────────────────────────
    const panelY = H / 2 + 20;
    const panel = this.add.rectangle(W / 2, panelY, 680, 440, 0x0d1b2a);
    panel.setStrokeStyle(2, this._termColor());

    // ── Header bar ────────────────────────────────────────────────
    const header = this.add.rectangle(W / 2, panelY - 200, 680, 44, this._termColor());
    this.add.text(W / 2, panelY - 200, `  ${this.problem.terminalName}  `, {
      fontSize: '16px', fontFamily: 'monospace', color: '#ffffff', fontStyle: 'bold'
    }).setOrigin(0.5);

    // Close button
    const closeBtn = this.add.text(W / 2 + 324, panelY - 200, '  X  ', {
      fontSize: '14px', fontFamily: 'monospace', color: '#ffffff',
      backgroundColor: '#660000', padding: { x: 4, y: 2 }
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this._closePanel(false));

    // ── Formula display ───────────────────────────────────────────
    this.add.text(W / 2, panelY - 162, `d = r × t    (solving for: ${this.problem.solveFor})`, {
      fontSize: '12px', fontFamily: 'monospace', color: '#94a3b8'
    }).setOrigin(0.5);

    // ── Story lines ───────────────────────────────────────────────
    const storyTop = panelY - 140;
    this.problem.story.forEach((line, i) => {
      const color = i === 0 ? '#60a5fa' : '#cbd5e1';
      this.add.text(W / 2, storyTop + i * 24, line, {
        fontSize: '14px', fontFamily: 'monospace', color: color,
        wordWrap: { width: 620 }
      }).setOrigin(0.5);
    });

    // ── Solve-for prompt ──────────────────────────────────────────
    const solveLabels = {
      time:     `How many ${this.problem.unit || 'hours'} will the journey take?`,
      distance: `How far can the ship travel? (in ${this.problem.unit || 'parsecs'})`,
      rate:     `What speed is needed? (in ${this.problem.unit || 'parsecs/hr'})`,
    };
    const promptY = storyTop + this.problem.story.length * 24 + 18;
    this.add.text(W / 2, promptY, solveLabels[this.problem.solveFor] || 'What is the answer?', {
      fontSize: '15px', fontFamily: 'monospace', color: '#facc15', fontStyle: 'bold'
    }).setOrigin(0.5);

    // ── Answer input (HTML DOM) ───────────────────────────────────
    this._inputEl = this.add.dom(W / 2, promptY + 50, 'input', {
      background: 'rgba(2,8,16,0.9)',
      border: `2px solid ${this._termColorCSS()}`,
      color: '#e2e8f0',
      fontSize: '24px',
      fontFamily: 'monospace',
      padding: '8px 20px',
      width: '200px',
      outline: 'none',
      textAlign: 'center',
      borderRadius: '4px'
    }, '');
    this._inputEl.node.setAttribute('type', 'number');
    this._inputEl.node.setAttribute('placeholder', '?');
    this._inputEl.node.focus();

    // ── Buttons row ───────────────────────────────────────────────
    const btnY = promptY + 110;

    // Submit
    this._submitBtn = this.add.text(W / 2, btnY, '[ SUBMIT ANSWER ]', {
      fontSize: '17px', fontFamily: 'monospace', color: '#10b981',
      backgroundColor: '#042a1a', padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this._submitBtn.on('pointerover', () => this._submitBtn.setColor('#34d399'));
    this._submitBtn.on('pointerout',  () => this._submitBtn.setColor('#10b981'));
    this._submitBtn.on('pointerdown', () => this._submitAnswer());

    // Hint
    this._hintBtn = this.add.text(W / 2 - 190, btnY, '[ HINT ]', {
      fontSize: '13px', fontFamily: 'monospace', color: '#94a3b8',
      backgroundColor: '#1a2030', padding: { x: 10, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this._hintBtn.on('pointerdown', () => this._showHint());

    // ── Hint box (hidden) ─────────────────────────────────────────
    this._hintBox = this.add.text(W / 2, btnY + 56, '', {
      fontSize: '13px', fontFamily: 'monospace', color: '#fbbf24',
      backgroundColor: '#1c1400cc', padding: { x: 12, y: 8 },
      wordWrap: { width: 580 }
    }).setOrigin(0.5).setVisible(false);

    // ── Feedback text (hidden) ────────────────────────────────────
    this._feedbackText = this.add.text(W / 2, btnY + 56, '', {
      fontSize: '20px', fontFamily: 'monospace', fontStyle: 'bold',
      backgroundColor: '#020810cc', padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setVisible(false);

    // ── Attempts counter ──────────────────────────────────────────
    this._attemptsText = this.add.text(W / 2 + 190, btnY, `Attempts: 0`, {
      fontSize: '11px', fontFamily: 'monospace', color: '#475569'
    }).setOrigin(0.5);

    // ── Keyboard shortcut ─────────────────────────────────────────
    this.input.keyboard.on('keydown-ENTER', () => this._submitAnswer());
    this.input.keyboard.on('keydown-ESC',   () => this._closePanel(false));
  }

  _termColor() {
    const colors = { fuel: 0x2563eb, nav: 0x7c3aed, life: 0xd97706 };
    return colors[this.terminalId] || 0x2563eb;
  }

  _termColorCSS() {
    const colors = { fuel: '#2563eb', nav: '#7c3aed', life: '#d97706' };
    return colors[this.terminalId] || '#2563eb';
  }

  _showHint() {
    if (this.hintShown) return;
    this.hintShown = true;
    this._hintBox.setText('Hint: ' + this.problem.hint).setVisible(true);
    this._hintBtn.setColor('#fbbf24');
  }

  _submitAnswer() {
    if (this._answered) return;

    const raw = this._inputEl.node.value.trim();
    if (!raw) {
      this._inputEl.node.style.borderColor = '#ef4444';
      this._inputEl.node.focus();
      return;
    }

    this._inputEl.node.style.borderColor = this._termColorCSS();
    const studentAnswer = parseFloat(raw);
    this.attempts++;
    this._attemptsText.setText(`Attempts: ${this.attempts}`);

    const correct = Math.abs(studentAnswer - this.problem.correctAnswer) < 0.01;

    if (correct) {
      this._answered = true;
      this._feedbackText
        .setText(`CORRECT!  ${studentAnswer} ${this.problem.unit}`)
        .setColor('#10b981')
        .setVisible(true);
      this._hintBox.setVisible(false);

      this.time.delayedCall(1400, () => this._closePanel(true, studentAnswer));
    } else {
      this._feedbackText
        .setText(`Not quite — try again!`)
        .setColor('#ef4444')
        .setVisible(true);
      this.tweens.add({
        targets: this._inputEl, x: this._inputEl.x + 10,
        duration: 50, yoyo: true, repeat: 4,
        onComplete: () => { this._feedbackText.setVisible(false); }
      });
      this._inputEl.node.value = '';
      this._inputEl.node.focus();
    }
  }

  _closePanel(correct, studentAnswer) {
    this.input.keyboard.removeAllListeners();

    const station = this.scene.get('Station');
    station.events.emit('problemResult', {
      terminalId: this.terminalId,
      correct: correct,
      studentAnswer: studentAnswer || null,
      attempts: this.attempts
    });

    this.scene.stop();
  }
}
