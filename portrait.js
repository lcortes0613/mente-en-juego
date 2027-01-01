// Shared preset artwork for the profile editor and shop visitors.
const characterArt=(()=>{
const colors=[
 ['#ffdfba','#f3b383','#cc8356','#975332','#69361f','#48241f'],
 null,
 ['#291d33','#623522','#bb5124','#edac42','#7142aa','#147c94'],
 ['#7641cb','#1676bd','#138678','#db483f','#ed9027','#d43683'],
 ['#333468','#21669c','#5c3a80','#af4f33'],
 ['#fff2cd','#fa8c21','#1dab9c','#db4159','#8041c1']
];
const portrait=(a,prefix,mood=0)=>{
 const [skin,h,hair,shirt,legs,shoe,face,acc]=a;
 const url=id=>'url(#'+prefix+id+')';
 const bean=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
 const ball=(x,y,r)=>bean(x,y,r,r,url('hair'));
 const skinC=colors[0][skin], locks=colors[2][hair],top=colors[3][shirt],pants=colors[4][legs],shoes=colors[5][shoe];
 const mat=(id,c)=>`<radialGradient id="${prefix+id}" cx=".35" cy=".23" r=".86"><stop stop-color="color-mix(in srgb,${c} 79%,white)"/><stop offset=".46" stop-color="${c}"/><stop offset=".87" stop-color="color-mix(in srgb,${c} 75%,#321831)"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
 const braid=x=>Array.from({length:6},(_,i)=>ball(x+(i%2?2:-2),89+i*11,10-i*.6)).join('')+bean(x,150,7,4,'#ffc844');
 const side=(mirror)=>`<g class="${mirror?"rightSide":"leftSide"}" transform="${mirror?'translate(200 0) scale(-1 1)':''}">
 <g class="leg"><rect x="66" y="188" width="30" height="53" rx="13" fill="${url('pants')}"/>
 <rect x="59" y="225" width="39" height="25" rx="12" fill="${url('shoe')}"/>
 <path d="M62 244q17 4 33 0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
 <path d="M73 231l11 2m-13 4 11 2" stroke="white" stroke-width="3"/>
 </g><g class="arm"><path d="M70 149L49 186" stroke="${url('skin')}" stroke-width="19" stroke-linecap="round"/>
 ${bean(48,186,12,13,url('skin'))}
 <path d="M71 145L${a[9]?52:57} ${a[9]?177:166}" stroke="${url('top')}" stroke-width="27" stroke-linecap="round"/>
 </g></g>`;
 const eye=x=>`<g transform="translate(${x} 86)">${bean(0,0,12,15,'#fffaf3')}${bean(1,0,9.6,13,'#4d2e31')}${bean(1,-2,8,10,'#241a30')}${bean(-2,-6,3.5,3.5,'white')}${bean(5,3,1.6,1.6,'white')}</g>`;
 return `<svg viewBox="0 -8 200 275" aria-hidden="true"><defs>${[['skin',skinC],['hair',locks],['top',top],['pants',pants],['shoe',shoes]].map(k=>mat(...k)).join('')}</defs>
 ${bean(100,250,58,7,'#39234a24')}
 ${h===2?'<rect x="31" y="43" width="138" height="118" rx="40" fill="'+url('hair')+'"/>':''}
 ${h===1?[42,158].map(x=>ball(x,43,34)).join(''):''}
 ${side(false)+side(true)}
 <rect x="64" y="136" width="72" height="67" rx="19" fill="${url('top')}"/>
 <path d="M68 190q32 6 64 0" stroke="#fff" opacity=".55" stroke-width="4"/>
 <path d="m100 151 5 10 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" fill="#ffdf5a" stroke="#fffae8" stroke-width="2"/>
 ${a[9]===1?`<rect x="64" y="133" width="72" height="70" rx="18" fill="${url('top')}"/>
 <path d="M70 135Q68 151 100 149Q132 151 130 135" fill="none" stroke="${top}" stroke-width="14"/>
 <path d="M87 150l-2 16m28-16 2 16" stroke="#fff3d7" stroke-width="3" stroke-linecap="round"/>
 <path d="M82 174h36l9 15H73Z" fill="#3f254640" stroke="#ffffff80" stroke-width="2"/>`:
 a[9]===2?`<rect x="64" y="133" width="72" height="70" rx="17" fill="${url('top')}"/>
 <path d="M67 153H133M66 170H134M66 187H134" stroke="#25143555" stroke-width="4"/>
 <path d="M100 135v67" stroke="#ffefc5" stroke-width="3"/><path d="M76 173l10 12m38-12-10 12" stroke="white" stroke-width="3"/>`:''}
 ${bean(100,134,17,11,skinC)}
 <g transform="translate(9 12) scale(.91)">
 ${bean(100,69,69,60,url('hair'))}
 ${[39,161].map(x=>bean(x,90,14,16,url('skin'))).join('')}
 <rect x="37" y="29" width="126" height="108" rx="52" fill="${url('skin')}"/>
 <path d="M36 84Q16 19 89 12Q167 2 164 82Q139 70 130 43Q92 69 52 55Z" fill="${url('hair')}"/>
 ${h===0||h===3?[46,66,88,111,133,153].map((x,i)=>ball(x,[46,34,30,28,36,47][i],19)).join(''):''}
 ${h===4?Array.from({length:13},(_,i)=>ball(100+60*Math.cos(Math.PI+i*.2618),58+35*Math.sin(Math.PI+i*.2618),22)).join(''):''}
 ${h===3?braid(36)+braid(164):''}
 <path d="${["M62 67q9-6 19-2m38 0q10-4 19 2","M60 63Q70 54 83 60M117 69Q128 64 139 69","M60 62L84 70M116 70L140 62","M58 58L85 72M115 72L142 58"][mood]}" stroke="${locks}" stroke-width="4" fill="none" stroke-linecap="round"/>
 ${eye(73)}${face===2?'<path d="M117 87q10-11 20 0" stroke="#321b30" stroke-width="5" stroke-linecap="round" fill="none"/>':eye(127)}
 ${[58,142].map(x=>bean(x,104,10,5,mood>=2?'#ff544798':'#ef62644a')).join('')}
 ${bean(100,101,5,3,'#9b45264d')}
 ${mood===1?bean(100,115,5,6,"#703533"):mood?`<path d="M87 117Q100 ${mood===2?109:102} 113 117" fill="none" stroke="#56213a" stroke-width="5" stroke-linecap="round"/>`:face===1?'<path d="M85 110Q100 114 115 110Q100 137 85 110" fill="#642334"/><path d="M94 119q6-5 12 0" stroke="#ff8991" stroke-width="4"/>':'<path d="M90 112q10 10 20 0" fill="none" stroke="#5a2633" stroke-width="4" stroke-linecap="round"/>'}
 ${acc===1?'<g fill="none" stroke="#39244e" stroke-width="4"><circle cx="73" cy="86" r="20"/><circle cx="127" cy="86" r="20"/><path d="M93 85q7-6 14 0"/></g>':acc===2?'<path d="M33 84V65a67 56 0 0 1 134 0v19" stroke="#ffb326" stroke-width="9" fill="none"/>'+[32,168].map(x=>bean(x,88,12,21,'#5936b4')+bean(x,88,7,14,'#ffbe3e')).join(''):''}
 ${acc===3?`<path d="M25 53Q20 -10 100 -10T175 53Z" fill="#ee9725"/>
 <path d="M42 41Q47 5 66 1M61 41Q65 6 80 -4M85 40L91 -6M115 40L109 -6M139 41Q135 6 120 -4M158 41Q153 5 134 1" stroke="#ffc75b" fill="none" stroke-width="4" stroke-linecap="round"/>
 <path d="M28 52Q100 24 172 52" stroke="#b9621a" stroke-width="25" stroke-linecap="round" fill="none"/>
 <path d="M28 49Q100 21 172 49" stroke="#ffbb3e" stroke-width="23" stroke-linecap="round" fill="none"/>`:''}</g>
 </svg>`;
};
return {colors,portrait};
})();
