export default {
  title: 'One minute or ten: how typhoon winds are measured',
  hook: 'It is the same typhoon, but its strength differs from country to country',
  lead: 'There is one typhoon out at sea. The United States says it is tremendous, Japan says it isn’t quite that strong, and China says something in between. Who is wrong? Nobody is. They have just been looking at the clock differently.',
  tags: ['Typhoons', 'Wind', 'Observation', 'Forecasts'],
  place: '',
  names: ['1-minute sustained wind', '10-minute sustained wind', 'averaging time for maximum wind'],
  alt: 'Watercolor of two hourglasses of different sizes on a seaside stone wall, with the swirl of a typhoon over the sea beyond a hilltop wind station',
  key: ['10', 'minutes'], keyLabel: 'Time over which South Korea and Japan average typhoon winds',
  facts: [['United States', '1-minute average'], ['China', '2-minute average'], ['India', '3-minute average'], ['South Korea, Japan, Hong Kong, Australia', '10-minute average'], ['Converting', 'Multiply the 1-minute value by about 0.88 to get a 10-minute value'], ['Source checked', 'Technical document of the global tropical cyclone archive (April 2025)']],
  days: [],
  body: `
== Overview
The **maximum sustained wind** used to describe how strong a typhoon is isn't the wind at any one instant but an average over a certain length of time. And that length of time differs from country to country. In the United States it is 1 minute, in China 2, in India 3, and in many countries, including South Korea and Japan, 10[^1].

Wind gets stronger and weaker. Average it over a short time and more of the strong moments remain. Average it over a long time and weak moments are mixed in and bring it down. So for the same typhoon, the number from a country that measures over 1 minute is larger.

== The story
=== News with different numbers
Have you ever looked up foreign forecasts when a typhoon was on its way? Something odd happens. In the American data the wind of the same typhoon is written down as much stronger. It makes people in South Korea wonder whether their own weather service is playing it down.

First you have to look at the clock. The United States uses 1 minute, and South Korea 10[^1]. The strongest wind over 1 minute and the strongest wind over 10 minutes are different numbers from the start.

=== Can't you just multiply by 0.88?
Then they only need to be converted. That is in fact what is done. Australia, Fiji, New Zealand and the island of Réunion in the Indian Ocean multiply the 1-minute value by 0.88 to get a 10-minute value. Hong Kong uses 0.9, and China 0.871[^2].

Here you may tilt your head again. So even the number to multiply by differs from country to country?

In 2010 American researchers put the records of several countries side by side and compared them. In the Southern Hemisphere the 10-minute values more or less fitted, at 0.8 to 0.9 times the 1-minute values. But in the western Pacific they were only 0.6 to 0.7 times[^2]. That was a difference the clock alone couldn't explain.

=== One picture, several scores
There was another reason. A typhoon in the middle of the ocean usually can't be measured directly. So forecasters look at a satellite image, give the shape of the clouds a score, and then turn that score into a wind speed.

In December 2010 experts from four agencies gathered in Hong Kong. When they worked through one of that year's typhoons, they found that the numbers had split so widely mostly because the tables for turning scores into winds were different[^3].

They compared the scores themselves too. When the typhoons from 2004 through 2013 were gone over again one by one, the differences in score were nearly always within 0.5 points. That much is considered acceptable. But on rare occasions there were typhoons for which they were more than 1.5 points apart[^3]. And that was with everybody looking at the same picture.

=== Are typhoons getting stronger?
This difference doesn't stop at making the news confusing. Are typhoons getting stronger year by year? Studies that calculated from the American records said yes, and studies that calculated from the Japanese and Hong Kong records said no such trend could be seen[^2]. Change the ruler and the answer changes.

So researchers gather the records of every country in one place but don't force them to agree, and note beside each one who measured it over how many minutes[^1].

== Trying it with numbers
Say there is a typhoon with a 1-minute average of 50 m/s (112 mph). Multiply by 0.88 and the 10-minute average is 44 m/s (98 mph). With Hong Kong's 0.9 it is 45 m/s, and with China's 0.871 it is 43.6 m/s[^2]. The wind is the same, and there are three numbers written down for it.

|| Method || For 50 m/s ||
|| 1-minute average || 50 m/s (112 mph) ||
|| Hong Kong's calculation || 45 m/s (101 mph) ||
|| Australia's calculation || 44 m/s (98 mph) ||
|| China's calculation || 43.6 m/s (98 mph) ||

So when you hear "maximum sustained winds near the center" on the news, check first which country's data it is. The World Meteorological Organization has assigned an agency to each ocean, and after a typhoon has passed the agencies go over their records again and correct its position and strength[^2]. That is why the number you heard in the forecast and the number that stays in history can differ.

== A different clock for each country
|| Time || Where it is used ||
|| 1 minute || United States[^1] ||
|| 2 minutes || China[^1] ||
|| 3 minutes || India[^1] ||
|| 10 minutes || South Korea, Japan, Hong Kong, Australia, New Zealand, Fiji[^1] ||

When you compare typhoons, it is a good idea to look first at the time beside the number. In this site's article on [[typhoon-tip-1979|Typhoon Tip]] too, the wind is followed by "1-minute average."

== Side notes
* The wind at its strongest instant has its own name, the "gust" or peak wind. It is always larger than the maximum sustained wind, which is an average.
* The [[beaufort-scale|Beaufort scale]], once used to read the wind at sea by eye, is also matched to a 10-minute average today.
* A tornado doesn't blow for long, so you can't wait 10 minutes for it. That is why [[fujita|Fujita]] worked out its strength backward, from what was broken.
* The names of typhoons have been unified into a single set, and yet the Philippines gives its own. The reason is in [[philippine-typhoon-names|typhoon names in the Philippines]].
`,
  tail: 'It isn’t only the clock that differs. In one country, the moment a typhoon crosses the border it gets one more name.',
  src: [
    'US National Oceanic and Atmospheric Administration: Technical documentation of the global tropical cyclone archive, IBTrACS (April 2025)',
    'American Meteorological Society conference paper: Comparing typhoon winds from different agencies (Kruk et al., 2010)',
    'Typhoon Committee report: Harmonization of tropical cyclone intensity analysis (Koide, 2017)',
  ],
  stamp: '252371a37ea058cb',
};
