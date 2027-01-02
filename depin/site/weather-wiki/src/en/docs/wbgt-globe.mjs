export default {
  title: 'The black globe thermometer and the heat flags',
  hook: 'One black ball decides the color of the flag over the training ground',
  lead: 'The air is 32°C (90°F) either way. So why are some days bearable, while on others people collapse? In the 1950s, a training base in the United States set out to answer that. The answer was in a hollow black ball.',
  tags: ['Instruments', 'Heat waves', 'Heatstroke', 'United States'],
  place: 'Parris Island, South Carolina, United States',
  names: ['black globe thermometer', 'wet bulb globe temperature', 'globe temperature'],
  alt: 'A wooden tripod on sandy ground holding a black ball thermometer, a thermometer wetted with water and a thermometer under a white shade, with a green flag and palm trees behind',
  key: ['0.7', 'share of the wet bulb'], keyLabel: 'The weight humidity carries in the heat index',
  facts: [['What it is', 'A thermometer inside a hollow black ball, which measures even the heat of the sun'], ['Size of the ball', '6 inches (about 15 cm) across'], ['The index made with it', 'Wet bulb globe temperature (WBGT)'], ['Where it was first used', 'A US Marine Corps recruit depot in the 1950s'], ['The black flag', 'At 90°F (about 32.2°C) or above, outdoor training stops'], ['Today', 'Used in the military, at workplaces and in sports']],
  days: ['The report behind the heat index comes out'],
  body: `
== Overview
**The black globe thermometer** is a thermometer set in the very center of a hollow black ball. The ball is warmed by the heat of the sun and of the hot ground, and it cools when the wind blows. So it shows something close to the heat a person receives when standing in the sun[^1].

Combine this reading with those of a wet thermometer and an ordinary one, and you have the **wet bulb globe temperature** (WBGT). Unlike the heat index, which looks only at air temperature and humidity, it also takes in sun and wind[^3]. It was devised in the 1950s at a US Marine Corps recruit depot, to cut down the number of people collapsing from heat[^1][^2].

== The story
=== Recruits who went down every summer
Parris Island, on the coast of the southeastern United States, is an island where Marine recruits train. In summer it was hot and humid. The recruits marched in thick work uniforms that let little air through[^1].

In the three years from 1951 to 1953, six people died of heatstroke. Four of them were recruits in summer training here[^1].

It was not that there was no rule for when to stop training. Since the late 1940s, flags had been raised according to the weather. But those flags took no account of sun and wind[^4]. People collapsed even on days when the thermometer said conditions were bearable.

=== Three thermometers
Constantin Yaglou of Harvard University and David Minard, a Navy doctor, took on the problem. They matched the weather against when people had collapsed, what they had been doing, and what they had been wearing[^1].

Most collapses came between 12:30 and 2:30 in the afternoon. The first two weeks, before the body has adjusted to heat, were dangerous, and so was being heavily built. On the worst day, June 26, 1952, people fell ill at a rate of 106 per 10,000 in a single day[^1].

The human body cools as sweat dries. If the air is damp the sweat does not dry, and if the sun beats down the body takes in more heat than the air temperature suggests. So one thermometer was not enough. Three were needed.

The thermometer wrapped in wet cloth shows how well sweat will dry. The thermometer in the black ball takes in the heat of the sun and the ground. The ordinary thermometer in the shade measures the air. The three were combined, with the heaviest share given to the wet one.

=== What the flags changed
A report dated May 31, 1956, recommended that training on hot days be planned around a simple index of this kind[^1].

As the index rose, training was eased, rest breaks were lengthened, recruits were made to drink water, and thick clothing came off. The results survive as numbers. In the summers before the method was used, 39.5 people in every 10,000 fell ill from heat each week. In 1955 it was 12.5, and in 1956 it was down to 4.67. And that was even though the summer of 1956 was hotter than the one before[^2].

#bars Recruits ill from heat per week[^2] | people (per 10,000)
# The two years before | 39.5 |
# 1955 | 12.5 |
# 1956 | 4.67 | A summer hotter than the year before

== The arithmetic and the flags
Outdoors in the sun, multiply the wet temperature by 0.7, the black globe temperature by 0.2 and the air temperature by 0.1, and add them up. Where there is no sun, multiply the wet temperature by 0.7 and the globe temperature by 0.3, and add[^2].

Take a sports field where the wet temperature is 27°C, the black globe 45°C and the air 33°C. That makes 18.9 + 9 + 3.3, or 31.2°C. The number is lower than the air temperature, yet in the table below it is a red flag.

|| Flag || Fahrenheit || Celsius || Meaning ||
|| Green || 80 to 84.9° || 26.7 to 29.4° || Train with care ||
|| Yellow || 85 to 87.9° || 29.4 to 31.1° || Recruits in their first 4 weeks stop strenuous exercise ||
|| Red || 88 to 89.8° || 31.1 to 32.2° || Everyone cuts strenuous exercise short ||
|| Black || 90° or above || 32.2° or above || Outdoor training stops ||

These are the US Marine Corps divisions[^2][^4]. The details differ slightly from one service to another.

== Side notes
* The index was set for a person in the ordinary military uniform of the 1950s. In body armor or thick work clothes, the same number is more dangerous[^4].
* A WBGT number is not the same as an air temperature. Thirty-one degrees Celsius (88°F) may sound bearable, but it is a level at which outdoor exercise should be cut back.
* The US National Weather Service also tells people who work or exercise in the sun to watch this index rather than the heat index[^3].
* An air temperature measured inside a shaded, ventilated box is the temperature of the air, not the heat a person receives. The story of that box is in [[stevenson-screen|The Stevenson screen]].
* Korea's best-known spells of heat are in [[summer-1994|The summer of 1994]] and [[yangsan-hottest-day|The hottest day in Yangsan]].
`,
  tail: 'Korea too had a summer when the whole country was worn out by heat. In the summer of 1994, where did people go at night?',
  src: [
    'US Navy report: heat casualties at Parris Island (1956, PDF)',
    'US military medicine: The wet bulb globe temperature and training flags (PDF)',
    'National Weather Service: Wet Bulb Globe Temperature',
    'Human Performance Resources by CHAMP (US Department of Defense): Military heat flag conditions explained',
  ],
  stamp: '0bab9213d1c3d13f',
};
