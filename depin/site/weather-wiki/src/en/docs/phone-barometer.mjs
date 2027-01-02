export default {
  title: 'The barometer in your pocket',
  hook: 'A part put in to count floors was measuring storms',
  lead: 'Many cell phones have a barometer inside. It was not put there to measure the weather. It was a part for estimating which floor you are on. But one atmospheric scientist had another idea. If tens of millions of barometers are already walking the streets, why should a weather service put up more of them?',
  tags: ['Modern machines', 'Air pressure', 'Phones', 'Observation', 'Forecasts'],
  place: 'University of Washington, Seattle, USA',
  names: ['cell phone barometer', 'barometer in your pocket'],
  alt: 'On a rooftop overlooking a city, the wavy line on a phone held in one hand runs on into the rain clouds in the sky, and small lights glitter on every roof',
  key: ['4000', 'or so'], keyLabel: 'Pressure readings sent in by phones each hour in February 2013',
  facts: [['What', 'Research on collecting readings from phone pressure sensors for forecasts'], ['Began', 'Research in 2010, phone readings from February 2013'], ['For comparison', 'About 1,000 pressure stations in the United States'], ['Weather tested', 'A cold front and a coastal low that passed Seattle in 2016'], ['Improvement', 'Within a few percent'], ['What it is good at', 'Rain and strong wind a few hours ahead']],
  days: [],
  body: `
== Overview
Many cell phones today contain a small **barometer**. The higher you are, the lower the air pressure, so it is used to estimate how high up the phone is[^1].

Air pressure is also the foundation of the weather. Starting in 2013 researchers at the University of Washington ran an experiment, collecting the pressure measured by people's phones and feeding it into forecasts[^1]. Tested on two weather events in 2016, the forecasts got a little better[^2].

== The story
=== The barometers were already in place
Measuring air pressure is an old business. The first [[barometer|barometer]] was made in the 17th century. Since then people have put good barometers in good places and looked after them.

In the 2010s there were about 1,000 such places across the United States[^1]. For a large country, 1,000 is sparse. Thunderclouds can slip through between them, because they form and vanish within hours.

Cliff Mass, a professor at the University of Washington, thought the answer was already in people's pockets. Weather stations are expensive. But if there are 20 million phones with pressure sensors, why not use what is there[^2]?

=== Four thousand times an hour
A small Canadian company happened to have made an app that turns a phone into a barometer. If the user allowed it, the readings went to the lab. In February 2013 **about 4,000** came in each hour[^1].

Pressure was a good thing for a phone to measure. Temperature and humidity change quickly in a hand or a bag, but pressure is almost the same as outside, even indoors and even in a pocket[^2]. Mass said that pressure is perhaps the most valuable information that can be measured at the ground. Low pressure usually travels with bad weather and big storms[^3].

The picture Mass drew was a large one. It was a world in which phones everywhere send in tens of millions, even hundreds of millions, of pressure readings every hour. Then, Mass expected, it would be possible to say one to three hours ahead where a big thundercloud would grow[^3].

But people do not stay still.

=== A storm called an elevator
Someone with a phone gets into an elevator. The pressure drops sharply. To a computer it looks much like **a storm coming**. The change in pressure as you go up and down a tall building is as large as the change when the weather turns[^2]. [*A car driving over hills was the same.]

The researchers used location data to look at the height where a phone was, and had a program that learns by itself pick out the odd readings. They also corrected them against the readings of nearby weather stations[^2]. To measure the weather, they first had to erase people's daily lives.

=== Only a few percent
The test was a cold front that brought rain to Seattle in 2016 and a low off the coast. Both times the forecast was better with phones added than with weather stations alone[^2].

By how much? **Within a few percent**[^2]. Is that disappointing?

A scientist who was not part of the study said that it should be tested in more seasons and more places[^2]. Another professor at the University of Washington saw it like this. If a storm's path shifts only a little, it can be a quiet evening or a night when the power lines come down[^2]. There are moments, in other words, when a small difference crosses a threshold.

== What it can and cannot do
|| Question || Answer ||
|| How far ahead || A few hours. A few days is hard ||
|| What || Thunderclouds, rain, strong wind ||
|| Where || Where there are many people. Phones are rare in the countryside ||
|| Indoors || Fine. Pressure is nearly the same inside and out ||
|| Changing floors || Has to be filtered out ||

The readings used in this test were about 0.1% of what phones in the region could have measured[^2]. To collect the rest, many people would have to give permission, because a phone's pressure could also give away how high its owner has gone up and down. The app of 2013, too, had a separate box for choosing whether readings could be passed on for research[^1].

== Side notes
* One researcher says that today's network of stations was laid out in the days when people looked at weather about 100 km (60 miles) across. Computers can now draw it down to a few kilometers, but there are not enough readings to feed them[^2].
* This method may be more useful in countries with few weather stations. There are few stations there, but phones are spreading fast[^2].
* There is also research that measures rain with the phone network. It looks at how the signals between cell towers weaken in rain. That story is in [[rain-by-cellphone|measuring rain with cell towers]].
* In the days when everyone measured the weather without phones, the readings were gathered by letter. The man who started forecasts that way is [[fitzroy|FitzRoy]].
* In 2013 Mass predicted that pressure from phones could greatly change forecasts a few hours ahead[^1]. The later test gave a more modest answer.
* There are more stories in which phones and weather are tangled up. Raindrops [[touchscreen-raindrop|press the screen for you]], and new radio signals chatter right beside [[5g-water-vapor|the sound of water vapor that satellites listen to]].
`,
  tail: 'How was air pressure first made visible?',
  src: [
    'University of Washington (2013): Smartphones, tablets help UW researchers improve storm forecasts',
    'American Institute of Physics, Inside Science: Your Phone Can Help Predict the Weather',
    'American Institute of Physics, Inside Science: Smartphones and Storms',
  ],
  stamp: 'c30eac2757719f33',
};
