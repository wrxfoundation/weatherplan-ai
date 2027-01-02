export default {
  title: 'Weather ships and Enigma',
  hook: 'Small boats that reported the weather gave away a German cipher',
  lead: 'In May 1941 a fishing trawler was drifting in the North Atlantic. All it did was measure temperature and air pressure and send the figures by radio. Yet the Royal Navy sent warships to catch this one small boat. It carried no big guns and no treasure. What did the British really want?',
  tags: ['Sea', 'Espionage', 'Codes', 'World War II', 'Weather observation'],
  place: 'The sea northeast of Iceland, around Jan Mayen island',
  names: ['München', 'Lauenburg', 'Harry Hinsley', 'Short Weather Cipher'],
  alt: 'A rusty blue-green fishing boat making its way through drifting ice, with the outlines of large ships faint in the fog',
  key: ['2', 'ships'], keyLabel: 'Weather ships hunted for their cipher papers',
  facts: [['The München taken', 'May 7, 1941'], ['The Lauenburg taken', 'June 28, 1941'], ['Whose idea', 'Harry Hinsley of Bletchley Park, then twenty-two'], ['What was found', "The next month's Enigma settings and the Short Weather Cipher codebook"], ['Immediate result', 'German naval messages for June and July were read in time'], ['Later result', 'In late 1942, weather reports became the key to a new cipher']],
  days: ['The weather ship München is captured', 'The weather ship Lauenburg is captured'],
  body: `
== Overview
The **capture of the weather ships** was a pair of Royal Navy operations in 1941. The targets were the München and the Lauenburg, two German vessels that reported the weather from the North Atlantic. The aim was to seize the cipher settings they carried[^1][^2].

Bletchley Park, Britain's codebreaking center, could not solve the German navy's **Enigma** cipher machine quickly enough. With the papers from the two ships it read the naval messages of June and July 1941 in time, and convoys could be steered along routes that were clear of submarines[^2].

The link between weather and codes did not end there. In late 1942 it was again weather reports that gave the decisive clue to a new cipher used by German submarines[^2].

== The story
=== Solved, but too late
Enigma was a machine with turning wheels that swapped one letter for another. To read a message, the receiver needed the same machine set up in the same way. The navy chose three wheels out of eight, and the ways of choosing and ordering them alone came to 336[^2]. On top of that, the settings changed every day.

In early 1941, papers captured during a raid on Norway let the British solve some of the traffic for February and April. By the time they had finished, though, it was old news[^2]. The submarines had already moved to other waters. In March alone, 50 Allied ships were sunk[^3].

What they needed was not a flash of genius. They needed **next month's settings**. Where do you get those?

=== The boats a 22-year-old thought of
Harry Hinsley had been a university student when he was called to Bletchley Park. His job was to study the patterns of radio traffic, who was sending and when[^1].

He noticed that Germany was sending fishing boats into the sea north of Iceland to report the weather. To send secret reports they had to have an Enigma. And these were not warships. They were out there alone, for weeks at a time[^3].

Hinsley took the thought one step further. If such a boat were attacked without warning, the crew would throw the machine and this month's books into the sea. But would they have the presence of mind to dig out **next month's papers, locked away for safekeeping**[^3]?

=== May 7: just as he had pictured it
On the afternoon of May 7, 1941, a British destroyer raced at the München with its guns firing. Once the crew had left, a boarding party climbed on. This time an intelligence officer who had been told what to look for was with them[^3].

The Enigma and the books for May were already in the sea. The papers for June were still on board[^3]. So was the codebook used to shorten weather reports, known as the **Short Weather Cipher**[^2][^4].

Three days later the papers reached Bletchley. When June came, German naval messages were being read within hours[^3].

As June ran out, the codebreakers needed July. On June 28 the second ship, the Lauenburg, was taken[^1].

=== The second door that weather opened
On February 1, 1942, German submarines switched to a new Enigma with one more wheel. They changed the Short Weather Cipher too. Overnight, Bletchley went blind[^2].

On October 30 that year the submarine U-559 was sinking in the Mediterranean. Two British sailors, Anthony Fasson and Colin Grazier, went inside with sixteen-year-old Tommy Brown and brought out its books. Fasson and Grazier went down with the submarine and did not come back[^2].

One of those books was the new Short Weather Cipher. When the codebreakers studied it, they found that the submarines set up the machine the old way, **without using the new wheel, whenever they reported the weather**[^2]. A cipher that could not be broken in days of work had a gap in it, and the gap was the weather report.

On December 13, Bletchley gave the navy the positions of a dozen or so submarines in the Atlantic[^2].

== Why weather reports?
To break a cipher you need to be able to guess at least a little of the original message. Codebreakers called such a guess a crib. Weather reports were ideal for it.

* **They follow a fixed form.** Pressure, wind and temperature always come in the same order.
* **They appear twice.** Weather stations on land picked up the figures a submarine had sent and broadcast them again in a different cipher. Bletchley had been reading that weather cipher since February 1941. Lay the two messages side by side and the original text comes out[^2].
* **They cannot stop.** Germany could not see the weather to the west, so it had to have the submarines' reports[^2].

|| Date || What was taken || Result ||
|| May 7, 1941 || June settings, Short Weather Cipher || June messages read at once[^3][^4] ||
|| June 28, 1941 || The next settings || July messages read at once[^2] ||
|| October 30, 1942 || New Short Weather Cipher || The submarine cipher opened again[^2] ||

== Side notes
* It is hard to count exactly how many ships were saved by this codebreaking. One estimate is that in December 1942 and January 1943 alone it protected 500,000 to 750,000 tons of shipping[^2].
* Hinsley later became a professor at Cambridge and produced the official history of British intelligence in the war[^1].
* German weather data won by codebreaking also went onto weather maps. Before the Normandy landings, the Allies were looking at charts filled in with German observations too. [[d-day-forecast|The story of that forecast]] has the details.
* After losing ships, Germany moved its weather watching onto land. The secret stations in [[sledge-patrol-1943|Greenland]], [[schatzgraeber-1944|Franz Josef Land]] and [[weather-station-kurt-1943|Labrador]] came later. [*Observing from ships carried too great a risk of capture, so the German navy decided to set up more bases on land.][^5]
`,
  tail: 'Britain used weather reports to break a code. In the Pacific, the United States was short of weather itself. So it sent its navy not to sea but into a desert.',
  src: [
    'Bletchley Park: Sir Harry Hinsley, a short biography',
    'Ralph Erskine: How Hut 8 broke naval Enigma',
    'Thomas Sanger: The capture of the weather ship München',
    'Tony Sale, first curator of the Bletchley Park museum: The Breaking of German Naval Enigma',
    "Germany's marine weather service: The Arctic work of the German navy's weather stations, by Franz Nusser (in German)",
  ],
  stamp: '6a5b7c40a45ec0ad',
};
