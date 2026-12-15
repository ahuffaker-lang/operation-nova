// ── Operation Nova: Evacuate Kepler-7 ────────────────────────────────────────
// Optional: set your GAS web app URL here after deploying doPost() handler
// window.GAS_ENDPOINT = 'https://script.google.com/.../exec';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: 800,
  height: 576,
  parent: 'game-container',
  backgroundColor: '#000000',
  dom: { createContainer: true },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  scene: [BootScene, CutsceneScene, StationScene, ProblemScene, EscapeScene]
});
