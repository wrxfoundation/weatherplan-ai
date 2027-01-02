export default {
  title: 'Richardson’s forecast factory',
  hook: 'Tomorrow’s weather, calculated by 64,000 people',
  lead: 'Sixty-four thousand people sit in a huge round theater. On the walls is a map of the world, and in their hands are slide rules. Each one calculates the piece of sky in front of them. It is something an Englishman imagined in a book in 1922. What became of the one forecast he actually tried?',
  tags: ['Weather forecasts', 'Numerical forecasting', 'Mathematics', 'United Kingdom', '1920s'],
  place: 'The Champagne front, France, and Britain',
  names: ['Richardson’s forecast factory', 'Lewis Fry Richardson', 'forecast factory'],
  alt: 'An imagined round theater with a world map painted on its walls and ceiling, pink and blue light coming from a central pillar, and lamps lit on countless desks',
  key: ['145', 'hPa'], keyLabel: 'The answer: how much the pressure would change in six hours',
  facts: [['Who', 'Lewis Fry Richardson (1881 to 1953)'], ['The book', 'Weather Prediction by Numerical Process, 1922, 750 copies'], ['The day he tested', '7 a.m. on May 20, 1910, over central Europe'], ['Where he calculated', 'In an ambulance unit in France during World War I'], ['Time taken', 'About two years'], ['The answer', '145 hPa in 6 hours. In reality it hardly changed'], ['When the dream came true', '1950, on the electronic computer ENIAC']],
  days: ['The day Richardson chose for his trial calculation'],
  quotes: 'original',
  body: `
== Overview
**Lewis Fry Richardson** was a British scientist who tried to foresee the weather by calculation. He thought that if you cut the equations for the motion of the air into small pieces and solved them, you could work out tomorrow's sky, and in 1922 he published the method as a book[^1].

The book contains one forecast that he tried himself. The result was far off the mark. Even so, Richardson did not hide it but printed it[^2].

The method was right. What was wrong was a small mismatch in the numbers he put in at the start. The weather forecasts of the world today walk, by computer, along the road that he drew[^1][^3].

== The story
=== An office on a heap of hay
Richardson worked at Britain's Met Office. But in May 1916 he resigned and went to France. He joined an ambulance unit that carried the wounded from the battlefield[^1]. He was a Quaker[^4].

In his baggage was an unfinished manuscript. Richardson did not want only to explain the method. He wanted to show that it really worked. So he decided to choose a real day and calculate it: **7 a.m. on May 20, 1910**. It was a day for which unusually good observations of the sky over Europe had survived[^2][^5].

> My office was a heap of hay in a cold rest billet. Lewis Fry Richardson[^5]

=== The manuscript found under the coal
The sky is divided into boxes. East to west they are 3 degrees of longitude, north to south 200 km (125 miles), and there are five layers going up. Each box holds seven numbers, such as pressure, temperature and wind. Put in the numbers from the boxes beside, above and below, solve the equations, and out come the next numbers for that box[^1].

Richardson calculated just two columns of this, and only **six hours** ahead. Even so it took him about two years[^1].

Along the way the manuscript even went missing. It had been sent to the rear for safety and vanished without a trace, and a few months later, it is said, it turned up under a heap of coal[^6].

=== An answer to bring down the sky
At last the answer came out. Near Munich, in Germany, the pressure would change by **145 hPa** in six hours.

It was an impossible number. It is as great as the difference between the center of the strongest typhoon in the world and the air outside it. [*The lowest pressure recorded in a typhoon was 870 hPa, and ordinary pressure at sea level is about 1013 hPa.] In reality the pressure there that day hardly changed[^1].

Richardson himself blamed poor wind observations. He did not think the equations were wrong[^1].

The meteorologist Napier Shaw wrote that even a wild guess would not have been further from the truth[^1]. The book was printed in 750 copies, and thirty years later they still had not sold out[^1].

=== A theater for 64,000
There is one strange passage in that book. It begins by asking whether, after so much hard reasoning, he may be allowed to play with a fantasy[^4].

A vast room shaped like a theater. Its walls are a map of the earth. The ceiling is the Arctic and the floor the Antarctic. People calculate the sky at their own seat and show the answers on small lighted signs so that their neighbors can read them. On a tall pillar in the middle sits a conductor, who shines a rosy light on those who are running ahead and a blue light on those who are behind[^4].

The number of people he estimated was **64,000**. It was what would be needed just to keep up with the weather. When it was worked out again later, even that turned out to be far too few[^4].

== Why was it so wrong?
The wind values he put in at the start had small, unavoidable errors. If wind and pressure do not fit together, the air inside the calculation sloshes quickly back and forth, as if someone had bumped a bucket of water. The real sky hardly does this at all, but Richardson's equations took it at face value[^1].

Peter Lynch of Ireland brought Richardson's method back to life on a computer. Out came the same 145. But when he gently smoothed only the sloshing out of the starting values and solved it again, the change shrank to less than 1 hPa. It was an answer that matched reality[^1]. That a small difference at the start greatly changes the answer also touches on [[butterfly-effect|the butterfly effect]].

@ May 20, 1910 :: The observations used in the calculation[^2]
@ May 1916 :: Leaves the Met Office for an ambulance unit[^1]
@ 1922 :: The book is published[^1]
@ March 1950 :: Meteorologists gather in front of ENIAC[^3]

== Side notes
* In 1950 American meteorologists succeeded in making 24-hour forecasts with ENIAC. The calculation also took about 24 hours. In thirty-three days and nights they punched 100,000 cards[^3].
* When Richardson heard the news, he showed the forecast pictures to his wife, Dorothy, and asked which was better. She said the computer was slightly better, and Richardson wrote in a letter that it was an enormous advance[^3].
* Outside the theater are playing fields, lakes and mountains. Those who calculate the weather, he thought, should breathe it freely[^4].
* How absurd Richardson's answer was becomes clear beside [[typhoon-tip-1979|Typhoon Tip]]. It is as if the deepest low ever measured on earth had appeared and vanished within six hours.
* In 1986 the Irish artist Stephen Conlin painted this theater in ink and watercolor. Richardson stands on the conductor's platform, and people who made the history of calculation are hidden in every corner[^1][^4].
* In his later years he collected statistics on war. He wanted to find the causes of conflict in numbers[^4].
* A battle in which a day was foreseen not by calculation but with maps and experience is in [[d-day-forecast|the D-Day weather forecast]].
`,
  tail: 'If a very small difference in the starting values changes the future, how far ahead can we know the weather?',
  src: [
    'Peter Lynch (2022), arXiv: Richardson’s Forecast: the Dream and the Fantasy',
    'Peter Lynch (1999): Richardson’s Marvellous Forecast',
    'Bulletin of the American Meteorological Society (2008): The ENIAC Forecasts: A Re-creation',
    'Royal Meteorological Society, Weather (2016): Richardson’s fantastic forecast factory',
    'The Irish Times (May 20, 1998): Figuring out the weather',
    'Met Office, UK: Celebrating Lewis Fry Richardson and his legacy',
  ],
  stamp: '7a4e545e4ea3815b',
};
