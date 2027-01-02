export default {
  title: 'What forecast words promise',
  hook: 'A forecaster never says "nice weather"',
  lead: 'A Korean forecast may say "rain for a time" (hanttae) or "rain on and off" (gakkeum). Which of them lasts longer? It is tempting to answer by feel, but each word in a forecast has a meaning measured as if with a ruler. And the ruler is a little different in each country.',
  tags: ['Rain', 'Wind', 'Forecasts', 'Chance of rain', 'Words', 'Clear skies'],
  names: ['forecast terms', 'rain for a time', 'rain on and off'],
  alt: 'A watercolor of a village where steady rain falls on the left, scattered rain falls through the light in the middle, and a cracked, dry rice field lies in the valley on the right',
  key: ['1/4', 'of the time'], keyLabel: 'The limit for calling rain "ichiji" (for a time) in Japan',
  facts: [['Korea, "for a time"', 'Once, without a break, up to half the period'], ['Korea, "on and off"', 'Several times with gaps, up to half the period'], ['Japan, "for a time"', 'Without a break, less than a quarter'], ['Japan, "at times"', 'With breaks, less than half in total'], ['United States, 20%', 'Slight chance'], ['Words not used in Japan', '"Nice weather", "bad weather"']],
  days: [],
  body: `
== Overview
Words in a forecast such as "for a time", "on and off" and "around" are not picked at random. Each country's weather service has **a table that fixes what the words mean**, and its forecasters write to match it[^1][^2].

There is one reason for fixing the meanings. If every listener understands a word differently, a forecast that comes true is still wrong.

== The story
=== For a time, and on and off
Here is the answer first. In the table of the Korea Meteorological Administration (KMA), "hanttae" means that rain falls once, briefly, without a break. At the longest it covers half the forecast period. "Gakkeum" means that it comes several times with gaps in between. Added together, that too is no more than half[^1].

So what separates the two is not length but shape. All in one go is "for a time". Starting and stopping is "on and off".

=== Across the sea
Japan uses a word written with the very same Chinese characters. But its ruler is different. Japan's "for a time" (ichiji) has to be less than a quarter of the forecast period. "At times" (tokidoki) is rain with breaks that adds up to less than half. For there to be a break, the rain has to stop for about an hour[^2].

Put that in terms of a 24-hour day. Rain that falls for eight hours without stopping is "rain for a time" in Korean. In Japanese it is already too long for that.

=== A country with no "nice weather"
The Japan Meteorological Agency's table also has words marked as not to be used. One of them is "nice weather"[^3].

Why? The reason is written beside it. When rain is short, a rainy day may be called nicer weather than a clear one. "Bad weather" is avoided for the same reason. In a drought, a clear sky is bad weather[^3].

=== A country that turns numbers into words
The United States has attached words to the chance of rain. At 20 percent it is a "slight chance", from 30 to 50 percent a "chance", and at 60 and 70 percent "likely". But at 80 percent and above no word is added. It is simply "rain"[^4].

== The chance of what, exactly?
Even the same 70 percent is measured with different rulers.

|| Country || How much || Over what time ||
|| United States[^4] || 0.25 mm or more || Usually 12 hours ||
|| United Kingdom[^5] || 0.1 mm or more || That one hour ||

The American threshold is 0.01 inch, or about 0.25 mm. The UK's Met Office also lists common misunderstandings. Seventy percent does not mean that it will rain for 70 percent of the time, nor over 70 percent of the area. It does not say how hard it will rain either. On a day of 90 percent you may get only drizzle[^5].

== How many kinds of weather are there?
Clear, cloudy, rain. We mention three or four kinds of weather in a day, but an observer's eye is finer. The Japan Meteorological Agency uses fifteen kinds of weather within the country. It divides clear skies in two, separates fog from drizzle, and counts snow, snow pellets and hail each on its own. The table used between countries has ninety-six[^3].

Ways of giving the temperature differ too. American forecasts use phrases like "lower 50s". That means between 50 and 54°F (10 to 12°C), and a table also fixes how many degrees "mid" and "upper" stand for[^4]. It looks loose beside a Korean forecast, which gives one exact number. But it is also an honest way of saying that the forecast may be off by that much.

== Words that divide the day
Divided finely, the day in a Korean forecast goes like this[^1].

|| Word || Hours ||
|| Before dawn (saebyeok) || Midnight to 6 a.m. ||
|| Morning (achim) || 6 to 9 a.m. ||
|| Late morning (ojeon) || 9 a.m. to noon ||
|| Midday (nat) || Noon to 3 p.m. ||
|| Late afternoon (neujeun ohu) || 3 to 6 p.m. ||
|| Evening (jeonyeok) || 6 to 9 p.m. ||
|| Late night (neujeun bam) || 9 p.m. to midnight ||

When the day is divided into only four, everything from 6 p.m. to midnight is "night" (bam)[^1].

"Around" (muryeop) means an hour either side, or about two hours in all. Around midnight is from 11 p.m. to 1 a.m.[^1].

== Side notes
* There is a ruler for how hard it rains too. In Korea, 30 mm (1.2 inches) or more in an hour is "very heavy rain"[^1]. How frightening rain like that can be is in [[hourly-rain-record|the one-hour rainfall record]].
* A "breezy" day in an American forecast has winds of 15 to 25 mph (24 to 40 km/h). When it is cold, the same wind is called something else[^4]. The first ruler that gave names to the wind was the [[beaufort-scale|Beaufort scale]].
* In the United States of the 1870s, the word used was not "forecasts" but "probabilities". That is in the article on [[cleveland-abbe|Cleveland Abbe]].
* "Sonagi", the Korean word for a sudden shower, is far older than any table. See [[sonagi|"Sonagi"]].
`,
  tail: 'If the words differ, the colors and thresholds of warnings must differ too. For the same rain one country goes to yellow and another to black.',
  src: [
    'Korea Meteorological Administration, Weather Nuri: Forecast terms explained (in Korean)',
    'Japan Meteorological Agency: Terms for time (in Japanese)',
    'Japan Meteorological Agency: Terms for weather (in Japanese)',
    'National Weather Service, Binghamton: Forecast terms',
    'Met Office, UK: What does this forecast mean?',
  ],
  stamp: 'f4c4398362f32df7',
};
