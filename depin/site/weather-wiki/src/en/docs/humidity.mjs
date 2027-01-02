export default {
  title: 'Humidity and dew point',
  hook: 'Why isn’t a winter day of 100% humidity sticky?',
  lead: 'A humidity of 100% on a winter morning is refreshing, and a humidity of 60% on a summer evening is stifling. Is the number lying? No. It is just that what humidity says and what we feel are two different things. The value that connects them is the dew point.',
  tags: ['Humidity', 'Dew point', 'Water vapor', 'Daily life', 'Health'],
  place: 'The whole of the Earth’s atmosphere',
  names: ['Relative humidity', 'Absolute humidity', 'Dew point'],
  alt: 'An open window early in the morning. On the sill are a glass of water beaded with drops and a flowerpot wet with dew, and a thin mist rises over the pond outside.',
  key: ['18', '°C'], keyLabel: 'When the dew point rises this far, the air gets heavy and sticky (64 °F)',
  facts: [['Relative humidity', 'What % of the moisture it could hold at that temperature the air is holding'], ['Absolute humidity', 'The weight of moisture in one cubic meter of air'], ['Dew point', 'The temperature at which dew begins to form when air is cooled'], ['Fresh dew point', '13°C (55°F) or below'], ['Stuffy dew point', '18°C (64°F) or above'], ['Advised humidity indoors', 'Below 60%, ideally 30 to 50%']],
  days: [],
  body: `
== Overview
**Humidity** is a word for how much moisture there is in the air. The humidity in a weather forecast is **relative humidity**. It takes the moisture that air at the present temperature can hold as 100 and states how much it is actually holding[^1].

The amount it can hold changes with temperature. Warm air holds more than cold air. So even if the moisture stays the same, relative humidity goes down when the temperature rises and goes up when the temperature falls[^1].

**The dew point** is the temperature at which dew begins to form when air is cooled. It is high when there is much moisture and low when there is little. It does not change much even when the temperature goes up and down, so it tells us better how damp the air really is[^2].

== The story
=== When the cup gets bigger, the water looks short
Let us think of the air as a cup. The moisture is the water in the cup. Relative humidity is how full the cup is.

But this cup gets bigger when it warms. A cup that was full in the morning looks only half full in the afternoon. The water has not been poured away. The cup has grown. That is why on a clear day humidity is highest before dawn and lowest in the afternoon[^1]. On the very same day.

The cup of winter is very small. Air at −1°C (30°F) has only a few drops of water even at 100% humidity. The cup of summer is big. If the temperature is 27°C (81°F) and the dew point 16°C (61°F), humidity is 50%, but there is far more water in it than in the full cup of winter[^2]. The skin feels not how full the cup is but how much water there is.

=== Days when sweat does not dry
When it is hot, we sweat. Sweat cannot cool the body just by running down. It has to dry. It takes heat from the body when the water turns into vapor[^3].

If there is already much moisture in the air, sweat finds no room to dry. So it stays on the skin and is sticky. The body puts out more sweat, but it is no use, and the heat piles up inside.

That is also why alerts for [[heatwave|heat waves]] are issued in Korea not by air temperature but by feels-like temperature. The National Weather Service in the United States divides the comfort of summer by dew point. Below 13°C (55°F) it is fresh, and above 18°C (64°F) the air begins to press down heavily[^2].

In between, on days when the dew point is about 13 to 18°C (55 to 64°F), it gradually gets sticky in the evening[^2]. Compare two days with the same daytime temperature and the difference is clear. On a day with a low dew point the shade is cool, and on a day with a high dew point the shade is just a place that is less hot.

=== The dew on the cup
Pour out ice water on a summer day and drops form on the outside of the cup. They have not leaked from the cup. The air around it touches the cold cup, cools below the dew point and lays down the water it was holding[^3].

The dew on leaves of grass at dawn and the water on windows in winter are the same thing. When this happens high in the sky it becomes cloud, and when it happens near the ground it becomes fog[^1]. [[mujin-fog|A place known for its fog]] is one where moisture and cooled air often meet.

== Three yardsticks
|| Name || What it measures || Where it is used ||
|| Relative humidity || How full the cup is (%) || Laundry, wildfires, indoors ||
|| Absolute humidity || The weight of the water (g) || Experiments and industry ||
|| Dew point || The temperature at which dew forms || Stickiness, fog, rain forecasts ||

People who forecast rain look at the dew point too. A high dew point means that there is plenty of the material that becomes rain. But it does not rain from material alone. There has to be a force that pushes the air up for clouds to grow and become rain. That is why there are days when humidity is 100% and yet it does not rain[^1].

== Moisture in the home
If a home is too damp, mold grows. The Environmental Protection Agency in the United States says to keep indoor humidity below 60%, and if possible at 30 to 50%[^4]. When drops form on windows or walls, wipe them off and dry them at once, and the first thing to do is to find out where the moisture is coming from.

In winter the opposite happens. The cold air outside has little water even if its humidity is high. Bring that air into a room and heat it, and only the cup gets bigger. That is why a heated room gets bone-dry.

Laundry follows the same sums. The more empty space there is in the cup, the better the water moves over. So on a clear day it is better to hang it out at midday, when humidity goes down, than at dawn.

== The moisture that warms the Earth
Water vapor is the most plentiful greenhouse gas on Earth. It is responsible for about half of the greenhouse effect that keeps the Earth warm[^5]. But it does not warm the Earth on its own. When other greenhouse gases warm the air, the cup gets bigger, the bigger cup holds more moisture, and that moisture warms the air further. It did not light the fire, but it is on the side that makes the fire grow[^5].

== Side notes
* Most of the moisture in the air is gathered within 3 km (2 miles) of the ground[^1].
* The dew point cannot be higher than the air temperature. The moment when the two become equal is exactly 100% humidity.
* Trees and grass add moisture to the air too. They send out water through small holes on the underside of their leaves, and this is called transpiration[^3]. [*It is one of the reasons why the air feels moist when you go into a forest.]
* Air that has laid down its moisture as rain while crossing a mountain becomes a hot, dry wind on the other side. It is called [[foehn|the foehn]].
* When moisture in the air settles on grass overnight as drops, it is dew. When it settles as ice, it is frost. [[dew-and-frost|Dew and frost]] do not fall. They form where they are found.
`,
  tail: 'At the moment when the air lays down its moisture, what forms in the sky?',
  src: [
    'National Weather Service: water vapor, humidity and dew point',
    'National Weather Service: dew point versus humidity',
    'NOAA JetStream: the hydrologic cycle',
    'U.S. Environmental Protection Agency: A Brief Guide to Mold, Moisture and Your Home',
    'NASA: Steamy Relationships: How Atmospheric Water Vapor Amplifies Earth’s Greenhouse Effect',
  ],
  stamp: '2488daa9eb3a947b',
};
