export default {
  title: 'The judge on a hot day',
  hook: 'What 200,000 rulings revealed was not the heat but a mistake',
  lead: 'When it is hot outside, judges grow harsher. This study from 2019 based its claim on more than 200,000 rulings. But when a law professor opened the data, he found Texas weather written down for a court in Virginia. What had happened?',
  tags: ['Psychology', 'Heat', 'Trials', 'Papers', 'Strange but true'],
  place: 'Arlington, Virginia, USA',
  names: ['the heat and judges study'],
  alt: 'A watercolor of an empty courtroom with sunlight coming in through a big arched window onto a leather chair. On the desk in front, a wooden gavel and a thermometer lie side by side',
  key: ['207,000', 'rulings'], keyLabel: 'Immigration rulings examined in the first study',
  facts: [['The first study', '2019, Heyes and Saberian'], ['Its conclusion', 'With 5.6°C (10°F) more heat, 6.55% fewer favorable rulings'], ['The rebuttal', '2022, Holger Spamann'], ['The mistake he found', 'Weather matched to the wrong city and the wrong hour'], ['After the correction', 'No effect could be made out'], ['A check in Australia', 'No effect in 2.8 million criminal cases']],
  days: [],
  body: `
== Overview
In 2019 the economists Anthony Heyes and Soodeh Saberian examined 207,000 rulings of US immigration courts and reported that when the temperature outside rises by 10°F (about 5.6°C), decisions in the applicant's favor fall by 6.55%[^4]. What caught people's attention was that this was so even though hearings are held indoors with air conditioning.

In 2022 the law professor Holger Spamann recalculated the same data and overturned it. Some cities and hours had been paired wrongly, and when that was fixed the effect vanished[^1]. An Australian study of 2.8 million criminal cases did not find any influence of heat either[^3].

== The story
=== The heat beyond the window
A judge is sitting in front of someone who has come to ask for asylum. Here it will be decided whether that person can stay or has to go back. If such a decision depended on the temperature outside that day, it would be a serious matter.

The numbers in the first study looked clear. The authors collected the rulings from 2000 to 2004, matched them with that day's temperature, and took the court, the judge and the season into account as well[^1][^4]. When it was 10°F warmer, the rate of favorable rulings fell by 1.1 percentage points. Compared with the usual rate, that was a drop of 6.55%[^1].

=== Two Arlingtons
Spamann downloaded the published data and opened it up piece by piece. And he came upon a strange line. The weather attached to the immigration court in Arlington, Virginia, was that of Arlington, Texas[^1].

There were two cities with the same name. One is next to the capital, Washington, and the other is in the South, nearly 2,000 km (1,200 miles) away. [*Every data cleanup needs somebody who asks, Arlington where?]

The hours were off as well. The weather data were written in Greenwich time, and they had not been converted to local time. So it was not the temperature during the hearing that had gone in, but that of some other hour[^1].

=== The missing year 2001
There was one more thing. The first study had also put air pollution into the calculation, and the values for carbon monoxide in 2001 were blank from end to end. Lines without a value are dropped automatically, and so all 47,555 rulings of that year had vanished[^1].

Nor was that value needed for the result. Spamann saw no evidence that pollution affects rulings, so there was no reason to throw cases out because of a blank[^1].

With each mistake he fixed, the number got smaller. Matching the weather correctly was enough to take away a third, and when everything was fixed the value, which had been 1.1, came to 0.4. That was a size that could arise by chance[^1].

=== Put in thirty years
Spamann widened the period too. When he put in everything from 1990 to 2019, this time the direction was reversed. The hotter it was, if anything, the slightly more lenient. He also looked at sentences in US federal courts, and there was no trace of the weather there either[^1].

The two authors of the first study published a correction and a reply in the same issue. But they said that their main conclusion still stood[^5]. Spamann wrote that even if the weather has an influence it is very small, and probably there is none[^1].

== A journal that prints obvious results
Two economists in Australia also set out to check. They looked at 2.8 million criminal cases heard in New South Wales from 1994 to 2019, and most of the values were almost exactly zero[^3].

The name of the place where this paper appeared is fun. It is called the Series of Unsurprising Results in Economics, or SURE for short[^3]. If only surprising results get into journals, the world looks stranger than it really is. The name carries the thought that unsurprising answers should be kept somewhere too.

|| Study || Cases examined || Effect of heat ||
|| 2019 || 207,000 immigration rulings || Said to exist[^4] ||
|| 2022 || The same data, corrected || Cannot be made out[^1] ||
|| 2022 || Federal court sentences || None[^1] ||
|| 2021 || 2.8 million Australian criminal cases || None[^3] ||

== Side notes
* The results of the first study were widely reported on university websites and in the press[^2]. A corrected story does not usually travel as far.
* The mistakes came to light because the researchers had made their data and their calculations public. If they had hidden them, nobody would have known.
* Spamann did not say that there is no bias at all in rulings. There are other studies showing that results differ greatly from judge to judge, and he wrote that the size of the problem has to be measured accurately[^1].
* A weather record being struck out for an unlikely reason happened with the world's highest temperature too. [[el-azizia-1922|Libya's 58 degrees]] turned out to be a thermometer read wrongly.
* There is a number that is under suspicion even now. It is [[death-valley-1913|Death Valley's 56.7°C (134°F)]], recognized as the world's highest temperature. Researchers who recalculated it in 2025 think that it was really about 8 degrees C (14 degrees F) lower.
* It is not only cities that are easily mixed up because of a name. [[typhoon-names|Typhoon names]] come in order from a list that several countries have handed in beforehand.
* The link between heat and thinking has also been tested with [[hot-classroom-exam|exams taken in hot classrooms]].
* In one case, the heat drove the court outdoors: [[scopes-1925|the Scopes trial]].
`,
  tail: 'One number written down wrongly overturned a study. Then how did anyone find out that the record for the hottest day in the world had been wrong for 90 years?',
  src: [
    'Journal article: a rebuttal to the study of temperature and rulings (2022)',
    'University of Sussex: on the study of heat and immigration rulings',
    'University of Technology Sydney: Outdoor temperature and criminal trials (2021)',
    'American Economic Association: Temperature and Decisions, 207,000 court cases (2019)',
    'American Economic Association: Correction and reply to Spamann (2022)',
  ],
  stamp: 'fc447c44119c9d9e',
};
