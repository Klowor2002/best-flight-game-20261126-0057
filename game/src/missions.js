// Skyward Sortie — the three sorties. Each mission is data only: a start
// state, a goal the flight model can test, and the words the briefing and
// the HUD show. Different goals, different discipline: the landing wants a
// slow, gentle arrival; the rings want precise turning; the coast survey
// starts on a short tank and punishes a heavy throttle hand.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};

  SK.Missions = [
    {
      id: 'landing',
      number: 1,
      name: 'KESTREL FIELD LANDING',
      shortName: 'LANDING',
      theme: 'morning',
      goal: 'Land on Runway 09 — slow, centred, gentle',
      brief: [
        'Morning final into Kestrel Field. The runway is dead ahead.',
        'Cross the fence under 86 kt, sink under 720 fpm, gear down,',
        'and roll out on the centreline. Fast or hard bends the Kestrel.'
      ],
      kind: 'landing',
      heading: 90,
      startAlt: 940,
      startSpeed: 124,
      startThrottle: 0.52,
      startFuel: 78,
      targetDist: 5600,
      runwayLength: 1150,
      par: 150
    },
    {
      id: 'rings',
      number: 2,
      name: 'RIDGE RING RUN',
      shortName: 'RING RUN',
      theme: 'noon',
      goal: 'Thread all 6 sky rings in order',
      brief: [
        'Six survey rings hang along the noon ridge. Fly through',
        'each glowing ring in order — the next one lights amber.',
        'Bank early and gently: a rushed turn overshoots the line.'
      ],
      kind: 'rings',
      heading: 45,
      startAlt: 1250,
      startSpeed: 138,
      startThrottle: 0.68,
      startFuel: 92,
      targetDist: 7400,
      rings: [
        { at: 1500, x: -120, alt: 1180 },
        { at: 2600, x: 170, alt: 1320 },
        { at: 3700, x: -230, alt: 1080 },
        { at: 4800, x: 60, alt: 1420 },
        { at: 5900, x: -80, alt: 1210 },
        { at: 7000, x: 0, alt: 1100 }
      ],
      par: 170
    },
    {
      id: 'coast',
      number: 3,
      name: 'EMBER COAST SURVEY',
      shortName: 'COAST SURVEY',
      theme: 'dusk',
      goal: 'Reach the lighthouse beacon — with fuel left',
      brief: [
        'Dusk survey to the Ember Coast lighthouse, and the tank',
        'starts at 46%. Full throttle drinks fuel: cruise lean,',
        'ride the ridge lift, and glide the last valley home.'
      ],
      kind: 'beacon',
      heading: 285,
      startAlt: 1080,
      startSpeed: 126,
      startThrottle: 0.55,
      startFuel: 46,
      targetDist: 8200,
      par: 190
    }
  ];

  SK.missionByIndex = function (index) {
    return SK.Missions[((index % SK.Missions.length) + SK.Missions.length) % SK.Missions.length];
  };
})();
