export default {
  title: 'Wind chill',
  hook: 'They hung water on a roof in Antarctica to measure the cold',
  lead: 'The forecast says it is −10°C (14°F), but that it feels like −20°C (−4°F). How did anyone put a feeling into numbers? It began in the Antarctic winter of 1941 with a small container of water hung above the roof of a hut. Two men were waiting for it to freeze.',
  tags: ['Feels-like temperature', 'Wind', 'Cold', 'Antarctica', 'Frostbite'],
  place: 'Little America III, Antarctica',
  names: ['wind chill', 'Paul Siple', 'windchill'],
  alt: 'An Antarctic night under a green aurora. A wooden hut buried in snow, a small water container hanging from a post, a cup anemometer, and a sledge and wooden crates in front',
  key: ['100', 'times, nearly'], keyLabel: 'Water was frozen under different winds and temperatures',
  facts: [['Definition', 'How fast wind takes heat from the skin, expressed as a temperature'], ['Who named it', 'Paul Siple, 1939'], ['First experiment', 'Antarctica, 1941; results published in 1945'], ['Today’s formula', 'Made jointly by the United States and Canada in 2001'], ['Volunteers in the trial', '6 men and 6 women'], ['In summer', 'Korea calculates with humidity instead of wind']],
  days: ['The US National Weather Service starts using the new wind chill formula'],
  body: `
== Overview
**Wind chill** is the speed at which skin loses heat on a windy day, converted into the temperature of a day without wind[^1]. At the same temperature, a stronger wind gives a lower number.

The stronger the wind, the faster it takes heat from the skin, and the skin gets colder. So winter's "feels like" figure is worked out from two things, temperature and wind[^1][^2].

== The story
=== One boy chosen from 800,000
In 1928 an expedition bound for Antarctica decided to take one Boy Scout along. Out of more than 800,000 scouts, the one picked was Paul Siple, a teenager[^3].

He scraped barnacles off the hull, shoveled coal and swabbed the deck. He took the wheel now and then, and he prepared animal specimens. After that he went back to Antarctica five more times. In all he spent ten summers and four winters there[^3].

=== Warmer, and harder to bear
In Antarctica something odd happened every day. A day without wind was bearable even when it was far colder. A windy day was unbearable even when it was warmer[^3]. The thermometer did not tell you about the cold that people felt.

In his doctoral dissertation of 1939, Siple gave this a name: "wind chill"[^3].

=== The bottle on the roof
Winter 1941, at the base Little America III. During the long night when the sun does not rise, Siple and his colleague Charles Passel climbed up onto the roof of a building. They had a plastic cylinder a little over 6 cm (2.4 inches) across, made from things left over from another experiment. They filled it with water and hung it up[^2].

Then they measured how long the water took to freeze. They did it nearly 100 times, choosing days with different winds and temperatures[^3]. Their idea was that if you know how fast water loses heat, you can estimate how fast skin does.

=== Cold enough to sunbathe naked
The chart that came out in 1945 did not show temperatures. It showed numbers from 0 to 2,600, with notes beside them. At 100, sunbathing in the nude was possible. At 2,000, traveling or living in a tent became dangerous. At 2,600, an exposed face would freeze within 30 seconds[^3].

Siple later recorded 3,290 at the South Pole. He interpreted it as little chance of surviving for long[^3]. [*When a base was built there, its first scientific leader, in 1956, was Siple himself.]

It was the military that turned these numbers into the kind of temperature we know. The army made a chart in degrees in 1961 and the air force in 1965, and the US weather service began to use it in forecasts in 1973[^3][^4].

== A bottle is not a face
It was used for a long time, and it was criticized just as much. A bottle is far smaller than a human face, so wind takes its heat faster[^2]. The old formula exaggerated the power of the wind and put the time it takes for flesh to freeze shorter than it really is[^1].

So in the summer of 2001, at a research institute in Toronto, six men and six women walked into a tunnel with a cold wind blowing. With sensors on their cheeks, forehead, nose and chin, they walked for 90 minutes at a time, four times. The new formula built on the results has been in use since November 1 of that year[^1].

The new formula adjusts the wind from a height of 10 m (33 feet) down to the height of a face, and it assumes a clear night with no sun. In sunshine it feels less cold than the chart says[^1][^4].

|| Temperature || Wind || Wind chill ||
|| 0°C || 6 m/s || Around −6°C ||
|| −10°C || 10 m/s || Around −20°C ||
|| −18°C || 6.7 m/s || −28°C[^1] ||

We worked out the first two rows with the 2001 formula. The last row is an example given by the US National Weather Service: 0°F with a 15 mph wind feels like −19°F. In cold like that, exposed skin can freeze in 30 minutes[^1].

== Wind does not make things colder
A wind chill of −20°C does not mean that your water pipes are at −20°C. Wind only cools a car or a pipe faster. It cannot take them below the actual air temperature[^1]. Wind chill means something only for living things that make their own heat.

The "feels like" temperature of summer is a completely different thing. In Korea, from May to September, it is worked out from humidity instead of wind[^5]. The idea is related to measuring heat with a thermometer wrapped in wet cloth.

== Side notes
* Canada does not put a degree sign on wind chill. It means that this is a number for a feeling, not a real temperature[^4].
* Two newspapers in Anchorage, Alaska, used the term 22 times in all during the 1950s and 60s. In the 1970s and 80s they used it 2,329 times[^3].
* In Korea's Gangwon Province, the wind chill at Daegwallyeong was −28.2°C (−19°F) on December 25, 2010. That is a daily average[^6].
* How strong a wind of 10 m/s (22 mph) is can be judged with the [[beaufort-scale|Beaufort scale]].
* The lowest temperature ever measured with a thermometer belongs to [[vostok-1983|Vostok Station]]. South Korea's record is at [[yangpyeong-coldest-day|Yangpyeong]].
`,
  tail: 'If you leave out the wind and compete on real temperature alone, where was it coldest? There is a place in Antarctica so cold that you would hardly have time to hang up a bottle of water.',
  src: [
    'National Weather Service, USA: Wind chill brochure',
    'Osczevski (1995), Arctic: The Basis of Wind Chill',
    'Anchorage Daily News: Where did wind chill factors come from?',
    'Weather Underground: How Wind Chill Got Started and What It’s Doing in the US Midwest',
    'Korea Policy Briefing: Heat wave warnings based on feels-like temperature (in Korean)',
    'Gangwon Regional Office of Meteorology: Feels-like temperatures in Gangwon, winter 2010 to 2011 (in Korean)',
  ],
  stamp: '3ef38119c57a110c',
};
