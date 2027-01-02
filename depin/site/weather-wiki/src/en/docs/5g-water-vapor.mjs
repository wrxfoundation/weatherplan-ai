export default {
  title: '5G and the whisper of water vapor',
  hook: 'A noisy neighbor moved in next to the faint signal of water in the sky',
  lead: 'Water vapor in the air gives off a very faint radio signal. Satellites listen to that whisper from space and use it to work out tomorrow’s rain. Then in 2019 the frequency right next door was sold for a new kind of cell phone service, for nearly 2 billion dollars. The weather agency said forecasts could go back to 1980. The telecom side said that was an exaggeration. Who was right?',
  tags: ['Modern machines', 'Satellites', 'Water vapor', 'Telecommunications', 'Forecasts'],
  place: 'Washington, USA, and Sharm el-Sheikh, Egypt',
  names: ['5G and weather forecasts', '23.8 gigahertz'],
  alt: 'A telecom tower on a hill at pink dawn with pale bands of water vapor drifting around it, a satellite high above and a village in mist below',
  key: ['23.8', 'GHz'], keyLabel: 'The frequency at which satellites listen for water vapor’s faint signal',
  facts: [['What', 'A dispute over whether new phone signals would drown out satellite readings of water vapor'], ['Where satellites listen', '23.6 to 24 GHz'], ['What was sold', 'The 24 GHz band, right next to it'], ['The US auction', 'March 2019, nearly 2 billion dollars'], ['International agreement', 'November 22, 2019, with stricter limits from September 1, 2027'], ['Still open', 'How much forecasts really suffer is hard to measure']],
  days: ['A US weather official testifies in Congress about 5G signals and forecasts', 'An International Telecommunication Union conference sets limits for the 24 GHz band'],
  body: `
== Overview
All matter gives off a faint radio signal. Water vapor in the air makes a sound of its own at around **23.8 GHz**. Weather satellites listen for it to find out where the moisture is and how much of it there is[^2]. [*People did not choose this frequency. The properties of water did.]

In 2019 the United States sold the band next to it, at 24 GHz, for fifth-generation (5G) mobile service. Weather agencies worried that signals leaking sideways would cover the sound of the vapor. The telecom regulator answered that the worry was overblown[^1]. That November an international conference set a limit somewhere in the middle[^2].

== The story
=== A loudspeaker next to the library
The water vapor sensor on a satellite does not speak. It only listens. It is a machine that strains to hear the very small sounds the air makes.

Jordan Gerth, a meteorologist at the University of Wisconsin-Madison, compared the new service to this.

> "It would be like noisy neighbours moving in next door with a very loud transmitter." Jordan Gerth, meteorologist, 2019[^3]

What the phone companies bought was the room next door, not the satellite's room. But radio waves do not stop neatly at a wall. A little always leaks through. The quarrel was over **how much leaking is all right**.

And a satellite cannot tell the sounds of people from the sound of water. If the air over a city suddenly gets louder, to the satellite it may look as if the place had turned damp.

=== Back to 1980?
On May 16, 2019, Neil Jacobs, who headed the US National Oceanic and Atmospheric Administration (NOAA), came before Congress. Under the limit proposed by the telecom regulator, he said, about **77%** of the water vapor data would be lost. Forecast skill would fall by as much as 30%, which would be about the level of 1980. Hurricane tracks would be known two to three days less in advance[^1].

He gave one example, Hurricane Sandy, which struck New York in 2012. Europe's forecast center had deliberately taken this kind of satellite reading out of the data for Sandy and run the calculation again. The computer then **kept Sandy out at sea**. In reality it struck land[^1].

=== "Exaggerated"
The chair of the telecom regulator did not back down. Its decisions, came the reply, were based on sound engineering and not on exaggerated and unverified claims made at the last minute[^1].

The phone industry went a step further. The sensor on which the worry was based, it said, had only ever been planned. It was canceled in 2006 and never went into space. Gerth answered that its successor is working at 23.8 GHz on a satellite right now. The industry came back with the reply that the new sensor is less sensitive[^3].

Two agencies had been unable to agree on the same calculation for years, even though they had been looking at it together since 2017[^1].

=== A night in Egypt
The answer came in Egypt. In the fall of 2019 some 165 countries gathered in Sharm el-Sheikh for a conference on how to share out the radio spectrum[^2].

The answer given on November 22 lay between the two sides. And it came in **two steps**: a little looser for now, and stricter from September 1, 2027. Base stations brought into use before that date, however, would be exempt from the new limit[^2].

== The gap in numbers
The strength of a radio signal is written in a unit called dBW. The smaller the number, the quieter the signal. Each step down of 10 cuts the strength to a tenth.

|| Who || Limit on what a base station may leak sideways (per 200 MHz) ||
|| US telecom regulator || −20 ||
|| International, now || −33 ||
|| International, 2027 || −39 ||
|| Weather agencies || −40 to −50 ||

The two numbers that first collided inside the United States, −20 and −50, differ by a factor of **a thousand**[^1]. The international agreement stands between them, but it does not reach what the weather agencies wanted.

== Side notes
* Gerth expected the harm to be uneven. Far from cities and their many base stations, tomorrow's forecast would not change much. But in areas **downwind** of big cities, the forecast several days ahead could become shakier[^2].
* Satellites are not the only way to learn about water vapor. It is also measured with balloons and airplanes, and from how much the signals of positioning satellites are delayed[^2]. For the opposite case, phones that help the forecast, see [[phone-barometer|the barometer in your pocket]].
* The phone industry also has its eye on 36 to 37 GHz, which is used to see rain and snow, and on 50 GHz, which is used to measure temperature[^3].
* As this is written, in January 2027, the stricter limits have not yet begun. We found no measurement of how much forecasts have changed in the meantime.
* How much one small value can change a forecast is the subject of [[butterfly-effect|the butterfly effect]]. There is also a method that turns things around and uses the way rain weakens radio signals, [[rain-by-cellphone|measuring rain with cell towers]].
* The sun can shake satellite signals too. On [[tractor-aurora-2024|the night of the aurora]], tractors lost their way.
`,
  tail: 'Can a very small difference really change the weather?',
  src: [
    'American Institute of Physics (2019): NOAA Warns 5G Spectrum Interference Presents Major Threat to Weather Forecasts',
    'American Institute of Physics (2019): New Global 5G Standard Worries Meteorologists',
    'Physics World (2019): Debate rages over 5G impact on US weather forecasting',
  ],
  quotes: 'original',
  stamp: '86a2b98d68968666',
};
