export default {
  title: 'The day the hospital’s computers got heatstroke (2022)',
  hook: 'It was 40°C outside and 50.3°C in the server room. Doctors took out paper',
  lead: 'On the afternoon of July 19, 2022, the computers of two big London hospitals went down together. It was not a hack. London reached 40°C (104°F) that day, and the air conditioners that cooled the servers stopped one after another. For weeks the hospitals had to get by on paper. The system had been built so that if one site went down the other would hold it up. So why did both fall?',
  tags: ['Modern machines', 'Heat waves', 'Data centers', 'Hospitals', 'London'],
  place: 'Guy’s Hospital and St Thomas’ Hospital, London, UK',
  names: ['Guy’s Hospital', 'St Thomas’ Hospital', 'paper hospital'],
  alt: 'Two hands hosing water onto large cooling units on the roof of a brick city building under a hot golden sky, with a small rainbow in the spray',
  key: ['50.3', '°C'], keyLabel: 'Temperature in the Guy’s Hospital server room at 2:16 p.m. on July 19, 2022 (122.5°F)',
  facts: [['When', 'Tuesday, July 19, 2022'], ['Where', 'Two hospitals south of the River Thames in London'], ['Outside', '40°C (104°F) in London at about 1:20 p.m.'], ['Server room', 'Target 20°C, limit 40°C, actual 50.3°C (68, 104 and 122.5°F)'], ['What stopped', '371 hospital systems'], ['Emergency lifted', 'September 21'], ['Cost', '1.4 million pounds']],
  days: ['Server rooms at two London hospitals fail in the heat'],
  body: `
== Overview
On July 19, 2022, the United Kingdom passed 40°C (104°F) for the first time since weather records began. The 40.3°C (104.5°F) measured at Coningsby in Lincolnshire became the new record, and 46 stations beat the old one[^4]. That afternoon **Guy's Hospital** and **St Thomas' Hospital** in London lost both of their server rooms[^1].

The air conditioning stopped in the heat, the server rooms grew hot, and the power had to be cut to protect the machines. The 371 systems that showed medical records and test results went down. The next year the hospitals published a review with an hour-by-hour record, and it said that this could have been avoided[^1].

== The story
=== Two rooms that guarded each other
If a hospital's computers go off, there is big trouble. So this hospital group kept server rooms in two places, one at Guy's and one at St Thomas'. The idea was that if one of them burned or flooded, the other would take over[^1].

But the two hospitals are only about 3 km (2 miles) apart[^1]. For a fire or a leak, that is far enough. What about heat?

A heat wave does not pick out one building. On the same day, at the same hour, both rooms grew hot together.

=== Seventeen units in 40 minutes
The first alarm at Guy's sounded at 11:29 a.m. The server room was at 26°C (79°F). The normal target is 20°C (68°F). Toward midday the air conditioners began to shut themselves down. Over 40 minutes, starting at 12:50, **seventeen units** went off one after another[^1].

Why do they shut down just when it is hottest? An air conditioner is a machine that throws the heat of a room outside. If it is too hot outside, it cannot get rid of the heat, and it stops itself so as not to be damaged. [*It lets go, in effect, at the very moment it is needed most.]

Staff tried to cool the outdoor units by spraying them with water. At St Thomas' a hose connector gave trouble, and at Guy's time was lost looking for somewhere to draw water[^2][^3]. Outside it was 40°C.

=== Left on, it only gets hotter
Servers give off heat simply by being on. If they cannot be cooled, there is only one way. They have to be turned off.

At 1:34 p.m. staff at Guy's began to power them down in order. The room went on heating up all the same. At 2:10 it was 45°C (113°F), and at 2:16 **50.3°C (122.5°F)**. The limit the equipment was supposed to withstand was 40°C[^1].

At about 2:30 the hospital declared an emergency. At 3 p.m. word went around to work on paper. Running without computers like this is known in hospitals as a **paper hospital**[^1].

The temperature was back to normal at about 5:20 p.m. But disks kept failing until 10 at night[^1]. The room had cooled down, but it was not over.

=== A summer on paper
How does a hospital work when it cannot see its patients' records? Doctors treated people without their history, and patients had to tell their stories again from the beginning. Appointments were postponed and canceled. Prescribing by computer began to come back little by little from about July 28. Some heart, vascular and transplant care was taken over by another hospital in southeast London[^1].

Once a pancreas became available for transplant and the operation could not be done. Without records it was judged not to be safe. That patient received a transplant later[^1].

The hospital looked separately into the cases of two people who died during this period and concluded that the server failure was not the cause[^1].

The emergency was lowered a level on August 22 and not lifted until September 21. The heat had lasted half a day, and the recovery took two months.

== Timetable
@ 11:29 a.m. :: First alarm in the Guy's server room, 26°C
@ 12:18 p.m. :: The first air conditioner stops
@ 12:50 p.m. :: Seventeen units begin to shut down one after another over 40 minutes
@ 1:20 p.m. :: London reaches 40°C
@ 1:34 p.m. :: Guy's powers down its servers in order
@ 2:16 p.m. :: Guy's 50.3°C, St Thomas' 36.2°C
@ 3:00 p.m. :: Switch to paper
@ 5:20 p.m. :: Server room temperatures return to normal

These are the times of that day as given in the review[^1].

== Could it have been prevented?
Where the review touched a sore spot was not the weather but the paperwork. The worry that the server room at St Thomas' could get too hot was already on the hospital's list of risks. After some work was done the score was lowered, and in January 2020 the item was closed. It was not considered likely enough to report to senior management[^1].

The cooling equipment at Guy's had been installed in 2006. After it was pointed out that it was nearing the end of its life, a request to replace it went up in March 2022. Four months later the heat wave got there first[^1]. The heat had been forecast in advance, so the review saw this as **an accident that could have been prevented**.

|| What || Money ||
|| Request to replace the air conditioning || 195,000 pounds, later 360,000 pounds ||
|| Cost of the accident || 1.4 million pounds ||

Put the two side by side and you can see which was more expensive[^1][^2]. A scientist at the Met Office, the UK's weather service, said that according to climate models it is virtually impossible for the UK to reach 40°C in a climate without human influence[^2].

== Side notes
* On the same day in London, a data center of one of the world's big cloud companies also stopped. The explanation given was that several cooling systems, each meant to back up the others, had failed **at the same time**[^5]. The backups were in the same heat.
* The formal notice that the hospital had switched to paper went out at 5:45 p.m. That was hours after the servers stopped[^1].
* The new record at Coningsby was 1.6°C higher than the 38.7°C (101.7°F) set in 2019[^4]. Temperature records are often broken by just 0.1°C. For Korea's highest temperature see [[yangsan-hottest-day|the hottest day in Yangsan]].
* The human body is weak in the heat, and so are machines. When you read about [[summer-1994|the summer of 1994]], [[death-valley-1913|the record in Death Valley]] or [[el-azizia-1922|the 58°C that was erased]], try picturing what would stop working at that temperature. The numbers look different.
* There are other ways to get away from the heat of computers: [[underwater-servers|sink them in the sea]], or on a hot day [[bitcoin-heatwave-2023|switch them off altogether and get paid]].
`,
  tail: 'If this was the first time the UK passed 40°C, how hot was the hottest day in Korea?',
  src: [
    'Guy’s and St Thomas’ NHS Foundation Trust (2023): IT critical incident review',
    'DCD (2023): Outage at London hospitals cost NHS £1.4m when heatwave brought down two data centers',
    'openDemocracy (2023): Guy’s and St Thomas’ IT outage cost £1.4m and caused weeks of chaos',
    'Met Office (2022): Record high temperatures verified',
    'DCD (2022): London data center outage during heatwave caused by simultaneous failure of multiple, redundant cooling systems',
  ],
  stamp: '478f10237bd0055e',
};
