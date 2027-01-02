export default {
  title: 'The people who built clouds',
  hook: 'Half the screen is sky, and the time you can spend on it is 2 milliseconds',
  lead: 'Say you are making a game about roaming across very wide country. Raise your head and half the screen is sky. Clouds have to bloom in that sky, drift and drop rain. But the time the computer could give to clouds was only two thousandths of a second. Looking for an answer, people opened a meteorology book from 1961. What was written in it?',
  tags: ['Video games', 'Clouds', 'Paintings', 'Cumulonimbus', 'Technology'],
  place: 'The wide plains inside a game',
  names: ['Horizon Zero Dawn', 'Nubis'],
  alt: 'A wide sky full of heaped clouds and feathery clouds at many heights, above low grassland and a cliff-edged plateau',
  key: ['2', 'milliseconds'], keyLabel: 'The time spent on drawing all the clouds in the sky for one frame',
  facts: [['What', 'Putting clouds with real volume into the sky of a game'], ['Presented', 'Conference talks in 2015, 2017 and 2022'], ['The guidebook', 'A 1961 book on clouds by two meteorologists'], ['First prototype', '1 second per frame'], ['First finished version', 'Too slow, at about 20 milliseconds'], ['The solution', 'Redraw only 1 of every 16 pixels'], ['The rule for rain', 'When the rain signal reaches 70%, the cloud turns into cumulonimbus']],
  days: [],
  body: `
== Overview
At a computer graphics conference in 2015, game developers gave a talk on how to make clouds. It was about the sky of Horizon Zero Dawn, a game that was not even out yet. Their clouds were not pictures stuck on a wall but **solid masses**, so they drifted over the head of the person walking around, changed shape and dropped rain[^1].

In 2017 these clouds were given a name, Nubis. It comes from the wordplay of the Englishman who first gave clouds their names, in 1802[^2].

== The story
=== A sky pasted up from photographs
Until then, the games these people made were about walking along a set path. One person was in charge of the whole sky. It was enough to gather photographs, make one convincing sky out of them and paste it on a dome. Since the sun did not move, the shadows could be painted in beforehand[^1].

This time it was different. You could go anywhere, you could climb mountains, and the day went by. The sky took up **half the screen**[^1]. A pasted picture would be found out in no time.

=== Three wasted efforts
First they tried carving clouds like sculptures. Thick clouds worked, but clouds that fray into threads did not. They tried standing flat pictures up at many angles. This time the clouds could not cast shadows on one another. They tried making the picture on the dome more elaborate. That worked up to a point[^1].

All three got stuck at the same place. The clouds **did not change**. Nor did they pass overhead.

So they set out on the road nobody was glad to take, which was to make clouds as real volumes. The first prototype looked very much like a photograph. Only it took **1 second** to draw one frame, and as soon as it began to move the shapes fell apart[^1]. The speaker, who used to make movies, thought it was terrific. His colleagues who made games, they say, were not impressed.

=== Asking the meteorologists
They changed their approach. Instead of memorizing the shapes of clouds, they would put in the **rules** by which clouds form.

The best source they found was a book written in 1961 by two meteorologists. Its title is simply "The Clouds". The speaker introduced it as short on charm but full of useful observations[^1]. The higher you go, the colder the air gets. When it gets colder, the droplets pack closer together. When they are packed close, they fall as rain or snow. Rules like these were turned into arithmetic.

And then the sky had a **weather map**. It is a map that sets down how much of which part is covered, whether it looks like rain, and what type of cloud it is. When the rain signal reaches 70%, whatever the cloud was, it turns into cumulonimbus[^1]. Turn up the wind as well and dark clouds come rolling in and start to rain.

=== The number that got a laugh
Now the beautiful clouds were finished. The time they took was about **20 milliseconds**. At this point the script of the talk has a note to pause for laughter[^1]. It was ten times what they could spend. It means that they were pretty, but could not go into the game.

One colleague had a clever idea. Do not draw the whole sky every time, but redraw only **one** pixel in every sixteen. The other fifteen are carried over from the picture a moment before. Clouds move slowly, so nobody notices. It became more than ten times faster[^1].

The speaker said that this one idea was almost the whole reason the clouds could go into the game.

== A sky learned from painters
Rules alone are not beautiful. In the 2017 talk, along with Luke Howard, [[ten-clouds|who gave clouds their names]], painters and a photographer appear. There is John Constable, the English landscape painter who believed that the sky speaks of feeling, Albert Bierstadt, who painted grand mountains and light, and Ansel Adams, of the black-and-white photographs[^2]. In the days before cameras, landscape painters handed down from generation to generation a way of painting ever-changing clouds from memory.

#bars Time taken to draw one frame of clouds[^1] | milliseconds
# First prototype | 1000 | Falls apart when it moves
# First finished version | 20 | Pretty but slow
# The one in the game | 2 | 1 pixel in every 16

In the game, clouds are drawn within a radius of 35 km (22 miles) around the player[^1]. And on the far horizon it is arranged that heaped clouds worth looking at always peep over the mountains. It is a **kindness** the real sky does not offer.[*One frame usually stays in view for a 30th or a 60th of a second. The ground, the people and the trees all have to be drawn within that time, so the share of the clouds is very small.]

For the next game, in 2022, they built even a huge, slowly turning storm[^3]. In the real world a cloud like that sometimes gives birth to a [[fujita|tornado]].

== Side notes
* The clouds in the talk used only about 20 megabytes of memory[^1]. That is the size of a few photographs.
* The sky in the trailer was not left to the weather rules. People decided where the clouds would be, scene by scene[^1]. Instead of waiting for the clouds, as on a movie set, they called them in.
* A flying game went the opposite way. It takes in real forecasts and floats real clouds. That story is in [[flight-sim-laura-2020|the people who flew toward a hurricane]].
* In the 1980s, when memory was very small, there was a game that drew its clouds and its bushes with the same picture. It is in [[mario-cloud-bush|the clouds of Mario]].`,
  tail: 'The person the game developers took as their guide was an amateur who named the clouds in 1802. We still use the names he gave. Which of the ten is the cloud outside your window today?',
  src: ['Slides from a graphics conference (2015): The Real-time Volumetric Cloudscapes of Horizon Zero Dawn', 'Slides from a graphics conference (2017): Nubis: Authoring Realtime Volumetric Cloudscapes', 'Slides from a graphics conference (2022): Nubis, Evolved'],
  stamp: '9ab25e5942d3fdc2',
};
