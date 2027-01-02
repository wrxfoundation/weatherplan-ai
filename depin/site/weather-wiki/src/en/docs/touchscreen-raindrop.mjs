export default {
  title: 'The phone pressed by a raindrop',
  hook: 'No one touched it, yet the screen was pressed',
  lead: 'You are at a bus stop in the rain, looking up the bus times. A raindrop lands on the screen. The map moves by itself, and the wrong letters appear. Your own finger, meanwhile, can press as often as it likes and nothing happens. Why does a phone mistake a raindrop for a finger?',
  tags: ['Modern machines', 'Rain', 'Phones', 'Electricity', 'Fingers'],
  place: 'Anywhere it rains',
  names: ['touchscreens and raindrops', 'wet screens'],
  alt: 'A raindrop fallen from the tip of an umbrella making a round ripple on the screen of a phone held in a hand, with people walking under umbrellas on a wet street behind',
  key: ['75.7', '%'], keyLabel: 'Errors on a wet screen cut by software that filters out water (one study)',
  facts: [['What', 'Water drops on a screen being read as fingers'], ['Why', 'Both fingers and rainwater conduct electricity'], ['What the screen looks at', 'Not force but changes in electric charge'], ['The solution', 'Mixing two methods that sense fingers and water differently'], ['Research', 'Time to choose on a wet screen cut from 2.5 seconds to about 0.6']],
  days: [],
  body: `
== Overview
A phone screen does not measure how hard you press. Under it lies a grid of electrodes as fine as hairs, and it watches for **changes in the electricity** between them[^2]. [*The human body is mostly water, so electricity passes through it well.] When a finger touches, a little of the charge at that spot drains away, and the screen knows it has been pressed there[^1][^2].

Raindrops are water too. So rain that falls on a screen sometimes **plays the part of a finger**.

== The story
=== What a finger really is
With thick gloves on, a screen hardly responds. Pressing harder is no use, because force is not what the screen wants to know.

At every point where two rows of electrodes cross, the screen stores a little electricity and keeps watch. When a fingertip comes near, the electricity at that spot drops sharply[^2]. Look at which square of the grid has dropped and you have the position of the finger.

So to a screen, this is what a finger is: **something that conducts electricity and touches one of the squares.** A raindrop fits the description exactly.

=== The letter the rain writes
Two things happen together on a screen on a rainy day.

One is that fingers appear that are not there. When a drop of water lays a new path between electrodes and lets electricity flow away, the screen reads it as a press at that spot[^1]. That is how letters appear that no one wrote.

The other is that the real finger disappears. When water is smeared across the screen, the single point your fingertip touches becomes a broad stain. The screen cannot pick out which part is real. Wet fingers do the same. So does sweat dripping onto the screen after exercise[^1].

=== Is it touching the ground?
Engineers had to find a difference between water and a person. Both conduct electricity, so what sets them apart?

The answer was underfoot. A person is **standing on the ground**. A drop of water on a screen floats there, connected to nothing. If you measure the electricity between each electrode and the ground, a finger connected to the ground shows up large and a drop of water hardly shows at all[^2].

But this method had a flaw. Because it reads only by rows and columns, touching with two fingers makes **ghost fingers appear where there are none**[^2]. You could not spread two fingers to enlarge a photograph.

So the two were mixed. One method looks at where several fingers are, and the other sorts out whether each is a person or water. The electrodes could stay as they were. Only the software had to get smarter[^2].

=== 2.5 seconds and 0.6 seconds
Researchers at the University of Washington went another way. They took the raw readings from the screen of a phone already on the market and wrote software that filters out the traces made by water. Its name meant a check for rain[^3].

When people were asked to swipe and pinch on a wet screen, errors were **75.7%** lower with the software. The researchers also timed how long it took to choose a small button on a screen with drops of water on it[^3].

#bars Time to choose one item on a screen with water drops[^3] | seconds
# Ordinary screen | 2.543
# Improved screen | 0.553
# Dry screen | 0.265 | (ordinary screen)

The rain was the same, but the time fell to about half a second. That was still about twice as slow as a dry screen.

== Things that confuse a screen
|| What || How the screen sees it ||
|| Bare hand || Reads it as a press ||
|| Raindrop || Sometimes reads it as a finger ||
|| Smeared water || Loses track of the real fingertip ||
|| Sweat || Much like a raindrop ||
|| Wet hand || The position looks blurred ||

A science magazine wrote in 2015 that several phones already mixed the two methods. But the companies did not say much about it, because the name was too difficult to put in an advertisement[^2]. If your screen behaves less oddly in the rain than it used to, that may be why.

== Side notes
* If you are outside and in a hurry, wiping the screen and stepping under the eaves is the quickest way. Once the water is wiped off, its path for electricity is gone.
* On a dry screen it took almost the same time to choose with the improved software as with the ordinary one, around 0.27 seconds[^3]. Making it better in the rain did not make it slower on a clear day.
* It is a nuisance when a machine in the rain presses itself, but turn the relation between rain and radio waves around and you can measure rain. That is the story of [[rain-by-cellphone|measuring rain with cell towers]].
* The rumor that it is dangerous to use a cell phone in a thunderstorm is another matter. We looked into it in [[phone-lightning|do cell phones attract lightning]].
* The phone in your pocket feels the weather on the inside as well as on its screen. There is [[phone-barometer|a small barometer]] in it.
`,
  tail: 'Could that phone know about the rain before it falls?',
  src: [
    'American Institute of Physics, Inside Science: Why Does Water Confuse My Touch Screen?',
    'Popular Science (2015): Why Does A Drop Of Water Confuse My Touchscreen?',
    'University of Washington (2018): RainCheck: Overcoming Capacitive Interference Caused by Rainwater on Smartphones',
  ],
  stamp: '5c610d72d59b2d2d',
};
