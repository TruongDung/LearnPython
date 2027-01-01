"use strict";

// Extra examples use the function's arguments, not the catalog's text encoding.
const practiceExamples = {
  4008: [[[[5,10,15],[[1,2,10],[1,2,5]]],5],[[[4,3],[]],7],[[[9],[[0,0,9]]],0],[[[6,4],[[0,1,2]]],8]],
  4010: [[[[2,3,5]],15],[[[3,3]],1],[[[6,9]],6],[[[1,7,7]],7]],
  4011: [[[[2,2,1],2,1],3],[[[2,2,2],1,1],0],[[[1,1,1],1,2],6],[[[2,1],1,1],2]],
  4012: [[[[2,3,4],[20,4,5]],[0,2,0]],[[[4,2],[3,6,1]],[2,0,2]],[[[1],[1,2]],[0,0]],[[[4],[1,1,2]],[1,1,0]]],
  4013: [[[[2,2,1],2,1],3],[[[2,2,2],1,1],0],[[[1,1,1],1,2],6],[[[2,1],1,1],2]],
  4014: [[[[100,70],[10,40,50]],92],[[[7,3,9],[100,100]],3],[[[1],[1]],0.99],[[[5,5],[30]],8.5]],
  4015: [[[[-1,0,1,2],[1,2,3,4]],20],[[[-1],[5]],5],[[[-1,0,0],[2,3,4]],11],[[[-1,2,0],[1,1,1]],6]],
  4016: [[[[[1,0],[0,1]]],1],[[[[1]]],0],[[[[1,1]]],1],[[[[1,1],[1,1],[1,1],[1,1]]],4]],
  4017: [[[[9,8,9,8],[[1,1,3],[2,2,1],[1,0,2]]],[1,0]],[[[0,1,0,1,0],[[1,0,4]]],[5]],[[[2,2,1],[[1,0,2]]],[0]],[[[1,1,1],[[2,1,2],[1,0,2]]],[1]]],
  4018: [[[3,[[0,1],[1,2]],[3,2,3]],2],[[2,[[0,1]],[1,2]],0],[[2,[[0,1]],[2,2]],1],[[4,[[0,1],[0,2],[0,3]],[2,1,1,1]],6]],
  4019: [[["aabca",2],"abca"],[["yybyzybz",2],"ybzybz"],[["aaaa",1],"a"],[["aba",1],"aba"]],
  4020: [[[3,[2,0,0]],4],[[2,[1,1]],1],[[4,[3,0,3]],9],[[5,[0,0]],0]],
  4021: [[["yb"],3],[["aza"],0],[["az"],1],[["aab"],1]],
  4022: [[[4],4],[[11],9],[[29],0],[[30],2]],
  4023: [[[8,3,[3,7,1]],10],[[10,5,[0,2,9]],22],[[3,2,[2]],0],[[6,1,[3,4]],5]],
  1791: [
    [[[[1,2],[3,1]]],1],
    [[[[3,1],[3,2],[4,3],[3,5]]],3],
    [[[[2,4],[1,4],[4,3]]],4],
    [[[[3,2],[2,1]]],2],
  ],
  4050: [[[1],1],[[2],3],[[6],3],[[12],7],[[20],9]],
  2078: [
    [[[1,8,3,8,3]],4],
    [[[0,100]],1],
    [[[1,2,1,1,1]],3],
    [[[1,1,1,2,1]],3],
    [[[0,1,2,0]],2],
  ],
  2077: [
    [[3,[[3,2],[1,3],[2,1]]],1],
    [[4,[[1,2],[2,3],[3,4],[4,1]]],0],
    [[4,[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]],4],
    [[7,[[1,3],[3,2],[1,2],[5,6],[6,7],[7,5]]],2],
    [[5,[[1,2],[3,1],[1,4],[5,1]]],0],
  ],
  2076: [
    [[3,[[0,1]],[[0,1],[1,2],[2,0]]],[false,true,false]],
    [[4,[[0,3]],[[1,2],[2,1],[0,2],[3,1]]],[true,true,true,false]],
    [[5,[[0,4],[2,3],[1,4]],[[0,2],[1,2],[3,4],[0,4]]],[true,true,true,false]],
    [[2,[[0,1]],[[1,0],[0,1]]],[false,false]],
    [[4,[[2,3]],[[0,1],[2,0],[1,2]]],[true,true,true]],
  ],
  2075: [
    [["iveo    eed   l te   olc",4],"i love leetcode"],
    [["coding",1],"coding"],
    [["ab  cd",2],"acbd"],
    [["a b ",1],"a b"],
    [["",3],""],
  ],
  2074: [
    [[[1]], [1]],
    [[[1,2]], [1,2]],
    [[[1,2,3,4,5]], [1,3,2,5,4]],
    [[[1,2,3,4,5,6,7,8,9]], [1,3,2,4,5,6,7,8,9]],
    [[[0,4,4,0,2,1,7,0]], [0,4,4,0,2,1,0,7]],
  ],
  2073: [
    [[ [5,1,1,1], 0 ], 8],
    [[ [3,1,4], 1 ], 2],
    [[ [1,3,5,2], 1 ], 8],
    [[ [1], 0 ], 1],
    [[ [2,2,2], 1 ], 5],
  ],
  2072: [
    [[{NewYork:[], California:[]}], [{winner:"No Winner"}]],
    [[{NewYork:[{student_id:1,score:89}], California:[{student_id:1,score:90}]}], [{winner:"California University"}]],
    [[{NewYork:[{student_id:2,score:100}], California:[{student_id:3,score:90}]}], [{winner:"No Winner"}]],
    [[{NewYork:[{student_id:1,score:90},{student_id:2,score:90}], California:[{student_id:1,score:100}]}], [{winner:"New York University"}]],
    [[{NewYork:[], California:[{student_id:5,score:97}]}], [{winner:"California University"}]],
  ],
  2071: [
    [[ [5,4], [0,0,0], 1, 5 ], 1],
    [[ [10,15,30], [0,10,10,10,10], 3, 10 ], 2],
    [[ [8,9], [1,2], 2, 5 ], 0],
    [[ [2,2,3], [2,2], 0, 0 ], 2],
    [[ [0,1,3], [0,0,1], 1, 3 ], 3],
  ],
  2070: [
    [[[[10,100]],[1,10,20]],[0,100,100]],
    [[[[2,4],[2,9],[1,3]],[2,1,2]],[9,3,9]],
    [[[[5,2],[2,8],[4,1]],[5,4,2,1]],[8,8,8,0]],
    [[[[7,4],[6,3]],[1,3]],[0,0]],
    [[[[1000000000,1000000000],[1,1]],[1,1000000000]],[1,1000000000]],
  ],
  2069: [
    [[[6,3],[["getPos"],["getDir"]]],[[0,0],"East"]],
    [[[6,3],[["step",14],["getPos"],["getDir"]]],[null,[0,0],"South"]],
    [[[3,4],[["step",2],["getDir"],["step",3],["getDir"]]],[null,"East",null,"North"]],
    [[[2,2],[["step",100000],["getDir"],["step",1],["getPos"]]],[null,"South",null,[1,0]]],
    [[[4,2],[["step",6],["getPos"],["getDir"]]],[null,[1,1],"West"]],
  ],
  2068: [
    [["abcdeef","abaaacc"],true],
    [["cccddabba","babababab"],true],
    [["aaa","bbb"],true],
    [["abcd","zzzz"],false],
    [["aaaabbbb","bbbbaaaa"],true],
  ],
  2067: [
    [["aaaa",2],3],
    [["abcd",2],0],
    [["abab",1],7],
    [["aabb",2],3],
    [["abcabc",2],1],
  ],
  2066: [
    [[{Transactions:[]}],[]],
    [[{Transactions:[
      {account_id:2,day:"2024-01-02",type:"Withdraw",amount:30},
      {account_id:1,day:"2024-01-01",type:"Deposit",amount:10},
      {account_id:2,day:"2024-01-01",type:"Deposit",amount:70},
    ]}],[
      {account_id:1,day:"2024-01-01",balance:10},
      {account_id:2,day:"2024-01-01",balance:70},
      {account_id:2,day:"2024-01-02",balance:40},
    ]],
    [[{Transactions:[{account_id:7,day:"2024-03-01",type:"Deposit",amount:90}]}],
      [{account_id:7,day:"2024-03-01",balance:90}]],
  ],
  2065: [
    [[[5,10,15,20],[[0,1,10],[1,2,10],[0,3,10]],30],25],
    [[[1,2,3,4],[[0,1,10],[1,2,11],[2,3,12],[1,3,13]],50],7],
    [[[8,12],[[0,1,10]],40],20],
    [[[7,99],[],30],7],
    [[[1,20],[[0,1,10]],19],1],
  ],
  2064: [
    [[7,[15,10,10]],5],
    [[1,[100000]],100000],
    [[5,[1,1]],1],
    [[3,[5,5,5]],5],
    [[4,[7,3]],3],
  ],
  2062: [
    [["unicornarihan"],0],
    [["cuaieuouac"],7],
    [["aaeiou"],2],
    [["aeioubaeiou"],2],
    [["aabeiou"],0],
  ],
  2061: [
    [[[[0]]],1],
    [[[[0,1],[1,0]]],1],
    [[[[0,0,0,0]]],4],
    [[[[0,1,0],[0,0,0],[1,0,0]]],2],
    [[[[0,0,0],[0,0,0],[0,0,0]]],8],
  ],
  2059: [
    [[[3,5,7],0,-4],2],
    [[[2,8,16],0,1],-1],
    [[[1000],1000,2000],1],
    [[[5],3,6],1],
    [[[-1],0,-1],1],
  ],
  2058: [
    [[[3,1]],[-1,-1]],
    [[[1,3,2]],[-1,-1]],
    [[[1,2,2,1]],[-1,-1]],
    [[[1,3,1,3,1]],[1,2]],
    [[[1,3,2,2,3,2,2,2,7]],[3,3]],
  ],
  2057: [
    [[[0,1,2]],0],
    [[[4,3,2,1]],2],
    [[[1,2,3,4,5,6,7,8,9,0]],-1],
    [[[9]],-1],
    [[[1,2,3,4,5,6,7,8,9,0,1,1]],11],
  ],
  2055: [
    [["***|**|*****|**||**|*",[[1,17],[4,5],[14,17],[5,11],[15,16]]],[9,0,0,0,0]],
    [["***",[[0,2],[1,1]]],[0,0]],
    [["*|**|*",[[0,5],[0,3],[2,5]]],[2,0,0]],
    [["||*|**|",[[0,1],[0,6],[1,6],[2,5]]],[0,3,3,0]],
    [["|*|",[[0,2],[0,2],[1,1]]],[1,1,0]],
  ],
  2054: [
    [[[[1,3,2],[4,5,2],[1,5,5]]],5],
    [[[[1,5,3],[1,5,1],[6,6,5]]],8],
    [[[[1,2,5],[2,3,6]]],6],
    [[[[1,2,5],[3,3,6]]],11],
    [[[[5,6,3],[1,2,8],[3,4,4]]],12],
  ],
  2053: [
    [[["aaa","aa","a"],1],"aaa"],
    [[["a","b","a"],3],""],
    [[["aa","aa","a","b","b"],1],"a"],
    [[["x","x"],1],""],
    [[["zz","bb","aa"],3],"aa"],
  ],
  4024: [
    [[[[2,1,5],[4,4,5],[6,6,8]],[5,5]],1],
    [[[[4,4,5]],[8,6]],-1],
    [[[[-3,4,7],[2,0,1]],[0,0]],0],
    [[[[1,1,3],[1,1,1]],[1,1]],0],
    [[[[0,0,2],[-2,-1,5]],[1,1]],0],
  ],
  4007: [[[[2,3,7]],1], [[[3,3,3,3]],4], [[[1,1,2,2,2]],4], [[[1,2,3,4]],2], [[[1,2,3,3]],3]],
  4006: [[["101"],3], [["0000"],1], [["1100"],3], [["1"],1], [["0011"],3]],
  3530: [[[3,[],[5,1,3]],22], [[3,[[0,1],[1,2]],[3,2,1]],10], [[1,[],[7]],7], [[3,[[2,0],[2,1]],[3,3,2]],17]],

  4005: [[[[5,15,20]],2], [[[7,7,7]],0], [[[1,1]],0], [[[1,1,5]],2], [[[2,3,5]],3], [[[6,6,8]],2]],
  4003: [[[2,2,[[5,3],[1,4]]],8], [[2,2,[[0,7],[3,2]]],7], [[2,3,[[8,0,9],[7,4,1]]],12], [[1,1,[[0]]],1]],
  4004: [[[[4,-1,-2]],3], [[[-3,-3,5]],-1], [[[0,1,0]],0], [[[2,0,0,-2]],2], [[[-2,0,2,0]],4]],
  4002: [[[3,2],2], [[5,5],0], [[6,2],2], [[8,1],1], [[7,1],0]],
  4000: [[[2,9],90], [[5,45],99999], [[2,19],-1], [[3,0],0]],
  4001: [
    [[[[1,5],[3,1]],[[2,2]]],[[1,7],[2,3],[3,1]]],
    [[[[1,4],[3,2]],[[1,2],[3,5]]],[[1,6],[3,7]]],
    [[[[1,5]],[[1000000000,2]]],[[1,7],[1000000000,2]]],
  ],
  4132: [[[[3,1,4,2],5],[1,2,3,4]], [[[1,2,3],6],[]], [[[2,2,2],4],[]], [[[1,3,3],4],[3,3,1]]],
  4133: [[[[1,2,1,2]],4], [[[1,2,3]],1], [[[-2,7,-2]],3]],
  4134: [[[[1,1,2,2],2],[-1,-1,2,2]], [[[1,2,3],1],[0,2,4]]],
  4135: [[[[[6,12],[3,9]],[1,1]],-1], [[[[1]],[0,0]],1], [[[[10,10]],[0,1]],1]],
  4136: [[[[1,2,3,4,5]],2], [[[3,4,3]],0], [[[1,1,2,2]],1]],
  4137: [[[[2,1,0],[2,1],[5,8]],-1], [[[0,1,3,2],[2,3,4],[1,1,9]],12], [[[0],[1],[3]],0]],
  4138: [[[[2,1,2],1],1], [[[3,7,3],2],-1], [[[2,2,2,2],2],2], [[[1,2],0],0]],
  4156: [
    [[[1,3,7],[[0,2],[1,2]]],[5,2]],
    [[[4,4,4],[[0,2],[1,1],[1,2]]],[6,1,3]],
    [[[1,2,4,8],[[1,3],[0,0],[0,3]]],[3,1,4]],
    [[[1000000000],[[0,0],[0,0]]],[1,1]],
    [[[2,2,6],[[1,2],[0,2],[0,1]]],[3,6,3]],
  ],
  4155: [
    [[[1,3,7]],5],
    [[[4,4,4]],6],
    [[[1,2,4,8]],4],
    [[[1000000000]],1],
    [[[2,2,6]],6],
  ],
  4154: [
    [["abc","bac"],2],
    [["aab","aba"],2],
    [["a","a"],0],
    [["aaaa","aaaa"],0],
    [["aaabbb","bbbaaa"],18],
  ],
  4153: [
    [[70,2,5,12],72],
    [[69,2,5,2],70],
    [[69,2,5,1],69],
    [[99,1,2,1000],100],
    [[100,1,1,10],100],
  ],
  4152: [
    [[[[5,1,1],[1,8,1],[5,1,1]],[[0,2,9],[9,0,9],[9,9,0]],[1,1,1]],11],
    [[[[6,2,1],[6,2,1],[6,2,1]],[[0,9,9],[9,0,9],[9,9,0]],[1,1,1]],15],
    [[[[-1,-4,-4],[-1,-4,-4]],[[0,5,5],[5,0,5],[5,5,0]],[3,3,3]],-5],
    [[[[-8,-2,-9]],[[0,1,2],[3,0,4],[5,6,0]],[9,9,9]],-2],
    [[[[8,1,0],[2,9,1],[1,9,2]],[[0,0,0],[0,0,0],[0,0,0]],[0,0,0]],26],
  ],
  4151: [
    [[[2,5,3]],8],
    [[[2,10]],7],
    [[[1]],1],
    [[[1,100000]],100002],
    [[[3,4]],3],
  ],
  4150: [
    [[[100,1,2]],4],
    [[[2,100,2]],9],
    [[[7]],7],
    [[[1,1,1,1]],1],
    [[[3,3]],7],
  ],
  4149: [
    [[[4,8]],2],
    [[[1]],1],
    [[[7,7,7,7]],10],
    [[[1,2,1]],3],
    [[[1000000000,1000000000,1,1,1]],9],
  ],
  4148: [
    [["aba","abc",[1,2,5]],2],
    [["leetcode","etc",[2,1,2]],4],
    [["xyz","ab",[1,2]],0],
    [["zzzz","z",[2]],2],
    [["abba","ba",[1,2]],3],
  ],
  4147: [
    [[[1,3,2]],10.5],
    [[[3,7]],13/3],
    [[[6,6,6,6,6]],15],
    [[[50000]],1],
    [[[50000,1,50000]],150003],
  ],
  4146: [
    [[[[5,1,1],[1,8,1],[5,1,1]],[[0,2,9],[9,0,9],[9,9,0]],[1,1,1]],11],
    [[[[6,2,1],[6,2,1],[6,2,1]],[[0,9,9],[9,0,9],[9,9,0]],[1,1,1]],15],
    [[[[-1,-4,-4],[-1,-4,-4]],[[0,5,5],[5,0,5],[5,5,0]],[3,3,3]],-5],
    [[[[-2,0,8]],[[0,1,2],[3,0,4],[5,6,0]],[9,9,9]],8],
    [[[[8,1,0],[2,9,1]],[[0,0,0],[0,0,0],[0,0,0]],[0,0,0]],17],
  ],
  4145: [
    [[[2,2,2]],2],
    [[[1,2,3]],0],
    [[[1]],0],
    [[[1,2,2,1]],2],
    [[[1000000000,3,1000000000,1000000000]],2],
  ],
  4144: [
    [[[3,7]],13/3],
    [[[6,6,6,6,6]],15],
    [[[100]],1],
    [[[4,2,1]],11],
    [[[1,100]],102],
  ],
  4143: [
    [[[7,4],[2,8]],3],
    [[[8,5],[6,3]],1],
    [[[3,4],[6,4]],3],
    [[[2,4],[3,4]],1],
    [[[2,4],[1,4]],6],
    [[[8,5],[8,5]],0],
    [[[2,2],[8,2]],5],
  ],
  4142: [
    [[ "abcba", ["ac","aa","bb","yz"] ], [-1,0,1,0]],
    [[ "ab", ["ab","aa","yz"] ], [0,-1,0]],
    [[ "aaaa", ["aa","az","aa"] ], [0,0,0]],
    [[ "zabc", ["bc","zz","xy"] ], [2,-1,0]],
  ],
  4141: [[[[1,4,6,10]],3], [[[5,5,5]],1], [[[9,6,1]],3], [[[1,2]],1]],
  2183: [[[[1,2,3,4],5],0], [[[2,3,4,6],6],5], [[[2,2,2],4],3], [[[7],1],0]],
  4140: [[[[12,21,30,3],1],6], [[[13,23,5,31],2],1], [[[5],1],0], [[[1,10,100,1000],2],3]],
  4139: [[[[5,20,11]],2], [[[2,3]],1], [[[9,9,9,9,9]],3]],
  4131: [[["abc#1"],"zab"], [["abc#26"],"abc"], [["b#1 z#25"],"a a"]],
  4130: [[[9,15],5], [[7,3],0], [[0,12],5], [[100,100],60]],
  1: [[[[3,2,4],6],[1,2]], [[[3,3],6],[0,1]]],
  3: [[["bbbbb"],1], [["pwwkew"],3]],
  5: [[["cbbd"],"bb"], [["a"],"a"]],
  11: [[[[1,1]],1], [[[4,3,2,1,4]],16]],
  20: [[["([)]"],false], [["{[]}"],true]],
  53: [[[[-4,-1,-6]],-1], [[[5,4,-1,7,8]],23]],
  70: [[[2],2], [[3],3]],
  121: [[[[7,6,4,3,1]],0], [[[2,4,1]],2]],
  142: [[[[7,7,7],1],1], [[[1,2],-1],-1], [[[5],0],0], [[[],-1],-1]],
  200: [[[[["1","0"],["0","1"]]],2], [[[["0","0"]]],0]],
  217: [[[[1,2,3]],false], [[[1,1]],true]],
  322: [[[[2],3],-1], [[[1],0],0]],
  465: [
    [[[[0,1,10],[1,0,1],[1,2,5],[2,0,5]]],1],
    [[[[0,1,6],[1,2,6],[2,0,6]]],0],
    [[[[8,4,5],[2,5,7],[4,5,2]]],3],
  ],
  488: [[["WRRBBW","RB"],-1], [["RRGGRR","G"],1], [["RRWWRRBBRR","WB"],2]],
  704: [[[[-1,0,3,5,9,12],2],-1], [[[8],8],0]],
  207: [[[2,[[0,1],[1,0]]],false], [[3,[]],true], [[3,[[1,0],[2,1]]],true]],
  210: [[[2,[[1,0],[0,1]]],[]], [[3,[]],[0,1,2]], [[3,[[2,1],[1,0]]],[0,1,2]]],
  269: [[[["abc","ab"]],""], [[["z","x","z"]],""], [[["za","zb","ca","cb"]],"zacb"]],
  310: [[[1,[]],[0]], [[4,[[0,1],[1,2],[2,3]]],[1,2]], [[4,[[1,0],[1,2],[1,3]]],[1]]],
  444: [[[[1,2,3],[[1,2],[1,3]]],false], [[[1,2,3],[[1,2],[2,3]]],true], [[[1,2,3],[[1,2]]],false]],
  228: [[[[]], []], [[[-3,-2,0,2,3]], ["-3->-2","0","2->3"]], [[[7]], ["7"]]],
  460: [
    [[[2],[["put",1,10],["put",2,20],["put",3,30],["get",1],["get",2]]], [null,null,null,-1,20]],
    [[[2],[["put",1,10],["put",2,20],["put",1,99],["put",3,30],["get",1],["get",2]]], [null,null,null,null,99,-1]],
    [[[0],[["put",1,10],["get",1]]], [null,-1]],
  ],
  732: [
    [[[],[["book",0,10],["book",10,20],["book",5,15]]], [1,1,2]],
    [[[],[["book",7,8],["book",7,8],["book",7,8]]], [1,2,3]],
    [[[],[["book",0,1000000000],["book",999999999,1000000000]]], [1,2]],
  ],
  759: [
    [[[[[1,3],[6,7]],[[2,4]],[[2,5],[9,12]]]], [[5,6],[7,9]]],
    [[[[[1,2]],[[2,3]]]], []],
    [[[[[1,8]],[[2,4],[9,10]]]], [[8,9]]],
  ],
  913: [[[[[1,3],[0],[3],[0,2]]],1], [[[[2],[2],[0,1]]],2]],
  1059: [[[3,[[0,1],[0,2]],0,2],false], [[3,[[0,1],[1,1],[1,2]],0,2],false], [[1,[],0,0],true]],
  1136: [[[3,[[1,2],[2,3],[3,1]]],-1], [[4,[]],1]],
  1203: [[[3,2,[0,1,0],[[],[0],[1]]],[]], [[3,1,[0,0,0],[[],[],[0]]],[0,1,2]]],
  1245: [[[[[0,1],[0,2]]],2], [[[[0,1]]],1]],
  1462: [[[3,[],[[1,2]]],[false]], [[3,[[0,1],[1,2]],[[0,2],[2,0]]],[true,false]]],
  3964: [
    [[[0,0,0,0]],2], [[[0,0,0,2,0]],1], [[[1,0,1]],0],
    [[[0]],1], [[[0,0,0,1,0,0,0,0,0]],3],
  ],
  1591: [[[[[1,2],[2,1]]],false], [[[[1,1],[2,2]]],true]],
  631: [
    [[[3,"C"],[["set",1,"A",2],["sum",3,"C",["A1","A1:B2"]],["set",2,"B",2],["get",3,"C"]]], [null,4,null,6]],
    [[[1,"C"],[["sum",1,"B",["A1"]],["sum",1,"C",["B1","A1"]],["set",1,"A",4],["get",1,"C"]]], [0,0,null,8]],
    [[[1,"B"],[["sum",1,"B",["A1"]],["set",1,"B",-2],["set",1,"A",3],["get",1,"B"]]], [0,null,null,-2]],
  ],
  851: [
    [[[[0,2],[1,2],[2,3]],[2,0,3,1]], [0,1,1,1]],
    [[[],[2,0,1]], [0,1,2]],
    [[[[1,0],[2,1]],[2,1,0]], [2,2,2]],
  ],
  1109: [
    [[[[1,2,10],[2,2,15]],2], [10,25]],
    [[[[1,1,7],[3,4,5]],4], [7,0,5,5]],
    [[[[1,1,10],[1,1,10]],1], [20]],
  ],
  1943: [
    [[[[1,4,5],[1,4,7],[4,7,1],[4,7,11]]], [[1,4,12],[4,7,12]]],
    [[[[1,3,8],[5,6,2]]], [[1,3,8],[5,6,2]]],
    [[[[2,6,3],[3,5,7]]], [[2,3,3],[3,5,10],[5,6,3]]],
  ],
  1229: [
    [[[[1,4]],[[2,3]],2], []],
    [[[[8,12],[1,6]],[[2,5],[7,10]],3], [2,5]],
    [[[[0,5],[8,12]],[[5,10]],2], [8,10]],
  ],
  1288: [[[[[2,4],[2,8],[2,6]]],1], [[[[1,4],[3,6],[5,8]]],3], [[[[1,5],[3,5],[6,9]]],2]],
  2620: [[[4,2],[4,5]], [[-1,3],[-1,0,1]]],
};

function practiceSpec(problem, run, call, answer) {
  const id = problem.id, js = problem.sourceLanguage === "javascript";
  // #192 also has a shell pipeline for Debug. Practice runs the Python solution.
  const selected = problem["code" + run.params.approach];
  const source = ((id !== 192 && selected) || problem.code || []).join("\n");
  const methods = [...source.split(/class\s+Solution\b/).at(-1).matchAll(/\bdef\s+(\w+)\s*\(\s*self\b([^)]*)\)/g)];
  const signature = /class\s+Solution\b/.test(source) && (methods.find(m => m[1] === call?.method) || methods.find(m => m[1] !== "__init__"));
  let design = call?.design ? { ...call.design } : null;
  if (id === 2069) {
    const [ops, args] = call?.args || run.trace[0].catalogLessonView.args;
    design = { className:"Robot", constructorArgs:args[0],
      operations:ops.slice(1).map((name,i) => ({name, args:args[i+1]})) };
    answer = answer.slice(1);
  }
  if (id === 631 && design) {
    let next = 0;
    answer = design.operations.map(op => op.name === "set" ? null : answer[next++].value);
  }
  if (id === 900 && call?.args) {
    const [encoding,queries] = call.args;
    design = {className:"RLEIterator", constructorArgs:[encoding],
      operations:queries.map(n => ({name:"next",args:[n]}))};
  }
  if (id === 528 && call?.args) {
    design = { className:"Solution", constructorArgs:call.args,
      operations:answer.map(() => ({ name:"pickIndex",args:[] })) };
  }
  let args = call?.args?.slice(), method, starter;
  const sql = problem.sourceLanguage === "sql" && Boolean(call?.harness);
  if (sql) {
    method = call.method;
    starter = id === 2072
      ? "SELECT COUNT(*) AS total\nFROM NewYork;"
      : "SELECT account_id, day, amount, type\nFROM Transactions;";
  } else if (js && call?.harness) {
    const lines = source.split("\n");
    const declarations = lines.filter(line => /^(?:class |(?:async )?function|(?:var )?[\w.]+ = function)/.test(line) && line.includes("{"));
    starter = declarations.map(line => {
      const start = line.slice(0,line.indexOf("{")+1);
      if (!line.startsWith("class ")) return start + "\n    \n}";
      const body = source.split(line)[1].split(/^}/m)[0];
      const methods = [...body.matchAll(/^    (\w+\([^\n)]*\))\s*\{/gm)];
      return start + "\n" + methods.map(m => `    ${m[1]} {\n        \n    }`).join("\n") + "\n}";
    }).join("\n\n");
    method = "javascript";
  } else if (design?.className) {
    const body = source.split("class " + design.className + ":")[1]?.split(/^class /m)[0] || "";
    const methods = [...body.matchAll(/^    def\s+(\w+)\(([^)]*)\)/gm)];
    starter = `class ${design.className}:\n` + methods.map(([,name,params]) =>
      `    def ${name}(${params}):\n        pass`).join("\n\n");
    method = design.className;
    args = [design.constructorArgs, design.operations.map(op => [op.name, ...op.args])];
    if (id === 208) answer = [...design.operations.slice(0,-2).map(() => null), answer.search, answer.startsWith];
    if (id === 676 && typeof answer === "string") answer = [null,...answer.split(" | ").map(item => item.endsWith("true"))];
    if (id === 642) {
      const [sentences,times] = design.constructorArgs;
      const counts = new Map(sentences.map((s,i) => [s,times[i]]));
      let prefix = "";
      answer = design.operations.map(({args:[letter]}) => {
        if (letter === "#") {
          counts.set(prefix,(counts.get(prefix) || 0)+1);
          prefix = "";
          return [];
        }
        prefix += letter;
        return [...counts.keys()].filter(s => s.startsWith(prefix))
          .sort((a,b) => counts.get(b)-counts.get(a) || (a < b ? -1 : 1)).slice(0,3);
      });
    }
    if ([155,211,295,303,304,346,355,362,622,641,933,1670,2353].includes(id)) design.resultMode = "last";
    if ([307,745,1472,3829].includes(id) && answer.length === design.operations.length+1) answer = answer.slice(1);
  } else if (!js && signature && Array.isArray(args) && !design) {
    method = signature[1];
    starter = `class Solution:\n    def ${method}(self${signature[2]}):\n        pass`;
  } else {
    // For callable examples without a Solution class, expose a direct function.
    const view = run.trace[0]?.catalogLessonView;
    const params = Object.entries(run.params).filter(([k]) => k !== "approach");
    args = design?.args || args || view?.args || [run.input, ...params.map(([,v]) => v)];
    const names = view?.names || ["data", ...params.map(([key]) => key)];
    const fields = args.map((_,i) => /^[a-zA-Z_]\w*$/.test(names[i]) &&
      !/^(class|function|in|default|new|return|var|let|const|from|for|async|await)$/.test(names[i])
      ? names[i] : `arg${i+1}`);
    const fn = !js && source.match(/^def (\w+)\(([^)]*)\)/m);
    method = design?.functionName || fn?.[1] || "solve";
    const signature = fn && method === fn[1] ? fn[2] : fields.join(", ");
    starter = js ? `async function solve(${fields.join(", ")}) {\n    \n}` : `def ${method}(${signature}):\n    pass`;
  }
  // Older visualizations accept compact text or a single object instead of a
  // positional argument list. Keep those display formats out of the editor.
  if ([444,1059,1755].includes(id) && args.length === 1 && signature) {
    args = signature[2].split(",").slice(1).map(k => args[0][k.trim().split(":")[0]]);
  }
  if (id === 108 && typeof args[0] === "string") args[0] = args[0].split(",").map(Number);
  if (id === 141 && args[0]?.__viz_type) args[0].pos = Number(run.params.pos);
  if (id === 510) args[0] = {__viz_type:"parent_tree_ref", value:Number(run.params.p),
    values:run.input.split(",").map(v => v.trim() === "null" ? null : Number(v))};
  if (id === 221) args[0] = args[0].map(row => row.map(String));
  if (id === 399) {
    args[1] = run.params.values.split(",").map(Number);
    args[2] = run.params.queries.split(",").map(query => query.split("/"));
  }
  if ([501,1382].includes(id) && args[0]?.values) {
    const values = args[0].values;
    args[0] = {...args[0],values:values.filter((_,i)=>!i || values[(i-1)>>1] != null)};
  }
  if (id === 771 && Array.isArray(args[1])) args[1] = args[1].join("");
  if (id === 843 && args[1]?.__viz_type === "master") args[1] = args[1].secret;
  if (id === 983) args[1] = run.params.costs.split(",").map(Number);
  if ([994,1254].includes(id)) args[0] = args[0].map(row => row.map(Number));
  if (id === 1598) args[0] = args[0].flat();
  if (id === 1584 && run.input.trim().startsWith("[")) args[0] = JSON.parse(run.input);
  if (id === 3764 && args[0]?.course_completions) args = [args[0].course_completions];
  if (id === 9015 && answer && !Array.isArray(answer)) answer = [answer.overlapPairs, answer.maxAtAnyTime];
  if (id === 2178 && Array.isArray(args[0])) args[0] = args[0][0];
  if (id === 2213 && typeof args[2] === "string") args[2] = args[2].split(",").map(Number);
  if ([2271,9134,9135].includes(id)) {
    args = [run.input.split(";").map(row => row.split(",").map(Number)), ...args.slice(1).map(Number)];
  }
  if (id === 692 && typeof answer === "string") answer = answer.slice(1,-1).split(/,\s*/);
  if (id === 1258 && typeof answer === "string") answer = answer.split(" | ");
  if (id === 138 && args[0]?.entries) answer = args[0].entries;
  if (id === 430 && typeof answer === "string") answer = answer.split(",").map(Number);
  if (typeof answer === "string" && /^\[.*\]$/.test(answer)) {
    try { answer = JSON.parse(answer); } catch { /* Literal string */ }
  }
  if (id === 450 && args[0]?.values) {
    answer = args[0].values.filter(v => v != null && v !== args[1]).sort((a,b)=>a-b);
  }
  if (id === 226 && args[0]?.values) {
    const tree = args[0].values;
    // Preserve missing children when reflecting the last, partial level.
    const nodes = tree.map(v => v == null ? null : { v });
    for (let i = 0, next = 1; next < nodes.length && i < nodes.length; i++) {
      if (nodes[i]) {
        nodes[i].children = [nodes[next+1], nodes[next]];
        next += 2;
      }
    }
    const queue = [nodes[0]];
    answer = [];
    for (const node of queue) {
      answer.push(node?.v ?? null);
      if (node) queue.push(...(node.children || [null,null]));
    }
    while (answer.length && answer.at(-1) == null) answer.pop();
  }
  const json = v => JSON.stringify(v) ?? "null";
  const types = args.map(v => ["binary_tree","linked_list","binary_tree_next"].includes(v?.__viz_type) ? v : null);
  const visibleArgs = args.map((v,i) => types[i] ? v.values : v);
  const samples = [[visibleArgs,answer], ...(practiceExamples[id] || [])];
  const cases = samples.map(([values,expected]) => ({ args:json(values), expected:json(expected) }))
    .filter((test,i,all) => all.findIndex(other => other.args === test.args) === i);
  return { id, js, sql, method, starter, source, design, types, oracle:call?.oracle, harness:call?.harness, prelude:call?.prelude, cases, standalone: !sql && !starter.startsWith("class ") };
}

// Keep SQL as data inside the same SQLite adapter used to build the lesson.
function practiceProgram(spec, source) {
  return spec.sql ? "query = " + JSON.stringify(source) + "\n" + spec.harness : source;
}

function practiceCall(spec, test) {
  const args = JSON.parse(test.args);
  if (!Array.isArray(args)) throw new Error("Expected a JSON array [...]");
  if (spec.id === 142) {
    const [values,pos] = args;
    if (args.length !== 2 || !Array.isArray(values) || !values.every(Number.isSafeInteger) ||
        !Number.isInteger(pos) || pos < -1 || pos >= values.length) throw new Error("Expected [values, pos]");
    return {args:[{__viz_type:"linked_list", values, pos}]};
  }
  if (spec.id === 843) args[1] = {__viz_type:"master", words:args[0], secret:args[1]};
  spec.types.forEach((type,i) => {
    if (type) args[i] = { ...type, values:args[i] };
  });
  if (spec.design?.className) {
    const [constructorArgs, ops] = args;
    const operations = ops.map(([name,...args]) => ({name,args}));
    return { args:[], design:{...spec.design, constructorArgs, operations} };
  }
  const design = !spec.js && spec.standalone ? { functionName:spec.method, args } : null;
  return { args, design, oracle:spec.oracle };
}

function practiceMatches(id, args, expected, actual, design) {
  const equal = (a,b) => {
    if (a === b) return true;
    if (typeof a === "number" && typeof b === "number") {
      if (Number.isInteger(a) && Number.isInteger(b)) return false;
      return Math.abs(a-b) <= 1e-6 * Math.max(1, Math.abs(a));
    }
    if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
    return Object.keys(a).length === Object.keys(b).length &&
      Object.keys(a).every(k => Object.hasOwn(b,k) && equal(a[k],b[k]));
  };
  if (id === 4132) {
    if (!expected.length) return equal(actual, []);
    const [nums, k] = args;
    if (!Array.isArray(actual) || actual.length !== nums.length || !actual.every(Number.isSafeInteger)) return false;
    const sorted = values => [...values].sort((a,b) => a-b);
    let prefix = 0;
    return equal(sorted(nums), sorted(actual)) && actual.every(x => (prefix += x) !== k);
  }
  if (id === 1203) {
    if (!expected.length) return equal(actual, []);
    const [n,,group,before] = args;
    if (!Array.isArray(actual) || actual.length!==n || new Set(actual).size!==n ||
        !actual.every(x=>Number.isInteger(x) && x>=0 && x<n)) return false;
    const seenGroups = new Set(), done = new Set();
    let last = -1;
    for (const item of actual) {
      const g = group[item];
      if (g!==-1 && last!==g && seenGroups.has(g)) return false;
      if (before[item].some(x=>!done.has(x))) return false;
      seenGroups.add(g);
      done.add(item);
      last = g;
    }
    return true;
  }
  if (id === 210) {
    if (!expected.length) return equal(actual, []);
    const [n, pairs] = args;
    if (!Array.isArray(actual) || actual.length !== n || new Set(actual).size !== n ||
        !actual.every(x => Number.isInteger(x) && x >= 0 && x < n)) return false;
    const rank = new Map(actual.map((x,i) => [x,i]));
    return pairs.every(([course,pre]) => rank.get(pre) < rank.get(course));
  }
  if (id === 269) {
    if (expected === "") return actual === "";
    const [words] = args;
    if (typeof actual !== "string" || actual.length !== expected.length ||
        ![...expected].every(c => actual.includes(c))) return false;
    return words.slice(1).every((word,i) => {
      const prev = words[i];
      let j = 0;
      while (j < prev.length && prev[j] === word[j]) j++;
      return j === prev.length || (j < word.length && actual.indexOf(prev[j]) < actual.indexOf(word[j]));
    });
  }
  if (id === 310) return Array.isArray(actual) && actual.every(Number.isInteger) &&
    equal([...expected].sort(), [...actual].sort());
  // Randomized exercises can validate membership and shape, not a specific draw.
  if (id === 382) return args[0]?.values?.includes(actual);
  if (id === 470) return Number.isInteger(actual) && actual >= 1 && actual <= 10;
  if (id === 478) return Array.isArray(actual) && actual.length === 2 && actual.every(Number.isFinite) &&
    Math.hypot(actual[0]-args[1],actual[1]-args[2]) <= args[0];
  if (id === 519) return Array.isArray(actual) && actual.length === args[2] &&
    new Set(actual.map(p=>JSON.stringify(p))).size === actual.length &&
    actual.every(p=>Array.isArray(p) && p.length === 2 && p.every((v,i)=>Number.isInteger(v) && v>=0 && v<args[i]));
  if (design && [398,497,528,710].includes(id)) {
    const [data,excluded] = design.constructorArgs;
    return Array.isArray(actual) && actual.length === design.operations.length && actual.every((v,i) => {
      if (id === 497) return Array.isArray(v) && v.length === 2 && v.every(Number.isInteger) &&
        data.some(([x,y,x2,y2])=>x<=v[0] && v[0]<=x2 && y<=v[1] && v[1]<=y2);
      if (!Number.isInteger(v) || v < 0) return false;
      if (id === 398) return data[v] === design.operations[i].args[0];
      if (id === 528) return data[v] > 0;
      return v < data && !excluded.includes(v);
    });
  }
  if (id === 1 && Array.isArray(expected) && expected.length === 2 && Array.isArray(actual)) {
    const [a,b] = actual;
    return actual.length === 2 && a !== b && actual.every(i => Number.isInteger(i) && i >= 0 && i < args[0].length)
      && args[0][a] + args[0][b] === args[1];
  }
  if (id === 5 && typeof expected === "string" && typeof actual === "string") {
    return actual.length === expected.length && args[0].includes(actual) && [...actual].reverse().join("") === actual;
  }
  if (id === 450 && actual === null) return equal(expected,[]);
  if (id === 47 && Array.isArray(actual) && typeof expected === "number") {
    return actual.length === expected && new Set(actual.map(row => JSON.stringify(row))).size === expected &&
      actual.every(row => Array.isArray(row) && equal([...row].sort(),[...args[0]].sort()));
  }
  if (id === 1236 && Array.isArray(actual) && typeof expected === "number") return new Set(actual).size === expected;
  if (id === 297 && Array.isArray(actual)) return equal(expected,actual[0]);
  if ([352,677].includes(id) && Array.isArray(actual)) return equal(expected,actual.filter(v => v != null));
  if ([15,18,39,40,46,47,49,78,90].includes(id) && Array.isArray(actual) && Array.isArray(expected)) {
    const normalize = rows => rows.map(r => JSON.stringify(Array.isArray(r) && ![46,47].includes(id) ? [...r].sort() : r)).sort();
    return equal(normalize(expected), normalize(actual));
  }
  return equal(expected,actual);
}

// Only use the visible draft and language vocabulary. Never inspect the reference solution.
const practiceVocabulary = {
  python: {
    keywords:
      "return for in if elif else while break continue pass def class self True False None and or not is lambda from import as try except finally raise with yield async await nonlocal global del assert",
    functions:
      "len range enumerate max min sum sorted print list dict set tuple str int float bool zip map filter reversed abs all any round pow divmod isinstance type ord chr next iter super frozenset bytes bin hex input",
    methods:
      "append pop get add sort extend remove insert index count reverse copy clear keys values items update setdefault popitem discard union intersection difference split join strip replace find startswith endswith isdigit isalpha isalnum upper lower format bit_count bit_length appendleft popleft",
    fields: "val next left right",
    containers: {
      list: "append pop sort extend remove insert index count reverse copy clear",
      dict: "get keys values items update setdefault pop popitem copy clear",
      set: "add discard remove pop union intersection difference update copy clear",
    },
    modules: {
      heapq: "heappush heappop heapify heappushpop heapreplace nlargest nsmallest",
      collections: "Counter defaultdict deque OrderedDict namedtuple",
      bisect: "bisect_left bisect_right insort insort_left insort_right",
      math: "ceil floor sqrt isqrt gcd lcm factorial comb log log2 log10 prod pow",
      itertools: "accumulate combinations permutations product chain groupby pairwise",
      functools: "cache lru_cache reduce",
    },
  },
  javascript: {
    keywords:
      "return const let var function if else for of in while do break continue class this new true false null undefined async await yield try catch finally throw typeof switch case default import export",
    functions:
      "Number String Boolean Array Object Set Map Date Promise parseInt parseFloat isNaN setTimeout clearTimeout",
    methods:
      "push pop map filter reduce forEach sort slice splice shift unshift join split reverse concat includes indexOf find findIndex some every at fill get set add has delete keys entries values clear trim replace startsWith endsWith toLowerCase toUpperCase charCodeAt toString then catch",
    fields: "length size val next left right",
    modules: {
      Math: "max min floor ceil round abs pow sqrt log random trunc",
      Array: "from isArray of",
      Object: "keys values entries assign create fromEntries",
      console: "log error warn table",
      JSON: "parse stringify",
    },
  },
  sql: {
    keywords:
      "SELECT FROM WHERE JOIN LEFT RIGHT INNER OUTER CROSS ON AS AND OR NOT NULL IS IN CASE WHEN THEN ELSE END DISTINCT GROUP BY ORDER HAVING ASC DESC LIMIT OFFSET UNION ALL WITH OVER PARTITION ROWS BETWEEN LIKE EXISTS",
    functions:
      "COUNT SUM AVG MAX MIN ROUND RANK DENSE_RANK ROW_NUMBER LEAD LAG COALESCE IFNULL IF CAST LENGTH SUBSTR",
  },
};

// Skip quoted text and comments, including unfinished ones while typing.
function practiceCodePrefix(text, language) {
  const python = language === "python",
    sql = language === "sql";
  const comment = python ? "#" : sql ? "--" : "//";
  let clean = "",
    start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const line = text.startsWith(comment, i);
    const block = !python && text.startsWith("/*", i);
    if (!line && !block && ch !== "'" && ch !== '"' && (python || ch !== "\x60")) continue;
    clean += text.slice(start, i) + " ";
    if (line || block) {
      const end = text.indexOf(line ? "\n" : "*/", i + (line ? comment.length : 2));
      if (end === -1) return null;
      i = end + (block ? 1 : 0);
      if (line) clean += "\n";
    } else {
      const quote = python && text.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch;
      i += quote.length;
      while (i < text.length && !text.startsWith(quote, i)) {
        if (!sql && text[i] === "\\") i++;
        i++;
      }
      if (i >= text.length) return null;
      i += quote.length - 1;
    }
    start = i + 1;
  }
  return clean + text.slice(start);
}

function practiceCompletions(text, cursor, language, manual = false) {
  const vocab = practiceVocabulary[language];
  const before = text.slice(0, cursor);
  const prefix = before.match(/[\w$]*$/)[0];
  const start = cursor - prefix.length;
  const member = before[start - 1] === ".";
  if ((!manual && !member && prefix.length < 2) || /^\d/.test(prefix)) return null;
  const code = practiceCodePrefix(before.slice(0, start), language);
  if (code === null || /\b(?:def|class|function|const|let|var)\s+$/.test(code)) return null;
  const receiver = member && code.match(/([\w$]+)\??\.$/)?.[1];
  if (receiver && /^\d+$/.test(receiver)) return null;
  const tail = text.slice(cursor);
  const end = cursor + tail.match(/^[\w$]*/)[0].length;
  const options = new Map();
  const fragment = prefix.toLowerCase();
  function add(name, kind) {
    const key = name.toLowerCase();
    if (!key.startsWith(fragment) || options.has(name)) return;
    const callable = kind === "function" || kind === "method";
    const parens = callable && !/^\s*\(/.test(text.slice(end)) && !/\bimport\s+[^;\n]*$/.test(code);
    options.set(name, { name, kind, parens });
  }
  function words(list, kind) {
    for (const word of list?.split(" ") || []) add(word, kind);
  }
  const module = receiver && Object.hasOwn(vocab.modules || {}, receiver) && vocab.modules[receiver];
  const instance = receiver === "self" || receiver === "this";
  if (member) {
    if (receiver) {
      for (const match of code.matchAll(/([\w$]+)\.([a-zA-Z_$][\w$]*)(\()?/g)) {
        if (match[1] === receiver) add(match[2], match[3] ? "method" : "field");
      }
    }
    if (instance) {
      for (const match of code.matchAll(/\bdef\s+(\w+)\s*\(\s*self\b/g)) add(match[1], "method");
    } else if (module) {
      words(module, "method");
      if (receiver === "math") words("inf pi e", "field");
    } else {
      // Narrow suggestions only for simple, explicit container initializers.
      let container;
      if (vocab.containers && receiver) {
        for (const match of code.matchAll(/\b(\w+)\s*=(?!=)\s*(\[\]|\{\}|list\(|dict\(|set\(|.)/g)) {
          if (match[1] !== receiver) continue;
          const init = match[2];
          const type = init === "[]" ? "list" : init === "{}" ? "dict" : init.slice(0, -1);
          container = vocab.containers[type];
        }
      }
      words(container || vocab.methods, "method");
      if (!container) words(vocab.fields, "field");
    }
  } else {
    const reserved = new Set((vocab.keywords + " " + vocab.functions).split(" "));
    for (const match of code.matchAll(/\b(?:def|function)\s+([a-zA-Z_$][\w$]*)/g)) add(match[1], "function");
    for (const match of code.matchAll(/[a-zA-Z_$][\w$]*/g)) {
      const name = match[0];
      if (code[match.index - 1] !== "." && !reserved.has(language === "sql" ? name.toUpperCase() : name))
        add(name, "local");
    }
    words(vocab.keywords, "keyword");
    words(vocab.functions, "function");
    if (vocab.modules) {
      for (const name of Object.keys(vocab.modules)) add(name, "module");
      const imported = code.match(/\bfrom\s+(\w+)\s+import\s+[^;\n]*$/)?.[1];
      if (Object.hasOwn(vocab.modules, imported)) words(vocab.modules[imported], "function");
    }
  }
  // A finished identifier should not steal Enter from the editor.
  if (!manual && options.has(prefix) && !options.get(prefix).parens && cursor === end) return null;
  const items = [...options.values()]
    .filter((item) => item.parens || item.name !== prefix || end > cursor)
    .sort((a, b) => Number(b.name.startsWith(prefix)) - Number(a.name.startsWith(prefix)));
  return items.length ? { start, end, prefix, items: items.slice(0, 40) } : null;
}

// Match the editor's four-column tab stops, including mixed spaces and tabs.
function practiceIndentLevels(rows) {
  let previous = -1;
  const levels = [];
  rows.forEach((line, i) => {
    let column = 0;
    for (const ch of line) {
      if (ch === " ") column++;
      else if (ch === "\t") column += 4 - column % 4;
      else break;
    }
    levels.push(Math.floor(column / 4));
    if (!line.trim()) return;
    // Across blank rows, continue only the blocks shared by both sides.
    if (previous >= 0) {
      const shared = Math.min(levels[previous], levels[i]);
      for (let j = previous + 1; j < i; j++) levels[j] = Math.max(levels[j], shared);
    }
    previous = i;
  });
  return levels;
}

// Expand a plain delete only in leading whitespace. Native editing handles undo,
// selections, word deletion, line joins and single characters in the code.
function practiceIndentRange(text, cursor, forward) {
  const line = text.slice(0, cursor).split("\n").at(-1);
  if (!/^[ \t]*$/.test(line)) return null;
  const column = line.split("\t").at(-1).length;
  if (forward) {
    const count = 4 - (column % 4);
    return count > 1 && text.startsWith(" ".repeat(count), cursor) ? [cursor, cursor + count] : null;
  }
  const count = column % 4 || 4;
  return column && count > 1 ? [cursor - count, cursor] : null;
}

function practiceParentheses(text, start, end, key, language) {
  if (key !== "(" && key !== ")") return null;
  if (practiceCodePrefix(text.slice(0, start), language) === null) return null;
  if (key === ")") return start === end && text[start] === ")" ? {skip: true} : null;
  if (start === end && /[\w$]/.test(text[start] || "")) return null;
  return {insert: "(" + text.slice(start, end) + ")", cursor: end + 1};
}

// Use the letter key before an IME can combine it with the preceding word.
// Preserve other keyboard layouts, shortcuts, punctuation and virtual input.
function practiceDirectLetter(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented ||
      !event.cancelable || !/^Key[A-Z]$/.test(event.code)) return "";
  if (/^[a-zA-Z]$/.test(event.key)) return event.key;
  if (!["Process", "Unidentified"].includes(event.key) &&
      !/^[a-zđ]\p{M}+$/iu.test(event.key.normalize("NFD")) && !/^[đĐ]$/.test(event.key)) return "";
  const letter = event.code.slice(3);
  return Boolean(event.shiftKey) !== Boolean(event.getModifierState?.("CapsLock"))
    ? letter : letter.toLowerCase();
}

function bindPracticeTyping(area, button, preferences) {
  let pending;
  function refresh() {
    button.setAttribute("aria-pressed", String(preferences.direct));
    if (preferences.direct) area.lang = "en";
    else area.removeAttribute("lang");
  }
  refresh();
  button.onclick = () => {
    preferences.direct = !preferences.direct;
    refresh();
    area.focus();
  };
  function clear() { pending = null; }
  area.addEventListener("blur", clear);
  area.addEventListener("keyup", clear);
  area.addEventListener("pointerdown", clear);
  area.addEventListener("keydown", event => {
    clear();
    if (!preferences.direct || area.readOnly) return;
    const letter = practiceDirectLetter(event);
    if (!letter) return;
    event.preventDefault();
    // Keep typing in the native undo history and use the regular input handler.
    if (!document.execCommand?.("insertText", false, letter)) {
      area.setRangeText(letter, area.selectionStart, area.selectionEnd, "end");
      area.dispatchEvent(new InputEvent("input", { inputType: "insertText", data: letter, bubbles: true }));
    }
    pending = { text: area.value, cursor: area.selectionStart };
  });
  // Some IMEs send a non-cancelable composition update despite preventDefault.
  // Only correct a rewrite during this physical keypress, never pasted text.
  area.addEventListener("input", event => {
    if (!pending || !preferences.direct || area.readOnly) return;
    if (event.inputType !== "insertCompositionText" && event.inputType !== "insertFromComposition") {
      clear();
      return;
    }
    if (area.value !== pending.text) {
      area.value = pending.text;
      area.setSelectionRange(pending.cursor, pending.cursor);
    }
  }, true);
}

function createPracticeAutocomplete(area, toggle, language, tr, preferences) {
  toggle.setAttribute("aria-pressed", String(preferences.autocomplete));
  toggle.onclick = () => {
    preferences.autocomplete = !preferences.autocomplete;
    toggle.setAttribute("aria-pressed", String(preferences.autocomplete));
    area.focus();
  };

  const menu = document.createElement("div");
  menu.className = "pr-completions";
  menu.hidden = true;
  menu.innerHTML =
    '<div role="listbox" id="practiceSuggestions"></div><small>↑ ↓ &nbsp; · &nbsp; Tab / Enter &nbsp; · &nbsp; Esc</small>';
  const list = menu.firstElementChild;
  list.setAttribute("aria-label", tr("Gợi ý code", "Code suggestions"));
  area.setAttribute("aria-controls", list.id);
  area.setAttribute("aria-autocomplete", "list");
  const measure = document.createElement("pre");
  measure.className = "pr-measure";
  measure.setAttribute("aria-hidden", "true");
  const span = document.createElement("span");
  measure.append(span);
  area.after(measure, menu);
  let result,
    selected,
    inserting = false;
  const kinds = {
    local: tr("Tên", "Name"),
    keyword: tr("Từ khóa", "Keyword"),
    function: tr("Hàm", "Function"),
    method: tr("Phương thức", "Method"),
    field: tr("Thuộc tính", "Field"),
    module: "Module",
  };

  function hide() {
    result = null;
    menu.hidden = true;
    area.removeAttribute("aria-activedescendant");
  }

  function select(index) {
    const rows = list.children;
    rows[selected]?.setAttribute("aria-selected", "false");
    selected = (index + rows.length) % rows.length;
    const row = rows[selected];
    row.setAttribute("aria-selected", "true");
    area.setAttribute("aria-activedescendant", row.id);
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }

  function position() {
    if (!result) return;
    const style = getComputedStyle(area);
    const height = parseFloat(style.lineHeight);
    const before = area.value.slice(0, area.selectionStart).split("\n");
    span.textContent = before.at(-1);
    const x = area.offsetLeft + parseFloat(style.paddingLeft) + span.offsetWidth - area.scrollLeft;
    const y = parseFloat(style.paddingTop) + (before.length - 1) * height - area.scrollTop;
    const below = area.clientHeight - y - height;
    if (y < -height || below < -height) return hide();
    const above = below < menu.scrollHeight && y > below;
    const space = (above ? y : below) - menu.lastElementChild.offsetHeight - 10;
    list.style.maxHeight = Math.max(32, Math.min(160, space)) + "px";
    menu.style.left = Math.max(4, Math.min(x, area.parentElement.clientWidth - menu.offsetWidth - 4)) + "px";
    menu.style.top = (above ? y - menu.offsetHeight - 3 : y + height + 3) + "px";
  }

  function update(manual = false) {
    hide();
    if (!preferences.autocomplete || inserting || area.readOnly || area.selectionStart !== area.selectionEnd) return;
    result = practiceCompletions(area.value, area.selectionStart, language, manual);
    if (!result) return;
    list.replaceChildren();
    for (const [i, item] of result.items.entries()) {
      const row = document.createElement("div");
      row.setAttribute("role", "option");
      row.id = "pr-option-" + i;
      row.dataset.index = i;
      const label = document.createElement("code");
      const match = document.createElement("b");
      match.textContent = item.name.slice(0, result.prefix.length);
      label.append(match, item.name.slice(result.prefix.length) + (item.parens ? "()" : ""));
      const type = document.createElement("small");
      type.textContent = kinds[item.kind];
      row.append(label, type);
      list.append(row);
    }
    menu.hidden = false;
    list.scrollTop = 0;
    position();
    if (result) select(0);
  }

  function accept(index) {
    const { start, end, items } = result;
    const item = items[index];
    const insert = item.name + (item.parens ? "()" : "");
    replace(start, end, insert, start + insert.length - Number(item.parens));
  }

  function replace(start, end, insert, cursor) {
    hide();
    area.focus();
    area.setSelectionRange(start, end);
    inserting = true;
    try {
      // Use the native undo stack where the browser supports insertText.
      if (!document.execCommand?.("insertText", false, insert)) {
        area.setRangeText(insert, start, end, "end");
        area.oninput();
      }
      area.setSelectionRange(cursor, cursor);
    } finally {
      inserting = false;
    }
  }

  area.addEventListener("beforeinput", event => {
    if (inserting || area.readOnly || event.isComposing || !event.cancelable || event.inputType !== "insertText") return;
    const {selectionStart: start, selectionEnd: end} = area;
    const pair = practiceParentheses(area.value, start, end, event.data, language);
    if (!pair) return;
    event.preventDefault();
    if (pair.skip) {
      hide();
      area.setSelectionRange(end + 1, end + 1);
    } else replace(start, end, pair.insert, pair.cursor);
  });

  function keydown(event) {
    const key = event.key;
    if (preferences.autocomplete && (event.ctrlKey || event.metaKey) && event.code === "Space") {
      event.preventDefault();
      update(true);
      return true;
    }
    if (!result) return false;
    if (
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !["ArrowUp", "ArrowDown", "Enter", "Tab", "Escape"].includes(key)
    ) {
      if (key !== "Shift") hide();
      return false;
    }
    event.preventDefault();
    if (key === "Escape") hide();
    else if (key === "Tab" || key === "Enter") accept(selected);
    else select(selected + (key === "ArrowDown" ? 1 : -1));
    return true;
  }
  list.onmousedown = (event) => event.preventDefault();
  list.onclick = (event) => {
    const row = event.target.closest("[role=option]");
    if (result && row) accept(Number(row.dataset.index));
  };
  area.onblur = area.onpointerdown = area.oncompositionstart = hide;
  area.addEventListener("selectionchange", () => {
    if (
      result &&
      (area.selectionStart !== area.selectionEnd || area.selectionEnd !== result.start + result.prefix.length)
    )
      hide();
  });
  area.addEventListener("scroll", position);
  return { hide, update, keydown };
}

// Keep the original editor and debugger controls so selection, test state and
// event handlers survive the switch to a viewport-sized modal.
function bindCodeFullscreen(button, host, nodes, tr) {
  const expand = tr("Code toàn màn hình", "Full screen code");
  const collapse = tr("Thoát toàn màn hình", "Exit full screen");
  let dialog;
  function icon(open) {
    const label = open ? collapse : expand;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-expanded", String(open));
    const path = open ? "M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6" : "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6";
    button.innerHTML =
      '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      path +
      '"/></svg>';
  }
  icon(false);
  button.onclick = () => {
    if (dialog) return dialog.close();
    dialog = document.createElement("dialog");
    dialog.className = "code-fullscreen";
    dialog.setAttribute("aria-label", expand);
    host.append(dialog);
    const anchors = nodes.map((node) => {
      const anchor = document.createComment("code");
      node.before(anchor);
      dialog.append(node);
      return anchor;
    });
    dialog.onclose = () => {
      nodes.forEach((node, i) => anchors[i].replaceWith(node));
      dialog.remove();
      dialog = null;
      icon(false);
      button.focus({ preventScroll: true });
    };
    icon(true);
    dialog.showModal();
    (dialog.querySelector("textarea") || button).focus({ preventScroll: true });
  };
}

function createPracticeSession(problem, run, answer) {
  const preferences = { autocomplete: true, direct: true };
  const root = document.createElement("section");
  root.className = "practice";
  const find = selector => root.querySelector(selector);
  const esc = escapeHtml;
  const approach = Number(run.params.approach) || 1;
  let tr, spec, current = 0, code, draftKey, results = [];
  let busy = false, sample = false, message = "", worker, timer, serial = 0;
  // Some lessons show two Python solutions together without an approach picker.
  const paired = run.params.approach == null && problem.code2?.some(line => /^(class|def) /.test(line));
  let sampleBlock = 1;
  function editorSource() {
    if (!sample) return code;
    if (sampleBlock === 2) return problem.code2.join("\n");
    const localized = approach === 1 && tr(problem.codeVi, problem.codeEn);
    return localized ? localized.join("\n") : spec.source;
  }

  async function prepare() {
    const response = await fetch(`/api/problem/${problem.id}/live-args`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ input:run.input, params:run.params, codeBlock:approach, practice:true }),
    });
    if (!response.ok && response.status !== 400) throw new Error(String(response.status));
    spec = practiceSpec(problem, run, response.ok ? await response.json() : null, answer);
    draftKey = `practice:${problem.id}:${approach}:${spec.sql ? "sql" : spec.method}`;
    code = spec.starter;
    try { code = sessionStorage.getItem(draftKey) ?? code; } catch { /* Storage is optional. */ }
  }

  function remember() {
    code = find("#practiceCode").value;
    try { sessionStorage.setItem(draftKey, code); } catch { /* Keep the in-memory draft. */ }
    results = [];
    message = "";
    status();
  }

  function stop() {
    serial++;
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
    busy = false;
    message = "";
  }

  function status() {
    const test = spec.cases[current];
    const result = results[current];
    const passed = results.filter(r => r?.ok).length;
    find(".pr-status").textContent = message || (results.length
      ? tr(`Đạt ${passed}/${spec.cases.length} test`, `${passed}/${spec.cases.length} passed`)
      : tr("Chưa chạy", "Not run"));
    const button = find(".pr-run");
    button.textContent = busy ? tr("■ Dừng", "■ Stop") : tr("▶ Chạy test", "▶ Run tests");
    find("#practiceCode").readOnly = busy || sample;
    find(".pr-reset").disabled = busy || sample;
    find(".pr-sample").disabled = busy;
    if (sample && paired) find(".pr-approach").disabled = busy;
    find(".pr-tabs").innerHTML = spec.cases.map((_,i) =>
      `<button data-test="${i}" aria-pressed="${i === current}" class="${results[i] ? (results[i].ok ? "good" : "wrong") : ""}">
        ${results[i] ? (results[i].ok ? "✓ " : "✕ ") : ""}Test ${i+1}</button>`).join("") +
      `<button data-add aria-label="${tr("Thêm test", "Add test")}" ${busy ? "disabled" : ""}>＋</button>`;
    find(".pr-case").innerHTML = `<label>${tr("Đối số", "Arguments")} · JSON
        <textarea rows="2" data-field="args" spellcheck="false" ${busy || !test.custom ? "readonly" : ""}>${esc(test.args)}</textarea></label>
      <label>${tr("Mong đợi", "Expected")}
        <textarea rows="1" data-field="expected" spellcheck="false" ${busy || !test.custom ? "readonly" : ""}>${esc(test.expected)}</textarea></label>
      ${result ? `<div class="pr-actual ${result.ok ? "good" : "wrong"}">${result.ok ? tr("✓ Đúng", "✓ Passed") :
        result.error ? tr("Lỗi", "Error") : tr("✕ Nhận được", "✕ Actual")}
        <pre>${esc(result.error || result.value)}</pre></div>` : ""}
      ${spec.harness && !spec.sql ? `<details><summary>${tr("Cách gọi hàm", "Example call")}</summary><pre>${esc(spec.harness)}</pre></details>` : ""}
      ${[382,398,470,478,497,519,528,710].includes(spec.id) ? tr("Đáp án là một ví dụ. Test kiểm tra giá trị hợp lệ, không kiểm tra phân phối xác suất.", "The expected value is an example. Tests check valid draws, not their distribution.") : ""}
      ${test.custom ? `<button data-remove ${busy ? "disabled" : ""}>${tr("Xóa test", "Remove test")}</button>` : ""}`;
  }

  async function execute() {
    if (busy) { stop(); results = []; status(); return; }
    const token = ++serial;
    results = [];
    const program = editorSource();
    if (program.trim() === spec.starter.trim() || !program.trim()) {
      message = tr("Viết lời giải trước khi chạy.", "Write your solution first.");
      status();
      find("#practiceCode").focus();
      return;
    }
    const tests = [];
    for (const [i,test] of spec.cases.entries()) {
      try {
        JSON.parse(test.expected);
        tests.push(practiceCall(spec,test));
      } catch {
        current = i;
        message = tr("Kiểm tra lại JSON", "Check the JSON");
        results[i] = {error: tr("Nhập đối số dưới dạng mảng và đáp án dưới dạng JSON.", "Use an array of arguments and a JSON expected value.")};
        status();
        return;
      }
    }
    busy = true;
    message = tr("Đang tải…", "Loading…");
    status();
    const finish = error => {
      if (token !== serial) return;
      stop();
      message = error || "";
      const failed = results.findIndex(r => r && !r.ok);
      if (failed !== -1) current = failed;
      status();
    };
    const timeout = ms => {
      clearTimeout(timer);
      timer = setTimeout(() => finish(tr("Quá thời gian. Kiểm tra vòng lặp.", "Timed out. Check your loops.")), ms);
    };
    try {
      timeout(30000);
      if (!spec.js) await ensureLiveEditorRuntime();
      if (serial !== token) return;
      worker = new Worker("practice-worker.js?v=3");
      worker.onerror = event => finish(event.message || tr("Không tải được bộ chạy.", "Runner unavailable."));
      worker.onmessage = ({data}) => {
        if (token !== serial) return;
        const {index, type, value, error} = data;
        if (type === "error") return finish(error);
        if (type === "done") return finish();
        if (type === "running") {
          timeout(5000);
          message = tr(`Đang chạy test ${index+1}…`, `Running test ${index+1}…`);
        } else if (type === "result") {
          try {
            const ok = !error && value !== "undefined" && practiceMatches(spec.id, tests[index].args,
              JSON.parse(spec.cases[index].expected), JSON.parse(value), tests[index].design);
            results[index] = { ok, value, error };
          } catch {
            results[index] = {error:tr("Kiểm tra kiểu dữ liệu của test.", "Check the test data types.")};
          }
        }
        status();
      };
      worker.postMessage({id:spec.id, method:spec.method, javascript:spec.js, code:practiceProgram(spec,program), tests,
        harness:spec.harness, prelude:spec.prelude, tracer:spec.js ? null : TRACER_PY});
    } catch (error) { finish(error.message); }
  }

  function editor() {
    const area = find("#practiceCode"), lines = find(".pr-lines"), paint = find(".pr-paint");
    area.value = editorSource();
    area.setAttribute("aria-label",sample ? tr("Code mẫu", "Sample code") : tr("Code của bạn", "Your code"));
    function sync() {
      const rows = area.value.split("\n");
      lines.textContent = rows.map((_,i) => i+1).join("\n");
      const levels = practiceIndentLevels(rows);
      paint.innerHTML = rows.map((line, i) => {
        const guides = levels[i] ? `<span class="pr-guides" style="--levels:${levels[i]}"></span>` : "";
        const html = spec.js ? esc(line).replace(/\b(async|await|new|class|function|let|const|var|yield|return|if|else|for|of|this|true|false|null)\b/g,
          '<span class="py-kw">$1</span>') : highlightPython(line, spec.sql ? "sql" : "python");
        return guides + html;
      }).join("\n") + "\n";
      scroll();
    }
    function scroll() {
      paint.scrollTop = lines.scrollTop = area.scrollTop;
      paint.scrollLeft = area.scrollLeft;
    }
    area.onscroll = scroll;
    const language = spec.js ? "javascript" : spec.sql ? "sql" : "python";
    if (!sample) bindPracticeTyping(area, find(".pr-direct"), preferences);
    const complete = sample ? null : createPracticeAutocomplete(area, find(".pr-complete-toggle"), language, tr, preferences);
    area.oninput = event => {
      sync();
      remember();
      if (event?.inputType === "insertText" && !event.isComposing) complete?.update();
      else complete?.hide();
    };
    area.onbeforeinput = event => {
      if (area.readOnly || event.isComposing || area.selectionStart !== area.selectionEnd) return;
      if (!["deleteContentBackward","deleteContentForward"].includes(event.inputType)) return;
      const cursor = area.selectionStart;
      if (event.inputType === "deleteContentBackward" && area.value[cursor - 1] === "(" && area.value[cursor] === ")"
          && practiceCodePrefix(area.value.slice(0, cursor - 1), language) !== null) {
        area.setSelectionRange(cursor - 1, cursor + 1);
        return;
      }
      const range = practiceIndentRange(area.value, area.selectionStart, event.inputType === "deleteContentForward");
      if (range) area.setSelectionRange(...range);
    };
    area.onkeydown = event => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        complete?.hide();
        execute();
        return;
      }
      if (busy || sample || complete.keydown(event)) return;
      if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey || !["Tab","Enter"].includes(event.key)) return;
      event.preventDefault();
      const before = area.value.slice(0,area.selectionStart).split("\n").at(-1);
      const indent = before.match(/^\s*/)[0] + (/[:{]\s*$/.test(before) ? "    " : "");
      area.setRangeText(event.key === "Tab" ? "    " : "\n" + indent, area.selectionStart, area.selectionEnd, "end");
      area.oninput();
    };
    sync();
  }

  function render() {
    const expanded = !!find(".code-fullscreen[open]");
    const goal = String(pick(problem.statement) || pick(problem.title))
      .split(/Nhập các tham số theo thứ tự|Enter arguments in order|JavaScript thực thi thật|Executes a SQLite adaptation/)[0];
    root.innerHTML = `<div class="pr-goal"><span>${esc(goal)}</span></div>
      <div class="pr-work">
        <div class="pr-code">
          <div class="pr-bar"><strong>${spec.js ? "JavaScript" : spec.sql ? "SQL" : "Python"}</strong>
          ${sample && paired ? `<select class="pr-approach" aria-label="${tr("Cách giải", "Approach")}">
            ${[1,2].map(n => `<option value="${n}" ${sampleBlock === n ? "selected" : ""}>${tr("Cách", "Approach")} ${n}</option>`).join("")}
          </select>` : ""}
          ${sample ? "" : `<button class="pr-complete-toggle" aria-label="${tr("Gợi ý code", "Autocomplete")}" title="${tr("Gợi ý code", "Autocomplete")} · Ctrl + Space"><span>${tr("Gợi ý code", "Autocomplete")}</span></button>`}
          <button class="pr-sample" aria-controls="practiceCode" aria-pressed="${sample}">${sample ? tr("← Bài của tôi", "← My code") : tr("Code mẫu", "Sample code")}</button>
          <button class="pr-reset" aria-label="${tr("Làm lại", "Reset")}" title="${tr("Làm lại", "Reset")}">↺ <span>${tr("Làm lại", "Reset")}</span></button>
          <button class="code-full-btn" type="button" aria-controls="practiceCode"></button></div>
          <div class="pr-editor">
            <pre class="pr-lines" aria-hidden="true"></pre><pre class="pr-paint" aria-hidden="true"></pre>
            <textarea id="practiceCode" aria-label="${tr("Code của bạn", "Your code")}" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" wrap="off"></textarea>
          </div>
          <div class="pr-bar">
            ${sample ? "" : `<button type="button" class="pr-direct" aria-label="${tr("Gõ ABC, bỏ qua Telex", "Direct ABC typing, bypass Telex")}"
              title="${tr("Bật ABC để bỏ qua Telex. Tắt để gõ tiếng Việt.", "Enable ABC to bypass Telex. Turn off for Vietnamese input.")}">ABC</button>`}
            <span class="pr-status" role="status"></span><button class="pr-run"></button>
          </div>
        </div>
        <div class="pr-tests"><div class="pr-tabs"></div><div class="pr-case"></div></div>
      </div>`;
    editor();
    status();
    const fullscreen = find(".code-full-btn");
    bindCodeFullscreen(fullscreen, root, [find(".pr-work")], tr);
    if (expanded) fullscreen.click();
    function switchSource(focus) {
      message = "";
      results = [];
      render();
      find(focus).focus();
    }
    find(".pr-sample").onclick = () => {
      sample = !sample;
      switchSource(".pr-sample");
    };
    if (sample && paired) find(".pr-approach").onchange = event => {
      sampleBlock = Number(event.target.value);
      switchSource(".pr-approach");
    };
    find(".pr-reset").onclick = () => {
      if (code === spec.starter || !confirm(tr("Xóa code đã viết và trở về khung ban đầu?", "Discard your draft and restore the starter?"))) return;
      const area = find("#practiceCode");
      area.value = spec.starter;
      area.oninput();
      area.focus();
    };
    find(".pr-run").onclick = execute;
    find(".pr-tests").onclick = event => {
      const target = event.target.closest("button");
      if (!target) return;
      if (target.hasAttribute("data-add")) {
        spec.cases.push({...spec.cases[current],custom:true});
        current = spec.cases.length-1;
      } else if (target.hasAttribute("data-remove")) {
        spec.cases.splice(current,1);
        results.splice(current,1);
        current--;
      } else current = Number(target.dataset.test);
      status();
      if (target.hasAttribute("data-add")) find("[data-field=args]").select();
    };
    find(".pr-case").oninput = ({target}) => {
      const test = spec.cases[current];
      if (!test.custom) return;
      test[target.dataset.field] = target.value;
      results[current] = null;
      find(".pr-actual")?.remove();
      find(`[data-test="${current}"]`).textContent = `Test ${current+1}`;
      find(`[data-test="${current}"]`).className = "";
      find(".pr-status").textContent = tr("Chưa chạy", "Not run");
    };
  }

  let loading;
  async function mount(header, translate) {
    tr = translate;
    header.append(root);
    if (!spec) {
      root.textContent = tr("Đang chuẩn bị bài tập…", "Preparing exercise…");
      try { await (loading ??= prepare()); }
      catch {
        loading = null;
        root.textContent = tr("Không tải được ví dụ. ", "Could not load the example. ");
        const retry = document.createElement("button");
        retry.textContent = tr("Thử lại", "Retry");
        retry.onclick = () => mount(header,tr);
        root.append(retry);
        return;
      }
    }
    render();
  }
  return { mount, stop };
}
