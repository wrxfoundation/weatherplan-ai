export default {
  title: 'The sunshine recorder',
  hook: 'Sunlight writes its own diary on paper',
  lead: 'How would you measure how many hours the sun shone today? You can hardly watch the sky all day long. In 1853 someone set a glass ball in a wooden bowl. And the sun began to write things down by itself.',
  tags: ['Instruments', 'Sunshine', 'Sunlight', 'United Kingdom'],
  place: 'Islay, United Kingdom',
  names: ['sunshine recorder', 'Campbell-Stokes sunshine recorder'],
  alt: 'A large glass ball on a brass mount on a stone pillar gathers sunlight to a point and scorches the paper strip behind it. Inside the ball the village appears upside down',
  key: ['120', 'W/m²'], keyLabel: 'The strength of sunlight that now counts as sunshine',
  facts: [['First made by', 'John Francis Campbell, 1853'], ['Improved by', 'George Gabriel Stokes, 1879'], ['How it works', 'Sunlight focused by a glass ball scorches paper'], ['The cards', 'Three kinds a year, to match the height of the sun'], ['When they are changed', 'About an hour after sunset'], ['The UK Met Office', 'Used it from 1880']],
  days: [],
  body: `
== Overview
**A sunshine recorder** is an instrument that measures how long the sun shone in a day. The best-known kind uses a glass ball to gather sunlight to a point and scorch a card placed behind it. It is called the Campbell-Stokes recorder, after the man who made it and the man who improved it[^1][^3].

The time during which the sun lights the ground without being hidden by cloud is called sunshine duration. Today the strength of sunlight is measured electrically, and the sun is counted as shining whenever the light coming straight from it is 120 watts per square meter or more[^5].

== The story
=== Six months left in a wooden bowl
In 1853 John Francis Campbell, from the island of Islay off the west of Scotland, made a curious object. It was nothing but a glass ball set in a wooden bowl[^2].

What happens if you leave it in the sun? If you have ever burned paper with a magnifying glass, you can guess. The ball gathers the sunlight to a point, and the point burns the wood. As the sun moves from east to west the point moves too, and a bow-shaped line is cut into the wood. When a cloud covers the sun, the line breaks off[^2].

More surprising still, a single bowl could be used for half a year. The sun climbs a little higher each day toward summer and sinks a little lower toward winter. So today's line is cut right beside yesterday's[^2]. Half a year of sunshine built up in one wooden bowl, like the grain of the wood.

=== The professor who switched to paper
It was beautiful, but it was hard to turn into numbers. With the lines packed side by side, it was difficult to tell how many hours the sun had shone on any one day.

George Gabriel Stokes, a professor at Cambridge, put this right in 1879. In place of the wooden bowl he made a metal mount and had a new strip of card put into it every day[^1][^2]. The card was marked with the hours, so the scorch mark alone told you at what time the sun had been out. The next year the UK's Met Office began using the instrument[^3].

=== When the sun goes down, change the card
It has no electricity and no clockwork. The only thing that moves is the sun in the sky. Instead, there was work for people to look after.

The observing manual of the Korea Meteorological Administration sets that work out in detail. The card is changed about an hour after sunset. If dust settles on the ball, it is brushed off with a feather duster and then wiped with a soft cloth, because rubbing it with sand still on it would scratch the glass. When it rains, a cover goes on so that the card does not get wet[^5].

There is also a knack to reading the scorch marks. A place burned only thinly because of light cloud counts as sunshine, and so does a place where only the color has changed a little. But where there is a faint spot in the middle of a thick burned line, 0.1 hour is taken off for each one[^5]. The sun does the writing, in other words, and people read it.

== Why are there three kinds of card?
The height of the sun changes with the seasons, so the spot where the ball gathers light moves up and down too. That is why the mount has three grooves, and the card that fits the season goes in[^5]. When the card is put in, its morning side goes to the west. The morning sun rises in the east, but light that has passed through the ball falls on the opposite side, the west. The line that stands for noon is matched exactly to a line engraved on the mount[^5].

|| Groove || Months used || Height of the sun ||
|| Upper || November to February || Low ||
|| Middle || March to April, September to October || In between ||
|| Lower || May to August || High ||

When the sun is low, the light passes through the ball and lands high up. When the sun is high, it lands low down.

There are weak points as well. If the quality of the card differs, so does the way it burns, and each person reads a slightly different value. Needing someone to change the card every day is also a burden. So today's weather stations have switched to electronic instruments[^1]. In the Korean manual, too, the one that comes first now is a rotating sunshine recorder that measures light[^5].

== Side notes
* There is also a sunshine recorder that does not burn paper but makes a blueprint with sunlight. Paper that changes color in light goes into a cylinder with two small holes. The used paper is soaked in clear water for about 30 minutes and dried[^5].
* Recorders for use near the equator were made separately, because there the sun climbs right overhead. A tropical model made in 1959 survives at the UK's Science Museum[^4].
* The scenery reflected in the ball looks upside down. Light bends as it goes through the ball and crosses over itself.
* A summer without sun leaves its mark in the records too. In 1816, [[year-without-summer|the year without a summer]], and after [[krakatoa-1883|the eruption of Krakatoa in 1883]], dust drifting in the sky blocked the sunlight.
* The most common thing that cuts sunshine short is cloud. The story of how the shapes of clouds were sorted into ten kinds is in [[ten-clouds|The ten clouds]].
`,
  tail: 'In 1816 summer did not come to Europe and North America. If the glass-ball recorder had existed then, what would it have left on the card?',
  src: [
    'Royal Museums Greenwich: Campbell-Stokes sunshine recorder',
    'Science Museum, London: Measuring sunshine',
    'Whipple Museum, University of Cambridge: Campbell-Stokes sunshine recorder',
    'Science Museum Group: Tropical sunshine recorder',
    'Korea Meteorological Administration: Surface weather observation manual (March 2026, PDF, in Korean)',
  ],
  stamp: 'c9b84d1ff83b1a60',
};
