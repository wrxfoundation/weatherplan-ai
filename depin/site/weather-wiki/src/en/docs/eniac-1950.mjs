export default {
  title: 'ENIAC’s first weather calculation',
  hook: 'It took a day to calculate the next day’s weather',
  lead: 'In March 1950 five meteorologists arrived at a US Army laboratory. They meant to calculate tomorrow’s weather on a 30-ton machine that filled a room. The machine broke down every few hours, and the punched cards piled up to 100,000.',
  tags: ['Weather forecasts', 'Computers', 'Numerical forecasting', 'United States'],
  place: 'Aberdeen, Maryland, United States',
  names: ['ENIAC', 'numerical weather prediction', 'Jule Charney', 'Lewis Fry Richardson'],
  alt: 'Between tall calculating machines with rows of glowing vacuum tubes, a window shows a night sky with lightning. Punched cards and a contour map are piled on the desk in front',
  key: ['33', 'days'], keyLabel: 'How long the calculations ran, day and night',
  facts: [['When', 'Thirty-three days from March 5, 1950'], ['Where', 'Aberdeen, Maryland, USA'], ['Who', 'Jule Charney, Ragnar Fjørtoft, John Freeman, George Platzman, Joseph Smagorinsky'], ['The machine', 'ENIAC: 30 tons, 18,000 vacuum tubes'], ['What was calculated', '24-hour forecasts for four days in the winter of 1949'], ['Time taken', 'About 24 hours for one 24-hour forecast']],
  days: ['Weather calculations begin on ENIAC'],
  body: `
== Overview
Today's weather forecasts are made by computers that solve the equations of the atmosphere. This is called **numerical weather prediction**. The first computer to do it was **ENIAC**, in the United States, in the spring of 1950[^1].

What it calculated was weather already past, from the winter of 1949. It was a test to see whether it could work out how the air over North America would move by the next day. The results were clumsy, but the broad flow looked right[^1].

That likeness opened the way. About five years later computer forecasting had become a daily job[^1].

== The story
=== A calculation that needs 64,000 people
Someone had failed before them. He was Lewis Fry Richardson, of Britain.

Following the dream of [[bergen-fronts|Bjerknes]], he solved the equations by hand and calculated the weather over Europe for one day in 1910. The answer, which took him years, was absurd[^2]. He published it just as it was in a book in 1922. And he estimated that to calculate faster than the weather you would need about **64,000 people**[^2].

After that hardly anyone touched the work. What it needed was not a crowd but something else.

=== Borrowing a machine
The mathematician John von Neumann thought that weather was the hardest problem there was for testing a computer. From 1948 a young meteorologist, **Jule Charney**, led the research[^1].

Charney's skill lay in leaving things out. If you include every motion of the atmosphere, no machine can cope. He erased from the equations whatever had nothing to do with weather, such as sound and small ripples[^1]. What was left was a single equation for the spin of one layer of air.

The computer von Neumann was building was not finished yet. So they decided to borrow ENIAC, which was at the army's laboratory for artillery research[^1].

=== Thirty-three days and nights
On March 5 the five men reached Aberdeen. ENIAC was a 30-ton machine that filled a room. It had 18,000 vacuum tubes, and one failure every few hours[^1].

It could remember only ten or so numbers. So after every step of the calculation it punched its answers as holes in paper cards, and the cards were fed back in for the next step. The cards punched in this way came to **100,000**[^1].

Klara von Neumann, John's wife, helped with the programming. Her name is in the acknowledgments at the end of the paper[^3].

The machine ran almost without rest for thirty-three days and produced four 24-hour forecasts. Each took a full day. As long as the machine did not fail, it was **just keeping up with the weather**[^4].

=== Was it right?
The calculation for January 5, 1949, usually counted as the first, was a mess. It moved a strong low over the United States far too slowly and distorted its shape. The paper itself called it uniformly poor[^1].

But the one for January 31 was surprisingly good[^1].

Charney sent the results to Richardson. Richardson, now an old man, showed the pictures to his wife Dorothy and did a small experiment. He had her choose which was closer to the truth: the computer's answer, or simply insisting that the previous day's weather would stay the same. Dorothy said that **the computer was slightly better**[^1].

Richardson wrote back that, compared with his own time, it was an enormous scientific advance[^1]. He died in 1953[^3].

== How much faster has it become?
#bars Time to calculate one 24-hour forecast[^4] | seconds
# ENIAC, 1950 | 86400 | about 24 hours
# A mobile phone, 2008 | 1 | less than 1 second

In 2008 Peter Lynch and Owen Lynch of Ireland put the same calculation on a mobile phone. It took less than a second, and the answer was almost the same[^4]. On a laptop it took about 0.03 seconds[^4].

With more speed it became possible to look more finely. ENIAC placed only 19 points across the map and 16 up and down. They were more than 700 km (435 miles) apart[^1], a net so wide that a country the size of South Korea would fit inside a single mesh.

Not everything is solved, even so. A very small difference in the first numbers grows into a large one a few days later. That story is in [[butterfly-effect|the butterfly effect]].

== Side notes
* The name ENIAC did not at first have "computer" in it. An army colonel proposed adding "and Computer", which made a name that is easy to say[^4].
* John Mauchly, one of the people who built ENIAC, got hooked on computers in the first place because he wanted to calculate the weather[^4].
* Lynch named the 2008 phone forecaster PHONIAC, which joins "phone" and "ENIAC"[^4].
* When the forecasts were looked at again, three of the four clearly got the pattern of the flow better than insisting that the weather would stay the same. But if you go only by the size of the errors, they lost in three[^1]. The marks depended on how you graded them.
* How to read the numbers in a forecast is in [[rain-probability|the chance of rain]]. [*The 86400 in the bar chart is about 24 hours in seconds. It includes the time spent handling cards.]
`,
  tail: 'Now there was a machine to calculate with. What was needed next was an eye that could see the clouds of the whole earth. Exactly ten years later, that eye went up into the sky.',
  src: [
    'Peter Lynch, Bulletin of the American Meteorological Society (2008): The ENIAC Forecasts: A Re-creation',
    'Guinness World Records: First computer-assisted weather forecast',
    'William Martin, National Weather Service (2020): Numerical Weather Prediction from the Mind of von Neumann to Reality and Beyond',
    'Peter Lynch and Owen Lynch, Weather (2008): Forecasts by PHONIAC',
  ],
  stamp: 'f4d70fca57db0ce7',
};
