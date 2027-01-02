// 갈래: 글마다 한 곳. 큰 갈래 열둘과 그 아래 하위 소재로 나눈다. 「이 이야기의 가운데가 무엇인가」로 정한다.
// - 나라 · 지역 · 시대 · 분위기(장르) · 날씨 소재(subs.mjs)로는 나누지 않는다. 그쪽은 저마다 따로 고를 수 있다.
// - 작품을 다룬 글은 작품으로, 재판까지 간 일은 사건으로, 사람이 숨진 큰 재해는 재난으로, 까닭을 풀어 주는 글은 하늘의 원리로 둔다.
// - 새 글은 문서에 topic:'life.wear' 처럼 적거나 아래 표(AT)에 slug 를 더한다. 둘 다 없으면 태그로 어림하고, 빌드가 「살필 것」으로 알려 준다.
// - 글 파일의 cat 은 점검(check.mjs)과 기상 · 실외 · 실내 나눔(space.mjs)에 그대로 쓰인다.
export const TOPICS={
 sky:{n:'하늘의 원리',i:'storm',t:'비와 바람과 무지개가 생기는 까닭',s:{rain:'비와 눈, 얼음',cloud:'구름과 안개',wind:'바람과 기압',storm:'태풍과 토네이도',bolt:'번개와 우박',light:'하늘빛과 신기루',sea:'바다와 해류',clim:'더위와 추위, 기후',dust:'공기와 먼지',space:'지구 밖의 날씨'}},
 disaster:{n:'재난',i:'warn',t:'하늘이 바꿔 놓은 하루',s:{storm:'태풍과 허리케인',flood:'홍수와 해일',heat:'폭염과 가뭄, 산불',cold:'한파와 눈사태',twist:'토네이도와 우박',dust:'화산과 먼지, 메뚜기 떼',crash:'배와 비행기, 도시의 사고'}},
 forecast:{n:'관측과 예보',i:'gauge',t:'재고, 맞히고, 틀리고, 바꾸려 한 사람들',s:{tools:'날씨를 재는 기구와 눈금',birth:'예보와 경보가 생긴 이야기',people:'예보관과 기상청',wrong:'빗나간 예보, 별난 예보',control:'비를 만들려던 사람들',record:'세계와 한국의 기록'}},
 history:{n:'역사와 전쟁',i:'glass',t:'날씨가 방향을 바꾼 날들',s:{old:'고대와 중세의 전쟁',mid:'1500~1900년의 전쟁',ww:'두 번의 세계대전',cold:'6·25와 냉전, 그 뒤',spy:'첩보와 비밀 작전',joseon:'조선의 하늘',age:'나라와 삶을 바꾼 날씨'}},
 adventure:{n:'모험과 사람들',i:'boat',t:'버티고, 건너고, 서로를 찾아낸 사람들',s:{polar:'남극과 북극',sea:'바다에서 표류하다',land:'산과 사막에서 버티다',air:'하늘을 날다',rescue:'구조와 도움',love:'날씨가 이어 준 사람들'}},
 case:{n:'사건과 소동',i:'loupe',t:'법정과 신문을 떠들썩하게 한 날씨',s:{court:'날씨가 오른 재판',crime:'날씨를 이용한 범죄',unsolved:'풀리지 않은 수수께끼',debunk:'괴담의 정체',fuss:'뜻밖의 소동'}},
 works:{n:'작품 속 날씨',i:'film',t:'화면과 책과 노래가 그린 하늘',s:{drama:'드라마',film:'영화',novel:'소설',poem:'시와 희곡',song:'노래',game:'게임',art:'그림과 음악'}},
 myth:{n:'신화와 풍습',i:'sun0',t:'하늘에 빌고, 하늘을 이야기로 만든 법',s:{bible:'성경 속 날씨',legend:'신화와 전설',rite:'기우제와 절기',fest:'축제와 내기'}},
 life:{n:'생활 속 날씨',i:'bowl',t:'먹고 입고 자고 노는 하루',s:{food:'음식',home:'집',wear:'옷과 패션',indoor:'실내 공기',words:'날씨 말과 속담',belief:'정말일까',mind:'몸과 마음',sport:'스포츠'}},
 nature:{n:'동물과 식물',i:'tree',t:'날씨를 읽고 견디는 생명들',s:{beast:'짐승과 물에 사는 동물',bird:'새',bug:'벌레',plant:'나무와 꽃'}},
 work:{n:'발명과 산업',i:'bulb',t:'날씨가 만든 물건과 돈의 흐름',s:{invent:'날씨가 낳은 발명',find:'과학의 발견',trade:'산업과 돈'}},
 future:{n:'미래와 상상',i:'clock',t:'아직 오지 않은 하늘',s:{next:'앞으로의 날씨',whatif:'만약에 날씨'}}};
// 글이 아닌 쪽이 놓이는 갈래: 첫 화면 PLAYS 와 LIFE 의 첫 칸 이름을 적는다. 여기에 없는 쪽은 「해 보기」와 「찾아보기」 줄에만 나온다
export const PAGEAT={lab:'sky',learn:'sky',planet:'sky',future2100:'future',butterfly:'sky',bodies:'nature',detective:'case',fakes:'case',museum:'history',almanac2026:'history',elevator:'sky',worlds:'sky',sim:'disaster',tybirth:'disaster',forecaster:'forecast',orbit:'forecast',instruments:'forecast',live:'forecast',thatday:'history',trial:'case',debate:'case',winds:'sky',lineage:'forecast',words:'life',proverbs:'life',quotes:'life',indoor:'life',laws:'work',industry:'work',money:'work',companies:'work',game:'work',arcade:'works',where:'case'};
const AT={
'sky.rain':`atmospheric-river baikal-ice-zen brinicle dooagh-beach-2017 freezing-rain frost-quake hair-ice ice-spikes iceberg-a23a jangma lake-effect-snow raindrop-shape rime
  snow-crystals snow-roller`,
'sky.cloud':`asperitas contrails fallstreak-hole fog lenticular-clouds morning-glory-cloud noctilucent-clouds ten-clouds`,
'sky.wind':`air-pressure bomb-cyclone coriolis foehn heat-burst horse-latitudes jet-stream monsoon sailing-stones walker-circulation yangganjipung`,
'sky.storm':`derecho dust-devil fire-tornado fujiwhara philippine-typhoon-names tornado typhoon typhoon-eye typhoon-names typhoon-wind-minutes waterspout`,
'sky.bolt':`ball-lightning catatumbo green-sky hail megaflash sprites st-elmos-fire supercell thunder thundersnow`,
'sky.light':`aurora blue-sky brocken-spectre fata-morgana green-flash ice-halo rainbow will-o-wisp`,
'sky.sea':`draupner-wave-1995 el-nino gulf-stream la-nina milky-sea ocean-currents rip-current sea-level-rise`,
'sky.clim':`arctic-oscillation climate-change cold-wave eiffel-summer greenhouse-effect heat-dome heatwave humidity koppen korea-century-warming polar-vortex samhan-saon
  sudden-stratospheric-warming urban-heat-island wet-bulb`,
'sky.dust':`acid-rain bodele-dust darwin-dust-1832 fine-dust haboob hwangsa jambi-red-sky-2019 ophelia-red-sun-2017 petrichor singing-sand`,
'sky.space':`diamond-rain exoplanet-glass-rain great-red-spot mars-blue-sunset pluto-heart quebec-blackout-1989 satellite-drag-2022 saturn-hexagon titan-methane-rain tunguska-1908
  venus-acid-rain`,
'disaster.storm':`apia-1889 bhola-1970 columbus-hurricane-1502 cyclone-tracy-1974 freddy-2023 galveston-1900 great-hurricane-1780 great-storm-1703 haiyan-2013 hurricane-catarina-2004
  isewan-1959 katrina-2005 mahina-1899 mitch-1998 okeechobee-1928 storm-surge treasure-fleet-1715 typhoon-hinnamnor-2022 typhoon-maemi-2003 typhoon-sarah-1959`,
'disaster.flood':`banqiao-1975 boryeong-wave-2008 cheonggyecheon-1760 derna-2023 flood great-flood-1925 jirisan-1998 mozambique-2000 north-sea-flood-1953 osong-2023 peru-1925
  rusa-gangneung-870mm sancheong-rain-2025 seoul-rain-2022 tsunami`,
'disaster.heat':`black-saturday-2009 cape-town-2018 drought east-coast-wildfire europe-heatwave-2003 heatwave-2018 summer-1994 wildfire yeongnam-wildfire-2025`,
'disaster.cold':`avalanche blizzard-1888 dzud great-frost-1709 hakkoda-1902 ice-storm-1998`,
'disaster.twist':`codell-tornado guadalajara-hail-2019 manikganj-tornado-1989 moradabad-hail-1888 tri-state-tornado-1925 villa-carlos-paz-hail-2018`,
'disaster.dust':`black-sunday-1935 great-smog-1952 harmattan-meningitis krakatoa-1883 laki-1783 locust-cyclone-2018 locust-plague-1874 year-536 year-without-summer`,
'disaster.crash':`echterdingen-1908 edmund-fitzgerald-1975 erebus-1979 nyc-blackout-1977 stardust-1947 tay-bridge-1879 titanic-1912`,
'forecast.tools':`barometer beaufort-scale celsius-1742 cheugugi discomfort-index-1959 gps-radio-occultation hair-hygrometer hurricane-hunters-1943 nilometer paris-thermometer-2026
  punggidae radiosonde rain-by-cellphone seoul-observatory-1907 stevenson-screen sunshine-recorder tempest-prognosticator tiros-1 uv-index-1992 wbgt-globe weather-radar
  wind-chill`,
'forecast.birth':`ahmedabad-heat-plan ai-forecast apollo-11-forecast-1969 balaklava-storm-1854 bergen-fronts botswana-malaria butterfly-effect cash-before-flood-2020 cleveland-abbe
  eniac-1950 fitzroy forecast-words hongkong-signals rain-probability richardson-1922 sakura-forecast tinker-tornado-1948 vigilance-map-2001 wmo-1950`,
'forecast.people':`anna-mani benito-vines berlin-name-a-low clement-wragge first-tv-forecaster-1954 fuji-winter-1895 fujita hendrickson-observer hiroshima-observatory-1945 iwasaki-ishigaki
  june-bacon-bercey kim-dongwan lee-wonchul manila-observatory nz-two-weather-services shipping-forecast washington-1799 weather-magnets-1975 weather-phone
  weather-presenters-compare weather-services-compare weathercast-seal-1957 wilson-bentley yohoshi-exam`,
'forecast.wrong':`all-caps-2016 barbecue-summer-2009 bom-name-2022 boogg-zurich groundhog-day hungary-fireworks-2022 juno-apology-2015 kma-sports-day llandudno-goats met-office-sued-2017
  michael-fish-1987 muotathal-prophets murphy-winter-1838 phil-indictment-2013 weather-exile-2020 wetterfrosch wiarton-willie-1999`,
'forecast.control':`baigorri-1939 beijing-snow-2009 cloud-seeding-1946 dubai-rain-2024 dyrenforth-1891 hail-cannon hatfield-1916 melbourne-rain-wizard-1891 moscow-cement-2008
  nyc-rainmaker-1950 pennsylvania-cloud-war reich-cloudbuster-1953 sykes-belmont-1930 tex-thornton-1935`,
'forecast.record':`atacama childrens-day death-valley-1913 el-azizia-1922 hourly-rain-record kyoto-cherry-record marble-bar-1923 mawsynram mount-washington-1934 oymyakon reunion-rain
  snag-1947 snowflake-1887 spearfish-1943 typhoon-tip-1979 vivian-hailstone-2010 vostok-1983 yangpyeong-coldest-day yangsan-hottest-day`,
'history.old':`agincourt-1415 artemision-storm-480bc black-monday-1360 caesar-britain-55bc crecy-1346 frigidus-394 gwiju-wind-1019 hattin-1187 kamikaze kunyang-storm-23
  mongol-hungary-1242 peipus-ice-1242 rain-miracle-172 red-cliffs-wind salamis-480bc teutoburg-rain-9 towton-snow-1461 trasimene-fog-217bc`,
'history.mid':`algiers-storm-1541 armfeldt-march-1719 austerlitz-fog-1805 bantry-bay-1796 belts-1658 byeongja-frozen-river-1636 cavalry-fleet-1795 chantilly-storm-1862
  culloden-sleet-1746 eylau-snow-1807 fredericksburg-aurora-1862 kabul-retreat-1842 long-island-fog-1776 lutzen-fog-1632 mud-march-1863 nanjung-ilgi-weather napoleon-1812
  narva-snow-1700 okehazama-hail-1560 paris-balloon-norway-1870 plassey-1757 protestant-wind-1688 quiberon-bay-1759 spanish-armada-1588 spion-kop-mist-1900
  trafalgar-storm-1805 trenton-storm-1776 valmy-rain-1792 vienna-rain-1529 washington-tornado-1814 yorktown-storm-1781`,
'history.ww':`attu-fog-1943 cassino-rain-1944 channel-dash-1942 christmas-truce-1914 coral-sea-front-1942 d-day-forecast dunkirk-1940 eagle-day-cloud-1940 fido-fog-1943
  gallipoli-storm-1915 kiska-fog-1943 kokura-1945 ladoga-ice-road-1941 loos-wind-1915 moscow-mud-1941 nuremberg-moon-1944 passchendaele-rain-1917 silent-raid-1917
  trinity-rain-1945 tsushima-swell-1905 typhoon-cobra-1944 typhoon-louise-1945 weather-censorship-1942 white-friday-1916`,
'history.cold':`berlin-airlift-fog-1948 castle-bravo-wind-1954 chosin-cold-1950 eagle-claw-dust-1980 fortuna-glacier-1982 iraq-sandstorm-2003 khe-sanh-fog-1968 long-tan-rain-1966
  maultsby-aurora-1962 norway-rocket-1995 operation-popeye osan-rain-1950 petrov-1983 siachen-snow-1984 solar-storm-1972 typhoon-kezia-1950`,
'history.spy':`chinese-balloon-2023 fugo-sand-1944 genetrix-1956 haudegen-1945 operation-outward-1940 saco-gobi-weather schatzgraeber-1944 secret-weather-satellite sledge-patrol-1943
  u2-weather-cover-1960 vemork-storm-1943 weather-ship-enigma-1941 weather-station-kurt-1943 winds-code-1941`,
'history.joseon':`blood-rain-joseon comet-1668 dust-rain-1478 eclipse-1422 egg-stone-1495 gangwon-1609 guest-star-1592 gwansanggam gyeongsin-famine hamgyeong-ash-1702 ink-rain-1419
  jeju-dragons-1440 jinju-meteorite-1492 joseon-aurora joseon-sunspots kepler-1604-joseon kim-mandeok-1795 lexell-1770-joseon nova-1437 pozoe sky-cry-joseon star-rain-1533
  tree-ice-joseon two-suns-1637 venus-daylight-joseon winter-thunder-joseon`,
'history.age':`eglinton-tournament-1839 genghis-rain green-sahara greenland-norse hunger-stones ice-palace-1740 maya-drought otzi-1991 roopkund stuttgart-wind-path thames-frost-fair
  viking-sunstone zakhiku-2022`,
'adventure.polar':`ada-blackjack-1921 airship-italia-1928 andree-balloon-1897 belgica-1898 byrd-1934 cape-crozier-1911 chelyuskin-1934 courtauld-1931 fram-1893 hansa-floe-1869
  inexpressible-island-1912 james-caird-1916 mawson-blizzard nordenskjold-1903 north-pole-1-1937 novaya-zemlya-1597 parry-1827 polaris-floe-1872 rogozov-1961
  ross-victory-1833 scott-1912 shokalskiy-2013 snow-cruiser-1939 third-man-factor wegener-1930`,
'adventure.sea':`alvarenga-2012 ata-castaways-1965 bligh-boat-1789 bullimore-1997 callahan-1982 choe-bu-1488 ederle-1926 fridthorsson-1984 hamel-1653 john-manjiro-1841 kon-tiki-1947
  mun-sundeuk poon-lim-1942 rose-noelle-1989 slocum-1896 sydney-hobart-1998 tami-oldham-1983`,
'adventure.land':`andes-1972 bagenholm-1999 denali-1967 everest-1953 everest-1977 guillaumet-1930 hugh-herr-1982 k2-1953 katahdin-1939 klaben-1963 koepcke-1971 leon-crane-1943
  nanga-parbat-1953 ogre-1977 prosperi-1994 sturt-1845 tham-luang-2018`,
'adventure.air':`alcock-brown-1919 apollo-12-lightning-1969 balloon-world-1999 bermuda-sky-queen-1947 blanchard-1785 bleriot-1909 gonesse-balloon-1783 lawnchair-larry-1982 matt-suter-2006
  rankin-thunderstorm-1959 south-pole-rescue-1999 taca-110-1988 uiver-albury-1934 wisnierska-2007 wright-1903`,
'adventure.rescue':`abbie-burgess-1856 armistice-day-pilot-1940 birmingham-surgeon-2014 buffalo-christmas-2022 buffalo-withey-2022 candy-bomber-1948 chennai-yunus-2015 ertugrul-1890
  evegroen-1953 florence-1966 grace-darling-1838 heungnam-1950 i95-bread-2022 kate-shelley-1881 kerala-fishermen-2018 louisa-lifeboat-1899 maizuru-bus-2004 midgett-1899
  muroto-1934 nome-serum-1925 pea-island-1896 pendleton-1952 pete-goss-1996 siruseom-1972 ss-ethie-1919 truxtun-1942`,
'adventure.love':`anna-charlier-1897 anne-frank-tree-2010 barasoain-wedding-2025 bottle-letter-1955 constable-clouds-1821 goethe-howard-1820 kamkwamba-windmill kyoto-cherry
  ladakh-ice-stupa laura-buxton-balloon-2001 payeng-forest queen-salote-1953 santa-balloon-2018 tornado-photos-2011`,
'case.court':`borden-1892 boston-massacre-1770 buffalo-creek-1972 buffalo-river-1959 cloud-ownership-1958 enterprise-1835 expressway-snow-2004 flight-191-1985 georges-bank-1980
  great-fire-1666 howgate-1881 ice-minus-1987 johnstown-1889 kiribati-refugee knickerbocker-1922 korea-climate-case-2024 levee-1993 lincoln-almanac-1858 mignonette-1884
  montroc-1999 north-berwick-1590 rainwater-jail-2012 salem-1692 scopes-1925 sue-god-2007 swiss-grandmothers-2024 tj-hooper-1928 umyeonsan-2011 vardo-1621
  vincent-lake-erie-1905 vissery-lightning-rod william-brown-1841 xynthia-2010 zong-1781`,
'case.crime':`alcatraz-1962 db-cooper-1971 glacier-theft-2012 iceberg-water-theft-2019 lightning-rod-men napoli-2007 north-pond-hermit rain-gauge-fraud tomato-hail-fraud
  water-heist-california whydah-1717 wind-theft`,
'case.unsolved':`angel-hair-1954 baychimo-1931 bloop-1997 cambyses-army carroll-deering-1921 devils-footprints-1855 dyatlov-1959 fairy-circles flannan-isles-1900 ghost-blimp-1942
  hessdalen-lights hindenburg-1937 joyita-1955 mallory-1924 mary-celeste-1872 megacryometeor-2000 miryang-ice-valley mpemba naga-fireballs roanoke-drought siberian-craters
  skyquakes swamp-gas-1966 waratah-1909 washington-ufo-1952`,
'case.debunk':`angels-glow-1862 berezovka-mammoth bermuda-triangle blue-sun-1950 crop-circles dark-day-1780 flying-dutchman haarp hampton-court-ghost haunted-house-1921 infrasound-ghost
  kerala-red-rain lake-monster-mirage memnon min-min-light norfolk-cloud-1915 norway-spiral-2009 nuremberg-1561 paulding-light roswell-balloon-1947 star-jelly
  sweating-stele windshield-pitting-1954 yellow-rain-1981`,
'case.fuss':`balloonfest-1986 battle-of-los-angeles-1942 big-ben-1962 bilandic-1979 boston-snow-pile-2015 cairo-snow-2013 drought-minister-1976 eclipse-grid-2015 emu-war-1932
  fish-rain flood-aid-1984 flying-poo-bern-2008 fog-channel-headline glass-bridge-2021 golden-gate-hum-2020 grant-canaries-1873 halley-comet-1910 hongkong-frost-2016
  kentucky-meat-shower-1876 lawnmower-tornado-2017 le-gentil-1769 li-force-field melting-car-2013 moon-balloon-fuzhou-2016 niagara-stopped-1848 nyda-snowballs-2016
  peryton-microwave-2015 pig-battersea-1976 politician-1941 roy-sullivan rubber-duck-taiwan-2013 rubber-ducks-1992 salt-lake-river-1983 severance-snowball-2018
  shoot-hurricane-irma-2017 skylab-esperance-1979 snowball-battle-1864 snowman-fatwa-2015 snowzilla-anchorage-2008 straw-hat-1922 syracuse-snow-ban-1992 taipei-mailbox-2015
  tan-hill-inn-2021 tornado-plucked-chicken toronto-army-snow-1999 tumbleweed-2019 venice-council-2019`,
'works.drama':`bastogne-fog-1944 baywatch-rip-current blue-moment-2024 call-midwife-1963 chernobyl-wind-rain crash-landing-paraglider crown-aberfan-rain eternauta-snow first-snow
  fortitude-thaw goblin-mood-rain high-water-1997 jeju-wind-wall kingdom-cold-switch kma-people-hail koto-yonaguni-wind last-of-us-heat mash-finale-fire
  masters-air-frostbite memorial-heat-2005 night-country-polar okaeri-mone-forecast oshin-frozen-river pachinko-1923-wind pacific-gloucester-rain samdalri-forecaster
  sandglass-jeongdongjin seondeok-eclipse shogun-storm-1600 the-terror-sea-ice three-body-chaotic-era trapped-avalanche westeros-long-winter wihwado-rain-1388
  winter-sonata-snow`,
'works.film':`apocalypse-now-typhoon-olga back-to-the-future-lightning blade-runner-rain casablanca-fog cool-runnings-chinook daehongsu-2025 day-after-tomorrow fargo-no-snow
  frozen-snow harbin-frozen-river interstellar-dust lawrence-mirage lost-bus-wind-2018 love-letter-otaru mad-max-sandstorm odyssey-winds parasite-rain perfect-storm-1991
  project-hail-mary-sun rashomon-rain revenant-chinook rush-fuji-1976 shawshank-thunder singin-in-the-rain snowpiercer-cw7 sound-of-music-rain truman-show-rain twister-1996
  twisters-2024 weathering-with-you zhivago-fake-snow`,
'works.novel':`budori-cold-summer christmas-carol-snow conrad-typhoon do-not-part-snow dracula-whitby-1885 dune-arrakis flaming-mountain-turpan genji-nowaki-typhoon
  grapes-of-wrath-flood hyoten-asahikawa-cold little-prince-sahara-1935 long-winter-1880 martian-storm moby-dick-compass mujin-fog namhansanseong-cold-1636 nellie-bly-1890
  orbital-typhoon oz-tornado sasameyuki-flood-1938 smilla-snow-words snow-country sonagi storm-maria-1941 to-build-a-fire twain-no-weather unsu-joeun-nal waterloo-rain
  wuthering-heights yun-heunggil-jangma`,
'works.poem':`ancient-mariner aristophanes-clouds bai-juyi-charcoal basho-milky-way bronze-horseman-1824 cheoyong-fog cherry-orchard-frost dou-e-snow du-fu-night-rain
  eobusasisa-bogildo eurydice-1878 frost-snowy-evening georgics-dim-sun heavy-snow-warning-poem hesperus-1839 hwang-jini-long-night iphigenia-aulis-wind jeong-jiyong-window
  keats-to-autumn king-lear-thunder liu-zongyuan-river-snow long-days-journey-fog midsummer-night-rain my-country-mackellar ode-to-the-west-wind riders-to-the-sea
  sam-mcgee-cold simcheong-indangsu tempest-1609 verlaine-1944 wangsimni-rain yun-dongju-snow-map`,
'works.song':`africa-toto aguas-de-marco amazing-grace andong-station-first-snow backwater-blues both-sides-now california-dreamin cherry-blossom-ending dokdo-song dusty-old-dust
  geumsun-hungnam hard-rain here-comes-the-sun honam-line-rain-1956 jangchungdan-fog jingle-bells let-it-snow morning-dew-song mr-blue-sky never-rains-california
  october-fine-day over-the-rainbow purple-rain-2007 rainy-day-songs rudolph-fog silent-night teru-teru-bozu umbrella-2007 white-christmas wild-gilbert wimbledon-rain-1996`,
'works.game':`animal-crossing-south boktai-sunlight civ6-sea-level coaster-umbrella-price enduro-1983 flight-sim-laura-2020 frostpunk-storm gorilla-bas-wind gran-turismo-rain
  horizon-clouds long-dark-aurora mario-cloud-bush oregon-trail-weather pokemon-go-weather pubg-fog-quitters rain-world-seoul silent-hill-fog simcity-hugo-1989
  stardew-green-rain timefall-rain tsushima-guiding-wind warcraft-first-rain-2006 zelda-metal-lightning`,
'works.art':`inwangjesaekdo monet-london-fog monet-vetheuil-1880 raining-poetry scream-sky sehando-1844 stradivari-cold vadersolstavlan-1535 van-gogh-mistral wolhajeongin-eclipse`,
'myth.bible':`bethlehem-december crucifixion-darkness deborah-kishon early-latter-rain ecclesiastes-water-cycle egypt-darkness egypt-hail egypt-locust-wind elijah-little-cloud
  ezekiel-storm-cloud galilee-ice galilee-storm gideon-dew harvest-thunder jerusalem-snow-lion jonah-storm-east-wind joseph-seven-years joshua-long-day manna-dew noah-flood
  paul-euroclydon quail-wind red-sea-wind sodom-fire-rain`,
'myth.legend':`big-grey-man cheonggaeguri chilseok fox-wedding frozen-words gray-man-pawleys halcyon-days kamaitachi magonia-815 sondol-wind st-swithin summer-ghost-stories
  suwa-omiwatari thunderstones wild-hunt yuki-onna`,
'myth.rite':`cat-parade-rain crescent-moon-cloud dongji-patjuk frog-divorce-2019 giuje hajj-heat rain-shaman-2022 singugan tlaloc-1964 yeongdeung-halmang`,
'myth.fest':`burning-man-mud-2023 calcutta-rain-gambling elfstedentocht estonia-ice-road henley-on-todd-1993 nenana-ice-classic rjukan-mirror taiwan-typhoon-day white-christmas-bet
  worm-charming`,
'life.food':`angels-share applejack-freeze beaune-harvest bleeding-polenta-1819 champagne-cold chuno coolgardie-safe-1890s faroe-wind-mutton fleur-de-sel frost-sweet-spinach
  frozen-food-labrador gimjang-forecast gotgam-2015 gwamegi hsinchu-rice-noodle hwangtae ice-wine kanten-ice lambic-coolship madeira-voyage maple-sap mitti-attar miwa-somen
  monsoon-malabar nikko-natural-ice nolen-gur parma-ham-wind pot-in-pot-1995 rain-and-jeon roquefort-fleurines sauternes-fog sherry-two-winds snow-carrot stockfish-lofoten
  turpan-raisin uva-tea-wind`,
'life.home':`bedouin-hair-tent bermuda-white-roof coober-pedy djenne-mud-mosque gassho-zukuri halley-on-skis hanok-eaves iceland-turf-house igloo janggyeong-panjeon matmata-pit-house
  mongol-ger neowa-jip okinawa-typhoon-house ondol permafrost-stilts punkah-tatty seokbinggo takada-gangi ulleung-udegi yazd-windcatcher`,
'life.wear':`aran-sweater bedouin-black-robe cool-biz-2005 dhaka-muslin dorongi-galmo first-clothes-lice galot gut-parka hansan-mosi inuit-parka snow-goggles umbrella-hanway
  aloha-shirt balaclava-knit bernie-mittens-2021 clo-1941 facekini-qingdao fan-jacket fishtail-parka-1951 flatiron-wind-1902 higasa-danshi jfk-hat-1961 koromogae leheriya long-padding-2017 namaksin panama-hat rainy-daisies-1896 seersucker spine-pad suntan-1928 trench-coat wellington-boots white-after-labor-day`,
'life.indoor':`biosphere-2 briquette-gas cleanroom-1960 condensation-mold garfield-cooler-1881 guangzhou-restaurant-2020 hanjeungso heat-shock-bath humidifier-disinfectant-2011
  hypocaust incubator-babies lascaux-cave-air legionnaires-1976 mammoth-cave-1842 manod-quarry-1941 mine-canary office-thermostat-2015 passive-house-1991 pettenkofer-air
  radon-house-1984 reid-parliament-air riley-guinea-pigs space-station-wind steam-radiator-1918 svalbard-seed-vault tube-heat vab-indoor-cloud wardian-case-1829
  winter-static`,
'life.words':`blizzard-word bolt-from-the-blue cats-and-dogs-rain cloud-nine dog-days fremantle-doctor general-winter haru-ichiban hawaiian-rain-names ice-saints inazuma-rice
  indian-summer khamsin korean-rain-words korean-snow-words korean-wind-words morning-fog-proverb mudeowi-word noongar-six-seasons scots-snow-421 snow-barley-blanket
  sonagi-word steal-my-thunder tower-of-winds typhoon-word ure-word`,
'life.belief':`car-rubber-tires cheoseo-mosquito cold-catch-cold cow-lying-rain daegu-banana earthquake-weather egg-on-sidewalk equinox-egg fan-death harrison-1841 head-heat
  hot-tea-heat lightning-mushrooms lightning-twice moon-rain overpass-tornado phone-lightning rain-bald rain-run-or-walk red-sky shout-avalanche shower-thunder sohan-daehan
  spring-sun-daughter st-bernard-brandy summer-sun-distance swallow-low thunder-milk tongue-on-pole too-cold-to-snow tornado-open-windows typhoon-window-tape`,
'life.mind':`arthritis-weather augustus-thunder beanball-heat blue-monday-2005 boiling-frog-weather california-happiness cloudy-campus-tour dancing-plague-1518 dasan-eight-ways
  dummy-thermostat heat-crime judge-temperature montesquieu-tongue negative-ion-boom pain-weather-uk-2019 phoenix-horn-1984 prairie-madness rain-voter-turnout
  rainy-day-memory sad-blue-retraction suneung-cold sunny-day-happiness taxi-rain thunderstorm-asthma-2016 tromso-winter weather-personality windowless-hotel-tips
  winter-depression-1984`,
'life.sport':`airdrie-stranraer-1963 astrodome-rainout-1976 beamon-1968 cleveland-midges-2007 daegwallyeong-marathon denver-humidor duckworth-lewis-1992 durban-mops-1995 flojo-1988
  fog-derby-1940 fog-game-1975 fog-keeper-1937 grey-cup-fog-1962 ice-bowl-1967 iditarod-snow-train-2016 incheon-shuttlecock-2014 innsbruck-1964 interlagos-2003
  kamaishi-2019 kanakuri-1912 marathon-temperature pawtucket-1981 philadelphia-santa-1968 sikazwe-2022 snow-farming snowplow-1982 st-louis-1904 stu-miller-1961
  sun-stopped-play-2019 timeless-test-1939 warsaw-roof-2012`,
'nature.beast':`alligator-snout-ice camel-siege-2009 capybara-yuzu-bath cayo-santiago-2017 cedar-island-cows-2019 churchill-bear-jail cow-vr-goggles-2019 cows-on-roof-2020
  falling-iguanas golf-course-sharks hurricane-shark-2022 lizard-leaf-blower mount-washington-cat octopus-parking-2016 reindeer-lightning-2016 reindeer-tunnel-2018
  sea-turtle-sand snow-monkey-onsen toads-on-python-2018 wood-frog-freeze yudo-cow-1997`,
'nature.bird':`albatross-wind balcony-chick-2018 beebe-blackbirds-2010 calgary-penguins-2017 drunk-birds-2018 emperor-penguin-huddle flamingo-492 flamingo-bathroom-1992 lake-natron
  pigeon-race-2021 radar-angels stork-malena warbler-tornado-2014`,
'nature.bug':`beijing-worm-rain-2023 cricket-thermometer fire-ant-rafts flying-ant-radar-2019 gippsland-spiders-2021 mayfly-radar-2014 monarch-butterfly namib-fog-beetle
  spider-ballooning woolly-bear zombie-ant-fungus`,
'nature.plant':`blood-falls desert-bloom frost-ice-sprinkler leaves-on-the-line pine-cone redwood-fog sugi-pollen watermelon-snow`,
'work.invent':`allahabad-ice-1775 basketball-1891 blyth-windmill-1887 cats-eye-1934 crosswalk-shade-2015 draisine-1817 earmuffs-1877 first-air-conditioner-1902 fog-net-chungungo
  foghorn-1859 fresnel-lens gorrie-ice-1851 indoor-mall-1956 joseon-greenhouse-1450s lifeboat-1789 mackintosh-1823 popsicle-1905 revolving-door-1888 snow-globe-1900
  snow-melting-pipe-1961 snowmaking-1950 snowmobile-1937 windshield-wiper-1903 yacouba-zai`,
'work.find':`becquerel-cloudy-1896 blagden-hot-room-1774 cloud-chamber-1911 cyanometer-1789 dust-mite-1964 franklin-kite-1752 glaisher-1862 jansky-static-1932 keeling-curve
  kilimanjaro-snow-1848 la-smog-1948 milankovitch ozone-hole penicillin-cold-1928 popov-storm-detector-1895 rickets-sunlight waves-across-pacific`,
'work.trade':`banana-cyclone-2006 big-die-up-1887 black-frost-1975 blackout-2011 cat-bond-jamaica challenger-1986 citicorp-1978 convertible-weather ever-given-2021
  eyjafjallajokull-2010 florida-freeze-1895 hoover-dam-cooling ice-king-tudor panama-canal-2023 phoenix-planes-2017 rubber-summer sunshine-stocks tacoma-narrows-1940
  texas-freeze-2021 thales-olive-press wrong-snow-1991`,
'future.next':`amoc-2057 apple-map-2070 arctic-ice-free caspian-2100 city-twin-2050 cloudless-1200ppm coffee-2050 day-length-2100 forecast-for-2050 glacier-extinction
  highland-cabbage-2090 korea-calendar-2100 lightning-2100 mild-days-2100 next-ice-age ozone-2060s pangea-ultima paris-50c sancheoneo-ice sleep-2099 spring-flowers-2090
  turbulence-2050 tuvalu-2100 typhoon-2100 venice-gate-2100 winter-olympics-2050`,
'future.whatif':`all-ice-melt atlantropa bennu-2182 bering-dam earth-backwards earth-sideways fresh-ocean korea-no-mountains no-aerosol no-amazon no-co2 no-hallasan no-himalaya
  no-lightning no-montreal-protocol no-moon no-mountains no-typhoon nuclear-winter one-face-earth one-year-no-rain sahara-solar trillion-trees white-roofs
  zero-emission-tomorrow`,
};
const IN={};for(const[k,l]of Object.entries(AT))for(const s of l.split(/\s+/))IN[s]=k;
const ok=k=>{const[a,b]=String(k||'').split('.');return!!TOPICS[a]?.s[b]};
// 표에 없는 글을 태그로 어림한다. 위에서부터 먼저 맞는 것
const GUESS=[['life.wear',/패션|옷/],['myth.bible',/성경/],['future.whatif',/만약에 날씨/],['future.next',/앞으로의 날씨/],['history.joseon',/조선의 이상한 하늘/],['life.indoor',/실내/],['life.home',/집과 옷/],['life.food',/음식|포도주|^술$|김장|곶감|커피/],['life.words',/날씨 말|속담/],['life.belief',/정말일까/],['life.mind',/심리/],['work.invent',/발명/],['work.trade',/산업/],['case.court',/재판/],['case.crime',/범죄/],['case.unsolved',/수수께끼/],['case.debunk',/괴담/],['history.spy',/첩보/],['history.ww',/세계대전/],['history.mid',/전쟁/],['adventure.sea',/표류|난파/],['adventure.polar',/남극|북극|극지/],['adventure.land',/생존|등산|조난/],['life.sport',/스포츠|축구|야구|올림픽|마라톤/],['adventure.love',/사랑/],['forecast.control',/인공강우/],['forecast.tools',/관측 기구/],['nature.bird',/^새$/],['nature.bug',/곤충|거미|나비/],['nature.beast',/동물/],['nature.plant',/식물|^꽃$/]];
const SKY={storm:'storm',twist:'storm',bolt:'bolt',rain:'rain',snow:'rain',cold:'clim',hot:'clim',wind:'wind',cloud:'cloud',light:'light',sea:'sea',dust:'dust',space:'space'},BAD={storm:'storm',rain:'flood',sea:'flood',hot:'heat',cold:'cold',snow:'cold',twist:'twist',bolt:'twist',dust:'dust'};
export function topicOf(d,{work='',sub=''}={}){
  if(ok(d.topic))return[d.topic,0];if(IN[d.slug])return[IN[d.slug],0];
  if(work&&TOPICS.works.s[work])return['works.'+work,0];
  for(const[k,re]of GUESS)if(d.tags.some(t=>re.test(t)))return[k,1];
  return[{phenomenon:'sky.'+(SKY[sub]||'clim'),disaster:'disaster.'+(BAD[sub]||'crash'),forecast:'forecast.people',record:'forecast.record',history:'history.age',culture:'myth.fest',people:'adventure.rescue'}[d.cat]||'case.fuss',1]}
// 예전 갈래 주소(docs?c=phenomenon)로 들어온 사람을 새 갈래로 보낸다
export const OLD={record:'forecast.record',phenomenon:'sky',people:'adventure',culture:'life',story:'case'};
