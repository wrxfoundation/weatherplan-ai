export default {
  title: 'Weather maps',
  hook: '365 maps of weather more than thirty years old',
  lead: 'In the early 19th century a German professor of mathematics began to draw the weather of 1783 on maps. One map a day, 365 of them. What use could he have for weather that was over thirty years old? Yet out of those useless-looking maps rose something no one had ever seen.',
  tags: ['Weather forecasts', 'Maps', 'Air pressure', 'Fronts', 'Newspapers'],
  place: 'Wrocław, Poland (formerly Breslau), and London, England',
  names: ['weather map', 'weather maps', 'surface weather map', 'synoptic chart', 'Heinrich Brandes', 'Francis Galton'],
  alt: 'A lamp-lit desk by a window at night, with a map of Europe covered in swirls and curves, a quill and a pair of compasses, and lightning over the rooftops outside',
  key: ['365', 'maps'], keyLabel: 'Drawn by Brandes, one for each day of 1783',
  facts: [['What', 'Weather at many places at the same hour, written on one map'], ['Who drew them first', 'Heinrich Brandes, 1816 to 1821'], ['His data', 'Observations at 37 places in Europe, gathered by the Mannheim Meteorological Society'], ['First in a newspaper', 'April 1, 1875, in The Times of London'], ['Curved lines', 'Isobars, joining places with equal pressure'], ['Lines packed close', 'Strong wind'], ['South Korea', 'Surface maps analyzed every 3 hours']],
  days: ['A weather map in the newspaper'],
  body: `
== Overview
A **weather map** puts the pressure, temperature, wind and cloud measured in many places at the same hour onto a single map. The Korea Meteorological Administration analyzes the weather at ground level on maps every 3 hours, and it also draws smaller maps every hour to catch weather that springs up suddenly in a small area[^1].

A thermometer in one place tells you the weather only there. Spread the numbers from many places over a map, though, and large shapes that can't be seen from the ground appear: highs, lows and fronts. Weather forecasting began with looking ahead to where those shapes would go.

== The story
=== The man who looked after the dikes
Heinrich Brandes was born in Germany in 1777 and worked for about ten years as an inspector of the dikes on the River Weser. Meanwhile he studied mathematics deeply, and in 1811 he became a professor at the University of Breslau[^2].

He had data that had only ever been bound up in tables. In the 1780s the meteorological society at Mannheim had gathered readings from 37 places in Europe, taken by the same method and on the same scales. They were good data, but people had used them only to work out how warm one place was compared with another[^3].

What if he put the numbers **on a map**?

=== One sheet a day
Brandes chose 1783. Between 1816 and 1821 he put every day of that year on a map of its own, 365 in all. With lines he joined places according to how far the pressure stood above or below normal[^3].

Round shapes appeared on the maps. Areas of low pressure and areas of high pressure had each gathered into a mass. They are what we now call lows and highs[^3].

What came next is odd. His book, published in 1820, contained not a single map. Even the text was in the manner of "if we were to prepare weather charts," so some people doubted that he had ever drawn them[^2]. [*Sources differ slightly on the years. One article says that he published the 365 maps in 1819.]

The maps appeared only six years later. A book of 1826 carried maps of two storms that struck Europe, on December 24, 1821, and February 3, 1823[^2].

=== What the maps lacked was today
Brandes's maps couldn't tell anyone tomorrow's weather. It was weather that had passed more than thirty years before. For a weather map to become a forecast, one more thing was needed.

It was the telegraph. Once numbers could run faster than a storm, today's map could be drawn today. In Britain the man who pushed this through was Admiral [[fitzroy|FitzRoy]].

=== Yesterday, drawn within an hour
On the morning of April 1, 1875, readers of The Times of London saw an unfamiliar picture. It was a map of the weather on the day before, March 31. The man behind it was Francis Galton[^4].

The hardest part was not the weather but the time. Drawing the map, engraving it and casting a plate fit for the printing press all had to be done **within an hour**. A journal of the day wrote that it had taken many troublesome experiments[^5].

On the map, dotted lines gave the pressure, figures the temperature, arrows the wind, and words the state of the sky and sea[^5]. It was put together almost exactly like the maps of today.

== How to read one
|| What you see || What it means ||
|| Curved black lines || Isobars, joining places of equal pressure ||
|| Lines close together || Strong wind ||
|| Lines far apart || Light wind ||
|| Blue line with triangles || Cold front ||
|| Red line with half circles || Warm front ||
|| Purple line with both in turn || Occluded front ||

The triangles and half circles sit on the side toward which the front is moving[^6]. In the Northern Hemisphere wind goes clockwise around a high and counterclockwise around a low[^6]. What is behind those two words is in [[air-pressure|High and low pressure]]. So from the isobars alone you can guess which way the wind will blow.

|| Mark at a station || What it means ||
|| How much of the circle is filled || Cloud covering the sky ||
|| Direction the shaft points || Where the wind comes from ||
|| Long and short barbs || Wind speed ||
|| No shaft || No wind ||

Pressure is written without its leading digits. For 1010.3 hectopascals the 10 in front is dropped and only 103 is written, and for 998.7 the 9 is dropped and 987 is written[^7]. [*The reader works out whether a 9 or a 10 was dropped and puts it back.]

== Side notes
* Galton recognized the counterpart of the low, the high, and in 1863 published Meteorographica, a book that set out the weather of a broad continent in maps[^4].
* Pressure, the first ingredient of a weather map, began with a glass tube and mercury. That story is in [[barometer|The barometer]].
* It was over weather maps, too, that forecasters argued about the date of the Normandy landings. See [[d-day-forecast|the D-Day forecast]].
* Today's forecasts lay not one map but dozens on top of one another. That leads to [[ensemble-forecast|Ensemble forecasts]].
* Old records can also be gathered to work out the weather of a day long past. That is how people looked into [[alice-golden-afternoon-1862|the afternoon when Alice was born]].
`,
  tail: 'What became of the man who gathered the weather by telegraph and started forecasting?',
  src: [
    'Korea Meteorological Administration visitor guide: Surface weather maps (in Korean)',
    'The Irish Times (1999): Solving the mystery of the first weather maps',
    'The Irish Times (2001): Brand new weather theories from Brandes',
    'galton.org: Francis Galton, Meteorologist',
    'Karl Pearson, The Life of Francis Galton, vol. 2 (the Times chart and the 1875 article in Nature)',
    'UK Met Office: How to read synoptic weather charts',
    'US Weather Prediction Center: Station Model Information for Weather Observations',
  ],
  stamp: '011510af1593f73d',
};
