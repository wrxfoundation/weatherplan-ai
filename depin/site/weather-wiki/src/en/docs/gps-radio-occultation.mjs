export default {
  title: 'How navigation satellites measure the weather',
  hook: 'The last signal of a satellite setting behind the earth',
  lead: 'When your phone finds its way, it listens to signals from satellites. But other satellites are eavesdropping on those signals. They are not trying to find their way. They measure how much the signal bent as it grazed the edge of the earth. Hidden in that small bend are temperature and moisture. And the method was first made to look not at the earth but at Mars.',
  tags: ['Satellites', 'Forecasts', 'Temperature', 'Radio waves', 'Space'],
  place: 'Low earth orbit',
  names: ['radio occultation', 'GNSS radio occultation'],
  alt: 'A golden radio beam leaves a small satellite setting at the edge of the earth, bends as it skims the atmosphere and reaches a satellite in the foreground',
  key: ['1965', ''], keyLabel: 'The year an atmosphere was first read from the signal of a spacecraft passing behind Mars',
  facts: [['What', 'A way to measure temperature and moisture from satellite signals bent by the atmosphere'], ['First used', 'Mars, 1965, with the spacecraft Mariner 4'], ['Proposed for the earth', '1988'], ['First test', 'A small satellite launched in 1995'], ['Regular observing', 'A group of six satellites from 2006'], ['Strengths', 'Works through clouds, and its scale does not drift'], ['Used for', 'Weather forecasts and climate monitoring']],
  days: ['The first test satellite to measure the earth’s atmosphere with navigation signals is launched'],
  body: `
== Overview
**Radio occultation** is a method that measures how much a satellite's radio signal bends as it skims through the atmosphere, and from that works out the temperature, pressure and moisture at each height. A satellite in low orbit picks up the signals of navigation satellites and does the measuring[^1].

Occultation means hiding behind a body in the sky. The moment when the sending satellite **sets** behind the edge of the earth is the time of observation. Clouds do not matter, and the middle of the ocean can be seen too, so today these measurements go into weather forecasts every day[^1][^2].

== The story
=== The spacecraft that hid behind Mars
In 1965 the spacecraft Mariner 4 flew past Mars. A little later it vanished **behind** the planet, and its signal was cut off too. But scientists looked closely at the signal from just before the cut[^3].

The signal had bent slightly as it skimmed the thin air of Mars. It is the same principle that makes a straw look broken in a glass of water. If you know how much it bent, you know how dense the air is. They had measured the air of Mars without setting foot there.

After that the method became a tool for reading the atmospheres of other planets and moons. Strangely, though, it could not be used on the **earth** itself. Why was that?

=== To see the earth you have to be outside it
To look at Mars, it was enough to have the receiving antenna on the earth. But to look at the earth's own air, both the sender and the receiver have to be outside the earth. And not just one of them but many. The earth's weather is already fairly well known, so a measurement here and there adds nothing[^3].

That would mean launching dozens of satellites to send signals. The cost was out of the question.

But in the late 1980s someone else was **launching those satellites for them**. It was the US military's satellite navigation system. Signals meant for finding the way began to pour down from all over the sky. In 1988 Thomas Yunck of NASA wrote a proposal to eavesdrop on them[^2].

=== Catching a setting satellite
On April 3, 1995, one small satellite went up. It was an ear for listening to the twenty-four navigation satellites high above. Each time a navigation satellite sets behind the edge of the earth, its signal slices through the atmosphere **from top to bottom**, from the high sky to the ground. The signal bends and arrives very slightly late[^3][^4].

When they measured that delay, out came the temperature, without launching a balloon. The test went on until 1997[^1].

In 2006 six satellites went up as a group. Taiwan's space agency provided the money and a consortium of American universities led the work. Over fourteen years the group sent back millions of **slices of the atmosphere**, and the main forecasting centers began to feed them into their forecasts[^2].

=== The spring the planes stopped
In the spring of 2020 a pandemic tied airplanes to the ground. Travelers were not the only ones in trouble. Airliners had been **flying weather stations**, measuring temperature and wind as they flew and sending the numbers back. The aircraft observations reaching the European Centre for Medium-Range Weather Forecasts fell by about three quarters within a month[^5].

Forecasters looked for data to fill the gap. One source was radio occultation. As it happened, they had begun using data from a new group of satellites that March, and the number of observations had grown from about 3,000 a day to about 8,000[^5]. A technique meant for looking at Mars was filling in the sky of an earth where the planes had stopped.

== How is it different from other observations?
|| Method || How it measures || Weak point ||
|| Balloon || Measures directly as it rises || Scarce over oceans and remote places ||
|| Airplane || Measures as it flies || Only along air routes ||
|| Ordinary satellite || Looks at light coming up || Blocked by clouds, and its scale drifts ||
|| Radio occultation || By how much the signal bent || Only one spot at a time ||

The scale of this method is **time**. Because it measures only how late the signal is, its values do not drift even when the instrument grows old. So it is also used as a yardstick to check the scales of other satellites, and it is good for watching how temperature changes over many years[^2]. Averaged temperatures are said to be accurate to within 0.1°C (0.2°F)[^1].

== Side notes
* The bending of a signal in the atmosphere has the same root as a ship floating in the sky in a [[fata-morgana|Fata Morgana]]. In both, the path curves because the density of the air differs.
* The navigation satellites and the observing satellites never made any agreement. One side is simply showing the way, and the other is simply listening in.
* The first satellite of 1995 carried a receiver that already existed and had been adapted[^2].
* The method also reads the electrically charged layer up to 800 km (500 miles) above the ground. That is the place shaken by the [[aurora|aurora]] and by solar storms[^1].
* Why it matters to add even one more observation to a forecast becomes clear in the story of [[butterfly-effect|the butterfly effect]].
`,
  tail: 'If the first numbers are off by only a little, the forecast goes somewhere else entirely. One person noticed that by accident.',
  src: [
    'UCAR COSMIC: GNSS Radio Occultation',
    'NASA Spinoff (2023): Weather Forecasters Adopt NASA’s ‘Occult’ Science',
    'NASA Jet Propulsion Laboratory (1995): JPL instrument will measure Earth’s atmospheric temperature',
    'NASA Jet Propulsion Laboratory, GENESIS: Background',
    'European Centre for Medium-Range Weather Forecasts (2020): Filling the gap left by fewer aircraft observations',
  ],
  stamp: '24ee61914493733c',
};
