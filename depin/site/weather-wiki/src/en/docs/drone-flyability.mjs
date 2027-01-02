export default {
  title: 'The hours a drone can fly',
  hook: 'The sky is always open, but for a drone only ten hours a day',
  lead: 'Drones, people say, will bring coffee and medicine right to the front door. But hardly anyone had asked the drones about the weather. Researchers in Canada took ten years of weather for 100 cities around the world and set it against the drones’ manuals. How many hours a day, on average, could an ordinary drone safely fly?',
  tags: ['Modern machines', 'Drones', 'Wind', 'Rain', 'Olympics'],
  names: ['drone flyability', 'drones and weather'],
  alt: 'A small drone sitting with its propellers still on a seaside rock in drizzle, sunlight falling through the clouds onto the sea, and a stone house and windsock on the hill',
  key: ['10', 'hours'], keyLabel: 'Average time per day a common drone can safely fly in the 100 most populous cities',
  facts: [['Limits of a common drone', 'No rain, 0 to 40°C (32 to 104°F), wind up to 10 m/s (22 mph)'], ['World median', '5.7 hours a day, or 2.0 counting only daylight'], ['Drones that resist rain and wind', '20.4 hours a day, or 12.3 counting only daylight'], ['In 100 cities', 'About 10 hours a day for a common drone'], ['Among the best', 'Johannesburg, 96%'], ['Among the hardest', 'St. Petersburg, 2%'], ['Study', 'University of Calgary and others, Scientific Reports, 2021']],
  days: ['The live drone show at the PyeongChang opening ceremony is canceled'],
  body: `
== Overview
Drones depend heavily on the weather. Rain ruins their electronics, strong wind drains the battery or makes them lose control, and cold weakens the battery[^2]. In 2021 researchers at the University of Calgary in Canada set these three against the world's weather data and worked out **how long drones can safely fly**[^1].

The answer was shorter than you might think. Going by the manuals of widely used drones, the median over all land and sea was 5.7 hours a day. Counting only daylight, when people can see them, it was 2 hours[^1].

== The story
=== Three lines in the manual
The researchers first collected drone manuals. From the data registered with the US aviation authority and from makers' information, the limits of the most common drones came down to three lines. **No rain. Between 0°C and 40°C (32 and 104°F). Wind up to 10 m/s (22 mph).**[^2]

Ten meters a second is 36 km/h. On the [[beaufort-scale|Beaufort scale]] it is a 5, the wind in which small trees in leaf begin to sway as a whole. For how many hours does the world stay below that line?

The researchers went through ten years of weather data hour by hour. If any one of the three was exceeded, they crossed that hour out.

=== St. Petersburg's 2%
Once the crossing out was done, the cities looked very different from one another. In Johannesburg, South Africa, even a common drone could fly 96% of the time. In St. Petersburg, Russia, it was **2%**[^2]. It is cold there, and rain and snow are frequent.

So the same drone is available almost always in one city and for little more than half a day a month in another. If it is coffee, you can wait. What if it is urgent medicine?

=== The value of standing a little rain
Here comes a welcome calculation. If a drone were built to withstand just light rain of 1 mm an hour and wind of 15 m/s (34 mph), the time it could fly in cities jumped from an average of 40% to **87%**[^2].

In other words, it does not have to be a drone that flies through typhoons. Whether it can take a drizzle and a slightly stronger wind decides almost half the day.

Where is the best sky? On the researchers' map the warm, dry interiors of continents shone brightly, while the oceans and the areas near the poles were dark[^1]. Places that are hard for people to reach on foot, where a drone would be needed most, were the very places where drones had trouble flying.

The researchers added that even this was a generous estimate. They could not include dust, ice, sudden gusts or the swirling wind between buildings. The real flying time may be shorter[^2].

=== The empty sky over PyeongChang
The night that drew the most attention to weather and drones was February 9, 2018. At the opening ceremony of the PyeongChang Winter Olympics in Korea, 300 drones were due to fly live. They did not take off[^3].

On television, more than 1,200 drones drew the Olympic rings in the sky. That was footage recorded earlier[^3][^4]. At first it was reported that the cold and wind of PyeongChang were the reason. The reports added that the drones had been tested in Finland and even given new rotor cages. But the company in charge of the drones later corrected this. The problem was **logistics on the ground, not the weather**[^4]. The Olympic committee, too, explained it only as a sudden logistical change[^3].

Was the weather guilty? Going by what has been said so far, no. What remains is that everyone suspected the sky first.

== By the numbers
#bars Share of time a drone can safely fly[^2] | %
# Johannesburg | 96 | (common drone)
# Average of 100 cities | 40 | (common drone)
# St. Petersburg | 2 | (common drone)
# St. Petersburg | 68 | (drone that resists rain and wind)

|| Drone || Whole day || Daylight only ||
|| Common || 5.7 hours || 2.0 hours ||
|| Resistant || 20.4 hours || 12.3 hours ||

The table gives medians for the whole world, and the bars cover only the 100 cities where the most people live[^1][^2]. Leave out the oceans and the poles and the numbers improve.

== Side notes
* The number of drones in the ceremony footage differs by report. One says 1,218 and the AP says 1,280[^3][^4].
* A drone labeled waterproof is not a sure thing either. The researchers pointed out that there is **a lack of common standards** for measuring how well drone parts stand up to weather[^2]. There has been a case of a certified drone coming down in the rain.
* Good weather for drones is also good weather for the people who measure it. Data is needed most when the weather is bad, and that is when drones cannot fly. [*That is why the inside of a typhoon is still often left to airplanes and the instruments they drop.]
* The windy roads of the sky, such as the [[jet-stream|jet stream]], lie far higher up. The wind a drone meets is low wind, scattered by buildings and hills.
* One millimeter an hour is the rain that makes you wonder whether to open an umbrella. For the other extreme see [[hourly-rain-record|the record for rain in one hour]].
* For an accident involving another flying machine see [[balloon-airliner-2025|the airliner that hit a weather balloon]], and for a machine on the ground that was fooled by rain [[robotaxi-flood-2026|the robotaxi that drove into the water]].
`,
  tail: 'How does a wind of 10 meters a second shake the trees and the waves?',
  src: [
    'Gao and others, Scientific Reports (2021): Weather constraints on global drone flyability',
    'University of Calgary (2021): The weather’s effects on commercial drones may hinder their widespread use',
    'AP and CBS (2018): Drones Grounded At Opening Ceremony',
    'Engadget (2018): Olympic light show with 1,218 drones, with a correction',
  ],
  stamp: '1bd86773ba60a584',
};
