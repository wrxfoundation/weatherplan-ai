export default {
  title: 'The computers sunk in the sea',
  hook: 'One-eighth the failures on land, and yet they never did it again',
  lead: 'Computers do not like heat, damp and dust. So some researchers came up with a strange answer. What if you put them where there is no weather at all? In the spring of 2018 a white tube holding 864 computers went down to the cold seabed off Scotland. What did people see when they opened it two years later?',
  tags: ['Modern machines', 'Sea', 'Data centers', 'Scotland', 'Heat'],
  place: 'Off the Orkney Islands, Scotland',
  names: ['underwater data center', 'computers sunk in the sea'],
  alt: 'A large white cylinder with barnacles and seaweed lying on the sandy seabed beneath a rocky island with wind turbines, with fish and a crab around it',
  key: ['36', 'm or so'], keyLabel: 'Depth of the sea where the tube of computers lay for two years (117 feet)',
  facts: [['When', 'From spring 2018 to summer 2020'], ['Where', 'Off the Orkney Islands, Scotland, about 36 m (117 ft) deep'], ['Size of the tube', '12.2 m (40 ft) long and about 2.8 m (9 ft) across'], ['Inside', '12 racks of computers and dry nitrogen'], ['Failures', 'One-eighth of those on land'], ['Afterward', 'In 2024 the company confirmed it no longer does this']],
  days: [],
  body: `
== Overview
A data center is a building that holds thousands of computers. Computers give off heat, and the building uses electricity and water to get rid of it. The hotter it is outside, the more work there is.

Researchers at one company tried putting computers **at the bottom of the sea**. In the spring of 2018 they sank a tube with 864 computers off the Orkney Islands in Scotland, and in the summer of 2020 they pulled it up[^1][^2]. There were one-eighth as many failures as on land[^1].

== The story
=== A place without weather
Why the sea, of all places?

At the bottom of the sea there is hardly any weather. Neither heat waves nor frost ever come. The water is always cold. If you draw in seawater to carry away the heat, in a way long used in submarines, you do not need large cooling machines[^1].

The other reason was distance. More than half the world's people live within 200 km (120 miles) of the sea. Put computers in the water off a city and videos and games would arrive faster[^1].

In 2015 a small tube was tested in the Pacific for 105 days[^1]. It came back in one piece. So a bigger one was built.

=== The tube filled with nitrogen
It was 12.2 m (40 ft) long and 2.8 m (9 ft) across. Computers were slotted into twelve racks, and the lid was locked. The air was taken out and **dry nitrogen** put in[^1][^2]. [*Oxygen and moisture make metal rust, but nitrogen is well behaved.]

Then it went to sea. The waters off Orkney have strong currents. One of the reasons for choosing the place was that all the electricity on the islands comes from sources such as wind and sun[^1].

Once the tube touched the bottom, no one could lay a hand on it. If something broke, it stayed broken. That was part of the test too.

=== Sea anemones the size of melons
Two summers later a ship hauled the tube up. What had been white was thinly covered with algae and barnacles. In sheltered corners of the base sea anemones had grown. The big ones were said to be **the size of a melon**[^1].

It was washed and dried, and before the lid was opened, samples of the air inside were drawn off and examined. Then the computers were taken out one by one.

Only a handful had failed. By the numbers that came out later, it was 6 of 855 in the sea, and 8 of the 135 left on land for comparison[^3].

#bars Share of computers that failed over about two years[^3] | %
# Under the sea | 0.7 | (6 of 855)
# On land | 5.9 | (8 of 135)

=== Because there were no people
Why did the sea do better? The researchers guessed at two things. Nitrogen corrodes things less than oxygen does. And at the bottom of the sea **there are no people**[^1].

People go in and out of a computer room on land. They replace a broken machine and touch the one beside it, they bump into things, and each time the door opens the temperature shifts. For a computer, perhaps, the worst weather was us.

So did everything move into the sea? No. In 2024 the executive in charge of the company's data centers put it briefly. The team had tried it and it had worked, but the company was not building data centers under the sea anywhere in the world[^3]. The reasons were not explained at length. The executive said only that what was learned would be used elsewhere.

== The story of the tube, year by year
@ 2013 :: Research on putting computers under the sea begins
@ 2015 :: A small tube is tested in the Pacific for 105 days
@ Spring 2018 :: 864 computers are sunk about 36 m (117 ft) deep off Orkney
@ Summer 2020 :: The tube is pulled up and opened
@ 2024 :: The company confirms that it is building no more

The number of computers differs a little by source. The article on the sinking says 864[^2], and the one that counted failures used 855 as its base[^3].

== Side notes
* Did the sea get warmer? The company said the water coming out was **a fraction of a degree** warmer than its surroundings, and that a few meters away no difference could be measured[^2]. That is for a single tube.
* The computers were not idle while they were in the sea. In 2020 they helped with calculations on the proteins of the virus that caused the pandemic[^2].
* There was also a day when computer rooms on land collapsed in the heat. What happened at hospitals in London in 2022 is in [[hospital-servers-2022|the day the hospital's computers got heatstroke]].
* The person who led the research also imagined placing tubes beside offshore wind turbines[^1]. Even on days of light wind, they said, there would be enough to run the computers.
* At the bottom of the sea there are no [[heatwave|heat waves]] and no [[tornado|tornadoes]], but there are salt and barnacles. Thanks to the fast current, the barnacles grew only in a thin layer[^1].
* Making computers takes water too. What happened on an island in a drought is in [[taiwan-chip-drought-2021|the water shared by chips and rice]].
`,
  tail: 'How do the computer rooms left on land get through a heat wave?',
  src: [
    'Announcement by the company that did the research (2020): on underwater data centers being reliable and practical',
    'The Register (2020): on 864 servers coming up from the depths',
    'Tom’s Hardware (2024): on the company shelving its underwater data center',
  ],
  stamp: '4dc83fa78c8e4688',
};
