/* Starforge Relics — deterministic simulation, authored for the December 2026 forge.
   Simulation owns every gameplay decision; drawing and sound consume emitted events.
   72 card designs, 21 relic systems, 18 enemy patterns, 8 potions, 16-floor routes. */
const G = (() => {
'use strict';
const cards=[], byCard={}, relics=[], byRelic={}, enemies=[], byEnemy={};
const C=(name,hero,type,cost,rarity,p,description='')=>{const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'_');const d={id,name,hero,type,cost,rarity,...p,effects:p,description};cards.push(d);byCard[id]=d;return id;};
// The three schools interact with distinct persistent resources: Heat, Flow and Thorns.
C('Coalbrand',0,'attack',1,'common',{dmg:7,burn:2});
C('Furnace Guard',0,'skill',1,'common',{block:7});
C('Spark Volley',0,'attack',1,'common',{dmg:3,hits:3});
C('Bellows',0,'skill',0,'common',{strength:1,draw:1,exhaust:true});
C('Red Horizon',0,'attack',2,'uncommon',{dmg:9,aoe:true,burn:2});
C('Molten Vow',0,'power',1,'uncommon',{power:'fire',powerAmount:2},'Attacks apply 2 Burn.');
C('Smelt Memory',0,'skill',1,'common',{draw:3,discard:1});
C('Anvil Kiss',0,'attack',1,'common',{dmg:5,block:5});
C('Sunspike',0,'attack',2,'uncommon',{dmg:17,vuln:2});
C('Flare Mantle',0,'skill',1,'uncommon',{block:9,thorns:3});
C('Cinder Feast',0,'skill',1,'uncommon',{heal:5,exhaust:true});
C('Kiln Tempo',0,'power',2,'rare',{power:'strength',powerAmount:2},'Gain 2 Strength each turn.');
C('Scorch Spiral',0,'attack','X','rare',{dmg:6,hits:1,x:true,aoe:true});
C('Slag Breaker',0,'attack',1,'common',{dmg:10,weak:1});
C('Inner Furnace',0,'skill',0,'uncommon',{energy:2,selfDamage:3,exhaust:true});
C('Ember Archive',0,'skill',1,'uncommon',{draw:2,retain:true});
C('Forgefall',0,'attack',3,'rare',{dmg:29,burn:6});
C('Ash Covenant',0,'power',1,'rare',{power:'ash',powerAmount:4},'Gain 4 Block whenever a card exhausts.');
C('Hammer Comet',0,'attack',2,'uncommon',{dmg:8,hits:2,scaleBlock:true});
C('Last Coal',0,'skill',0,'common',{block:6,ethereal:true});
C('Tidal Needle',1,'attack',1,'common',{dmg:6,draw:1});
C('Pearl Shelter',1,'skill',1,'common',{block:8});
C('Undertow',1,'attack',1,'common',{dmg:7,weak:1});
C('Ripple Script',1,'skill',0,'common',{draw:2,discard:1});
C('Moon Reservoir',1,'power',2,'rare',{power:'draw',powerAmount:1},'Draw 1 additional card each turn.');
C('Glass Current',1,'attack',2,'uncommon',{dmg:12,aoe:true});
C('Echo Current',1,'skill',1,'uncommon',{draw:2,energy:1,exhaust:true});
C('Brine Ward',1,'skill',1,'common',{block:6,regen:2});
C('Deep Pressure',1,'attack',2,'uncommon',{dmg:18,vuln:1});
C('Tide of Mirrors',1,'power',1,'rare',{power:'mirror',powerAmount:3},'Gain 3 Block when drawing outside turn start.');
C('Dewthread',1,'skill',0,'common',{heal:3,exhaust:true});
C('Rainsong',1,'skill',2,'uncommon',{block:16,draw:1});
C('Ocean Lens',1,'skill',1,'uncommon',{strength:2,draw:1});
C('Silver Deluge',1,'attack','X','rare',{dmg:7,x:true,aoe:true});
C('Slipstream',1,'attack',0,'common',{dmg:4,discard:1});
C('Pool of Stars',1,'skill',1,'uncommon',{block:10,retain:true});
C('Foam Spear',1,'attack',1,'common',{dmg:4,hits:2});
C('Abyssal Bloom',1,'power',2,'rare',{power:'regen',powerAmount:2},'Regenerate 2 HP each turn.');
C('Flowstate',1,'skill',0,'uncommon',{energy:1,draw:1,exhaust:true});
C('Hushed Shore',1,'skill',1,'common',{block:11,ethereal:true});
C('Briar Dart',2,'attack',1,'common',{dmg:6,poison:3});
C('Rootwall',2,'skill',1,'common',{block:8});
C('Vine Lash',2,'attack',1,'common',{dmg:4,hits:2});
C('Green Promise',2,'power',1,'uncommon',{power:'thorns',powerAmount:2},'Gain 2 Thorns each turn.');
C('Venom Orchard',2,'skill',2,'uncommon',{poison:6,aoe:true});
C('Leafstep',2,'skill',0,'common',{block:4,draw:1});
C('Hollow Seed',2,'attack',1,'common',{dmg:8,weak:1});
C('Rose Bastion',2,'skill',2,'uncommon',{block:16,thorns:3});
C('Spore Lantern',2,'power',2,'rare',{power:'poison',powerAmount:3},'Apply 3 Poison to all foes each turn.');
C('Sap Renewal',2,'skill',1,'uncommon',{heal:6,exhaust:true});
C('Barbed Crown',2,'skill',1,'uncommon',{thorns:5,block:4});
C('Wild Refrain',2,'attack',2,'uncommon',{dmg:6,hits:3});
C('Verdant Dusk',2,'attack',2,'rare',{dmg:13,aoe:true,poison:4});
C('Overgrowth',2,'skill','X','rare',{block:8,x:true,regen:1});
C('Buried Strength',2,'skill',1,'common',{strength:2,block:3});
C('Needle Pact',2,'power',1,'rare',{power:'thornHit',powerAmount:2},'Your attacks gain damage equal to 2 × Thorns.');
C('Thicket Cache',2,'skill',1,'common',{draw:3,discard:1});
C('Moss Armour',2,'skill',1,'uncommon',{block:10,retain:true});
C('Ironwood Arc',2,'attack',2,'uncommon',{dmg:10,scaleBlock:true});
C('Ghost Fern',2,'skill',0,'common',{block:6,ethereal:true});
C('Star Cut',-1,'attack',1,'common',{dmg:8});
C('Orbit Screen',-1,'skill',1,'common',{block:7});
C('Twin Meteors',-1,'attack',1,'uncommon',{dmg:5,hits:2});
C('Prism Battery',-1,'skill',0,'uncommon',{energy:2,exhaust:true});
C('Astral Study',-1,'skill',1,'common',{draw:3});
C('Gravity Well',-1,'skill',1,'uncommon',{weak:2,vuln:2,aoe:true});
C('Comet Engine',-1,'power',2,'rare',{power:'comet',powerAmount:3},'Every third attack deals 3 extra damage to all foes.');
C('Voidglass Edge',-1,'attack',2,'rare',{dmg:15,scaleCards:true});
C('Aether Weave',-1,'skill',0,'common',{block:5,retain:true});
C('Nova Release',-1,'attack','X','rare',{dmg:8,x:true,exhaust:true});
C('Starforged Will',-1,'power',1,'uncommon',{strength:3});
C('Falling Light',-1,'attack',1,'uncommon',{dmg:14,ethereal:true});
const heroes=[
{id:'sola',name:'Sola Cinderwake',title:'THE KILN KNIGHT',color:'#ff985c',hp:82,passive:'Kindling: the first attack each turn applies 2 Burn.',deck:['coalbrand','coalbrand','coalbrand','furnace_guard','furnace_guard','furnace_guard','spark_volley','bellows','anvil_kiss','last_coal']},
{id:'neris',name:'Neris Vell',title:'THE TIDE ORACLE',color:'#69dce0',hp:70,passive:'Undercurrent: after playing 3 cards in a turn, draw 1.',deck:['tidal_needle','tidal_needle','tidal_needle','pearl_shelter','pearl_shelter','pearl_shelter','undertow','ripple_script','brine_ward','hushed_shore']},
{id:'ilex',name:'Ilex Thornwake',title:'THE BRIAR WARDEN',color:'#b4da7a',hp:90,passive:'Living Armour: gain 2 Thorns at the start of battle.',deck:['briar_dart','briar_dart','briar_dart','rootwall','rootwall','rootwall','vine_lash','leafstep','hollow_seed','ghost_fern']}
];
const R=(id,name,description,tier='uncommon')=>{const d={id,name,description,tier};relics.push(d);byRelic[id]=d;};
R('sun_heart','Sun Heart','Start each battle with 1 Strength.','common');
R('tide_pearl','Tide Pearl','Draw 1 extra card on the first turn.','common');
R('briar_ring','Briar Ring','Start each battle with 3 Thorns.','common');
R('brass_lung','Brass Lung','Gain 1 additional energy each turn.','rare');
R('glass_crown','Glass Crown','Start each battle with 8 Block.');
R('warm_stone','Warm Stone','Heal 4 HP after every victory.','common');
R('coin_moth','Coin Moth','Gain 12 additional gold after battles.','common');
R('star_compass','Star Compass','The first attack each turn deals 4 extra damage.');
R('amber_clock','Amber Clock','Every third turn, gain 1 energy.');
R('root_sigil','Root Sigil','Gain 3 additional Block whenever a skill grants Block.');
R('twin_bell','Twin Bell','Every third attack draws a card.');
R('ash_vial','Ash Vial','Whenever a card exhausts, gain 3 Block.');
R('lunar_fang','Lunar Fang','Attacks deal 3 extra damage to Vulnerable foes.');
R('quiet_idol','Quiet Idol','Start each turn with 2 Regen.');
R('venom_gear','Venom Gear','Your first attack each turn applies 3 Poison.');
R('forge_seed','Forge Seed','At battle start apply 3 Burn to all foes.');
R('mirror_coin','Mirror Coin','Shop purchases cost 20% less.');
R('safety_pin','Comet Pin','The first lethal blow each battle leaves you at 1 HP.','rare');
R('sky_sieve','Sky Sieve','Retain up to 5 unused Block between turns.','rare');
R('red_ribbon','Red Ribbon','Deal 2 additional attack damage while below half HP.');
R('infinite_dial','Infinite Dial','At battle start, gain 1 energy and draw 1 card.','rare');
const E=(id,name,hp,kind,pattern,portrait)=>{const e={id,name,hp,kind,pattern,portrait,description:pattern.map(x=>x[0]).join(' → ')};enemies.push(e);byEnemy[id]=e;};
E('cinderling','Cinderling',25,'normal',[['attack',6],['burn',2],['attack',9]],'imp');
E('brass_sentry','Brass Sentry',34,'normal',[['defend',10],['attack',9],['attack',6,2]],'sentry');
E('glass_moth','Glass Moth',24,'normal',[['weak',2],['attack',7,2],['defend',7]],'moth');
E('slag_crab','Slag Crab',39,'normal',[['defend',12],['attack',12],['vulnerable',2]],'crab');
E('spindle_wisp','Spindle Wisp',27,'normal',[['attack',5,2],['buff',2],['attack',8]],'wisp');
E('root_marauder','Root Marauder',43,'normal',[['poison',3],['attack',12],['defend',11]],'root');
E('prism_eel','Prism Eel',32,'normal',[['charge',2],['attack',20],['weak',1]],'eel');
E('gilded_raider','Gilded Raider',45,'normal',[['attack',8,2],['buff',3],['attack',15]],'raider');
E('ash_weaver','Ash Weaver',36,'normal',[['burn',4],['defend',14],['attack',6,3]],'weaver');
E('echo_knell','Echo Knell',39,'normal',[['vulnerable',2],['attack',10,2],['buff',2]],'bell');
E('orbit_scarab','Orbit Scarab',48,'normal',[['attack',13],['defend',18],['attack',7,3]],'scarab');
E('veil_scribe','Veil Scribe',38,'normal',[['summon',1],['weak',2],['attack',15]],'scribe');
E('kiln_colossus','Kiln Colossus',120,'elite',[['defend',20],['charge',3],['attack',32],['buff',4]],'colossus');
E('thorn_regent','Thorn Regent',108,'elite',[['poison',5],['attack',10,3],['defend',22],['buff',3]],'regent');
E('lunar_harrow','Lunar Harrow',114,'elite',[['summon',1],['vulnerable',2],['attack',23],['attack',8,3]],'harrow');
E('starless_engine','Starless Engine',132,'elite',[['charge',2],['attack',38],['defend',25],['burn',5]],'engine');
E('forge_sovereign','The Forge Sovereign',268,'boss',[['summon',1],['attack',12,2],['defend',25],['charge',3],['attack',44],['buff',5]],'sovereign');
E('void_cinder','Void Cinder',18,'summon',[['attack',5],['burn',2]],'cinder');
const potions=[
{id:'flare',name:'Bottled Flare',description:'Deal 22 damage to one enemy.',color:'#ff8856'},
{id:'aegis',name:'Aegis Draught',description:'Gain 18 Block.',color:'#75c8ff'},
{id:'nectar',name:'Dawn Nectar',description:'Heal 16 HP.',color:'#e7bc6c'},
{id:'venom',name:'Garden Venom',description:'Apply 7 Poison to every enemy.',color:'#a5d76a'},
{id:'charge',name:'Storm Sip',description:'Gain 2 energy.',color:'#c39cff'},
{id:'insight',name:'Liquid Insight',description:'Draw 3 cards.',color:'#68e4d2'},
{id:'might',name:'Iron Sap',description:'Gain 3 Strength.',color:'#ffb270'},
{id:'purity',name:'Clear Dew',description:'Remove Weak, Vulnerable, Burn and Poison.',color:'#dddfff'}
];
const data={cards,relics,enemies,heroes,potions};
const clone=o=>JSON.parse(JSON.stringify(o));
function hash(v){let x=2166136261;for(const c of String(v)){x^=c.charCodeAt(0);x=Math.imul(x,16777619);}return x>>>0;}
function generator(seed){let x=hash(seed);return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
let s={screen:'title',hero:0,mode:'standard',hard:false,hp:82,maxHp:82,gold:0,floor:1,seed:'STAR-0618',energy:0,hand:[],deck:[],drawPile:[],discard:[],exhaust:[],enemies:[],relics:[],potions:[],status:{},map:[],available:[0,1,2],stats:{floors:0,battles:0,cards:0,damage:0,kills:0},score:0};
let meta={cards:[],relics:[],enemies:[],wins:0,settings:{muted:false},save:null};
try{const raw=localStorage.getItem('starforge_relics_v1');if(raw){const v=JSON.parse(raw);if(v&&v.settings)meta={...meta,...v};}}catch(_e){}
let fx=[],message='Choose a keeper. Climb sixteen floors. Rekindle the star.';
let actions=[],delay=0,fixtureMode=false;
function emit(type,v={}){fx.push({type,...v});if(fx.length>70)fx.shift();}
function note(t){message=t;emit('message',{text:t});}
function rng(){s.rng=(s.rng+0x6D2B79F5)>>>0;let t=s.rng;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
function pick(a){return a[Math.floor(rng()*a.length)];}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function has(id){return s.relics.includes(id);}
function seen(kind,id){if(!meta[kind].includes(id))meta[kind].push(id);}
function save(){if(fixtureMode)return true;try{if(!['title','codex'].includes(s.screen))meta.save=clone(s);localStorage.setItem('starforge_relics_v1',JSON.stringify(meta));return true;}catch(_e){return false;}}
function resume(){if(!meta.save)return false;s=clone(meta.save);s.busy=false;actions=[];delay=0;if(s.screen==='battle'&&s.phase==='enemy'){s.busy=true;rebuildEnemyQueue();}note('The forge remembers your journey.');return true;}
function mapFor(seed){const r=generator(seed+':route');const types=['battle','event','battle','rest','shop','treasure','battle'];const rows=[];for(let f=0;f<16;f++){const count=f===15?1:3;const row=[];for(let i=0;i<count;i++){let type=f===0?'battle':f===15?'boss':types[Math.floor(r()*types.length)];if(f===3||f===9)type=i===1?'elite':i===0?'rest':'event';if(f===5||f===11)type=i===0?'shop':i===1?'treasure':'battle';if(f===14)type=i===1?'rest':i===0?'elite':'shop';const next=f===14?1:3;const links=f===15?[]:[...new Set([Math.min(i,next-1),Math.floor(r()*next),Math.max(0,Math.min(next-1,i+(r()<.5?-1:1)))])].sort((a,b)=>a-b);row.push({id:f+'_'+i,type,links,floor:f+1,x:i,y:f});}rows.push(row);}return rows;}
function startRun(heroIndex=0,seed='STAR-0618',mode='standard',hard=false){heroIndex=Math.max(0,Math.min(2,Number(heroIndex)||0));if(mode&&typeof mode==='object'){hard=!!mode.hard;mode=mode.mode||'standard';}if(mode==='hard'){hard=true;mode='standard';}if(!['standard','daily','endless'].includes(mode))mode='standard';const h=heroes[heroIndex];const chosenSeed=String(seed||'STAR-0618');s={screen:'map',hero:heroIndex,mode,hard:!!hard,seed:chosenSeed,rng:hash(chosenSeed),hp:h.hp,maxHp:h.hp,gold:95,floor:1,mapRow:0,map:mapFor(chosenSeed),path:[],available:[0,1,2],currentNode:null,deck:h.deck.map(id=>({id,up:false})),hand:[],drawPile:[],discard:[],exhaust:[],enemies:[],relics:[['sun_heart','tide_pearl','briar_ring'][heroIndex]],potions:['flare','aegis'],status:{},powers:{},energy:3,turn:0,busy:false,stats:{floors:0,battles:0,cards:0,damage:0,kills:0},score:0,cycle:0};s.deck.forEach(c=>seen('cards',c.id));s.relics.forEach(id=>seen('relics',id));actions=[];fx=[];note('Choose a connected beacon to begin your ascent.');save();return true;}
function cardDef(c){return byCard[typeof c==='string'?c:c.id];}
function value(d,k,up){const n=Number(d[k]||0);if(!up||n<=0)return n;return n+Math.max(1,Math.floor(n*.4));}
function cardText(c){const d=cardDef(c);if(!d)return'';const up=!!c.up,v=k=>value(d,k,up),a=[];if(d.dmg)a.push(`Deal ${v('dmg')}${d.hits>1?' × '+d.hits:''} damage${d.aoe?' to all foes':''}${d.x?' per energy':''}.`);if(d.block)a.push(`Gain ${v('block')} Block${d.x?' per energy':''}.`);for(const[k,n]of[['burn','Burn'],['poison','Poison'],['weak','Weak'],['vuln','Vulnerable']])if(d[k])a.push(`Apply ${v(k)} ${n}${d.aoe?' to all foes':''}.`);for(const[k,n]of[['strength','Strength'],['thorns','Thorns'],['regen','Regen'],['energy','energy']])if(d[k])a.push(`Gain ${v(k)} ${n}.`);if(d.draw)a.push(`Draw ${v('draw')}.`);if(d.discard)a.push(`Discard ${d.discard} oldest card.`);if(d.heal)a.push(`Heal ${v('heal')}.`);if(d.selfDamage)a.push(`Lose ${d.selfDamage} HP.`);if(d.power)a.push(d.description.replace(String(d.powerAmount),String(v('powerAmount'))));if(d.scaleBlock)a.push('+ damage equal to half your Block.');if(d.scaleCards)a.push('+2 damage per card played this turn.');if(d.retain)a.push('Retain.');if(d.ethereal)a.push('Ethereal.');if(d.exhaust)a.push('Exhaust.');return a.join(' ');}
function pool(){return cards.filter(c=>c.hero===s.hero||c.hero===-1);}
function grantRelic(){const opts=relics.filter(r=>!has(r.id));if(!opts.length){s.gold+=40;return null;}const r=pick(opts);s.relics.push(r.id);seen('relics',r.id);emit('relic',{id:r.id});return r.id;}
function createEnemy(id){const d=byEnemy[id];const scale=1+Math.max(0,s.floor-1)*.038+(s.hard?.2:0)+(s.cycle||0)*.35;const hp=Math.round(d.hp*scale);const e={id,name:d.name,hp,maxHp:hp,block:0,status:{},step:0,kind:d.kind,portrait:d.portrait,intent:{type:'attack',value:0,hits:1},dead:false};setIntent(e);seen('enemies',id);return e;}
function setIntent(e){const d=byEnemy[e.id],p=d.pattern[e.step%d.pattern.length];e.intent={type:p[0],value:Math.round(p[1]*(p[0]==='attack'?(1+Math.max(0,s.floor-1)*.025+(s.hard?.15:0)+(s.cycle||0)*.2):1)),hits:p[2]||1};}
function intentText(e){const i=e.intent;if(!i)return'';return({attack:`Strike ${i.value}${i.hits>1?' × '+i.hits:''}`,defend:`Guard ${i.value}`,buff:`Strength +${i.value}`,weak:`Weak ${i.value}`,vulnerable:`Expose ${i.value}`,burn:`Burn ${i.value}`,poison:`Poison ${i.value}`,summon:'Summon a Cinder',charge:`Charging · ${i.value}`})[i.type]||i.type;}
function battle(kind='battle',ids){s.screen='battle';s.phase='player';s.busy=false;s.turn=0;s.block=0;s.freshHeroStatus={};s.status={strength:has('sun_heart')?1:0,thorns:(s.hero===2?2:0)+(has('briar_ring')?3:0)};s.powers={};s.hand=[];s.drawPile=shuffle(s.deck.map(clone));s.discard=[];s.exhaust=[];s.firstAttack=true;s.attacks=0;s.cardsThisTurn=0;s.savedOnce=false;let selected=ids;if(!selected){if(kind==='boss')selected=['forge_sovereign'];else if(kind==='elite')selected=[pick(enemies.filter(e=>e.kind==='elite')).id];else{const normal=enemies.filter(e=>e.kind==='normal');const count=s.floor<3?1:s.floor<8?2:3;selected=Array.from({length:count},()=>pick(normal).id);}}s.enemies=selected.map(createEnemy);if(has('forge_seed'))s.enemies.forEach(e=>e.status.burn=3);s.stats.battles++;actions=[];beginTurn();if(has('glass_crown'))s.block+=8;if(has('infinite_dial')){s.energy++;draw(1);}note('Read enemy intents. Play cards, then end your turn.');emit('battle');save();return true;}
function chooseNode(i){if(s.screen!=='map'||s.busy)return false;const row=s.map[s.mapRow];if(!row||!s.available.includes(Number(i))||!row[i])return false;const n=row[i];s.floor=s.mapRow+1+(s.cycle||0)*16;s.currentNode=n;s.path.push({row:s.mapRow,index:Number(i),type:n.type});s.stats.floors=Math.max(s.stats.floors,s.floor);if(['battle','elite','boss'].includes(n.type))return battle(n.type);s.screen=n.type;if(n.type==='shop')makeShop();if(n.type==='event')s.event=pick(eventDefs);if(n.type==='treasure'){const id=grantRelic();s.treasure=id;note(id?'Recovered '+byRelic[id].name+'.':'The vault contains 40 gold.');}save();return true;}
function nextMap(){if(s.currentNode)s.available=s.currentNode.links.slice();s.mapRow++;if(s.mapRow>=16){s.screen='victory';calculateScore();save();return;}s.floor=s.mapRow+1+(s.cycle||0)*16;s.screen='map';s.enemies=[];s.busy=false;note('The next beacon is yours to choose.');save();}
function jumpMap(){actions=[];s.busy=false;s.screen='map';if(!s.map.length)startRun(s.hero,s.seed,s.mode,s.hard);return true;}
function draw(n,outside=true){for(let k=0;k<n;k++){if(!s.drawPile.length&&s.discard.length){s.drawPile=shuffle(s.discard.splice(0));emit('shuffle');}if(!s.drawPile.length||s.hand.length>=10)break;s.hand.push(s.drawPile.pop());if(outside&&s.powers.mirror)gainBlock(s.powers.mirror);}emit('draw',{n});}
function gainBlock(n){s.block=(s.block||0)+Math.max(0,n);emit('block',{value:n,target:-1});}
function heal(n){const old=s.hp;s.hp=Math.min(s.maxHp,s.hp+n);emit('heal',{value:s.hp-old,target:-1});}
function hitEnemy(e,n,attack=true,bypass=false){if(!e||e.hp<=0)return;let damage=Math.max(0,Math.round(n));if(attack){damage+=s.status.strength||0;if(s.status.weak)damage=Math.floor(damage*.75);if(e.status.vulnerable)damage=Math.floor(damage*1.5)+(has('lunar_fang')?3:0);if(has('red_ribbon')&&s.hp<s.maxHp/2)damage+=2;}const absorb=bypass?0:Math.min(e.block||0,damage);e.block-=absorb;damage-=absorb;e.hp=Math.max(0,e.hp-damage);s.stats.damage+=damage;emit('hit',{target:s.enemies.indexOf(e),value:damage,blocked:absorb});if(e.hp===0&&!e.dead){e.dead=true;s.stats.kills++;emit('death',{target:s.enemies.indexOf(e)});}}
function hitHero(n,bypass=false){if(s.screen!=='battle')return;let damage=Math.max(0,Math.round(n));if(s.status.vulnerable)damage=Math.floor(damage*1.5);const absorbed=bypass?0:Math.min(s.block||0,damage);s.block-=absorbed;damage-=absorbed;s.hp=Math.max(0,s.hp-damage);if(s.hp<=0&&has('safety_pin')&&!s.savedOnce){s.savedOnce=true;s.hp=1;note('Comet Pin catches your falling star!');}emit('hurt',{value:damage,blocked:absorbed,target:-1});if(s.hp<=0){s.screen='defeat';s.busy=false;actions=[];calculateScore();note('The star dims. Your next ascent awaits.');save();}}
function status(target,key,n){if(n<=0)return;target.status[key]=(target.status[key]||0)+n;emit('status',{target:target===s?-1:s.enemies.indexOf(target),key,value:n});}
function exhaustCard(c){s.exhaust.push(c);if(has('ash_vial'))gainBlock(3);if(s.powers.ash)gainBlock(s.powers.ash);emit('exhaust',{id:c.id});}
function playCard(i,targetIndex=0){if(s.screen!=='battle'||s.busy||s.phase!=='player')return false;const c=s.hand[i];if(!c)return false;const d=cardDef(c);let cost=d.cost==='X'?s.energy:d.cost;if(s.energy<cost){note('Not enough energy. End your turn to recharge.');emit('illegal',{index:i});return false;}const needsTarget=!d.aoe&&(d.dmg||d.poison||d.burn||d.weak||d.vuln);const e=s.enemies[targetIndex];if(needsTarget&&(!e||e.hp<=0)){note('Choose a living enemy target.');emit('illegal',{index:i});return false;}if(d.cost==='X'&&cost===0){note('X cards require at least 1 energy.');emit('illegal',{index:i});return false;}s.hand.splice(i,1);s.energy-=cost;s.stats.cards++;s.cardsThisTurn++;const v=k=>value(d,k,c.up),mul=d.x?cost:1,targets=d.aoe?s.enemies.filter(e=>e.hp>0):e?[e]:[];emit('play',{id:c.id,index:i,target:targetIndex,card:c});
if(d.dmg){let base=v('dmg');if(d.scaleBlock)base+=Math.floor((s.block||0)/2);if(d.scaleCards)base+=(s.cardsThisTurn-1)*2;if(s.powers.thornHit)base+=(s.status.thorns||0)*s.powers.thornHit;if(s.firstAttack&&has('star_compass'))base+=4;for(let h=0;h<(d.hits||1)*mul;h++)for(const t of targets)hitEnemy(t,base);for(const t of targets){if(t.hp>0){if(s.hero===0&&s.firstAttack)status(t,'burn',2);if(has('venom_gear')&&s.firstAttack)status(t,'poison',3);if(s.powers.fire)status(t,'burn',s.powers.fire);}}s.firstAttack=false;s.attacks++;if(has('twin_bell')&&s.attacks%3===0)draw(1);if(s.powers.comet&&s.attacks%3===0)s.enemies.forEach(t=>hitEnemy(t,s.powers.comet,false));}
if(d.block)gainBlock(v('block')*mul+(has('root_sigil')&&d.type==='skill'?3:0));for(const k of['poison','burn','weak','vuln'])if(d[k])targets.forEach(t=>{if(t.hp>0)status(t,k==='vuln'?'vulnerable':k,v(k));});for(const k of['strength','thorns','regen'])if(d[k])s.status[k]=(s.status[k]||0)+v(k)*mul;if(d.energy)s.energy+=v('energy');if(d.heal)heal(v('heal'));if(d.selfDamage)hitHero(d.selfDamage);if(d.power)s.powers[d.power]=(s.powers[d.power]||0)+v('powerAmount');if(d.draw)draw(v('draw'));if(d.discard){for(let k=0;k<d.discard&&s.hand.length;k++)s.discard.push(s.hand.shift());}if(s.hero===1&&s.cardsThisTurn===3)draw(1);if(d.exhaust||d.type==='power')exhaustCard(c);else s.discard.push(c);if(s.screen==='battle')checkVictory();save();return true;}
function dotEnemy(e){if(e.hp<=0)return;for(const k of['poison','burn'])if(e.status[k]){hitEnemy(e,e.status[k],false,k==='poison');e.status[k]=Math.max(0,e.status[k]-1);}}
function beginTurn(){if(s.screen!=='battle')return;s.phase='player';s.busy=false;s.turn++;s.block=has('sky_sieve')?Math.min(5,s.block||0):0;s.energy=3+(has('brass_lung')?1:0)+(has('amber_clock')&&s.turn%3===0?1:0);s.cardsThisTurn=0;s.firstAttack=true;if(s.powers.strength)s.status.strength=(s.status.strength||0)+s.powers.strength;if(s.powers.thorns)s.status.thorns=(s.status.thorns||0)+s.powers.thorns;if(s.powers.regen)heal(s.powers.regen);if(has('quiet_idol'))s.status.regen=(s.status.regen||0)+2;if(s.status.regen){heal(s.status.regen);s.status.regen=Math.max(0,s.status.regen-1);}if(s.powers.poison)s.enemies.forEach(e=>{if(e.hp>0)status(e,'poison',s.powers.poison);});draw(5+(s.powers.draw||0)+(s.turn===1&&has('tide_pearl')?1:0),false);emit('turn',{turn:s.turn});save();}
function enemyAction(e){if(s.screen!=='battle'||e.hp<=0)return;e.block=0;dotEnemy(e);if(e.hp<=0){checkVictory();return;}const i=e.intent;emit('intent',{target:s.enemies.indexOf(e),intent:i.type});if(i.type==='attack'){let n=i.value+(e.status.strength||0);if(e.status.weak)n=Math.floor(n*.75);for(let h=0;h<i.hits&&s.screen==='battle'&&e.hp>0;h++){hitHero(n);if(s.status.thorns)hitEnemy(e,s.status.thorns,false);}}else if(i.type==='defend'){e.block+=i.value;emit('block',{target:s.enemies.indexOf(e),value:i.value});}else if(i.type==='buff')e.status.strength=(e.status.strength||0)+i.value;else if(['weak','vulnerable','burn','poison'].includes(i.type)){s.status[i.type]=(s.status[i.type]||0)+i.value;if(i.type==='vulnerable')(s.freshHeroStatus||(s.freshHeroStatus={})).vulnerable=true;emit('status',{target:-1,key:i.type,value:i.value});}else if(i.type==='summon'){if(s.enemies.filter(x=>x.hp>0).length<3)s.enemies.push(createEnemy('void_cinder'));}else if(i.type==='charge')e.status.strength=(e.status.strength||0)+i.value;for(const k of['weak','vulnerable'])if(e.status[k])e.status[k]--;e.step++;setIntent(e);checkVictory();}
function endTurn(){if(s.screen!=='battle'||s.busy||s.phase!=='player')return false;s.phase='enemy';s.busy=true;const retained=[];for(const c of s.hand){const d=cardDef(c);if(d.retain)retained.push(c);else if(d.ethereal)exhaustCard(c);else s.discard.push(c);}s.hand=retained;for(const k of['poison','burn'])if(s.status[k]){hitHero(s.status[k],k==='poison');s.status[k]=Math.max(0,s.status[k]-1);}if(s.screen!=='battle')return true;if(s.status.weak)s.status.weak--;s.pendingEnemies=s.enemies.map((e,i)=>e.hp>0?i:-1).filter(i=>i>=0);rebuildEnemyQueue();delay=260;emit('enemyTurn');save();return true;}
function rebuildEnemyQueue(){actions=(s.pendingEnemies||[]).map(index=>()=>{s.pendingEnemies.shift();enemyAction(s.enemies[index]);save();});actions.push(()=>{if(s.screen==='battle'){checkVictory();if(s.screen==='battle'){if(s.status.vulnerable&&!s.freshHeroStatus?.vulnerable)s.status.vulnerable--;s.freshHeroStatus={};s.pendingEnemies=[];beginTurn();}}});}
function update(dt){if(actions.length&&s.screen==='battle'){delay-=Math.min(dt||16,1000);if(delay<=0){const fn=actions.shift();fn();delay=660;}}}
function flush(){let guard=0;while(actions.length&&guard++<100){delay=0;update(1000);}if(s.screen!=='battle'){actions=[];s.busy=false;}return guard;}
function checkVictory(){if(s.screen!=='battle'||s.enemies.some(e=>e.hp>0))return false;actions=[];s.busy=false;s.stats.floors=Math.max(s.stats.floors,s.floor);const boss=s.currentNode?.type==='boss'||s.enemies.some(e=>e.kind==='boss');s.gold+=25+Math.floor(rng()*16)+(has('coin_moth')?12:0);if(has('warm_stone'))heal(4);if(boss){s.screen='victory';meta.wins++;calculateScore();note('The forge burns again. Your constellation is complete.');emit('victory');}else{const options=pool();s.rewards=[];while(s.rewards.length<3){const def=pick(options);if(!s.rewards.some(c=>c.id===def.id))s.rewards.push({id:def.id,up:rng()<.12});}s.rewardRelic=s.currentNode?.type==='elite'?grantRelic():null;if(s.potions.length<3&&rng()<.38)s.potions.push(pick(potions).id);s.screen='reward';note('Choose one new card, or skip to keep a focused deck.');emit('victory');}save();return true;}
function forceWin(){if(s.screen!=='battle')return false;s.enemies.forEach(e=>{e.hp=0;e.dead=true;});return checkVictory();}
function chooseReward(i){if(s.screen!=='reward')return false;if(Number(i)>=0&&s.rewards[i]){const c=clone(s.rewards[i]);s.deck.push(c);seen('cards',c.id);emit('cardReward',{id:c.id});}nextMap();return true;}
function upgrade(i){const c=s.deck[i];if(!c||c.up)return false;c.up=true;note(cardDef(c).name+' is now upgraded.');emit('upgrade',{id:c.id});return true;}
function rest(action='heal',index=0){if(s.screen!=='rest')return false;if(action==='upgrade'){if(!upgrade(index)){note('Choose a card that has not been upgraded.');return false;}}else if(action==='heal')heal(Math.ceil(s.maxHp*.3));else return false;nextMap();return true;}
function price(n){return Math.ceil(n*(has('mirror_coin')?.8:1));}
function makeShop(){s.shop={cards:shuffle(pool().slice()).slice(0,3).map(d=>({id:d.id,up:false,price:price(d.rarity==='rare'?135:d.rarity==='uncommon'?85:55),sold:false})),relic:pick(relics.filter(r=>!has(r.id)))?.id||'sun_heart',relicPrice:price(160),relicSold:false,potion:pick(potions).id,potionPrice:price(40),potionSold:false,removePrice:price(65)};note('Spend gold on power, supplies, or a leaner deck.');}
function shop(action,index=0){if(s.screen!=='shop'||!s.shop)return false;const sh=s.shop;if(action==='leave'){nextMap();return true;}let amount=0,apply=null;if(action==='card'){const c=sh.cards[index];if(!c||c.sold)return false;amount=c.price;apply=()=>{s.deck.push({id:c.id,up:false});c.sold=true;seen('cards',c.id);};}if(action==='relic'&&!sh.relicSold){amount=sh.relicPrice;apply=()=>{if(!has(sh.relic))s.relics.push(sh.relic);sh.relicSold=true;seen('relics',sh.relic);};}if(action==='potion'&&!sh.potionSold&&s.potions.length<3){amount=sh.potionPrice;apply=()=>{s.potions.push(sh.potion);sh.potionSold=true;};}if(action==='remove'&&s.deck.length>1&&s.deck[index]){amount=sh.removePrice;apply=()=>{s.deck.splice(index,1);sh.removePrice+=25;};}if(!apply)return false;if(s.gold<amount){note('Not enough gold for that purchase.');return false;}s.gold-=amount;apply();emit('coin',{value:-amount});note('A fine exchange.');save();return true;}
const eventDefs=[
{id:'fallen_star',name:'The Fallen Star',text:'A living ember is trapped in a cold astrolabe. Its warmth could nourish you, or power the climb.',choices:['Free it · Heal 14 HP','Bind it · Gain 75 gold, lose 8 HP','Listen · Upgrade a card']},
{id:'mirror_gate',name:'The Mirror Gate',text:'Three reflections beckon from an abandoned observatory. Each offers a different future.',choices:['The crown · Gain a relic, lose 12 HP','The garden · Gain 5 max HP and heal 5','The road · Gain 40 gold']},
{id:'quiet_gardener',name:'The Quiet Gardener',text:'A gardener tends constellations in small glass pots. One pot bears your name.',choices:['Offer 35 gold · Gain a relic','Offer a memory · Remove the oldest card','Accept a cutting · Gain a potion']},
{id:'sleeping_bell',name:'The Sleeping Bell',text:'A bell hangs over an endless blue shaft. Its tongue is a shard of the first star.',choices:['Ring it · Upgrade 2 cards, lose 10 HP','Rest beside it · Heal 20 HP','Take its silver · Gain 55 gold']}
];
function eventChoice(i){if(s.screen!=='event'||!s.event||i<0||i>2)return false;const id=s.event.id;if(id==='fallen_star'){if(i===0)heal(14);if(i===1){s.gold+=75;s.hp=Math.max(1,s.hp-8);}if(i===2){const n=s.deck.findIndex(c=>!c.up);if(n>=0)upgrade(n);}}if(id==='mirror_gate'){if(i===0){grantRelic();s.hp=Math.max(1,s.hp-12);}if(i===1){s.maxHp+=5;heal(5);}if(i===2)s.gold+=40;}if(id==='quiet_gardener'){if(i===0){if(s.gold<35){note('The gardener asks for 35 gold.');return false;}s.gold-=35;grantRelic();}if(i===1&&s.deck.length>1)s.deck.shift();if(i===2&&s.potions.length<3)s.potions.push(pick(potions).id);}if(id==='sleeping_bell'){if(i===0){for(let k=0;k<2;k++){const n=s.deck.findIndex(c=>!c.up);if(n>=0)upgrade(n);}s.hp=Math.max(1,s.hp-10);}if(i===1)heal(20);if(i===2)s.gold+=55;}nextMap();return true;}
function usePotion(i,target=0){if(s.screen!=='battle'||s.busy)return false;const id=s.potions[i];if(!id)return false;const e=s.enemies[target];if(id==='flare'&&(!e||e.hp<=0))return false;s.potions.splice(i,1);if(id==='flare')hitEnemy(e,22,false);if(id==='aegis')gainBlock(18);if(id==='nectar')heal(16);if(id==='venom')s.enemies.forEach(t=>{if(t.hp>0)status(t,'poison',7);});if(id==='charge')s.energy+=2;if(id==='insight')draw(3);if(id==='might')s.status.strength=(s.status.strength||0)+3;if(id==='purity')for(const k of['weak','vulnerable','burn','poison'])s.status[k]=0;emit('potion',{id});checkVictory();save();return true;}
function calculateScore(){s.score=Math.round((s.stats.floors*120+s.stats.kills*35+s.stats.damage*.4+s.gold+s.relics.length*90+(s.screen==='victory'?1500:0))*(s.hard?1.5:1));return s.score;}
function continueEndless(){if(s.screen!=='victory')return false;s.mode='endless';s.cycle=(s.cycle||0)+1;s.mapRow=0;s.map=mapFor(s.seed+':'+s.cycle);s.available=[0,1,2];s.currentNode=null;s.path=[];s.screen='map';s.floor=s.cycle*16+1;s.maxHp+=8;heal(20);grantRelic();note('The tower unfolds beyond the stars. Enemies grow stronger.');save();return true;}
function openCodex(){s.previousScreen=s.screen;s.screen='codex';return true;}
function closeCodex(){s.screen=s.previousScreen||'title';}
function abandon(){actions=[];s.busy=false;meta.save=null;s.screen='title';try{localStorage.setItem('starforge_relics_v1',JSON.stringify(meta));}catch(_e){}return true;}
function state(){return{screen:s.screen,mode:s.mode,hero:heroes[s.hero]?.name||'',floor:s.floor,hp:s.hp,maxHp:s.maxHp,gold:s.gold,energy:s.energy,hand:s.hand.map(c=>cardDef(c).name+(c.up?'+':'')),enemies:s.enemies.map(e=>({name:e.name,hp:e.hp,intent:intentText(e)})),deckSize:s.deck.length,relics:s.relics.map(id=>byRelic[id]?.name||id),score:s.score,seed:s.seed};}
function shot(which){fixtureMode=true;startRun(0,'SOLSTICE-618','standard');if(which==='title'){s.screen='title';return;}s.mapRow=7;s.floor=8;s.path=Array.from({length:7},(_,row)=>({row,index:row%2,type:s.map[row][row%2].type}));s.available=[0,1,2];s.gold=186;s.hp=62;s.relics=['sun_heart','star_compass','glass_crown','warm_stone','twin_bell','briar_ring'];s.deck.push({id:'red_horizon',up:true},{id:'molten_vow',up:false},{id:'sunspike',up:false},{id:'flare_mantle',up:false},{id:'cinder_feast',up:true});s.currentNode=s.map[7][1];if(which==='map'){s.screen='map';return;}battle('battle',['brass_sentry','glass_moth','slag_crab']);s.hp=62;s.block=12;s.energy=3;s.turn=3;s.status={strength:2,thorns:3,regen:1};s.hand=[{id:'coalbrand',up:true},{id:'furnace_guard',up:false},{id:'red_horizon',up:false},{id:'spark_volley',up:false},{id:'molten_vow',up:false}];s.drawPile=s.deck.slice(0,7).map(clone);s.discard=s.deck.slice(7,10).map(clone);s.exhaust=[];s.enemies[0].hp=38;s.enemies[0].maxHp=49;s.enemies[0].block=8;s.enemies[0].intent={type:'attack',value:9,hits:2};s.enemies[1].hp=22;s.enemies[1].maxHp=33;s.enemies[1].status={burn:3,weak:1};s.enemies[1].intent={type:'weak',value:2,hits:1};s.enemies[2].hp=41;s.enemies[2].maxHp=52;s.enemies[2].intent={type:'defend',value:14,hits:1};if(which==='reward'){s.screen='reward';s.rewards=[{id:'forgefall',up:false},{id:'kiln_tempo',up:false},{id:'scorch_spiral',up:false}];s.rewardRelic='star_compass';}fx=[];message=which==='reward'?'Choose one card to carry into the next constellation.':'SELECT A CARD  ·  CHOOSE ITS TARGET  ·  REKINDLE THE STAR';}
const api={data,get s(){return s;},get fx(){return fx;},get message(){return message;},get meta(){return meta;},startRun,chooseNode,playCard,endTurn,chooseReward,rest,shop,eventChoice,usePotion,forceWin,jumpMap,openCodex,closeCodex,resume,save,state,upgrade,continueEndless,abandon,cardDef,cardText,intentText,shot,update,flush,mapFor,battle,nextMap,grantRelic,heal,draw,calculateScore,price,setMessage:note,treasureContinue:nextMap,setMuted(v){meta.settings.muted=!!v;save();},setScreen(v){s.screen=v;},clearFx(){fx.length=0;},lookup:{cards:byCard,relics:byRelic,enemies:byEnemy}};
return api;
})();
