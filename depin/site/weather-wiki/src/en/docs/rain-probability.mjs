export default {
  title: 'What a 30% chance of rain means',
  hook: 'Five cities were asked, and they gave different answers',
  lead: 'A 30% chance of rain tomorrow. What does that mean? That it will rain for 30% of the day? Over 30% of the town? Researchers asked the same question on the streets of New York, Berlin and Milan. People nodded, but what they had in their heads was not the same.',
  tags: ['Weather forecasts', 'Rain', 'Probability', 'Umbrellas'],
  place: 'Worldwide',
  names: ['probability of precipitation', 'chance of rain', 'PoP'],
  alt: 'In an alley of Korean houses it rains on the house at the left while the sun shines on the house at the right, where laundry is hung out. Two umbrellas stand in a jar between them',
  key: ['30', '%'], keyLabel: 'It rained on three out of ten similar days',
  facts: [['What', 'The chance of rain or snow at a given place in a given time'], ['Korea’s threshold', 'The chance of 0.1 mm or more'], ['US threshold', 'The chance of 0.01 inch or more, about 0.25 mm'], ['Meaning', 'On how many of ten similar days it rained'], ['What it is not', 'How long it rains, how wide an area, or how much'], ['Korea’s medium-range forecast', 'Four steps: hardly any, slight, moderate, high']],
  days: [],
  body: `
== Overview
The **chance of rain**, or probability of precipitation, is the possibility, written as a percentage, that rain or snow will fall at a given place during a given time. In Korea it means the chance of 0.1 mm or more[^1].

A 40% chance of rain means that if there had been ten occasions with weather like this, it rained on **four** of them[^1]. It does not mean that it will rain for 40% of the day, or over 40% of the city, or that it will rain a lot.

We see this number every day, yet fewer people than you would think know what it means. Some researchers went out onto the streets to check[^2].

== The story
=== On the streets of five cities
In 2005 the psychologist Gerd Gigerenzer and colleagues published the results of a study. They stopped passers-by in Amsterdam, Athens, Berlin, Milan and New York and asked: if there is a 30% chance of rain tomorrow, what does that mean[^2]?

They also showed some answers to choose from. It will rain on **three out of ten** days like tomorrow. It will rain tomorrow for **30% of the time**. It will rain tomorrow in **30% of the region**.

Which is right? The first. But **New York was the only city** where more than half chose it. In the four European cities, the right answer was picked as the least fitting of all. The most popular answer was that it would rain for 30% of the time, and the next was 30% of the area[^2].

=== Why is it confusing?
The researchers did not blame the listeners. They thought the reason was that the forecast does not say **30% of what**. People fill in the blank for themselves, with time or with area, each in their own way[^2].

Even experts do not escape this misunderstanding. An article from McGill University in Canada reports that some people who work with weather also answered wrongly[^3].

=== The forecaster's multiplication
Then how is the number made? The explanation from the US National Weather Service has a simple multiplication. It is **confidence that rain will form** times **the area it will cover**[^4].

Suppose it looks like rain and you are about 80% confident, and if it comes you think it will wet half the area. Then 80% times 50% is 40%.

Now suppose a broad rain system is approaching. If it comes, the whole area gets wet. But you are only about 40% confident that it will get this far. That too is 40%[^4].

The skies are completely different, yet the number is the same. One is **a shower that is sure to fall somewhere**, and the other is **heavy rain that may or may not come**. To a person holding an umbrella they mean the same thing. The chance that it will rain where I am standing is four in ten.

=== Rain that was puffed up on purpose
The forecasters have their own circumstances. People get far angrier on a day when it pours after they were told it would stay dry than on a day when the promised rain does not come.

So a habit grew of leaning a little toward rain. According to the McGill article, there was a time when, on days for which one American weather channel said 20%, it actually rained on only **about 5%**[^3]. It was less a wrong number than one that would earn fewer complaints. [*The remark on how people feel in the paragraph above is our own explanation. The McGill article reports only the lopsided numbers.]

So there is just one way to tell whether a probability forecast is good. Gather all the days that were given 30%, and count whether it really rained on only three out of ten.

== How to read the number
In its medium-range forecast, which looks several days ahead, the Korea Meteorological Administration (KMA) gives the chance of rain in four steps[^5].

|| Step || Chance of rain || The KMA's explanation ||
|| Hardly any || Below 20% || Keep to your usual plans ||
|| Slight || 20 to 40% || More likely to stay dry, but check again nearer the time ||
|| Moderate || 40 to 70% || Think about an umbrella or an indoor alternative ||
|| High || 70% and above || Prepare as if it will rain ||

High means that of ten times it is said, it really does rain more than seven. **How much** it will rain has to be looked up separately. Seventy percent does not mean 70 mm[^5].

Nor does a figure close to 0% mean that it will never rain. The KMA writes that if even a little rain would spoil your plans, you should look at the later forecasts again[^5].

== Side notes
* If you move around instead of staying in one place, your chance of meeting rain goes up. One American forecaster said it is like buying several lottery tickets[^3].
* Everyone draws the line for taking an umbrella in a different place. Some take one at 60%, and some only above 80%[^3].
* The US National Weather Service explains that the threshold of 0.01 inch is usually enough to make puddles[^4].
* In Canada, it is said, they do not issue forecasts with a 50% chance of rain. Perhaps because it says neither one thing nor the other[^3].
* We need the word "chance" because the sky cannot be calculated to the end. That story is in [[butterfly-effect|the butterfly effect]] and [[eniac-1950|ENIAC's first weather calculation]]. The person who first put forecasts in a newspaper and was abused for it is [[fitzroy|FitzRoy]].
* Running the forecast for the same day many times is called [[ensemble-forecast|ensemble forecasting]]. The [[cone-of-uncertainty|cone of uncertainty]] on hurricane maps is misread about as often as a chance of rain.
`,
  tail: 'Rain that pours down suddenly on a small area is the hardest to put as a probability. What do Koreans call this rain, which is said to split a cow’s back, wet on one side and dry on the other?',
  src: [
    'Vegan News: Does a 60% chance of rain mean a lot of rain? (quoting the Korea Meteorological Administration) (in Korean)',
    'Gigerenzer and others, Risk Analysis (2005): A 30% Chance of Rain Tomorrow',
    'McGill University Office for Science and Society: Problematic Perceptions of Probability of Precipitation',
    'National Weather Service: Precipitation Probability',
    'Korea Meteorological Administration: Reading the chance of rain in the medium-range forecast (in Korean)',
  ],
  stamp: '898a218475799889',
};
