// All tuning numbers live here. Units: logical pixels and seconds.
const CONFIG = {
  width: 960,
  height: 540,
  ceilY: 70,            // bottom edge of the ceiling track
  floorY: 470,          // top edge of the floor track
  playerX: 220,         // player's fixed screen position
  playerSize: 34,
  gravity: 5200,
  maxFall: 1400,
  step: 1 / 120,        // fixed physics step: same result on 60Hz and 144Hz screens
  flipBuffer: 0.12,     // a press this long before landing still counts
  allowAirFlip: false,  // true = player can flip in mid-air (much easier)
  hitboxInset: 4        // forgiving hitbox, smaller than the drawn square
};
