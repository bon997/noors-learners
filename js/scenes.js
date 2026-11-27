// Scene pictures for the widescreen side panel. Canvas 440 x 720, ground line about y 650.
// Flat cartoon style matching the quiz: navy outlines, soft colours. No faces of people.
(function(){
const N='#1D2156', S=`stroke="${N}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, S3=`stroke="${N}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow)"/>`;
const star=(x,y,r,f='#FFD54A')=>`<path d="M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z" fill="${f}" ${S3}/>`;
const palm=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" ${S}>
  <path d="M0 0 Q-8 -90 12 -170" fill="none" stroke="#9A6A3A" stroke-width="14"/><path d="M0 0 Q-8 -90 12 -170" fill="none" stroke="${N}" stroke-width="3" opacity=".25"/>
  <path d="M12 -170 Q-34 -190 -60 -160 Q-24 -176 12 -164Z" fill="#2E9E73"/><path d="M12 -170 Q58 -200 86 -168 Q50 -182 14 -164Z" fill="#2E9E73"/>
  <path d="M12 -170 Q-12 -222 -44 -224 Q-8 -206 10 -168Z" fill="#33C49B"/><path d="M12 -170 Q34 -224 70 -228 Q36 -206 16 -168Z" fill="#33C49B"/>
  <circle cx="4" cy="-158" r="8" fill="#C2410C"/><circle cx="18" cy="-156" r="8" fill="#C2410C"/></g>`;
const cup=(x,y)=>`<g ${S3}><path d="M${x-20} ${y-40} h40 l-5 40 h-30z" fill="#fff"/><path d="M${x-17} ${y-30} h34 l-4 28 h-26z" fill="#7DCBFC" stroke="none"/></g>`;
const dates=(x,y)=>`<g ${S3}><ellipse cx="${x}" cy="${y}" rx="62" ry="16" fill="#C98A4B"/><ellipse cx="${x}" cy="${y-6}" rx="56" ry="12" fill="#E0A96D"/>
  ${[-36,-14,8,30].map((d,i)=>`<ellipse cx="${x+d}" cy="${y-16-(i%2)*6}" rx="13" ry="9" fill="#7A3E16"/>`).join('')}</g>`;
const book=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" ${S}/><path d="M${x+14} ${y+6}v${h-12}M${x+w-14} ${y+6}v${h-12}" ${S3} fill="none"/>`;
const tent=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" ${S}><path d="M-60 0 L0 -70 L60 0Z" fill="#fff"/><path d="M0 -70 L-14 0 M0 -70 L14 0" fill="none"/><path d="M-10 0 L0 -40 L10 0Z" fill="#C9D6EE"/></g>`;
const minaret=(x,y,h,c='#2BB58F')=>`<g><rect x="${x-14}" y="${y-h}" width="28" height="${h}" fill="${c}" ${S3}/><rect x="${x-21}" y="${y-h*.62}" width="42" height="10" rx="3" fill="#FFC53D" ${S3}/><path d="M${x-17} ${y-h} L${x} ${y-h-50} L${x+17} ${y-h}Z" fill="#33C49B" ${S3}/><path d="M${x} ${y-h-50}v-18" stroke="#FFC53D" stroke-width="4"/><circle cx="${x}" cy="${y-h-72}" r="6" fill="#FFC53D"/></g>`;
const dome=(x,y,r,c)=>`<path d="M${x-r} ${y} a${r} ${r*.95} 0 0 1 ${2*r} 0z" fill="${c}" ${S}/><path d="M${x} ${y-r*.95}v-22" stroke="#FFC53D" stroke-width="5"/><path d="M${x+8} ${y-r*.95-26} a10 10 0 1 1 -2 -14 a7 7 0 1 0 2 14z" fill="#FFC53D"/>`;
const sheep=(x,y)=>`<g ${S3}><ellipse cx="${x}" cy="${y-26}" rx="34" ry="24" fill="#fff"/><circle cx="${x-18}" cy="${y-40}" r="12" fill="#fff"/><circle cx="${x+16}" cy="${y-42}" r="12" fill="#fff"/><ellipse cx="${x+36}" cy="${y-30}" rx="12" ry="10" fill="#3A3D4F"/><path d="M${x-16} ${y-6}v14M${x+14} ${y-6}v14" stroke-width="5"/></g>`;

const SC={
kaaba:`${glow(220,470,200)}
  <ellipse cx="220" cy="640" rx="200" ry="44" fill="#F4F7FB" ${S}/><ellipse cx="220" cy="638" rx="150" ry="30" fill="none" stroke="#C9D6EE" stroke-width="4"/>
  ${minaret(46,640,210)}${minaret(396,640,190)}
  <g ${S}><path d="M120 450 L222 478 L222 628 L120 600 Z" fill="#20222E"/><path d="M222 478 L310 450 L310 600 L222 628 Z" fill="#2E3142"/><path d="M120 450 L208 424 L310 450 L222 478 Z" fill="#3E4256"/>
  <path d="M120 472 L222 500 L222 516 L120 488 Z" fill="#F5C542"/><path d="M222 500 L310 472 L310 488 L222 516 Z" fill="#E0AE2E"/><path d="M244 540 L270 531 L270 592 L244 601 Z" fill="#F5C542"/></g>`,
greendome:`${glow(220,450,200)}
  <rect x="40" y="520" width="360" height="130" fill="#F4F7FB" ${S}/>${[70,130,190,250,310,370].map(x=>`<path d="M${x-18} 650 v-60 a18 18 0 0 1 36 0 v60" fill="#C9D6EE" ${S3}/>`).join('')}
  ${dome(220,520,92,'#2EB872')}${minaret(56,520,170,'#F4F7FB')}${minaret(384,520,190,'#F4F7FB')}`,
quran:`${glow(220,470,190)}
  <g ${S}><path d="M118 645 L300 500 L322 518 L140 663 Z" fill="#C98A4B"/><path d="M302 645 L120 500 L98 518 L280 663 Z" fill="#B0733A"/>
  <path d="M60 450 Q140 428 220 470 Q300 428 380 450 L380 540 Q300 518 220 560 Q140 518 60 540 Z" fill="#2E9E73"/>
  <path d="M76 438 Q148 416 220 458 L220 546 Q148 506 76 528 Z" fill="#FFFBEF"/><path d="M364 438 Q292 416 220 458 L220 546 Q292 506 364 528 Z" fill="#FFFBEF"/></g>
  <g stroke="#A9B4D0" stroke-width="3" stroke-linecap="round" fill="none">${[0,16,32,48,64].map(d=>`<path d="M94 ${452+d} Q150 ${436+d} 204 ${466+d}"/><path d="M346 ${452+d} Q290 ${436+d} 236 ${466+d}"/>`).join('')}</g>
  <path d="M216 546 v46 l8 -8 l8 8 v-46" fill="#FF6B7A" ${S3}/>`,
books:`${glow(220,500,180)}
  <rect x="40" y="612" width="360" height="22" rx="4" fill="#C98A4B" ${S}/>
  ${book(70,540,180,36,'#FF8A80')}${book(84,504,160,36,'#FFD54A')}${book(64,468,176,36,'#B3A5FF')}${book(92,432,140,36,'#4ADE80')}
  <g transform="rotate(-8 330 520)">${book(290,400,60,170,'#62BFFB')}</g>${book(355,430,46,178,'#FF8A80')}
  <path d="M60 612v-36M380 612v-6" ${S3}/><path d="M250 470 q16 -30 40 -20" fill="none" stroke="#FFD54A" stroke-width="5"/>${star(300,360,16)}`,
cave:`<path d="M-10 650 L60 380 Q130 300 220 310 Q330 300 390 400 L450 650Z" fill="#B98A5E" ${S}/>
  <path d="M60 470 Q90 440 120 470M300 420 Q330 400 350 430" fill="none" ${S3}/>
  <path d="M150 650 Q150 520 220 500 Q290 520 290 650Z" fill="#3A2A20" ${S}/>${glow(220,600,90)}
  <path d="M190 520 Q220 470 252 522" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M200 506 L240 540 M240 506 L200 540 M220 500 V546 M196 524 H244" stroke="#fff" stroke-width="2" opacity=".85"/>
  ${star(340,330,12)}${star(90,330,9)}`,
ark:`<path d="M0 600 Q55 575 110 600 T220 600 T330 600 T440 600 V720 H0Z" fill="#4AA8E8" ${S}/>
  <g ${S}><path d="M70 520 L370 520 L330 600 L110 600 Z" fill="#B0733A"/><path d="M90 540 H350M100 565 H342" fill="none" stroke-width="3"/>
  <rect x="150" y="440" width="140" height="80" fill="#C98A4B"/><path d="M140 444 L220 400 L300 444Z" fill="#E0A96D"/>
  <rect x="176" y="466" width="26" height="26" rx="4" fill="#FFD54A"/><rect x="238" y="466" width="26" height="26" rx="4" fill="#FFD54A"/></g>
  <path d="M0 630 Q55 610 110 630 T220 630 T330 630 T440 630" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>
  <g ${S3}><path d="M330 330 q20 -16 40 0 q20 -16 40 0" fill="none"/></g>`,
whale:`<path d="M0 560 Q55 540 110 560 T220 560 T330 560 T440 560 V720 H0Z" fill="#3D8FD6" ${S}/>
  <g ${S}><path d="M60 560 Q70 450 210 440 Q330 436 360 520 L410 480 L400 560 L360 552 Q320 640 200 640 Q80 640 60 560Z" fill="#5B6FD8"/>
  <path d="M90 590 Q200 630 320 586" fill="none" stroke-width="4"/></g><circle cx="128" cy="510" r="9" fill="${N}"/><circle cx="131" cy="507" r="3" fill="#fff"/>
  <path d="M200 440 q-10 -40 -30 -50 M200 440 q0 -46 4 -60 M200 440 q14 -40 34 -48" fill="none" stroke="#7DCBFC" stroke-width="6" stroke-linecap="round"/>
  <path d="M0 600 Q55 585 110 600 T220 600 T330 600 T440 600" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>${star(360,330,12)}`,
sea:`${glow(220,420,150)}
  <path d="M-10 660 L-10 400 Q20 380 50 400 T110 400 T170 400 L190 660Z" fill="#3D8FD6" ${S}/><path d="M450 660 L450 400 Q420 380 390 400 T330 400 T270 400 L250 660Z" fill="#3D8FD6" ${S}/>
  <path d="M10 440 Q40 425 70 440 T130 440M10 500 Q40 485 70 500 T130 500M10 560 Q40 545 70 560 T150 560M430 440 Q400 425 370 440 T310 440M430 500 Q400 485 370 500 T310 500M430 560 Q400 545 370 560 T290 560" fill="none" stroke="#9FD8FF" stroke-width="5" stroke-linecap="round"/>
  <path d="M190 660 L250 660 L240 480 L200 480Z" fill="#F2D49B" ${S3}/>${star(220,380,16)}`,
basket:`<path d="M0 540 Q55 525 110 540 T220 540 T330 540 T440 540 V720 H0Z" fill="#4AA8E8" ${S}/>
  <g ${S}><path d="M100 540 Q100 620 220 624 Q340 620 340 540Z" fill="#C98A4B"/><path d="M114 560 H326M126 584 H314M150 606 H290" fill="none" stroke-width="3"/>
  <path d="M112 540 Q220 480 328 540" fill="#fff"/><path d="M150 520 Q220 500 290 520" fill="none" stroke="#7DCBFC" stroke-width="4"/></g>
  <g ${S3}><path d="M34 540 v-140 M28 460 q-18 -20 -6 -40 M40 460 q18 -24 4 -44 M34 490 q-16 -10 -24 -30 M34 510 q18 -12 26 -32" fill="none" stroke="#2E9E73" stroke-width="5"/>
  <path d="M408 540 v-150 M402 460 q-18 -20 -6 -40 M414 470 q18 -24 4 -44" fill="none" stroke="#2E9E73" stroke-width="5"/></g>
  <path d="M0 600 Q55 585 110 600 T220 600 T330 600 T440 600M0 650 Q55 635 110 650 T220 650 T330 650 T440 650" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>${star(220,400,16)}${glow(220,430,120)}`,
camel:`<path d="M-10 660 Q120 600 230 640 T450 620 V720 H-10Z" fill="#F2D49B" ${S}/>${palm(380,640,.9)}
  <g ${S}><path d="M90 560 Q100 480 150 470 Q170 430 200 470 Q230 430 250 480 Q270 470 280 500 L300 420 Q306 396 330 400 L346 414 L330 424 L318 512 Q312 560 280 566 L280 640 L262 640 L258 570 L150 570 L146 640 L128 640 L124 566 Q92 566 90 560Z" fill="#D9A066"/>
  <path d="M150 520 Q200 500 250 520 L240 550 L160 550Z" fill="#FF8A80"/></g><circle cx="330" cy="410" r="3.5" fill="${N}"/>
  <circle cx="90" cy="380" r="34" fill="#FFD54A" ${S3}/>`,
ramadan:`${glow(220,430,190)}
  <path d="M250 300 a110 110 0 1 0 90 170 a90 90 0 1 1 -90 -170z" fill="#FFD54A" ${S}/>${star(120,330,14)}${star(350,280,10)}${star(80,470,9)}
  <rect x="70" y="600" width="300" height="16" rx="4" fill="#C98A4B" ${S}/>${dates(160,592)}${cup(300,594)}`,
night:`<rect x="0" y="0" width="440" height="720" fill="#24306E" opacity=".55"/>${glow(220,460,210)}
  <path d="M270 300 a90 90 0 1 0 74 140 a74 74 0 1 1 -74 -140z" fill="#FFE27A" ${S}/>
  ${star(90,300,12,'#fff')}${star(380,360,10,'#fff')}${star(140,450,8,'#fff')}${star(330,520,9,'#fff')}${star(60,560,7,'#fff')}
  <path d="M60 650 v-60 h100 v60" fill="#2BB58F" ${S3}/>${dome(110,590,50,'#33C49B')}${minaret(200,650,120)}<rect x="96" y="610" width="28" height="40" rx="14" fill="#FFE27A" ${S3}/>`,
prayer:`${glow(220,500,180)}
  <g transform="rotate(-6 220 560)" ${S}><path d="M90 400 L350 400 L350 640 L90 640Z" fill="#E4573D"/><path d="M110 420 L330 420 L330 620 L110 620Z" fill="#F7A93B"/>
  <path d="M220 432 L262 470 L262 600 L178 600 L178 470Z" fill="#2E9E73"/><path d="M200 600 v-60 a20 20 0 0 1 40 0 v60" fill="#FFD54A"/>
  <path d="M90 410 h-16M90 450 h-16M90 490 h-16M90 530 h-16M90 570 h-16M90 610 h-16M350 410 h16M350 450 h16M350 490 h16M350 530 h16M350 570 h16M350 610 h16" fill="none" stroke-width="3"/></g>`,
wudu:`${glow(220,480,170)}
  <g ${S}><path d="M160 640 Q140 560 170 520 L170 470 Q220 450 270 470 L270 520 Q300 560 280 640Z" fill="#62BFFB"/><path d="M270 500 Q330 480 340 420 L352 426 Q346 500 280 540" fill="#62BFFB"/>
  <path d="M190 470 Q220 440 250 470" fill="none"/><path d="M175 560 H265" fill="none" stroke-width="3"/></g>
  <path d="M350 430 q8 30 0 60 M360 440 q10 40 -2 80" fill="none" stroke="#7DCBFC" stroke-width="6" stroke-linecap="round"/>
  ${[[80,420],[110,470],[70,520],[370,560]].map(([x,y])=>`<path d="M${x} ${y-18} q12 18 0 24 q-12 -6 0 -24z" fill="#7DCBFC" ${S3}/>`).join('')}
  <path d="M60 620 h70 l-6 26 h-58z" fill="#fff" ${S3}/>`,
dua:`${glow(220,430,200)}
  <g ${S}><path d="M150 640 L150 520 Q120 470 128 420 Q132 396 150 404 L162 470 L164 400 Q168 378 186 386 L190 480 Q200 520 196 640Z" fill="#E8B48A"/>
  <path d="M290 640 L290 520 Q320 470 312 420 Q308 396 290 404 L278 470 L276 400 Q272 378 254 386 L250 480 Q240 520 244 640Z" fill="#E8B48A"/>
  <path d="M140 600 H206 V650 H140Z M234 600 H300 V650 H234Z" fill="#62BFFB"/></g>
  ${star(220,330,16)}${star(140,300,10)}${star(300,300,10)}`,
masjid:`${glow(220,480,190)}
  <rect x="80" y="520" width="280" height="130" fill="#33C49B" ${S}/>${dome(220,520,84,'#2BB58F')}${minaret(56,650,220)}${minaret(384,650,220)}
  <path d="M196 650 v-60 a24 24 0 0 1 48 0 v60" fill="#1E8A69" ${S3}/>${[120,320].map(x=>`<path d="M${x-14} 610 v-34 a14 14 0 0 1 28 0 v34z" fill="#1E8A69" ${S3}/>`).join('')}`,
aqsa:`${glow(220,470,190)}
  <path d="M40 650 L40 560 L400 560 L400 650Z" fill="#E8DCC4" ${S}/>
  <path d="M110 560 L110 500 L150 470 L290 470 L330 500 L330 560Z" fill="#62BFFB" ${S}/>
  <path d="M130 505 H310" stroke="#fff" stroke-width="6"/>${[150,190,230,270,300].map(x=>`<path d="M${x-8} 548 v-24 a8 8 0 0 1 16 0 v24z" fill="#1D2156"/>`).join('')}
  ${dome(220,470,72,'#F5C542')}${[80,360].map(x=>`<path d="M${x} 650 v-90" stroke="#9A6A3A" stroke-width="10"/><circle cx="${x}" cy="548" r="30" fill="#2E9E73" ${S3}/>`).join('')}`,
mina:`${glow(220,450,170)}<path d="M-10 520 L80 400 L160 470 L240 380 L330 470 L450 420 V660 H-10Z" fill="#C9A27A" ${S}/>
  ${tent(80,600,.8)}${tent(200,610,.9)}${tent(330,600,.8)}${tent(140,650,.85)}${tent(270,655,.95)}${tent(400,650,.7)}${tent(20,650,.7)}`,
eid:`${glow(220,440,200)}
  <path d="M60 300 Q220 360 380 300" fill="none" stroke="#1D2156" stroke-width="3"/>
  ${[90,150,220,290,350].map((x,i)=>`<path d="M${x} ${312+Math.abs(220-x)*-.25+50} l-16 30 h32z" fill="${['#FF8A80','#FFD54A','#B3A5FF','#4ADE80','#62BFFB'][i]}" ${S3}/>`).join('')}
  <g ${S}><rect x="90" y="530" width="120" height="110" rx="8" fill="#FF8A80"/><rect x="82" y="510" width="136" height="28" rx="6" fill="#FF6B7A"/><path d="M150 510 v130" stroke="#FFD54A" stroke-width="10"/><path d="M150 510 q-30 -40 -44 -8 q14 16 44 8 q30 -40 44 -8 q-14 16 -44 8z" fill="#FFD54A"/>
  <rect x="240" y="560" width="110" height="80" rx="8" fill="#B3A5FF"/><rect x="232" y="544" width="126" height="24" rx="6" fill="#9C89F5"/><path d="M295 544 v96" stroke="#4ADE80" stroke-width="9"/></g>
  <path d="M330 440 a40 40 0 1 0 30 64 a32 32 0 1 1 -30 -64z" fill="#FFD54A" ${S3}/>`,
family:`${glow(220,470,180)}
  <g ${S}><path d="M90 650 V500 L220 400 L350 500 V650Z" fill="#FFE9C7"/><path d="M70 510 L220 388 L370 510" fill="none" stroke-width="10"/><path d="M70 510 L220 388 L370 510" fill="none" stroke="#E4573D" stroke-width="5"/>
  <rect x="190" y="560" width="60" height="90" rx="6" fill="#B0733A"/><rect x="116" y="520" width="50" height="46" rx="6" fill="#7DCBFC"/><rect x="274" y="520" width="50" height="46" rx="6" fill="#7DCBFC"/></g>
  <path d="M141 520v46M116 543h50M299 520v46M274 543h50" ${S3}/><circle cx="238" cy="608" r="4" fill="#FFD54A"/>
  <path d="M220 470 c-12 -16 -34 -2 -20 14 l20 18 l20 -18 c14 -16 -8 -30 -20 -14z" fill="#FF6B7A" ${S3}/>${palm(400,650,.6)}`,
garden:`${glow(220,450,210)}
  <path d="M-10 640 Q120 560 220 600 T450 580 V720 H-10Z" fill="#4ADE80" ${S}/>
  <path d="M120 660 Q200 600 320 640 Q360 660 440 640" fill="none" stroke="#7DCBFC" stroke-width="16" stroke-linecap="round"/>
  ${[[90,560,'#FF8A80'],[220,540,'#FFD54A'],[340,560,'#FF8A80']].map(([x,y,f])=>`<path d="M${x} ${y+60} v-70" stroke="#9A6A3A" stroke-width="12"/><circle cx="${x}" cy="${y-30}" r="56" fill="#2E9E73" ${S}/>${[[-20,-40],[18,-20],[-10,0],[24,-52]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="9" fill="${f}" ${S3}/>`).join('')}`).join('')}`,
birds:`${glow(220,440,190)}
  ${[[130,380,1],[290,330,.8],[240,470,.9],[90,500,.7],[360,450,.75]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})" ${S3}><path d="M-46 0 Q-20 -40 0 -6 Q20 -40 46 0 Q20 -18 0 6 Q-20 -18 -46 0Z" fill="#fff"/></g>`).join('')}
  <g transform="translate(250 590)" ${S}><ellipse cx="0" cy="0" rx="46" ry="30" fill="#F7A93B"/><circle cx="36" cy="-28" r="20" fill="#F7A93B"/><path d="M54 -30 L82 -24 L54 -18Z" fill="#9A6A3A"/><path d="M26 -46 L20 -70 L34 -52 L36 -76 L44 -50 L54 -66 L48 -44" fill="#E4573D"/><path d="M-20 -6 Q0 -24 26 -6 Q0 12 -20 -6Z" fill="#fff"/><path d="M-10 28 v20 M10 28 v20" fill="none"/></g><circle cx="292" cy="566" r="3.5" fill="${N}"/>`,
animals:`<path d="M-10 640 Q120 600 230 630 T450 610 V720 H-10Z" fill="#4ADE80" ${S}/>${glow(220,460,160)}
  <g ${S}><path d="M60 560 h170 a20 20 0 0 1 20 20 v20 a20 20 0 0 1 -20 20 h-170 a20 20 0 0 1 -20 -20 v-20 a20 20 0 0 1 20 -20z" fill="#fff"/>
  <path d="M70 620 v36 M110 620 v36 M180 620 v36 M220 620 v36" stroke-width="8"/><ellipse cx="270" cy="560" rx="34" ry="28" fill="#fff"/><path d="M256 536 l-10 -18 M286 536 l10 -18" fill="none"/><ellipse cx="280" cy="576" rx="16" ry="10" fill="#FFB5A7"/>
  <path d="M100 562 q20 18 40 0 q-20 -20 -40 0zM170 590 q22 20 44 0 q-22 -18 -44 0z" fill="${N}"/></g><circle cx="262" cy="552" r="3.5" fill="${N}"/>
  ${sheep(370,650)}<path d="M20 640 v-60 M40 640 v-60 M0 600 h60 M0 620 h60" ${S3} stroke="#B0733A" stroke-width="6"/>`,
insects:`${glow(220,460,190)}
  <g ${S}><path d="M140 640 v-160" stroke="#9A6A3A" stroke-width="12"/><path d="M140 480 q-60 -10 -80 40 q50 10 80 -40z M140 520 q60 -20 90 20 q-50 20 -90 -20z" fill="#2E9E73"/>
  <path d="M250 640 Q246 560 290 520 Q334 560 330 640Z" fill="#F7A93B"/><path d="M256 590 h70M262 556 h56M256 620 h72" fill="none" stroke-width="3"/><path d="M276 640 a14 14 0 0 1 28 0z" fill="${N}"/></g>
  ${[[200,440],[360,470],[300,400]].map(([x,y])=>`<g transform="translate(${x} ${y})" ${S3}><ellipse cx="-8" cy="-14" rx="12" ry="9" fill="#fff" opacity=".9"/><ellipse cx="8" cy="-14" rx="12" ry="9" fill="#fff" opacity=".9"/><ellipse cx="0" cy="0" rx="16" ry="11" fill="#FFD54A"/><path d="M-4 -10 v20 M6 -10 v20" stroke-width="4"/></g>`).join('')}
  ${[0,1,2,3].map(i=>`<g transform="translate(${70+i*30} ${648-i*2})"><ellipse cx="0" cy="0" rx="7" ry="5" fill="${N}"/><circle cx="9" cy="-1" r="4" fill="${N}"/><circle cx="-9" cy="0" r="4" fill="${N}"/></g>`).join('')}`,
pets:`<path d="M-10 640 Q120 610 230 630 T450 615 V720 H-10Z" fill="#4ADE80" ${S}/>${glow(220,470,170)}
  <g ${S}><ellipse cx="130" cy="600" rx="56" ry="40" fill="#F7A93B"/><circle cx="130" cy="532" r="38" fill="#F7A93B"/><path d="M100 506 L96 470 L122 496Z M160 506 L164 470 L138 496Z" fill="#F7A93B"/><path d="M184 610 q40 -10 30 -50" fill="none" stroke="#F7A93B" stroke-width="12"/><path d="M184 610 q40 -10 30 -50" fill="none" stroke-width="3"/></g>
  <circle cx="118" cy="528" r="4" fill="${N}"/><circle cx="142" cy="528" r="4" fill="${N}"/><path d="M124 546 q6 6 12 0" fill="none" ${S3}/>
  <g ${S}><ellipse cx="310" cy="596" rx="66" ry="40" fill="#C98A4B"/><circle cx="364" cy="536" r="36" fill="#C98A4B"/><path d="M334 520 q-26 6 -22 46 q22 -10 26 -40z M394 520 q26 6 22 46 q-22 -10 -26 -40z" fill="#9A6A3A"/><path d="M250 590 q-30 -30 -14 -54" fill="none" stroke="#C98A4B" stroke-width="12"/></g>
  <circle cx="352" cy="532" r="4" fill="${N}"/><circle cx="376" cy="532" r="4" fill="${N}"/><ellipse cx="364" cy="550" rx="8" ry="6" fill="${N}"/>
  <path d="M220 470 c-10 -14 -30 -2 -18 12 l18 16 l18 -16 c12 -14 -8 -26 -18 -12z" fill="#FF6B7A" ${S3}/>`,
sky:`${glow(220,450,210)}
  <circle cx="160" cy="420" r="64" fill="#FFD54A" ${S}/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M${160+Math.cos(a*Math.PI/180)*80} ${420+Math.sin(a*Math.PI/180)*80} L${160+Math.cos(a*Math.PI/180)*104} ${420+Math.sin(a*Math.PI/180)*104}" ${S} stroke="#F7A93B" stroke-width="8"/>`).join('')}
  <path d="M330 300 a60 60 0 1 0 50 90 a50 50 0 1 1 -50 -90z" fill="#FFE27A" ${S}/>${star(320,500,16)}${star(380,560,10)}${star(70,300,10)}${star(240,560,12)}
  <ellipse cx="80" cy="600" rx="70" ry="22" fill="#fff"/><circle cx="60" cy="584" r="26" fill="#fff"/>`,
light:`<path d="M100 300 L60 650 M160 300 L150 650 M220 300 L240 650 M280 300 L330 650 M340 300 L410 650" stroke="#FFF6C2" stroke-width="34" opacity=".55"/>${glow(220,330,180)}
  <ellipse cx="220" cy="320" rx="150" ry="44" fill="#fff" ${S3}/><circle cx="150" cy="300" r="46" fill="#fff"/><circle cx="240" cy="284" r="58" fill="#fff"/><circle cx="310" cy="304" r="40" fill="#fff"/>
  ${star(120,480,14,'#fff')}${star(320,520,12,'#fff')}${star(220,600,16,'#FFD54A')}${star(60,580,9,'#fff')}${star(390,420,9,'#fff')}`,
mountain:`${glow(220,430,190)}
  <path d="M-10 650 L130 390 L190 470 L270 330 L450 650Z" fill="#B98A5E" ${S}/><path d="M270 330 L300 386 L284 380 L270 398 L252 378 L240 388Z" fill="#fff" ${S3}/>
  <path d="M130 390 L150 430 L138 426 L126 440 L112 424Z" fill="#fff" ${S3}/><path d="M200 650 Q230 560 250 500" fill="none" stroke="#F2D49B" stroke-width="10" stroke-dasharray="14 12"/>
  ${palm(60,660,.7)}${star(370,300,12)}`,
fire:`${glow(220,500,190)}
  <path d="M120 640 Q100 520 170 470 Q160 540 200 540 Q180 450 240 400 Q240 490 280 500 Q300 460 290 430 Q350 500 320 640Z" fill="#FFB347" ${S}/>
  <path d="M160 640 Q160 580 200 560 Q210 600 240 590 Q236 540 270 520 Q300 580 280 640Z" fill="#FFE27A" ${S3}/>
  ${[[130,600,'#FF8A80'],[300,610,'#B3A5FF'],[220,630,'#FF6B7A'],[180,600,'#FFD54A'],[260,604,'#4ADE80']].map(([x,y,f])=>`<g transform="translate(${x} ${y})" ${S3}>${[0,72,144,216,288].map(a=>`<ellipse cx="${Math.cos(a*Math.PI/180)*10}" cy="${Math.sin(a*Math.PI/180)*10}" rx="9" ry="9" fill="${f}"/>`).join('')}<circle r="6" fill="#fff"/></g>`).join('')}`,
egypt:`${glow(220,460,190)}<path d="M-10 650 Q120 620 230 640 T450 630 V720 H-10Z" fill="#F2D49B" ${S}/>
  <path d="M40 640 L170 420 L300 640Z" fill="#E8C27A" ${S}/><path d="M170 420 L240 640 L300 640Z" fill="#D9A95E" ${S3}/>
  <path d="M250 640 L340 490 L430 640Z" fill="#E8C27A" ${S}/><path d="M340 490 L390 640 L430 640Z" fill="#D9A95E" ${S3}/>
  <circle cx="90" cy="360" r="38" fill="#FFD54A" ${S3}/>${palm(410,650,.6)}
  <path d="M0 690 Q110 670 220 690 T440 690" fill="none" stroke="#4AA8E8" stroke-width="16"/>`,
well:`${glow(220,470,180)}
  <g ${S}><path d="M120 640 V540 H320 V640Z" fill="#C9C2B4"/><path d="M120 570 H320 M120 605 H320 M170 540 V570 M240 540 V570 M290 570 V605 M200 570 V605 M150 605 V640 M260 605 V640" fill="none" stroke-width="3"/>
  <ellipse cx="220" cy="540" rx="104" ry="20" fill="#3D8FD6"/><path d="M130 540 V420 M310 540 V420" stroke-width="10"/><path d="M110 430 L220 360 L330 430Z" fill="#E4573D"/>
  <path d="M130 450 H310" stroke-width="6"/><path d="M220 450 v40" fill="none" stroke-width="3"/><path d="M204 490 h32 l-4 28 h-24z" fill="#B0733A"/></g>
  ${[[90,520],[350,500]].map(([x,y])=>`<path d="M${x} ${y-18} q12 18 0 24 q-12 -6 0 -24z" fill="#7DCBFC" ${S3}/>`).join('')}`,
scales:`${glow(220,460,190)}
  <g ${S}><path d="M220 360 V620" stroke-width="10"/><path d="M160 640 h120 l-20 -24 h-80z" fill="#C98A4B"/><path d="M90 400 H350" stroke-width="10"/><circle cx="220" cy="370" r="14" fill="#FFD54A"/>
  <path d="M90 400 L60 500 M90 400 L120 500 M350 400 L320 500 M350 400 L380 500" fill="none" stroke-width="3"/>
  <path d="M46 500 h88 q-6 34 -44 34 q-38 0 -44 -34z" fill="#FFD54A"/><path d="M306 500 h88 q-6 34 -44 34 q-38 0 -44 -34z" fill="#FFD54A"/></g>
  ${[[76,490],[96,486],[86,476]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#7A3E16" ${S3}/>`).join('')}<circle cx="350" cy="484" r="14" fill="#FF8A80" ${S3}/>`,
kindness:`${glow(220,450,200)}
  <path d="M220 610 C120 540 80 470 110 420 C140 370 200 380 220 430 C240 380 300 370 330 420 C360 470 320 540 220 610Z" fill="#FF6B7A" ${S}/>
  <path d="M150 440 q10 -24 34 -26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  ${star(90,330,12)}${star(360,330,14)}${star(380,540,10)}${star(70,560,10)}
  <path d="M190 470 q30 30 60 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="190" cy="448" r="7" fill="#fff"/><circle cx="250" cy="448" r="7" fill="#fff"/>`,
shield:`${glow(220,470,190)}
  <path d="M220 360 L330 400 Q330 560 220 630 Q110 560 110 400Z" fill="#9AA8C7" ${S}/><path d="M220 386 L306 418 Q306 546 220 602 Q134 546 134 418Z" fill="#C9D6EE" ${S3}/>
  <path d="M220 420 a40 40 0 1 0 30 64 a32 32 0 1 1 -30 -64z" fill="#FFD54A" ${S3}/>
  ${[[150,460],[290,460],[220,560],[170,520],[270,520]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#6B7A9E"/>`).join('')}
`,
calendar:`${glow(220,470,190)}
  <g ${S}><rect x="90" y="400" width="260" height="230" rx="18" fill="#fff"/><path d="M90 418 a18 18 0 0 1 18 -18 h224 a18 18 0 0 1 18 18 v42 h-260z" fill="#33C49B"/>
  <path d="M140 380 v40 M300 380 v40" stroke-width="8"/></g>
  ${[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>`<rect x="${112+c*46}" y="${478+r*36}" width="32" height="24" rx="6" fill="${r==1&&c==2?'#FFD54A':'#EAF2FF'}" ${S3}/>`).join('')).join('')}
  <path d="M250 420 a20 20 0 1 0 15 32 a16 16 0 1 1 -15 -32z" fill="#FFD54A" ${S3}/>${[[60,350],[380,360]].map(([x,y])=>star(x,y,11)).join('')}`,
food:`${glow(220,470,180)}
  <rect x="50" y="600" width="340" height="18" rx="6" fill="#C98A4B" ${S}/>
  <g ${S}><ellipse cx="160" cy="590" rx="80" ry="18" fill="#fff"/><path d="M84 588 q76 60 152 0" fill="#F4F7FB"/><path d="M110 572 q50 -40 100 0z" fill="#F7A93B"/><path d="M130 560 q30 -14 60 0" fill="none" stroke-width="3"/></g>
  ${cup(300,596)}<path d="M290 520 q-10 -20 0 -40 M310 520 q10 -20 0 -40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>
  ${dates(220,470)}`,
globe:`${glow(220,460,200)}
  <circle cx="220" cy="470" r="140" fill="#62BFFB" ${S}/>
  <path d="M120 400 q40 -30 80 0 q20 30 -10 50 q-40 10 -50 40 q-30 -30 -20 -90z M240 380 q50 -10 80 30 q-20 20 -50 10 q-40 -10 -30 -40z M250 480 q50 -10 70 40 q-20 50 -60 40 q-30 -40 -10 -80z" fill="#4ADE80" ${S3}/>
  <ellipse cx="220" cy="470" rx="140" ry="44" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M220 330 v280" stroke="#fff" stroke-width="3" opacity=".7"/>
  ${minaret(60,650,100)}${minaret(380,650,120)}`
};
window.SCENES=SC;
})();
