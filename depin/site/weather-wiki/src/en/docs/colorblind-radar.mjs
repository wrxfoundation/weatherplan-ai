export default {
  title: 'When red and green look the same on the weather map',
  hook: 'The heaviest rain and the lightest rain looked like one color',
  lead: 'A rain map usually looks like this: green for light rain, red for heavy. Anyone can read it at a glance. Except that for about one man in twelve, it does not work. Among those men are forecasters who have to read the map and issue warnings. How does a forecaster find a storm when red and green look alike?',
  tags: ['Weather felt differently', 'Radar', 'Color', 'Maps', 'Forecasters'],
  place: 'Kansas City, USA, and the United Kingdom',
  names: ['color vision deficiency and weather maps', 'radar colors'],
  alt: 'Two rain maps side by side above a river and hills, the left one with clear steps from blue to red and the right one all in yellowish green, with a pair of glasses on a table in front',
  key: ['1', 'in 12'], keyLabel: 'Men who have trouble telling red from green (about 1 in 200 women)',
  facts: [['What', 'Redesigning weather maps that speak in color so that everyone can read them'], ['Worldwide', 'More than 300 million people with color vision deficiency'], ['The problem', 'Red and green sit side by side and are about equally bright'], ['The solution', 'Color scales whose brightness changes in one direction'], ['2017 test', 'Three forecasters with color vision deficiency and fourteen kinds of satellite image'], ['UK weather service', 'In 2019, fewer colors and more shades']],
  days: [],
  body: `
== Overview
Weather maps speak in color. But color does not say the same thing to everyone. About 8% of men and 0.5% of women find some colors hard to tell apart[^1]. This is called **color vision deficiency**. More than 300 million people in the world have it[^2].

The most common kind confuses red and green. As it happens, rain radar has for a long time put green and red **right next to each other**[^1].

== The story
=== Three forecasters
In April 2017 the US National Weather Service invited three forecasters to its testing center in Kansas City. All three had trouble telling red from green[^3].

Why only then? Because a new satellite had gone up. Its images assigned several wavelengths to red, green and blue and blended them into one picture. To ordinary eyes, fog stands out in one color and a wildfire in another. The more colors it used, the smarter the picture became. **For people who could see the colors, that is.**

The three wore devices that track where the eyes are looking and searched for fog, fires and dust. There were fourteen kinds of image. Some gave them no trouble, and some remained difficult to the end[^3].

=== Glasses and apps
The testing center had tools as well. With glasses that are said to improve color vision, **two** of the three did better and one stayed the same. Even for the two, it depended on the image[^3].

They also tried an app that tells you the name of a color when you hold your phone up to the screen. It could keep a single color and turn all the others gray. Finally they learned how to adjust the light and dark of an image themselves. All three found that quite useful[^3].

The report did not blame the forecasters' eyes. It recommended building tools like these into the software they use at work and teaching people how to use them[^3].

=== A ladder of brightness
What if, instead of handing out tools, you **changed the map**?

Scientists at Argonne National Laboratory in the United States went that way. Two of the authors had color vision deficiency themselves[^2].

The key was not color but brightness. Red and green are hard to tell apart when they are equally bright, but if one is much darker, anyone can see it. So they built color scales in which brightness changes **in one direction only** as the rain gets heavier. Even a black-and-white photocopy of such a map keeps the order[^2].

Should everything then flow smoothly? Not quite. Some lines must be seen, such as the place where a thundercloud begins, and those had to stay. So they let the color break sharply, but only where it was really needed[^2].

At conferences they put the maps up and asked people, if they were willing to say, whether they had a color vision deficiency. More said yes than they had expected[^2]. These people had been there all along, and nobody had asked.

=== The rumor about the redder map
The UK's weather service, the Met Office, changed its colors too. In 2019, instead of lining up many different colors, it began to use **fewer colors in more shades**: reds toward the hot end, blues toward the cold. It made small adjustments again in 2022 and 2026[^4].

Then an odd rumor went around. The map, it said, had been painted red on purpose to make the heat look frightening. The Met Office answered that its colors are fixed and do not change from day to day. The reason for the change was that some people had not been able to read the map[^4].

One of those who gave that answer was the Met Office presenter Aidan McGivern. The man who points at the map in front of the camera **is color blind himself**[^4].

== What makes a good weather map
|| What || Why ||
|| Order of brightness || You know which side is stronger even if you cannot tell the colors apart ||
|| Number of colors || The fewer, the less confusing ||
|| Neighboring colors || Do not put green next to red ||
|| Sharp breaks || Only where people really need to notice ||
|| Numbers and words || They can be read even when the color cannot be seen ||

== Side notes
* In the United States, TV forecasters began changing their radar colors between 2016 and 2018, and the National Weather Service also cut the number of colors in some of its graphics[^5].
* Even so, researchers wrote that there had been few studies of how ordinary people read the colors on weather maps[^5].
* Color is not the only thing that can go unseen. For warning text that was hidden under captions see [[deaf-tornado-warning|the tornado warning you cannot hear]].
* Radar screens also pick up things that are not rain. For the patterns made by flocks of birds and insects see [[radar-angels|radar angels]].
* Some cities attach a color name to heat to warn people. You can see which colors were chosen in [[ahmedabad-heat-plan|the city that gave heat a color]].
`,
  tail: 'Why did a ring spread across the radar when there was no rain at all?',
  src: [
    'Atmospheric Radiation Measurement user facility (2024): A Visionary Approach: Accessible Maps Developed for Colorblind Scientists',
    'Eos, American Geophysical Union: Putting Accessibility on the Map',
    'National Weather Service Operations Proving Ground (2017): Evaluating Multiple Spectral Bands and RGB Imagery by NWS Forecasters with Color Vision Deficiency',
    'Met Office (2026): Evolution for Met Office colour scales',
    'American Meteorological Society conference abstract: Color vision differences in weather messaging',
  ],
  stamp: 'a029818c8ae555cb',
};
