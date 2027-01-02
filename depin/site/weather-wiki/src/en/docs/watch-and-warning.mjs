export default {
  title: 'Advisories and warnings',
  hook: 'Why the same rain has two names',
  lead: 'In South Korea your phone buzzes with a heavy rain advisory, and an hour later comes a heavy rain warning. How different are they? And in the summer of 2026 a third step was added above the warning, for heat. Where do the numbers divide, and what should you do when you see them?',
  tags: ['Weather warnings', 'Heavy rain', 'Heat waves', 'Typhoons', 'Safety'],
  place: 'South Korea',
  names: ['weather advisory', 'weather warning', 'watch and warning', 'heavy rain advisory', 'heavy rain warning', 'heat wave advisory', 'severe heat wave warning', 'weather watch'],
  alt: 'Dusk on a riverside hill with rain coming in, a post of trumpet-shaped loudspeakers on one side and the lit tile-roofed houses of a village across the water',
  key: ['90', 'mm'], keyLabel: 'This much in 3 hours means a heavy rain warning (3.5 inches)',
  facts: [['Advisory', 'The first step of Korea’s weather alerts'], ['Warning', 'When stronger weather than that is expected'], ['Heavy rain', '60 mm / 90 mm in 3 hours (2.4 / 3.5 inches)'], ['Strong wind', '14 m/s / 21 m/s (31 / 47 mph)'], ['Heat', 'Feels like 33°C / 35°C for two days (91 / 95°F)'], ['New steps', 'Severe heat wave warning and tropical night advisory (2026)'], ['Yellow dust', 'Only a warning, no advisory']],
  days: [],
  body: `
== Overview
An **advisory** (juuibo) and a **warning** (gyeongbo) are the two steps of the alerts with which the Korea Meteorological Administration, or KMA, announces dangerous weather in advance. The advisory comes first, and if stronger weather is expected a warning is issued. Which one it is depends not on a forecaster's hunch but on fixed numbers[^1].

In 2026 a **severe heat wave warning** was added for heat and a **tropical night advisory** for hot nights. It was the first big change to the heat alerts in 18 years[^2].

== The story
=== Thirty millimeters between two numbers
On a day when a lot of rain looks likely, a forecaster watches two numbers. If more than 60 mm (2.4 inches) is expected in 3 hours, it is a heavy rain advisory. If more than 90 mm (3.5 inches) is expected, it is a heavy rain warning[^1]. The gap is 30 mm, about the length of the top joint of a thumb.

But why 3 hours? Why not measure the rain that falls in a day?

Because ground and drains can take the rain if it is spread over a day, but they overflow if it comes down in three hours. So there is a separate 12-hour standard as well. It is a yardstick for catching rain that falls slowly and goes on for a long time, set at 110 mm and 180 mm (4.3 and 7.1 inches)[^1].

=== The same snow, different standards
A heavy snow advisory means 5 cm (2 inches) in 24 hours, and a warning means 20 cm (8 inches). In the mountains, though, it takes 30 cm (12 inches) to get a warning[^1]. The wind standards are higher in the mountains too. Places that always have strong wind and snow aren't measured with the same ruler as the plains.

Hot nights work the same way. The basic standard is a nighttime low of 25°C (77°F), but it is 26°C (79°F) for big cities of more than 500,000 people, the coast and the islands, and 27°C (81°F) for Jeju[^3]. On the same night, the text message may or may not come depending on where you live.

=== One step above the warning
A heat wave warning is issued when a feels-like temperature of 35°C (95°F) is expected to last two days or more. But to the human body, 35 and 39 are entirely different days. The KMA judged that two steps, advisory and warning, were not enough to express the danger of extreme heat[^3].

So from June 2026 it added one more[^3]. In places where it has already felt like more than 35°C (95°F) for two days or more, a severe heat wave warning is issued if a feels-like temperature of 38°C (100°F) or an air temperature of 39°C (102°F) is expected for even one day[^1]. Heat is the only entry in the table with a step above the warning.

=== The one with no advisory
There is also an alert with only one step. It is yellow dust. The yellow dust line of the table has nothing but a warning. It is issued when the hourly average concentration of fine dust is expected to stay above 800 micrograms per cubic meter for 2 hours or more[^1].

== The standards
|| Alert || Advisory || Warning ||
|| Strong wind || 14 m/s (31 mph) || 21 m/s (47 mph) ||
|| Heavy rain || 60 mm in 3 hours || 90 mm in 3 hours ||
|| Heavy snow || 5 cm in 24 hours || 20 cm in 24 hours ||
|| Cold wave || Morning low −12°C (10°F), two days || Morning low −15°C (5°F), two days ||
|| Heat wave || Feels like 33°C (91°F), two days || Feels like 35°C (95°F), two days ||
|| High seas || Waves of 3 m (10 feet) || Waves of 5 m (16 feet) ||
|| Dry air || Effective humidity 35% || Effective humidity 25% ||

This is a shortened version of the standards for land areas. Strong wind has higher values in the mountains, and there is also a standard based on gusts. A cold wave alert is also issued when the temperature plunges by more than 10 or 15°C (18 or 27°F) within a day[^1]. Standards change from time to time, so check the KMA website for exact values. [*Effective humidity counts not only today's humidity but that of the past few days. It is used to estimate how dry wood and fallen leaves have become.]

== Different words in different countries
The United States divides its steps on a slightly different idea. It looks not only at how strong the weather will be but at **how certain it is**[^4].

|| US term || Meaning || What to do ||
|| watch || Conditions are right for it to happen || Get ready ||
|| warning || It is happening or about to happen || Act now ||
|| advisory || A nuisance, but less serious || Take care ||

So if you hear "watch" in an American forecast, the sky may still be clear. Put the Korean first step, juuibo, into English as "watch" and the meaning goes astray. Countries that use numbers or colors are collected in [[weather-services-compare|How weather services differ by country]].

== Side notes
* High waves bring a high seas alert, and strong winds a strong wind alert. When a typhoon comes, these are bundled into a single typhoon alert. That was so on the days when [[typhoon-hinnamnor-2022|Hinnamnor]] and [[typhoon-maemi-2003|Maemi]] passed.
* Records for rain in a single hour are in [[hourly-rain-record|Korea's one-hour rainfall record]]. Those rains passed the 3-hour standard for a warning in just one hour.
* In the days before there were any alerts, one man hung cones from a mast to tell ships that a storm was coming. He was [[fitzroy|Robert FitzRoy]].
* How to help someone who has collapsed in the heat is in [[heat-stroke|Heat stroke]], and for cold see [[hypothermia|Hypothermia]].
`,
  tail: 'What did the first man who tried to warn of storms hang up?',
  src: [
    'Korea Meteorological Administration: Criteria for weather advisories and warnings (in Korean)',
    'YTN (2026): Heat alerts change for the first time in 18 years (in Korean)',
    'Newsis (2026): Severe heat wave warning when it feels hotter than 38°C (in Korean)',
    'US National Weather Service: Watch Warning Advisory Explained',
  ],
  stamp: 'fa72155a1cc2fa03',
};
