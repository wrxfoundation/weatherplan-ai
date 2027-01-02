export default {
  title: 'The hair hygrometer',
  hook: 'Humidity measured by the thing that makes your hair frizz in the rain',
  lead: 'On a rainy day your hair will not do as it is told. About 240 years ago a scholar in Geneva looked at that and saw an instrument for measuring humidity. How did a single hair turn into a number?',
  tags: ['Instruments', 'Humidity', 'Inventions', 'Switzerland'],
  place: 'Geneva, Switzerland',
  names: ['hair hygrometer', 'Hair hygrometer', 'hair hygrograph'],
  alt: 'A brass hygrometer on a table by a window that looks out on a lake and snowy mountains. A single hair is strung down the middle of its tall frame, and a small bundle of hair lies on a sheet of paper',
  key: ['1', 'hair'], keyLabel: 'What the first hygrometer of this kind was strung with',
  facts: [['Maker', 'Horace-Bénédict de Saussure, a Swiss scholar'], ['When', 'Experiments around 1775, published in a book in 1783'], ['Principle', 'Hair gets longer when damp and shorter when dry'], ['Scale', '0 for bone dry, 100 for fully saturated'], ['Weak points', 'Errors of up to 10 percent, and ammonia ruins it'], ['Today', 'Replaced by electronic sensors that use the electrical properties of a thin film']],
  days: [],
  body: `
== Overview
The **hair hygrometer** measures humidity using the fact that hair stretches when it takes up moisture and shrinks when it dries. The Swiss scholar Horace-Bénédict de Saussure confirmed by experiment around 1775 that hair could be relied on for this[^3], and he presented his hygrometer in 1783[^1].

It needs no electricity and no battery, so it lasted a long time. The Korea Meteorological Administration's observing manual still explains how to handle a hair hygrograph, which draws the movement of the hair on paper[^5].

== The story
=== Whalebone and ivory
Scholars in the 18th century wanted to measure the moisture in the air. Moisture cannot be seen, so they had to find something that changed shape when it got damp.

They tried all sorts of things. In 1768 Lambert used cord twisted from animal gut. Jean-André Deluc chose ivory in 1773 and whalebone later on[^2]. What Saussure chose was human hair.

=== One hair, with the grease removed
A hair straight from the head will not do. If there is grease on it, moisture has trouble getting in. Saussure found that hair with the grease removed responded evenly to humidity[^3].

Next came the scale. He put the hair in air that had been dried out completely and called its length 0. Then he put it in air full of moisture and called that length 100[^1]. Wind the end of the hair around a small pulley with a needle attached, and the needle swings widely even when the hair stretches or shrinks only a little[^4].

Why should it stretch at all? Hair is made of the same protein as fingernails. When moisture gets in, the bonds holding that protein together loosen and the hair gets longer. When it dries, they tighten again[^6]. What ruins your hairdo on a rainy day is exactly what goes on inside the hygrometer.

=== Two scholars at odds
Deluc did not back down. The two argued for years over which was better, whalebone or hair. Scholars today give the win to Saussure[^2].

But the winning hair already had another rival growing up beside it. In 1792 James Hutton of Scotland wrote down a curious thing. Wet a thermometer and leave it in the wind, and the reading drops[^2]. That is because water takes heat away as it dries, and the drier the air, the bigger the drop. Put two thermometers side by side, wet only one of them, and you can work out the humidity. This became the wet and dry bulb hygrometer, and it was used alongside hair.

The fun part is who Hutton was. He is the man who said that the land had been made over immense stretches of time, and so opened the door to geology[^2]. Someone who spent his days peering at rocks had also opened a road to measuring moisture.

== How far can you trust it?
Hair is honest but fussy. The Korean manual lists its habits like this[^5].

|| Habit || What happens ||
|| It remembers the way it came || Its length on the way to wet differs from its length on the way to dry, an error of up to 10 percent ||
|| Wind || In a direct wind of 10 m/s (22 mph) it reads 21 percentage points too low ||
|| Fingers || They leave grease, so you never touch it by hand ||
|| Ammonia || Fatal. Do not keep it next to a stable ||

There are rules for cleaning it too. Dust is brushed off with a soft brush, and if the hair is very dirty it is washed in distilled water. To calibrate it you pick a day when the humidity is fairly steady and repeat the adjustment several times[^5].

So the manual says always to compare it with a ventilated psychrometer. Stations today measure humidity with a thin film whose ability to hold an electric charge changes as it takes up moisture[^5].

== Side notes
* At first a single hair was used, but later several were tied in a bundle. The hygrometer kept in a museum in Florence is one of these[^4].
* Bundles stayed in use for a long time. A hygrometer made in the United States some time after 1908 had two bundles of hair[^7].
* You can make one at home. Take a hair about 20 cm (8 inches) long, wipe the grease off with rubbing alcohol diluted in water, and attach it to a thin plastic pointer[^6].
* The hair hygrometer sits beside the thermometer inside a [[stevenson-screen|Stevenson screen]]. The Korean manual even gives their places: thermometer on the east side, hygrometer on the west[^5].
* Humidity is the hidden culprit that makes heat so hard to bear. A summer that the temperature in the shade cannot fully describe is in [[summer-1994|the heat of 1994]], and moisture blooming into ice flowers is in [[snow-crystals|snow crystals]].
`,
  tail: 'While hair was measuring moisture, a glass tube was measuring the weight of the air. What it held was not water but mercury. Why mercury?',
  src: [
    'Science Museum, London: De Saussure hair hygrometer',
    'University of Dundee: James Hutton and the history of the hygrometer (2025, PDF)',
    'Whipple Museum, University of Cambridge: Brass hair hygrometer',
    'Museo Galileo, Florence: Saussure hair hygrometer',
    'Korea Meteorological Administration: Surface Weather Observation Guidelines (March 2026, PDF, in Korean)',
    'Scientific American: A hygrometer made from hair',
    'Smithsonian National Museum of American History: Hygrometer with two bundles of hair',
  ],
  stamp: '181adaf6af6c7e0c',
};
