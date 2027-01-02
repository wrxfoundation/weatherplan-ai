export default {
  title: 'Chicago’s frozen charging stations (2024)',
  hook: 'A 45-minute charge took two hours, and the line took five',
  lead: 'In January 2024 the temperature in Chicago stayed below 0°F (−18°C) for a day and a half. Long lines formed at the charging stations for electric cars. After hours of waiting, some ran out of power and were taken away by tow trucks. Yet in the same cold there were people who drove their electric cars with no trouble at all. What made the difference?',
  tags: ['Modern machines', 'Cold waves', 'Electric cars', 'Batteries', 'Chicago'],
  place: 'Chicago, Illinois, USA',
  names: ['electric car charging lines', 'battery preconditioning', 'El Prix'],
  alt: 'Chargers hung with icicles and cars buried in snow in a parking lot by a frozen lake, with the city in the dawn light across the water',
  key: ['5', 'hours or more'], keyLabel: 'How long one Chicago driver said they had waited for a turn to charge',
  facts: [['When', 'Mid-January 2024'], ['Cold', 'Below −18°C (0°F) for 35 to 36 hours'], ['Charging time', 'Two hours for what usually took 45 minutes'], ['Causes that piled up', 'Slow batteries, broken chargers and long lines'], ['Advice on preheating', 'Start 30 to 45 minutes before arrival'], ['Norwegian test', '24 models at −32°C (−26°F), range down 38% on average']],
  days: ['Charging stations for electric cars back up in the Chicago cold'],
  body: `
== Overview
When arctic air covered the United States in January 2024, Chicago stayed below −18°C (0°F) for 35 to 36 hours[^1]. Drivers of electric cars crowded the charging stations, and charging was far slower than usual. Cars whose batteries ran out while waiting in line were carried off by tow trucks[^1][^2].

The story spread as proof that electric cars are useless in the cold. Looked at closely, it was a mixture of a problem with the cars and **a problem with the charging stations**. It is true that the cold made the batteries slow. It is also true that those slow cars all gathered at once at a few stations.

== The story
=== A line that would not shrink
At midday on Monday the temperature in Chicago barely climbed to −17°C. A driver waiting at a charging station told a television reporter this.

> "I've been here for over five hours at this point and I still have not gotten to charge my car. […] A charge that should take 45 minutes is taking two hours." Brandon Welbourne, electric car driver, January 2024[^1]

If one car takes two hours, the car behind waits two hours. [*Even while waiting, power goes into heating the inside of the car.] The longer the line, the emptier the batteries of the cars arriving, and the emptier the car, the longer it stays plugged in. A loop had formed.

On top of that, drivers reported that three of the area's thirteen fast-charging stations were closed[^3].

=== The car that lived in a garage
In the same week Christine Maslan, who lives in a suburb of Chicago, drove 130 to 160 km (80 to 100 miles) in one day. Starting and charging were no problem, she said. The secret is a plain one. **She charged at home in the garage**[^1].

Plug in slowly overnight and the battery is full by morning, even if charging is a little slow. In a garage the battery also cools less. Maslan, like everyone else, found that the range was shorter and the car had to be plugged in more often[^1].

In downtown apartments, by contrast, many people have nowhere to put a charger of their own. Jim Bowler, a retired tech executive, said that after moving from the suburbs to an apartment in the city he stood in line at a charging station for the first time[^2]. What divided people in the cold was less the car than **the home**.

=== Why does a battery mind the cold?
Neil Dasgupta, a mechanical engineer at the University of Michigan, explains that chemical reactions slow down in the cold[^2]. A battery is less a can for storing electricity than a small factory where chemical reactions go back and forth. When it is cold, the whole factory turns sluggish.

That is why cars today warm the battery ahead of time on the way to a charging station. This is called **battery preconditioning**. One company advises starting 30 to 45 minutes before arrival[^1]. The trouble is that heating also takes electricity. People who go looking for a charger with the battery nearly empty have no power left to warm it.

=== A test at −32°C
Does that mean electric cars cannot be driven in very cold countries? In January 2026 in Folldal, Norway, an automobile association sent 24 models out on roads where the temperature fell to −32°C (−26°F). This is a winter test called **El Prix**. On average their range was 38% shorter than the official figure[^4]. Depending on the car, the loss ran from 29% to 46%. Some accounts give the number of models as 25 and the lowest temperature as −31°C[^5].

But most cars whose batteries had been preheated charged in close to the time their makers promised[^4]. The lost distance cannot be helped, but slow charging can be prevented with preparation.

== By the numbers
#bars Range lost in the −32°C test[^5] | %
# Car that lost the least | 29 | (against the official figure)
# Average | 38 | (24 models)
# Car that lost the most | 46 | (against the official figure)

|| Where || What the cold did ||
|| Battery || Reactions slowed, so it gave out less and took in power slowly ||
|| Heating || Used electricity even when the car was not moving ||
|| Charging stations || Some stopped working, and each car stayed longer ||

What the cold does can be divided into these three[^1][^2][^3]. Cars that burn fuel are also less efficient in the cold. But filling a tank takes only a few minutes, so the line soon goes down.

== Side notes
* A researcher at Penn State University developed a technology that heats a battery from as low as −51°C (−60°F) and charges it to 80% within 10 minutes. It was demonstrated on about 400 electric buses at the 2022 Beijing Winter Olympics[^2].
* Car companies are not the only ones who worry about using batteries in bitter cold. NASA, which sends machines to the moon and Mars, and armies that use equipment in the Arctic are solving the same problem[^2]. For the cold of Mars see [[martian-storm|the storm in The Martian]].
* When a phone suddenly dies on a winter mountain and comes back to life somewhere warm, the reason is the same[^1].
* Batteries are not the only things that freeze. In extreme cold the charging cable stiffens and ice forms in the socket[^3]. Winter's [[snow-crystals|snow crystals]] are beautiful, but in the gaps of a machine they are a nuisance.
* −18°C is zero degrees Fahrenheit. One reason American news keeps mentioning that line is that the number zero stands out. Korea's lowest temperatures are far below it. It is worth comparing [[yangpyeong-coldest-day|the coldest day in Yangpyeong]] with [[vostok-1983|Vostok]].
`,
  tail: 'Chicago’s −18°C was nothing next to one morning in Korea. Where was it?',
  src: [
    'NPR via Michigan Public (2024): on electric cars struggling to charge in the Chicago cold',
    'The Christian Science Monitor (2024): Freezing weather presses EV carmakers to improve batteries',
    'InsideEVs (2024): on the Chicago charging trouble',
    'International Automobile Federation, FIA (2026): How do EVs Perform at −32°C? 24 Models Face the Ultimate Winter Test',
    'InsideEVs (2026): results of the El Prix winter range test in Norway',
  ],
  quotes: 'original',
  stamp: 'a181da266f0615ae',
};
