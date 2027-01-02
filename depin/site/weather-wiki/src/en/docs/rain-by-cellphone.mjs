export default {
  title: 'Measuring rain with cell towers',
  hook: 'Counting backward from the signal the raindrops stole',
  lead: 'When rain pours down, the radio signals passing between cell towers grow a little weaker. To a telephone engineer that is a headache. But scientists in the Netherlands asked if they could have the headache. If you know how much weaker the signal became, you know how much rain fell in between. Can a telephone network really become a rain gauge?',
  tags: ['Rain', 'Radio waves', 'Rain gauges', 'Observation', 'Netherlands'],
  place: 'Netherlands',
  names: ['rainfall from cellular networks', 'microwave link rainfall measurement'],
  alt: 'A shower crosses Dutch fields where two radio towers are joined by a thin beam of light. Tulip beds and a windmill can be seen',
  key: ['2,400', 'links'], keyLabel: 'Radio paths used to draw rain maps of the Netherlands',
  facts: [['What', 'Measuring rain from how much the signal between cell towers weakens'], ['How it works', 'Raindrops absorb and scatter radio waves'], ['Frequency', '13 to 40 gigahertz'], ['Height', 'More than 10 m (33 ft) above the ground'], ['How often', 'Every 15 minutes'], ['Works well', 'In heavy summer rain'], ['Works badly', 'In snow, melting snow, or dew on the antenna']],
  days: [],
  body: `
== Overview
**Measuring rain with cell towers** is a method that looks at how much rain weakens the radio signals the towers of a mobile network send to each other, and from that works out how much rain fell along the way. It puts up no new instruments but borrows a network that is already there[^1].

A team from Wageningen University and the Royal Netherlands Meteorological Institute used this method to draw rain maps of **an entire country**, and showed that they agree well with maps made from radar and rain gauges[^1].

== The story
=== If you put all the world's rain gauges together
The surest way to measure rain is to catch it in a container: a rain gauge. The trouble is that the container is so small. If you joined the openings of all the rain gauges on earth, they would not fill **one soccer field**[^2].

And their number is falling. In the Dutch team's figures, the rain gauges of Europe, Africa and South America dropped to about half in seventeen years[^2].

Radar sees widely but costs a lot. The skies of poor countries are empty of it. Yet there is one thing that stands in those countries too. Cell towers.

=== The loss is the rain
Cell towers talk to one another. The antenna on one tower sends out microwaves, and the tower across the way receives them. It is like **an invisible wire** running straight, more than 10 m (33 ft) above the ground[^1].

What happens when a shower passes across the middle of that wire? Raindrops absorb a little of the signal and scatter a little. The more drops there are, and the bigger they are, the less power reaches the other side[^1]. The phone companies were already writing this number down. They always had to watch it, so that calls would not be cut off.

The team was given the strongest and the weakest value for every 15 minutes. They compared it with the strength on a clear day and turned the loss into rain[^1].

=== Covering a whole country
With one or two links it would have stayed an interesting experiment. The team collected data from **2,400** radio paths over four months. Rain clouds crossing the Netherlands then appeared on the map just as they had passed[^1].

A later study used an average of 3,383 over two and a half years[^3]. In summer the match was very good. But when winter came, it began to go wrong.

=== Winter, and dew
Snow and half-melted sleet block radio waves differently from raindrops. The same amount gives a different value[^3]. In the early morning something odder happens. The sky is perfectly clear, yet the numbers say it is raining. The cause is **dew** on the surface of the antenna.

So the team made filters. If neighboring paths do not weaken together, it is not rain, and the share caused by a wet antenna is taken off as well[^1][^2]. To measure rain, they first had to learn what was not rain.

Even so, the method has one great attraction. Nothing new has to be built. The towers are already standing and the signals already pass between them. All that is needed is to **read as rain** the numbers that phone companies pile up each day and forget.

== What can you measure rain with?
|| Method || Good at || Not good at ||
|| Rain gauge || The exact amount in one spot || Knows nothing of the next town ||
|| Radar || A wide sky at a glance || Costly, and sometimes sees only high up ||
|| Cell towers || The low sky over cities and towns || Confused by snow and dew[^3] ||

Radio paths are densest where there are many people. That makes them good for watching sudden downpours in cities. The team also expected them to be of great use in countries that flood often but have few rain gauges[^1].

== Side notes
* The idea did not start in the Netherlands. In 2006 a team led by H. A. Messer was the first to report that rain could be measured with a communication network[^2].
* Spreading the method of catching rain in a container across a whole country was done in 15th-century Korea, with the [[cheugugi|cheugugi]].
* One radio path gives the rain for its whole length as a single figure. The team placed that value at the middle of the path and joined the points to draw the map[^1].
* Many instruments are confused by dew. Thermometers and humidity gauges are also kept in a white box, away from the sun and drops of water.
* How frightening rain in a short time can be is in the [[hourly-rain-record|one-hour rainfall record]]. That is the kind of rain that needs closely spaced eyes.
* The amount of rain changes within a few kilometers. It was so when [[rusa-gangneung-870mm|870.5 mm fell on Gangneung in a day]].
`,
  tail: 'In an age with no radio and no radar, there was a king who decided to measure the rain of a whole country with the same container.',
  src: [
    'Physics World (2013): Cellular networks could map rainfall patterns',
    'Wageningen University and Royal Netherlands Meteorological Institute: Country-wide rainfall maps from cellular communication networks',
    'Royal Netherlands Meteorological Institute: Two and a half years of country-wide rainfall maps using radio links',
  ],
  stamp: 'b33ee18e7183a026',
};
