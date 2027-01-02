export default {
  title: 'The butterfly effect',
  hook: 'One rounded number changed the weather two months later',
  lead: 'A meteorologist typed .506 into his computer instead of .506127 and went to get a cup of coffee. When he came back an hour later, the weather inside the machine was nothing like it had been before. Who gave that tiny difference the name of a butterfly? It was not the man himself.',
  tags: ['Chaos', 'Weather forecasts', 'History of science', 'Computers'],
  place: 'Massachusetts Institute of Technology (MIT), USA',
  names: ['butterfly effect', 'Edward Lorenz', 'chaos theory'],
  alt: 'An orange butterfly on a leaf in a tropical forest, with the stir of air beside it running up into a huge spiral of cloud in the sky',
  key: ['.506', '127'], keyLabel: 'Weather changed by three digits lost to rounding',
  facts: [['What', 'The way a very small difference at the start grows into a large one later'], ['Found by', 'Edward Lorenz (1917 to 2008), meteorologist at MIT'], ['When', 'Winter of 1961 (some sources say 1960)'], ['Paper', '“Deterministic Nonperiodic Flow”, 1963'], ['Day the butterfly appeared', 'December 29, 1972, in the title of a talk'], ['Who wrote the title', 'Philip Merilees, who was organizing the session'], ['Limit of forecasting', 'About two weeks for day-to-day weather']],
  days: ['A butterfly in Brazil and a tornado in Texas'],
  body: `
== Overview
The **butterfly effect** is a name for the way a very small difference at the start can grow out of all control as time passes. The American meteorologist Edward Lorenz discovered it while imitating the weather on a computer[^1], and it became the starting point of the field called chaos theory.

People often use the phrase to mean that small things cause big things. What Lorenz wanted to say was a little different. If we cannot know the present state perfectly, then the weather of the distant future cannot be predicted even in principle. Researchers today put that limit at **about two weeks**[^2].

It was not Lorenz who put the butterfly in the name. And the first animal in the comparison was not a butterfly either, but a seagull[^3].

== The story
=== While he had a cup of coffee
In the winter of 1961 Lorenz had a newly acquired computer at MIT. It was something like a million times slower than a laptop of today[^4], but he had built a small world inside it. It was toy weather, in which twelve numbers standing for things such as temperature and wind kept changing as they acted on one another[^1].

One day he wanted a closer look at part of an earlier run. Instead of starting over from the beginning, he picked numbers from the middle of the printout and typed them in just as they were. Then he went for a cup of coffee.

When he came back about an hour later, two months had passed inside the computer. But the numbers being printed were **nothing like** the earlier weather[^4]. He had typed in the same numbers. Why had different weather come out?

=== Three missing digits
Lorenz suspected the machine first. In those days computers often gave trouble because a vacuum tube had gone weak. Before calling for service, he compared the numbers line by line to see where things had gone wrong[^4].

If something had broken, there should have been a sudden jump. There was none. At first the new numbers repeated the old ones. Then the last digit was off by one, and then by several. The difference doubled about every four days of computer time, and somewhere in the second month all resemblance was gone[^4].

The culprit was the paper. Inside, the computer was using .506127, but to save space it printed only .506[^1]. What had been cut off was about one part in 4,000. It was common sense that a difference that small could be ignored.

#fig two-runs | Two calculations that started from .506127 and .506[^1]. The lines were drawn by solving again, with these two values, the equations Lorenz published in 1963

Here Lorenz stopped to think. If the real weather is like this too, and we cannot even measure wind and temperature to one part in 4,000, how are we to predict the distant future?

=== The seagull before the butterfly
In 1963 he published the discovery in a paper. The response was quiet. In ten years, researchers outside meteorology cited it just three times[^1].

In another piece written the same year, Lorenz dealt with an objection to his idea like this.

> "One meteorologist remarked that if the theory were correct, one flap of a sea gull's wings would be enough to alter the course of the weather forever. The controversy has not yet been settled, but the most recent evidence seems to favor the gulls." Edward Lorenz, 1963[^3]

So when did the gull become a butterfly?

=== The man who wrote the title
In December 1972 Lorenz was due to give a talk at the American Association for the Advancement of Science. But when the title had to be settled he was abroad. So the meteorologist Philip Merilees, who was organizing the session, made one up for him[^3].

**"Predictability: Does the Flap of a Butterfly's Wings in Brazil Set Off a Tornado in Texas?"**

Merilees later explained in a letter that he had been trying for alliteration, with butterfly and Brazil, tornado and Texas. He added that "sea gull in Senegal" might have worked as well[^3].

There is another memory of it, though. His colleague Douglas Lilly said he thought that he was the one who had come up with the butterfly. Researchers believe the title came out of a conversation between the two, but exactly whose idea it was has never been settled[^3].

=== So, does a butterfly cause a tornado?
What did Lorenz answer in his talk on December 29? He did not answer. He made two points instead[^5].

First, if the flap of one butterfly's wings can cause a tornado, it can just as well **prevent** one. Besides, there are countless butterflies, and there are our own movements too. Second, such small disturbances only change the order in which tornadoes occur, when and where. Over the long run they make the number of tornadoes neither larger nor smaller[^5].

So the hero of this talk was not the butterfly. It was the fact that we cannot count all the butterflies.

== How far can forecasts go?
A forecast begins with measuring the sky as it is now. We measure everything from the temperature at the ground to the winds at the height of the [[jet-stream|jet stream]], but gaps remain, and the errors that come from them double every few days. In his 1972 talk Lorenz explained that errors in the large-scale flow double in about three days, and errors in small things such as a single cloud double in a few hours[^5].

#bars How far ahead day-to-day weather can be usefully forecast[^2] | days
# Late 1980s | 7
# Late 2010s | 10
# Theoretical limit | 14 | About 2 weeks

In 2019 American researchers calculated that even if we knew the starting state ten times as accurately as we do now, we would gain only about five days[^2]. Reducing errors makes forecasts reach further, but not without end.

So instead of getting rid of the butterflies, forecasters **let them loose on purpose**. In December 1992 the European Centre for Medium-Range Weather Forecasts began using, in its real forecasts, a method of running the calculation many times with the starting values nudged slightly each time[^6]. It now runs fifty-one of them[^7]. If the results cluster together, the forecast can be trusted. If they scatter, it is one to be unsure about. [*This method is called ensemble forecasting. Forecasts that give the chance of rain as a probability rely on calculations like these.]

Being unable to predict the weather of a given day does not mean that climate cannot be known. His colleague Kerry Emanuel said Lorenz would have been amused to hear people claim that, because we cannot predict the weather a few days out, we cannot predict the climate either[^1]. Looking months ahead at [[el-nino|El Niño]] works on the same principle.

#lab lorenz | The browser solves again the equations Lorenz published in 1963. The horizontal axis is time inside the model, and the lines count as parted when the two values differ by more than 4

== Side notes
* The coffee story is usually dated to 1961, but an account by physicists says that Lorenz had already briefly mentioned the unexpected effect of rounding at a conference in Tokyo in 1960[^4].
* The original animal in the comparison was a grasshopper. In 1898 the American physicist William Franklin wrote that a grasshopper in Montana might turn a storm aside from Philadelphia to New York[^3].
* Drawn as a picture, Lorenz's equations make a pattern like the wings of a butterfly. Some say that is where the name came from, but the title of 1972 was written without any connection to that picture[^3].
* Brazil and Texas are on opposite sides of the equator. In his talk Lorenz said that small disturbances might not be able to cross it[^5].
* The phrase "butterfly effect" spread widely through James Gleick's 1987 book Chaos. Lorenz himself is said never to have used it in his papers[^3].
* The story of a man who tried to tell people tomorrow's weather before there were computers is in the article on [[fitzroy|Robert FitzRoy]].
`,
  tail: 'We cannot know the weather two weeks from now. But once, the lives of a great many soldiers hung on the weather of a single day ahead. What did the forecasters look at that day before they answered?',
  src: ['MIT Technology Review: When the Butterfly Effect Took Flight (2011)', 'Journal of the Atmospheric Sciences (Zhang et al., 2019): What Is the Predictability Limit of Midlatitude Weather?', 'American Journal of Physics (Hilborn, 2004): Sea gulls, butterflies, and grasshoppers', 'Motter and Campbell (2013): Chaos at Fifty', 'Edward Lorenz: text of the talk of December 29, 1972', 'ECMWF: 30 years of ensemble forecasting', 'ECMWF: Introduction to chaos, predictability and ensemble forecasts'],
  quotes: 'original',
  stamp: '1a234c6841e8e3c4',
};
