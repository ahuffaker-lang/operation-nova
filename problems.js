const PROBLEMS = {
  fuel: {
    id: 'fuel',
    terminalName: 'FUEL CALCULATOR',
    story: [
      'MISSION CONTROL: Astronaut, the fuel reserves need calculation.',
      'Our escape ship travels at 80 parsecs per hour.',
      'The rescue zone is 320 parsecs from the station.',
      'How many hours will the journey take?'
    ],
    solveFor: 'time',
    rate: 80,
    time: 4,
    distance: 320,
    unit: 'hours',
    rateUnit: 'parsecs/hr',
    distUnit: 'parsecs',
    correctAnswer: 4,
    hint: 'Formula: d = r × t  →  t = d ÷ r\nt = 320 ÷ 80 = ?',
    formula: 't = d ÷ r'
  },
  nav: {
    id: 'nav',
    terminalName: 'NAVIGATION CONSOLE',
    story: [
      'MISSION CONTROL: Plot our escape trajectory, astronaut.',
      'The ship travels at 120 parsecs per hour.',
      'We can run the hyperdrive for 3 hours before refuel.',
      'How far can we travel before we must stop?'
    ],
    solveFor: 'distance',
    rate: 120,
    time: 3,
    distance: 360,
    unit: 'parsecs',
    rateUnit: 'parsecs/hr',
    timeUnit: 'hours',
    correctAnswer: 360,
    hint: 'Formula: d = r × t\nd = 120 × 3 = ?',
    formula: 'd = r × t'
  },
  life: {
    id: 'life',
    terminalName: 'LIFE SUPPORT CALC',
    story: [
      'MISSION CONTROL: This is critical — listen carefully.',
      'The rescue window closes in exactly 5 hours.',
      'We must cover 500 parsecs to reach the rescue zone.',
      'What speed (parsecs per hour) do we need to make it?'
    ],
    solveFor: 'rate',
    rate: 100,
    time: 5,
    distance: 500,
    unit: 'parsecs/hr',
    rateUnit: 'parsecs/hr',
    correctAnswer: 100,
    hint: 'Formula: d = r × t  →  r = d ÷ t\nr = 500 ÷ 5 = ?',
    formula: 'r = d ÷ t'
  }
};
