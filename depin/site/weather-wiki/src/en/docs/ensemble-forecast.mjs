export default {
  title: 'Ensemble forecasts',
  hook: 'Why forecasters draw tomorrow fifty-one times instead of once',
  lead: 'In October 2012 there was a storm near the Bahamas, and computers on two continents gave different answers. The American one said it would head out to sea. The European one said that in six days it would arrive near New York. Which would you believe? And why would anyone deliberately make fifty-one forecasts, knowing that some will be wrong?',
  tags: ['Weather forecasts', 'Computers', 'Probability', 'Typhoons', 'Hurricanes'],
  place: 'The European Centre for Medium-Range Weather Forecasts in Reading, England, and the US East Coast',
  names: ['ensemble forecast', 'ensemble forecasting', 'ECMWF', 'Hurricane Sandy', 'European Centre for Medium-Range Weather Forecasts'],
  alt: 'An evening scene in which thin lines of many colors fan out from a huge swirl of cloud over the sea toward lit-up cities along the coast',
  key: ['51', 'runs'], keyLabel: 'Futures the European center draws at one time',
  facts: [['What', 'Running a forecast many times from slightly different starting points'], ['Why', 'The starting values can’t be measured perfectly'], ['Europe', '1 control run and 50 slightly perturbed ones'], ['Began', '1992'], ['When the lines bunch together', 'A forecast to trust'], ['When the lines scatter', 'It means we don’t know yet'], ['What 70% means', 'Right seven times in ten such forecasts']],
  days: ['Hurricane Sandy makes landfall'],
  body: `
== Overview
An **ensemble forecast** runs the forecast for the same day many times, changing the starting point a little each time. If the answers come out alike, the forecast can be trusted. If they scatter in all directions, it means we don't know yet[^1].

Unlike an ordinary forecast, it shows a range of possibilities in place of one right answer. This method lies behind the fan of possible tracks on the map when a typhoon is coming, and behind figures like the chance of rain.

== The story
=== Two computers that disagreed
In late October 2012 Sandy, a storm born in the Caribbean, was near the Bahamas. Storms like this more often head out to sea[^3]. That was what the American forecast model drew[^2].

The map from the European Centre for Medium-Range Weather Forecasts was different. It had the storm suddenly hooking **left** and slamming into the coast between New Jersey and New York. This was six days before landfall[^2].

Turning toward land was an unusual path[^3]. Was the computer broken?

=== Not one map but fifty-one
What the forecasters were looking at was not a single map. It was fifty-one Sandys, each started off a little differently. In most of them the storm was caught by cold air passing over North America and dragged west. Only a few escaped out to sea[^3].

If there had been just one map, they might have passed it over as an odd answer. But when fifty-one of them point almost the same way, isn't that another matter?

The American model began to show a landfall four days ahead[^2]. People left their homes, boarded up windows and got ready. On October 29 Sandy came ashore just south of Atlantic City, a few kilometers from where it had been forecast[^2]. [*The European center's own article says the 30th, apparently because by universal time the date had already changed.]

It killed 148 people[^2]. Even a good forecast can't stop a storm. What it does is buy a few days.

=== A machine that says it doesn't know
Where did this method come from? Its root is the [[butterfly-effect|butterfly effect]]. In the atmosphere, even a tiny difference at the start makes a big difference later. Yet no one can measure all the air on Earth without gaps. So a forecast always sets out from values that are slightly wrong[^1].

The European center began forecasting in 1979. At first it gave one answer only, and didn't say how far it could be trusted[^1]. Researchers asked a question. If we can't know the starting values anyway, why not shake them by as much as we don't know?

It took more than ten years to make a method that worked. The first ensemble forecast came out in 1992[^1]. Solving the equations of probability directly had also been proposed, in 1969, but weather has far too many things to keep track of for that to be usable[^6]. Running the forecast many times was the approach that survived.

== How do the fifty-one differ?
|| Name || Number || Starting point ||
|| Control forecast || 1 || The best data, as they are ||
|| Perturbed forecasts || 50 || Starting values and model changed slightly ||

The US global ensemble at one time ran 21 together[^4]. Since 2006 the ensembles of several countries have also been collected in one place and compared[^3].

== What does 70% mean?
Suppose the forecast says there is a 70% chance that the temperature will pass a certain line. If it doesn't, was the forecast wrong?

You can't tell from one case. Collect all the days that were given 70%. If the line really was passed on seven in ten of them, it was a good forecast[^1]. This is not a forecast that is always right but one that **gets right how often it will be wrong**. The story of how people read the same number differently is in [[rain-probability|What a 30% chance of rain means]].

You can see the same idea in the medium-range outlooks of the Korea Meteorological Administration. If a change is unlikely, they say that something will happen. If it could still change, they say that it may happen[^5]. The ending of a single verb tells you how sure they are.

|| Wording || What the forecaster means ||
|| "will" || Little chance of change ||
|| "may" || Could still go either way ||
|| "between the 27th and the 29th" || Too early to name one day ||

== Side notes
* Ensemble is a French word meaning "together." It is the same word as the ensemble in music, where several players sound at once.
* Before the Normandy landings of 1944 it was not computers but several forecasters who argued with different answers in hand. See [[d-day-forecast|the D-Day forecast]].
* In Britain one television forecaster was long remembered as the man who got the 1987 storm wrong. That night shows why it became necessary to run forecasts many times. It is told in [[michael-fish-1987|Michael Fish and the storm of 1987]].
* For the days of a single map drawn by hand, see [[weather-map|Weather maps]].
`,
  tail: 'If the starting values are slightly different, does the future really change?',
  src: [
    'ECMWF (2017): Fact sheet: Ensemble weather forecasting',
    'National Geographic (2013): Will U.S. Hurricane Forecasting Models Catch Up to Europe’s?',
    'ECMWF: ECMWF forecast data for hurricane Sandy available to researchers',
    'US National Centers for Environmental Information: Global Ensemble Forecast System (GEFS)',
    'Korea Meteorological Administration: How to read the medium-range weather commentary (in Korean)',
    'T. Palmer (2018): The ECMWF ensemble prediction system, looking back 25 years',
  ],
  stamp: '402ca2dd8e49f5c3',
};
