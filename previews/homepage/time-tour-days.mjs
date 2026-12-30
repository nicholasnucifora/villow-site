// The two Viewing history layouts have different day-card offsets and row counts.
// Each tuple gives the image height, first fully visible December day and its left edge.
export const days = [
  {date:8, label:'Tue, Dec 8', time:'13m', desktop:[543,12,172], phone:[591,9,85],
   detail:'Tidepool Journal 8m Canopy Workshop 3m Browsing Villow 1m. 12m · Worth it, 1m · Browsing Villow'},
  {date:9, label:'Wed, Dec 9', time:'43m', desktop:[647,12,172], phone:[695,9,85],
   detail:'Supper Club Studio 19m The Quiet Lab 8m Paper Kites 6m Saturday Sketches 4m Browsing Villow 2m Harbour Notes 1m. 21m · Worth it, 18m · Unrated, 2m · Browsing Villow'},
  {date:10, label:'Thu, Dec 10', time:'22m', desktop:[651,12,172], phone:[699,11,12],
   detail:'Fern &amp; Pot 20m Browsing Villow 1m Canopy Workshop 1m. 21m · Worth it, 1m · Browsing Villow'},
  {date:11, label:'Fri, Dec 11', time:'0m', desktop:[536,13,20], phone:[564,12,12],
   detail:'No time breakdown recorded for this day.'},
  {date:12, label:'Sat, Dec 12', time:'1h 1m', desktop:[703,14,20], phone:[751,13,12],
   detail:'City Rambles 35m Watch together 6m Quiet Pixels 5m The Long Trail 5m Paper Kites 4m Browsing Villow 3m Harbour Notes 1m. 41m · Worth it, 15m · Unrated, 3m · Browsing Villow'},
  {date:13, label:'Sun, Dec 13', time:'46m', desktop:[703,15,20], phone:[751,14,12],
   detail:'Tidepool Journal 20m Across the Ridge 10m Kitchen Table 8m Browsing Villow 4m Folding Chair 3m. 42m · Worth it, 4m · Browsing Villow'},
  {date:14, label:'Mon, Dec 14', time:'33m', desktop:[651,16,20], phone:[699,15,12],
   detail:'Curious Machines 22m City Rambles 7m Browsing Villow 3m. 30m · Worth it, 3m · Browsing Villow'},
  {date:15, label:'Tue, Dec 15', time:'22m', desktop:[651,17,20], phone:[699,16,12],
   detail:'Fern &amp; Pot 8m The Long Trail 8m Browsing Villow 3m Folding Chair 2m. 2m · Worth it, 8m · Not worth it, 8m · Unrated, 3m · Browsing Villow'},
  {date:16, label:'Wed, Dec 16', time:'11m', desktop:[543,18,20], phone:[591,17,12],
   detail:'Porch Sessions 4m River Post 4m Browsing Villow 2m. 4m · Worth it, 4m · Not worth it, 2m · Browsing Villow'},
  {date:17, label:'Thu, Dec 17', time:'38m', desktop:[595,19,20], phone:[643,18,12],
   detail:'Curious Machines 16m Wild Onion 11m Handmade at Home 7m Browsing Villow 2m. 35m · Worth it, 2m · Browsing Villow'},
  {date:18, label:'Fri, Dec 18', time:'40m', desktop:[703,20,20], phone:[751,19,12],
   detail:'Fern &amp; Pot 19m Kitchen Table 6m River Post 4m Browsing Villow 4m Other 3m Small Orbit Films 3m. 17m · Worth it, 19m · Not worth it, 4m · Browsing Villow'},
  {date:19, label:'Sat, Dec 19', time:'32m', desktop:[651,21,20], phone:[699,20,12],
   detail:'Watch together 15m Through the Pines 10m Browsing Villow 2m Canopy Workshop 2m After Rain 1m. 3m · Worth it, 10m · Not worth it, 15m · Unrated, 2m · Browsing Villow'},
  {date:20, label:'Yesterday', time:'30m', desktop:[755,21,20], phone:[803,21,12],
   detail:'The Long Trail 11m The Quiet Lab 11m Browsing Villow 3m Paper Kites 2m Saturday Sketches 1m. 27m · Unrated, 3m · Browsing Villow'},
  {date:21, label:'Today', time:'6m', desktop:[543,21,20], phone:[591,21,12],
   detail:'Crumb Kitchen 4m Browsing Villow 1m. 4m · Unrated, 1m · Browsing Villow'},
];

// Per guest date, the timeline at desktop and phone widths, then the
// Daily use rating strip. Bounds are [label, left, top, width, height]
// in the original captures. Video titles are deliberately omitted.
export const intervals = {
  8:[
    [["12m · Worth it",20,362,1034,28],["1m · Browsing Villow",1054,362,142,28],["56s browsing Villow",744,467,17,40],["45s browsing Villow",975,467,14,40],["8m watched · worth it",761,467,86,40],["8m watched · worth it",902,467,73,40],["3m watched · worth it",989,467,61,40]],
    [["12m · Worth it",12,394,370,28],["1m · Browsing Villow",382,394,51,28],["56s browsing Villow",289,519,5,40],["45s browsing Villow",363,519,4,40],["8m watched · worth it",295,519,27,40],["8m watched · worth it",339,519,23,40],["3m watched · worth it",367,519,20,40]],
    [["12m · Worth it",12,531,311,28],["1m · Browsing Villow",323,531,43,28]]
  ],
  9:[
    [["21m · Worth it",20,362,586,28],["18m · Unrated",606,362,510,28],["2m · Browsing Villow",1116,362,80,28],["50s browsing Villow",979,467,15,40],["19m watched · unrated",994,467,202,40],["34s browsing Villow",269,519,10,40],["9s browsing Villow",353,519,3,40],["19m watched · unrated",112,519,157,40],["4m watched · unrated",279,519,74,40],["8m watched · unrated",356,519,82,40],["8m watched · unrated",492,519,70,40],["50s browsing Villow",311,571,15,40],["34s browsing Villow",356,571,10,40],["1m watched · worth it",326,571,30,40],["6m watched · unrated",366,571,113,40]],
    [["21m · Worth it",12,394,210,28],["18m · Unrated",222,394,183,28],["2m · Browsing Villow",404,394,29,28],["50s browsing Villow",364,519,5,40],["19m watched · unrated",369,519,64,40],["34s browsing Villow",138,571,3,40],["9s browsing Villow",165,571,1,40],["19m watched · unrated",88,571,50,40],["4m watched · unrated",141,571,23,40],["8m watched · unrated",166,571,26,40],["8m watched · unrated",209,571,22,40],["50s browsing Villow",151,623,5,40],["34s browsing Villow",166,623,3,40],["1m watched · worth it",156,623,10,40],["6m watched · unrated",169,623,36,40]],
    [["21m · Worth it",12,531,176,28],["18m · Unrated",188,531,154,28],["2m · Browsing Villow",342,531,24,28]]
  ],
  10:[
    [["21m · Worth it",20,362,1100,28],["1m · Browsing Villow",1120,362,76,28],["44s browsing Villow",257,467,13,40],["20m watched · worth it",270,467,367,40],["44s browsing Villow",618,575,13,40],["1m watched · worth it",631,575,18,40]],
    [["21m · Worth it",12,394,394,28],["1m · Browsing Villow",406,394,27,28],["44s browsing Villow",134,519,4,40],["20m watched · worth it",138,519,117,40],["44s browsing Villow",249,627,4,40],["1m watched · worth it",253,627,6,40]],
    [["21m · Worth it",12,531,331,28],["1m · Browsing Villow",343,531,23,28]]
  ],
  11:[
    [],
    [],
    []
  ],
  12:[
    [["41m · Worth it",20,362,807,28],["9m · Unrated",827,362,185,28],["6m · Watch together",1012,362,116,28],["3m · Browsing Villow",1128,362,68,28],["32s browsing Villow",744,467,10,40],["43s browsing Villow",848,467,13,40],["5m watched · worth it",754,467,94,40],["35m watched · unrated",861,467,335,40],["35m watched · unrated",112,519,297,40],["32s browsing Villow",184,627,10,40],["43s browsing Villow",217,627,13,40],["18s browsing Villow",316,627,5,40],["35s browsing Villow",353,627,11,40],["10s browsing Villow",445,627,3,40],["1m together · worth it",194,627,23,40],["4m together · unrated",230,627,86,40],["1m watched · worth it",321,627,32,40],["4m watched · unrated",364,627,81,40],["5m watched · unrated",448,627,93,40]],
    [["41m · Worth it",12,394,289,28],["9m · Unrated",301,394,66,28],["6m · Watch together",367,394,42,28],["3m · Browsing Villow",409,394,24,28],["32s browsing Villow",289,519,3,40],["43s browsing Villow",322,519,4,40],["5m watched · worth it",292,519,30,40],["35m watched · unrated",326,519,107,40],["35m watched · unrated",88,571,95,40],["32s browsing Villow",111,679,3,40],["43s browsing Villow",121,679,4,40],["18s browsing Villow",153,679,2,40],["35s browsing Villow",165,679,3,40],["10s browsing Villow",194,679,1,40],["1m together · worth it",114,679,7,40],["4m together · unrated",126,679,27,40],["1m watched · worth it",155,679,10,40],["4m watched · unrated",168,679,26,40],["5m watched · unrated",195,679,30,40]],
    [["41m · Worth it",12,531,243,28],["15m · Unrated",255,531,91,28],["3m · Browsing Villow",345,531,21,28]]
  ],
  13:[
    [["42m · Worth it",20,362,1061,28],["4m · Browsing Villow",1081,362,115,28],["1m browsing Villow",925,467,32,40],["32s browsing Villow",1108,467,10,40],["8m watched · worth it",957,467,151,40],["3m watched · worth it",1118,467,56,40],["1m browsing Villow",1051,575,32,40],["10m watched · unrated",1083,575,113,40],["32s browsing Villow",186,627,10,40],["10m watched · unrated",112,627,74,40],["20m watched · worth it",196,627,199,40],["20m watched · worth it",449,627,170,40]],
    [["42m · Worth it",12,394,380,28],["4m · Browsing Villow",392,394,41,28],["1m browsing Villow",347,519,10,40],["32s browsing Villow",405,519,3,40],["8m watched · worth it",357,519,48,40],["3m watched · worth it",408,519,18,40],["1m browsing Villow",387,627,10,40],["10m watched · unrated",397,627,36,40],["32s browsing Villow",112,679,3,40],["10m watched · unrated",88,679,24,40],["20m watched · worth it",115,679,63,40],["20m watched · worth it",195,679,54,40]],
    [["42m · Worth it",12,531,319,28],["4m · Browsing Villow",331,531,35,28]]
  ],
  14:[
    [["30m · Worth it",20,362,1061,28],["3m · Browsing Villow",1081,362,116,28],["1m browsing Villow",491,467,30,40],["22m watched · worth it",521,467,219,40],["22m watched · worth it",795,467,187,40],["1m browsing Villow",853,575,30,40],["7m watched · worth it",883,575,76,40],["7m watched · worth it",1013,575,65,40]],
    [["30m · Worth it",12,394,380,28],["3m · Browsing Villow",392,394,41,28],["1m browsing Villow",209,519,9,40],["22m watched · worth it",218,519,70,40],["22m watched · worth it",305,519,60,40],["1m browsing Villow",324,627,9,40],["7m watched · worth it",333,627,24,40],["7m watched · worth it",375,627,21,40]],
    [["30m · Worth it",12,531,319,28],["3m · Browsing Villow",331,531,35,28]]
  ],
  15:[
    [["2m · Worth it",20,362,114,28],["8m · Not worth it",134,362,450,28],["8m · Unrated",584,362,443,28],["3m · Browsing Villow",1028,362,168,28],["1m browsing Villow",491,467,28,40],["8m watched · unrated",519,467,155,40],["1m browsing Villow",238,575,28,40],["10s browsing Villow",307,575,3,40],["2m watched · worth it",266,575,40,40],["8m watched · not worth it",310,575,158,40]],
    [["2m · Worth it",12,394,41,28],["8m · Not worth it",53,394,161,28],["8m · Unrated",214,394,159,28],["3m · Browsing Villow",373,394,60,28],["1m browsing Villow",209,519,9,40],["8m watched · unrated",218,519,49,40],["1m browsing Villow",128,627,9,40],["10s browsing Villow",150,627,1,40],["2m watched · worth it",137,627,13,40],["8m watched · not worth it",151,627,50,40]],
    [["2m · Worth it",12,531,34,28],["8m · Not worth it",46,531,135,28],["8m · Unrated",182,531,133,28],["3m · Browsing Villow",315,531,51,28]]
  ],
  16:[
    [["4m · Worth it",20,362,460,28],["4m · Not worth it",480,362,498,28],["2m · Browsing Villow",978,362,218,28],["1m browsing Villow",130,467,26,40],["41s browsing Villow",244,467,12,40],["4m watched · not worth it",156,467,88,40],["4m watched · worth it",257,467,44,40],["4m watched · worth it",354,467,38,40]],
    [["4m · Worth it",12,394,165,28],["4m · Not worth it",177,394,178,28],["2m · Browsing Villow",355,394,78,28],["1m browsing Villow",94,519,8,40],["41s browsing Villow",130,519,4,40],["4m watched · not worth it",102,519,28,40],["4m watched · worth it",134,519,14,40],["4m watched · worth it",165,519,12,40]],
    [["4m · Worth it",12,531,139,28],["4m · Not worth it",151,531,150,28],["2m · Browsing Villow",300,531,66,28]]
  ],
  17:[
    [["35m · Worth it",20,362,1095,28],["2m · Browsing Villow",1115,362,81,28],["1m browsing Villow",853,467,24,40],["30s browsing Villow",1140,467,9,40],["11m watched · worth it",877,467,113,40],["11m watched · worth it",1044,467,96,40],["7m watched · unrated",1149,467,47,40],["47s browsing Villow",209,519,14,40],["7m watched · unrated",112,519,97,40],["16m watched · worth it",223,519,292,40]],
    [["35m · Worth it",12,394,392,28],["2m · Browsing Villow",404,394,29,28],["1m browsing Villow",324,519,8,40],["30s browsing Villow",415,519,3,40],["11m watched · worth it",332,519,36,40],["11m watched · worth it",385,519,31,40],["7m watched · unrated",418,519,15,40],["47s browsing Villow",119,571,5,40],["7m watched · unrated",88,571,31,40],["16m watched · worth it",123,571,93,40]],
    [["35m · Worth it",12,531,330,28],["2m · Browsing Villow",342,531,24,28]]
  ],
  18:[
    [["17m · Worth it",20,362,494,28],["19m · Not worth it",514,362,565,28],["4m · Browsing Villow",1078,362,118,28],["1m browsing Villow",726,467,23,40],["1m watched · worth it",749,467,32,40],["1m browsing Villow",1088,575,23,40],["3s browsing Villow",1195,575,1,40],["4m watched · worth it",1110,575,85,40],["16s browsing Villow",112,627,5,40],["36s browsing Villow",230,627,11,40],["11s browsing Villow",265,627,3,40],["28s browsing Villow",621,627,8,40],["6m watched · worth it",117,627,114,40],["1m watched · worth it",241,627,24,40],["19m watched · not worth it",268,627,353,40],["3m watched · worth it",629,627,54,40]],
    [["17m · Worth it",12,394,177,28],["19m · Not worth it",189,394,202,28],["4m · Browsing Villow",391,394,42,28],["1m browsing Villow",284,519,7,40],["1m watched · worth it",291,519,10,40],["1m browsing Villow",399,627,7,40],["4m watched · worth it",406,627,27,40],["16s browsing Villow",88,679,2,40],["36s browsing Villow",126,679,3,40],["11s browsing Villow",137,679,1,40],["28s browsing Villow",250,679,3,40],["6m watched · worth it",90,679,36,40],["1m watched · worth it",129,679,8,40],["19m watched · not worth it",138,679,112,40],["3m watched · worth it",253,679,17,40]],
    [["17m · Worth it",12,531,149,28],["19m · Not worth it",161,531,170,28],["4m · Browsing Villow",331,531,35,28]]
  ],
  19:[
    [["3m · Worth it",20,362,112,28],["10m · Not worth it",132,362,339,28],["15m · Watch together",470,362,484,28],["2m · Browsing Villow",954,362,94,28],["1m browsing Villow",767,467,18,40],["8s browsing Villow",825,467,2,40],["2m watched · worth it",785,467,40,40],["1m watched · worth it",827,467,16,40],["1m browsing Villow",190,575,18,40],["8s browsing Villow",297,575,2,40],["25s browsing Villow",497,575,7,40],["5m together · worth it",208,575,89,40],["9m together · worth it",299,575,81,40],["9m together · worth it",428,575,69,40],["10m watched · not worth it",504,575,168,40]],
    [["3m · Worth it",12,394,46,28],["10m · Not worth it",58,394,139,28],["15m · Watch together",196,394,198,28],["2m · Browsing Villow",395,394,38,28],["1m browsing Villow",330,519,7,40],["8s browsing Villow",351,519,1,40],["2m watched · worth it",336,519,15,40],["1m watched · worth it",352,519,6,40],["1m browsing Villow",117,627,7,40],["8s browsing Villow",156,627,1,40],["25s browsing Villow",230,627,2,40],["5m together · worth it",123,627,33,40],["9m together · worth it",157,627,30,40],["9m together · worth it",204,627,26,40],["10m watched · not worth it",232,627,62,40]],
    [["3m · Worth it",12,531,38,28],["10m · Not worth it",50,531,117,28],["15m · Unrated",167,531,167,28],["2m · Browsing Villow",334,531,32,28]]
  ],
  20:[
    [["27m · Unrated",20,362,1045,28],["3m · Browsing Villow",1065,362,131,28],["1m browsing Villow",1051,467,19,40],["39s browsing Villow",1102,467,12,40],["1m watched · unrated",1070,467,32,40],["11m watched · unrated",1114,467,82,40],["11m watched · unrated",112,519,121,40],["1m browsing Villow",1070,627,19,40],["39s browsing Villow",1137,627,12,40],["2m watched · unrated",1089,627,48,40],["11m watched · unrated",1149,627,47,40],["11m watched · unrated",112,679,160,40]],
    [["27m · Unrated",12,394,374,28],["3m · Browsing Villow",386,394,47,28],["1m browsing Villow",387,519,6,40],["39s browsing Villow",403,519,4,40],["1m watched · unrated",393,519,10,40],["11m watched · unrated",407,519,26,40],["11m watched · unrated",88,571,38,40],["1m browsing Villow",393,679,6,40],["39s browsing Villow",414,679,4,40],["2m watched · unrated",399,679,15,40],["11m watched · unrated",418,679,15,40],["11m watched · unrated",88,731,51,40]],
    [["27m · Unrated",12,531,315,28],["3m · Browsing Villow",327,531,39,28]]
  ],
  21:[
    [["4m · Unrated",20,362,901,28],["1m · Browsing Villow",921,362,275,28],["1m browsing Villow",672,467,26,40],["4m watched · unrated",698,467,86,40]],
    [["4m · Unrated",12,394,323,28],["1m · Browsing Villow",335,394,98,28],["1m browsing Villow",266,519,8,40],["4m watched · unrated",275,519,27,40]],
    [["4m · Unrated",12,531,271,28],["1m · Browsing Villow",283,531,83,28]]
  ],
};
