export default {
  title: 'High and low pressure',
  hook: 'The two letters on a weather map',
  lead: 'Open a weather map and in the middle of the round lines there are two letters, H and L. These two letters almost decide whether tomorrow will be clear or rainy. How can the weight of air that we cannot even see make clouds and raise winds?',
  tags: ['High pressure', 'Low pressure', 'Air pressure', 'Wind', 'Weather maps'],
  place: 'The whole of the Earth’s atmosphere',
  names: ['Isobar', 'One atmosphere', 'Standard pressure'],
  alt: 'Two kinds of weather over one field. On the left the sky is clear, and on the right a huge rain cloud pours rain on the mountains. Clothes on a line in front blow in the wind.',
  key: ['1013', 'hPa'], keyLabel: 'The standard pressure of the air at sea level (29.92 inHg)',
  facts: [['Air pressure', 'The force with which the air piled up above presses down'], ['Standard', '1013.25 hPa (29.92 inHg) at sea level, a 76 cm column of mercury'], ['High pressure', 'Where pressure is higher than around it, air sinks and it is mostly clear'], ['Low pressure', 'Where pressure is lower than around it, air rises and it is cloudy with rain'], ['How they turn in the Northern Hemisphere', 'Lows counterclockwise, highs clockwise'], ['Going up', 'Half of the air’s molecules are below 5.6 km (18,000 ft)']],
  days: [],
  body: `
== Overview
**Air pressure** is the force with which the air piled up above us presses down. We live at the bottom of a sea of air. Even over an area the size of a palm stands a column of air that reaches to the end of the sky, and it presses on each square centimeter with a weight of about 1 kg (about 14.7 pounds on each square inch)[^1].

A place where the pressure is higher than around it is **high pressure**, and a place where it is lower is **low pressure**. There is no fixed number of hectopascals at which high pressure begins. 1010 is high next to 1000, but it is low next to 1020. It is always a name given by comparing with the neighbors.

Under high pressure it is mostly clear, and under low pressure it is cloudy and rains. The reason lies in the direction in which the air moves, up or down.

== The story
=== Invisible stairs
The weight of the air is not even. That is because the sun does not heat the ground equally everywhere. Where it is heated, the air becomes lighter and rises, and the pressure there goes down. Where it is cooled, the air is heavy and sinks, and the pressure there goes up[^1].

Then air flows from where pressure is high to where it is low. It is like water going down a hill. This flow is **the wind**.

But because the Earth is turning, the wind cannot go straight and bends to the side. So the winds that gather toward a low do not jump straight into the middle but go in round and round. In the Northern Hemisphere it is counterclockwise, in the Southern Hemisphere clockwise. The winds that leave a high turn the other way[^1].

=== Where can the gathered air go?
Air has gathered from every side in the middle of a low. Where can it go? It cannot go into the ground. The only road left is up.

Air that has gone up cools. The pressure is low high up, so the air expands, and when it expands its temperature falls. When it cools, the moisture it was holding forms into drops and becomes cloud, and when the cloud grows it becomes rain[^1]. That is why it clouds over when a low comes.

High pressure is the opposite. Near the ground air flows out on every side, so air comes down from above to fill the empty place. Air that is coming down grows warm and dry, and clouds cannot form. That is why the sky is clear.

=== When the needle drops, it rains
People knew the use of this before they knew the reason. After [[barometer|the barometer]] appeared in the 17th century, they noticed that the reading of a barometer left still in one place goes up and down by itself. On days when a storm was coming the reading was low, and on clear days it was high[^2].

So the barometer became the first tool for knowing the weather in advance. If the reading falls, bad weather is approaching, and if it rises, it will clear up[^2]. It is simple, but it still holds true today. People who went to sea watched this reading [[fitzroy|as if their lives depended on it]].

These days people do not read the scale. Electronic sensors at weather stations measure without a break, and values from stations on high mountains are corrected as if they had been measured at sea level before they are compared[^3]. The lines drawn through places with the same corrected value are the **isobars** of a weather map. The closer together the lines, the steeper the difference in pressure and the stronger the wind.

== The ruler that changes with the season
Korea's four seasons depend on which high pressure system is in power.

|| Season || Ruler || Weather ||
|| Winter || Siberian || Cold, dry northwest wind ||
|| Spring · autumn || Moving highs || Clear and quick to change ||
|| Early summer || Two powers face each other || Rainy season ||
|| Midsummer || North Pacific || Hot and humid ||

In winter the Siberian high makes the pressure high in the west and low in the east, so a northwest wind blows. This wind brings the cold, and the snow on the west coast[^4].

The best known of all lows is [[typhoon|the typhoon]]. It is a low that gets its power from the sea, and the lower the pressure in its middle, the stronger it is. The central pressure of [[typhoon-tip-1979|Typhoon Tip]] in 1979 fell as low as 870 hPa (25.69 inHg).

== Going up
The air is crowded toward the bottom. The atmosphere goes on for hundreds of kilometers up, but half of the air's molecules are within 5.6 km (18,000 ft) of the ground[^3]. So the higher you go, the faster the pressure drops. The pressure at the top of the highest mountain in North America is about half of that on the coast[^5].

When the pressure is low, less oxygen comes in with each breath. That is why people who climb very high mountains carry oxygen tanks, and why airplanes raise the pressure inside the cabin on purpose[^5].

== Side notes
* Air pressure goes up and down twice a day. It is lowest at about four in the early morning and four in the afternoon, and highest at about ten in the morning and ten at night. It is a rhythm that comes from the sun heating the air, and it is clearer the closer you are to the equator[^3].
* The hectopascal takes its name from the scientist Pascal. Its numbers are exactly the same as those of the millibar used in the past. When the unit changed, meteorologists attached hecto, which means 100, in order to keep the numbers they were used to[^3]. [*So 1013 millibars in an old document can be read as 1013 hectopascals just as it is.]
* Air pressure does not press only downward. The molecules bump in every direction, so they push upward and sideways too. We are not flattened by the air because the inside of the body is pushing back with the same force.
* When a weather forecast speaks of air pressure, it is a value corrected to what would be measured at sea level. Stations on high mountains always have low pressure, so if they were compared as they are, every mountain would be a low.
* A bag of chips swells up in an airplane because the air inside the bag pushes harder than the air outside.
`,
  tail: 'What did the people who first weighed the air see?',
  src: [
    'UCAR Center for Science Education: The Highs and Lows of Air Pressure',
    'National Weather Service: pressure and forecasting',
    'NOAA JetStream: air pressure',
    'Encyclopedia of Korean Culture: Siberian air mass (in Korean)',
    'National Geographic Education: Atmospheric Pressure',
  ],
  stamp: '85d8efa858b7f83f',
};
