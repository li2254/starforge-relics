/* Every card family is illustrated locally: four schools, mechanical subjects,
   seeded ornaments, and composition determined by its actual effect fields. */
function drawForgeCard(c,x,y,w,h,d){
 if(!d)return false;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/220,h/136);
 const school=d.hero===0?0:d.hero===1?1:d.hero===2?2:3;
 const palette=[['#61302d','#ee9963','#ffe2a0'],['#204d62','#63d2df','#c5f7e2'],['#2c4a3d','#99c988','#e5e4a6'],['#373253','#b39ce5','#f1dca3']][school];
 let seed=2166136261;for(const ch of d.id)seed=Math.imul(seed^ch.charCodeAt(0),16777619);seed>>>=0;
 const stroke=(pts,col,width=1,close=false)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(close)c.closePath();c.strokeStyle=col;c.lineWidth=width;c.stroke();};
 const shape=(pts,fill,line='#ab9a77',lw=1)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();if(line){c.strokeStyle=line;c.lineWidth=lw;c.stroke();}};
 const ellipse=(a,b,rx,ry,fill,line=null,lw=1)=>{c.beginPath();c.ellipse(a,b,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(line){c.strokeStyle=line;c.lineWidth=lw;c.stroke();}};
 const glow=(a,b,r,col)=>{const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);};
 const metal=(a,b,a2,b2,cols=['#375866','#dce7cf','#648b97','#203d4c'])=>{const g=c.createLinearGradient(a,b,a2,b2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;};
 const sky=c.createLinearGradient(0,0,220,136);sky.addColorStop(0,'#101e31');sky.addColorStop(.5,palette[0]);sky.addColorStop(1,'#10242e');c.fillStyle=sky;c.fillRect(0,0,220,136);
 glow(111,66,95,palette[1]+'45');
 for(let i=0;i<20;i++){const z=(Math.imul(seed+i,1640531513)>>>0);ellipse(z%220,(z>>>12)%115,i%5===0?1.1:.5,i%5===0?1.1:.5,i%4?palette[2]:'#639cba');}
 for(let i=0;i<8;i++){const bx=i*33-8,by=65+(Math.imul(seed+i,69)>>>0)%29;shape([[bx,136],[bx,by+13],[bx+8,by+13],[bx+13,by],[bx+18,by+13],[bx+25,by+13],[bx+25,136]],'#0f2532',null);stroke([[bx+13,by+19],[bx+13,by+35]],palette[0],2);}
 ellipse(111,119,105,17,'#11222b','#61767a',.5);ellipse(111,117,79,10,null,palette[1],.8);
 function flame(a,b,s=1,col=palette[1]){c.save();c.translate(a,b);c.scale(s,s);c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(6,-11,18,-12,17,4);c.bezierCurveTo(15,21,-14,24,-18,6);c.bezierCurveTo(-19,-6,-7,-10,-6,-21);c.bezierCurveTo(-1,-14,-4,-9,0,-6);c.bezierCurveTo(6,-10,3,-21,0,-30);c.closePath();c.fillStyle=col;c.fill();c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(13,9,4,19,-5,14);c.bezierCurveTo(-12,10,-3,1,0,-8);c.fillStyle=palette[2];c.fill();c.restore();}
 function leaf(a,b,rot,s=1){c.save();c.translate(a,b);c.rotate(rot);c.scale(s,s);shape([[0,0],[-8,-11],[-7,-27],[1,-39],[10,-26],[9,-12]],metal(-8,0,10,0,['#315644','#a6d18b','#416c52']),palette[2],.6);stroke([[0,0],[1,-33]],'#d4daa3',.65);c.restore();}
 function sword(a,b,angle,size=1){c.save();c.translate(a,b);c.rotate(angle);c.scale(size,size);if(school===0){glow(0,-30,49,'#ff9d4748');for(let i=0;i<3;i++)flame(6+i*7,-14-i*13,.45,'#eb784b');}if(school===2){for(let i=0;i<3;i++)leaf(7,-8-i*17,-.8,.5);}shape([[-4,29],[-8,-37],[0,-65],[8,-37],[4,29]],metal(-8,0,8,0),palette[2],1);stroke([[0,24],[0,-48]],'#f4f3d7',1);shape([[-22,28],[0,23],[22,28],[19,34],[0,31],[-19,34]],metal(-20,0,20,0,['#6c593d','#e5c386','#8e6945']));stroke([[0,34],[0,54]],'#ad794e',7);ellipse(0,57,5,6,palette[1],palette[2]);c.restore();}
 function gear(a,b,r){c.save();c.translate(a,b);for(let i=0;i<10;i++){c.save();c.rotate(i*Math.PI/5);shape([[-3,-r-5],[3,-r-5],[5,-r+2],[-5,-r+2]],'#c49c65','#f1cb8b',.6);c.restore();}ellipse(0,0,r,r,metal(-r,0,r,0,['#735438','#d9bd7c','#4c4b45']),palette[2]);ellipse(0,0,r*.62,r*.62,'#182e3b',palette[1]);c.restore();}
 // Illustrated scenes use effects, so a card's art reinforces what it does.
 if(d.id==='red_horizon'||d.id==='glass_current'||d.id==='verdant_dusk'||d.id==='scorch_spiral'||d.id==='silver_deluge'){
   const sun=metal(75,20,145,90,[palette[2],palette[1],palette[0]]);ellipse(111,51,31,31,sun,palette[2],1.5);glow(111,51,56,palette[1]+'65');
   if(d.id==='scorch_spiral'){for(let j=0;j<4;j++){c.beginPath();c.ellipse(110,76-j*13,70-j*13,13,(-.1+j*.2),Math.PI*.1,Math.PI*1.9);c.strokeStyle=j%2?palette[1]:palette[2];c.lineWidth=2;c.stroke();}}
   else for(let j=0;j<4;j++){const yy=62+j*13;c.beginPath();c.moveTo(10,yy);c.bezierCurveTo(55,yy-25,137,yy+28,212,yy-12);c.strokeStyle=j%2?palette[1]:palette[2];c.lineWidth=2.3-j*.35;c.stroke();}
   for(let j=0;j<3;j++){let xx=55+j*54;shape([[xx-8,119],[xx-5,102],[xx-13,97],[xx-6,91],[xx+8,92],[xx+13,104],[xx+8,121]],'#142535',palette[1],.7);ellipse(xx,89,6,7,'#203346',palette[2],.5);}
 }else if(d.id==='forgefall'||d.id==='hammer_comet'){
   c.save();c.translate(115,61);c.rotate(-.53);stroke([[0,-27],[0,58]],'#9b805b',10);stroke([[0,-27],[0,58]],'#e9cb8c',2);shape([[-38,-39],[32,-39],[41,-29],[37,-7],[-37,-7],[-44,-18]],metal(-40,0,40,0,['#334855','#bcd3cc','#6c8a8e','#253f50']),palette[2],1.3);shape([[-21,-36],[-21,-11],[14,-11],[14,-36]],palette[0],palette[1]);flame(-3,-24,.5);c.restore();for(let j=0;j<6;j++){let a=j*Math.PI/3;stroke([[116+Math.cos(a)*26,107+Math.sin(a)*6],[116+Math.cos(a)*55,107+Math.sin(a)*14]],palette[2],1.5);}glow(116,107,32,'#ffaa5545');
 }else if(d.type==='power'){
   gear(111,69,37);glow(111,68,48,palette[1]+'75');
   if(school===0){flame(111,67,1.2);for(let j=0;j<3;j++)flame(63+j*49,106,.25);}
   else if(school===1){ellipse(111,66,25,25,palette[2]);ellipse(120,57,24,24,palette[0]);for(let j=0;j<3;j++){c.beginPath();c.ellipse(111,105-j*6,47-j*7,9,0,0,Math.PI);c.strokeStyle=palette[1];c.lineWidth=1.3;c.stroke();}}
   else if(school===2){for(let j=0;j<7;j++)leaf(111,73,j*Math.PI*2/7,.88);ellipse(111,72,13,13,'#d9bd7d',palette[2]);ellipse(111,72,6,6,palette[0]);}
   else{for(let j=0;j<6;j++){c.save();c.translate(111,68);c.rotate(j*Math.PI/3);shape([[0,-21],[-7,-41],[0,-58],[7,-41]],metal(-7,0,7,0,['#5c5486','#dcbbef','#686293']),palette[2],.5);c.restore();}ellipse(111,68,18,18,palette[0],palette[2]);shape([[111,47],[125,68],[111,89],[97,68]],palette[1],palette[2]);}
 }else if(d.hits>1||d.id==='spark_volley'){
   for(let j=0;j<3;j++){c.save();c.translate(68+j*43,52+(j%2)*13);c.rotate(.6);glow(0,0,30,palette[1]+'60');if(school===0){flame(0,0,.65);stroke([[0,-17],[0,-46]],palette[2],1.5);stroke([[-6,-8],[-6,-35]],palette[1],1);}else if(school===1){shape([[0,-33],[-7,13],[0,28],[7,13]],metal(-8,0,8,0),palette[2],.7);stroke([[0,12],[0,48]],palette[1],2);}else{shape([[0,-30],[-7,18],[0,9],[7,18]],metal(-8,0,8,0,['#375e47','#d5d7a3','#557857']),palette[2],1);stroke([[0,5],[0,46]],palette[1],2);}c.restore();}
 }else if(d.dmg){
   if(school===2){c.save();c.translate(111,67);c.rotate(.5);c.beginPath();c.moveTo(-31,-42);c.bezierCurveTo(33,-54,33,58,-31,45);c.strokeStyle='#b6c78e';c.lineWidth=5;c.stroke();stroke([[-31,-42],[-12,0],[-31,45]],'#e0d5ac',1);stroke([[-44,0],[48,0]],palette[2],2);shape([[47,0],[30,-7],[34,0],[30,7]],palette[1],palette[2]);leaf(-15,-32,-.4,.65);leaf(-11,30,1.7,.6);c.restore();}
   else{sword(111,68,.23+(seed%7)*.09,.9);if(school===1){c.beginPath();c.ellipse(110,103,51,15,-.2,Math.PI*.3,Math.PI*1.7);c.strokeStyle=palette[1];c.lineWidth=3;c.stroke();}}
 }else if(d.draw){
   for(let j=-1;j<=1;j++){c.save();c.translate(111+j*28,66+(j?8:-4));c.rotate(j*.22);shape([[-23,-35],[23,-35],[23,35],[-23,35]],metal(-25,0,25,0,['#162839','#385566','#152a3a']),palette[2],1.4);shape([[0,-19],[13,0],[0,19],[-13,0]],palette[0],palette[1]);stroke([[-13,26],[13,26]],palette[2],.5);c.restore();}c.beginPath();c.ellipse(111,83,77,30,-.25,.1,Math.PI*1.6);c.strokeStyle=palette[1];c.lineWidth=1.5;c.stroke();
 }else if(d.heal||d.regen){
   shape([[88,54],[133,54],[129,82],[118,94],[118,112],[136,117],[85,117],[104,112],[104,94],[92,82]],metal(85,0,135,0,['#365457','#ddd3a1','#597b6d']),palette[2]);ellipse(111,55,22,6,palette[1],palette[2]);glow(111,39,35,palette[1]+'65');if(school===2){leaf(108,48,-.5,.7);leaf(114,47,.5,.6);}else if(school===1){ellipse(111,33,13,16,palette[2]);ellipse(115,29,12,15,palette[0]);}else flame(111,37,.8);
 }else if(d.energy){
   shape([[100,22],[121,22],[121,41],[139,89],[132,110],[89,110],[81,89],[100,41]],metal(85,0,140,0,['#203845','#597d89','#1b3444']),palette[2],1.5);shape([[99,23],[122,23],[122,32],[99,32]],'#b6915b',palette[2]);glow(111,78,30,palette[1]+'80');shape([[116,47],[99,76],[112,76],[104,103],[129,69],[115,69]],palette[2],null);
 }else if(d.poison||d.thorns){
   for(let j=0;j<5;j++){let a=j*1.256;leaf(111+Math.sin(a)*15,80+Math.cos(a)*12,a,1);}ellipse(111,71,14,16,palette[1],palette[2]);ellipse(106,66,3,4,palette[2]);stroke([[111,84],[111,113]],'#b5c481',4);ellipse(111,116,28,5,null,palette[1]);
 }else{
   c.save();c.translate(111,66);shape([[-35,-38],[0,-49],[35,-38],[31,14],[0,49],[-31,14]],metal(-35,0,35,0,['#284e5b','#b0c9ba','#557787','#193947']),palette[2],1.8);shape([[-26,-32],[0,-41],[26,-32],[24,10],[0,36],[-24,10]],palette[0],palette[1],1.2);if(school===0){gear(0,-3,17);flame(0,-3,.55);}else if(school===1){ellipse(0,-4,16,19,'#b3dad0',palette[2]);ellipse(-5,-9,5,6,'#e4f5df');}else if(school===2){leaf(0,15,-.25,.75);leaf(3,16,.6,.65);}else shape([[0,-23],[15,-3],[0,21],[-15,-3]],palette[1],palette[2]);stroke([[-25,-29],[0,-35],[22,-28]],'#edf0ce',.7);c.restore();
 }
 // Engraved corner arcs keep the miniature scenes coherent across the collection.
 stroke([[5,18],[5,5],[19,5]],'#dcc398',.6);stroke([[201,130],[215,130],[215,116]],'#dcc398',.6);
 c.restore();return true;
}
