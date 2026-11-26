[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/Klowor2002/best-flight-game-20261126-0057/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/Klowor2002/best-flight-game-20261126-0057/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

# Skyward Sortie — a cockpit flight game

An original browser flight game built for [make.fun's *best flight game* bounty](https://make.fun/bounty/best-flight-game-20261126-0057). You sit in the cockpit of the little high-wing **Kestrel K-2** over
the patchwork valleys of the fictional **Aveline Coast**: nose, spinning
propeller and wing tips in frame, a lit instrument panel under your hands,
and a runway, sky rings or a lighthouse beacon waiting ahead.

## The sorties

1. **Kestrel Field Landing** — a morning final approach to Runway 09.
   Slow down, stay on the centreline, and touch down gently: fast or hard
   arrivals bend the airframe.
2. **Ridge Ring Run** — six glowing sky rings strung along the ridge at
   noon. Thread them in order; wide, sloppy turns waste the clock.
3. **Ember Coast Survey** — a dusk run to the lighthouse beacon on a
   short tank. Full throttle drinks fuel — cruise lean, glide the last
   valley, and arrive with something left.

Throttle and turn discipline matter on every sortie: yank the throttle and
the fuel gauge falls, bank hard at speed and the airframe complains, let
the speed decay and the Kestrel stalls and drops. Fuel and hull are
decisions, not decorations.

## Controls

- **W / S** or the **mouse wheel** — throttle up / down
- **Arrow keys / A D** — pitch and bank (mouse also steers: move to bank
  and pitch)
- **Enter / click** — start, confirm, next sortie
- **R** — restart the sortie, **P** — pause, **M** — mute

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or `node serve.ts`, then open http://localhost:8080) in desktop
Chrome. `node main.ts` with `MAKEFUN_OUTPUT_DIR` set hands the entry in
exactly as the grader runs it.
