export default {
  title: 'AI weather forecasting',
  hook: 'The forecaster who knows no physics',
  lead: 'This forecaster has never learned why the wind blows. It does not know the equations. It has only seen every sky of the past few decades. And yet it predicts the path of a typhoon better than the physics does. Can we really trust it?',
  tags: ['Artificial intelligence', 'Forecasts', 'Numerical forecasting', 'Typhoons', '2020s'],
  place: 'Forecast centers in Europe, the United States and Korea',
  names: ['AI forecasting', 'AI weather forecast', 'machine learning forecast'],
  alt: 'A wooden room by the sea at dawn. Clouds swirl inside a glass globe on the desk, next to a weather chart with only curves on it and a pencil. A round radar dome stands on a hill outside the window.',
  key: ['0.3', '%'], keyLabel: 'Computing used by the US AI model for a 16-day forecast, compared with the physics model',
  facts: [['What', 'Looking ahead with a model that has learned how past weather unfolded'], ['Europe', 'In official operation since February 25, 2025'], ['United States', 'In official operation since December 2025'], ['Korea', 'Looks at rain up to 6 hours ahead, in 10-minute steps'], ['Good at', 'Large-scale flow, typhoon tracks, fast results'], ['Weak at', 'Typhoon intensity, things that have never happened before']],
  days: ['AI forecasts go into official operation'],
  body: `
== Overview
**AI weather forecasting** means looking ahead at the weather with a computer model that has learned from past weather data.

Until now forecasts have been made with the laws of physics. You write down the equations for the motion of the air, divide the earth into a grid like a checkerboard, and solve them for every square. This is called **numerical weather prediction**. The answers can be trusted, but a very large computer has to work for hours.

AI does not solve equations. From decades of data it learns what kind of sky has followed a sky like this one. Learning takes a lot of effort. But once it has learned, an answer comes out in minutes[^1].

== The story
=== A notebook and some equations
As the 20th century began, people set out to predict the weather by calculation. Air is matter, so it should obey laws, and if you solve the laws you should get tomorrow. For the next 100 years computers grew bigger and the grid squares grew smaller. Forecasts became incomparably better than in the days when men argued over maps about [[d-day-forecast|the weather for an invasion]].

Then in the 2020s a strange rival appeared. It was a model that did not know a single equation. All it had seen was the record of the weather over the past few decades.

It is a little like an old fisherman who can tell from the clouds that it will rain. He cannot explain why, but he knows what comes after a sky like this. Only this fisherman remembers the skies of the whole earth for decades.

=== February 25, 2025
There is a forecast center run jointly by many European countries, which operates one of the world's leading physics models. On February 25, 2025, it put an AI model into its **official forecasts**. This was no longer a test[^2].

The report card was remarkable. On many measures, including the tracks of typhoons, it beat the physics model, in some cases by up to 20 percent. The electricity needed for one forecast fell to about one thousandth[^2].

Four months later came a version that draws fifty-one futures at a time[^3]. Weather can change because of a difference as small as [[butterfly-effect|the flap of a butterfly's wings]], so how closely many answers agree often matters more than any one answer.

In December that year the United States followed. Its model finishes a 16-day forecast in 40 minutes, using 0.3 percent of the computing that the physics model needs[^4].

=== But what about a typhoon's strength?
The American announcement was not all praise. It said that the model is better at **where** a typhoon will go, but that on **how strong** it will be it was actually worse than before[^4].

We can guess at the reason. Large winds decide a typhoon's path, and the data hold countless examples of large winds. But extremely strong typhoons are rare, and what is rare in the data is hard to learn.

The World Meteorological Organization (WMO) has the same worry. AI may do poorly, it says, where observations are few, with things that have hardly ever happened, and in conditions different from those it learned from[^1]. Those happen to be the days we most want to know about. As the earth warms, weather that no one has ever seen is becoming more frequent.

So neither Europe nor the United States has switched off its physics model. In the United States they tried mixing thirty-one futures drawn by physics with thirty-one drawn by AI. The mixture was better than either one alone[^4].

== Side by side
|| || Physics model || AI ||
|| Based on || The laws of nature || Past records ||
|| Time per forecast || Long || Minutes ||
|| Explaining why || It can || Hard ||
|| Weather never seen before || Works it out from the laws || May do poorly[^1] ||

AI cannot stand alone either. The first step is to know what the sky is like now. That picture is made by taking about 60 million observations from satellites, ships, planes and ocean buoys and knitting them together with a physics model[^2]. If observations decline, the eyes of AI grow dim as well.

== In Korea
The Korea Meteorological Administration (KMA) began with the near future. A model that has learned from seven years of radar images draws where rain clouds will go, up to six hours ahead, in 10-minute steps. The calculation takes about 40 seconds[^5]. Physics models find the first few hours especially difficult, and those are exactly the hours that buy people time to get out. It is a useful kind of forecast on a night like [[seoul-rain-2022|the Seoul downpour of 2022]].

The technology is going to the neighbors as well. In August 2026 the KMA arranged training for weather service staff from six Asian countries. For places short of radar, it also shares a method of turning satellite images into something like radar to look ahead at rain[^6].

== Who issues the warning?
However good the models become, it is people who knock on doors and tell others to get out. The WMO is clear that it is the job of human experts to weigh what AI says, to explain how uncertain it is, and to think of the neighbors at risk. Official warnings for a country are still issued by its weather service[^1].

== Side notes
* Europe's AI model takes in a new picture every six hours and looks ahead again. One grid square is about 28 km (17 miles) across, coarser than the 9 km (6 miles) of the finest physics model[^2][^3]. [*The mesh is still too wide to catch a shower over a single valley.]
* The results of the European and American models are open for anyone to see.
* A way has opened for countries that could never buy a large computer. Forecasters in Malawi, in Africa, are running an AI model in their own country[^1].
* The first person to call it a "forecast" was [[fitzroy|FitzRoy]]. His tools were the telegraph and paper maps.
`,
  tail: 'Even the best model loses its way about two weeks ahead. The man who first saw why had gone out for a cup of coffee and come back.',
  src: [
    'World Meteorological Organization: Artificial intelligence',
    'ECMWF (February 25, 2025): ECMWF’s AI forecasts become operational',
    'ECMWF (July 1, 2025): ECMWF’s ensemble AI forecasts become operational',
    'NOAA (December 2025): NOAA deploys new generation of AI-driven global weather models',
    'Korea Meteorological Administration policy magazine, June 2025: AI-based weather prediction (PDF, in Korean)',
    'Korea Meteorological Administration: International training course in AI for meteorology (July 31, 2026) (in Korean)',
  ],
  stamp: '237505c6adbe7253',
};
