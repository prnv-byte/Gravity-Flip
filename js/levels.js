// Level data. To add a level, append one object to LEVELS.
//   floor(x, w)        spikes on the floor       ceil(x, w)  spikes on the ceiling
//   pillar(x, side, h) solid lethal column       bar(x, y, w) floating lethal bar
const SPIKE_H = 36;
const floor  = (x, w = 60) => ({ type: 'spike', side: 'floor', x, w, h: SPIKE_H });
const ceil   = (x, w = 60) => ({ type: 'spike', side: 'ceil', x, w, h: SPIKE_H });
const pillar = (x, side, h = 170, w = 46) => ({ type: 'block', side, x, w, h });
const bar    = (x, y, w = 120, h = 22) => ({ type: 'block', side: 'mid', x, y, w, h });

const LEVELS = [
  { name: 'First Shift', speed: 290, length: 2470, obstacles: [
    floor(770), ceil(1140), floor(1520), ceil(1890) ] },

  { name: 'Rhythm', speed: 310, length: 2880, obstacles: [
    floor(730, 90), ceil(1010, 90), floor(1280, 90), ceil(1580, 150),
    floor(1920, 150), ceil(2260), floor(2500) ] },

  { name: 'Pillars', speed: 330, length: 3290, obstacles: [
    pillar(770, 'floor'), pillar(1080, 'ceil'), floor(1400, 120), ceil(1670, 90),
    pillar(1950, 'floor', 220), pillar(2230, 'ceil', 220), floor(2520, 180),
    pillar(2900, 'ceil') ] },

  { name: 'Crossbars', speed: 350, length: 3720, obstacles: [
    floor(770, 90), bar(1050, 260), floor(1310, 90), ceil(1600, 120),
    bar(1960, 250), ceil(2250, 90), pillar(2540, 'floor', 200),
    ceil(2820, 120), bar(3150, 270), floor(3400) ] },

  { name: 'Escape', speed: 380, length: 4050, obstacles: [
    floor(770, 90), ceil(1000, 90), floor(1230, 90), ceil(1460, 90),
    pillar(1730, 'floor', 230), pillar(1990, 'ceil', 230), bar(2280, 255, 140),
    floor(2560, 180), ceil(2890, 180), pillar(3220, 'floor', 190),
    ceil(3460, 100), floor(3700, 100) ] }
];

// Levels 6-30 are written as patterns, read left to right:
//   f / c  floor or ceiling spikes      F / C  wide spikes
//   p / q  floor or ceiling pillar      P / Q  tall pillar      m  middle bar
// "gap" is the breathing room between hazards in seconds; smaller is harder.
const PIECES = {
  f: x => floor(x, 90),        c: x => ceil(x, 90),
  F: x => floor(x, 180),       C: x => ceil(x, 180),
  p: x => pillar(x, 'floor'),  q: x => pillar(x, 'ceil'),
  P: x => pillar(x, 'floor', 225), Q: x => pillar(x, 'ceil', 225),
  m: x => bar(x, 259, 120)
};

function build(name, speed, gap, pattern) {
  let x = 800;
  const obstacles = pattern.replace(/ /g, '').split('').map(key => {
    const o = PIECES[key](Math.round(x));
    x += o.w + speed * gap;
    return o;
  });
  return { name, speed, length: Math.round(x + 250), obstacles };
}

LEVELS.push(
  // 6-10: longer runs
  build('Warm Orbit',    350, 0.54, 'fcfc Fc fC'),
  build('Low Ceiling',   355, 0.52, 'cfqf cFqf'),
  build('Stepping',      360, 0.50, 'pqpq fcpq f'),
  build('Wide Load',     365, 0.49, 'FCFC fcFC'),
  build('Halfway Hum',   370, 0.48, 'fcm fcm pqm f'),
  // 11-15: tall pillars and middle bars
  build('Towers',        380, 0.47, 'PQPQ fcPQ'),
  build('Tripwire',      385, 0.46, 'fmc mfm cmf c'),
  build('Zigzag',        390, 0.45, 'fcfcfc pqpq'),
  build('Long Hall',     395, 0.44, 'FFcc FFCC fqPc'),
  build('Switchback',    400, 0.43, 'pcFq mfCp Qfc'),
  // 16-20: tighter rhythm
  build('Pulse',         405, 0.41, 'fcfc mm fcfc pq'),
  build('Narrow Sky',    410, 0.40, 'QfQc PqPf cfc'),
  build('Static',        415, 0.39, 'cmfmcmf FCpq fc'),
  build('Overdrive',     420, 0.38, 'fcpqPQ FCfc mfc'),
  build('Cascade',       425, 0.37, 'pqPQpqPQ fcmfc'),
  // 21-25: faster
  build('Afterburn',     430, 0.36, 'FcfC mpQm fcfcPq'),
  build('Razor Line',    435, 0.35, 'fcfcfcfc Cm Fqpc'),
  build('Blackout',      440, 0.34, 'PQmfcFCmpqfcPQf'),
  build('Ion Storm',     445, 0.33, 'fmcmfmc PQPQ FcfC'),
  build('No Rest',       450, 0.32, 'pqfcPQFCfcpqmfcfc'),
  // 26-30: finale
  build('Event Horizon', 455, 0.31, 'FCFmpqPQ fcfcm QfPc'),
  build('Singularity',   460, 0.30, 'fcfcpqpqfcfcPQmFCf'),
  build('Red Shift',     465, 0.29, 'PcQfmpCqFmfcPQfcfc'),
  build('Last Light',    470, 0.28, 'fcmpqmFCmPQmfcfcpqfc'),
  build('Gravity Master', 475, 0.27, 'fcfcPQmfcFCpqfmcmfPQfc')
);
