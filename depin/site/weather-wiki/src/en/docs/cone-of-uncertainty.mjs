export default {
  title: 'The trap in the hurricane cone',
  hook: 'The fan on the forecast map is not the size of the storm. Yet many people read it that way',
  lead: 'In a hurricane forecast a fan opens out across the map, narrow at the root and wider toward the end. What does it mean? That the storm is getting bigger? That only the inside is dangerous? Neither. In Florida in 2004 the price of misreading this picture came to about 110 km (70 miles).',
  tags: ['Psychology', 'Hurricanes', 'Forecasts', 'Maps', 'United States'],
  place: 'Florida, USA',
  names: ['cone of uncertainty', 'forecast cone', 'hurricane cone'],
  alt: 'A view from above of a translucent fan widening from a hurricane at sea toward a peninsula, with a thin line down its middle. A compass and a pencil lie on the table in front',
  key: ['2/3', ''], keyLabel: 'How often the center of the storm stays inside the cone',
  facts: [['What', 'A fan showing where the center of a hurricane is likely to pass'], ['How it is made', 'By joining circles that hold two-thirds of the forecast errors of the past 5 years'], ['What it does not mean', 'The size of the storm, its strength, or where damage will occur'], ['Since when', 'In the graphics of the US National Hurricane Center since 2002'], ['Trap 1', 'Taking everything outside the cone to be safe'], ['Trap 2', 'Looking only at the thin line in the middle']],
  days: ['Hurricane Charley comes ashore at Punta Gorda in the south, not at Tampa where the forecast line had pointed'],
  body: `
== Overview
The fan on hurricane forecast maps is usually called the **cone of uncertainty**. The US National Hurricane Center has put it in its graphics since 2002[^1]. It means exactly one thing: where the center of the storm is likely to pass. And even that holds only two times out of three[^2].

The far end is wide not because the storm grows but because forecasts miss by more the further ahead they look. But Florida's experience in 2004 and an experiment at the University of Utah in 2017 showed that many people read it differently[^1][^3].

== The story
=== The city the line pointed to
On Friday, August 13, 2004, Florida was waiting for Hurricane Charley. The black line in the middle of the map ran through Tampa. In forecast after forecast over two days the line kept pointing toward Tampa[^1].

The cone was much wider. It spread from the islands at Florida's southern tip to the area north of Tampa. Punta Gorda was inside it, and so was Fort Myers. But people's eyes were on the line[^1].

Then, in the middle of Friday, the line suddenly moved south. At about 3:45 in the afternoon Charley came ashore as a Category 4 hurricane at Punta Gorda, about 110 km (70 miles) south of Tampa[^1].

=== Who was wrong?
You could say that the forecasters were not. The Punta Gorda area had been inside the cone for four days, and a warning had been out for a full day[^1]. But a later survey found that among people living in the most exposed coastal zones, 53 percent evacuated around Tampa, while in the southwest, which actually took the storm, only 31 percent did[^1].

The director of the hurricane center at the time joked that he should have "Don't focus on the skinny black line" engraved on his tombstone[^1]. The National Weather Service asked whether it should drop the line, and 962 answers came in. The picture with only the line taken out got the fewest votes. A little over half of those who answered picked the original, line and all[^1]. People did not want to let go of the very line that had confused them.

=== A storm made by the eye
In 2017 a team including the psychologist Lace Padilla at the University of Utah took the picture into the laboratory. They placed an oil rig at various points on the sea and asked how big and how strong the storm would be there[^3].

People who saw the cone answered that the storm got bigger and stronger as time went on[^3]. Nothing in the picture says so. The eye saw a shape growing wider, and the mind inflated the storm.

What if you throw out the cone and draw many separate lines? That is the picture often seen these days, the one that looks like unraveled yarn. The mistake of inflating the size went down. But a new mistake came up. If the oil rig happened to sit on a line, people expected more damage than if it sat between two lines[^3]. And yet how many lines to draw is up to whoever makes the picture[^3].

=== Inside and outside
The most dangerous thing about the cone is that it has an edge. An edge makes an inside and an outside. It whispers that outside is fine.

But the cone shows only where the center will go. Wind, rain and seawater reach far from the center. The cone was never a drawing of where the damage will be[^1]. What is more, one time in three even the center strays outside the cone.

== By the numbers
|| What it looks like || What it really is ||
|| The storm keeps growing || Forecasts miss by more the further ahead they look[^2] ||
|| Outside is safe || It is not a picture of where the damage will reach[^1] ||
|| The middle line is the real path || The line is just one path, the most likely one[^1] ||
|| The chance of staying inside is 100% || It is about two-thirds[^2] ||

#bars People who evacuated from the most exposed coastal zones, Charley, 2004[^1] | %
# Around Tampa, where the line ran | 53 |
# The southwest, where it hit | 31 | inside the cone

The width of the cone is not set by looking at the storm at hand. Forecasters collect how far forecasts have missed over the past five years, draw a circle for each time step that holds two-thirds of those misses, and join the circles up[^2]. So in any one year a well-behaved storm and a fickle one are given cones built from circles of the same size.

Typhoon maps in Korea show similar circles. The advice to look at the whole circle rather than the line in the middle holds there too.

== Side notes
* About half of the people in the southwest who did not evacuate answered that they would have left had it appeared that Charley was going to hit them directly[^1]. The line had not run through their town.
* Turn probability into words and another kind of misunderstanding appears. Fewer people than you would think know what [[rain-probability|a 30% chance of rain]] means.
* The words used in forecasts have fixed meanings too. Where "in places" is can be found in [[forecast-words|what forecast words promise]].
* France boiled the picture down to four colors. See [[vigilance-map-2001|France's four-color warning map]]. [*Different readers read colors differently too.]
`,
  tail: 'Even lines and circles led to misunderstandings. What about a number, such as "a 30% chance of rain"? Do people read that one correctly?',
  src: [
    'Bulletin of the American Meteorological Society: Misinterpretations of the “Cone of Uncertainty” in Florida during the 2004 Hurricane Season (2007)',
    'US National Hurricane Center: Definition of the forecast cone',
    'University of Utah: Interpreting hurricane forecast displays can be difficult for general public (2017)',
  ],
  stamp: '1b2e8f74ef147aad',
};
