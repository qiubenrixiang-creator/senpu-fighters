{
const VER=((document.currentScript&&/[?&]v=([^&]+)/.exec(document.currentScript.src))||[])[1]||'';
const W=480,H=270,GY=236,FL=204,SX=80,SW=W+SX*2;
let VW=W,OX=0,EL=18,ER=W-18;
const XL=()=>M&&M.net?M.lo:EL,XR=()=>M&&M.net?M.hi:ER;
const cv=document.getElementById('c'),g=cv.getContext('2d');
const $=id=>document.getElementById(id);
const coarse=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);

/* ---------- settings ---------- */
const CFG={input:'btn',bgm:1,se:1,cpu:1,bsize:1,layout:'r',stk:'pad8',call:1,rounds:2,time:60,adv:1};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('senpu.cfg')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('senpu.cfg',JSON.stringify(CFG))}catch(e){}};
/* v1.32.0: everyone starts once on the new 8-direction pad (it can be changed back in the settings) */
try{if(!localStorage.getItem('senpu.pad8')){CFG.stk='pad8';localStorage.setItem('senpu.pad8','1');saveCfg()}}catch(e){}
const CFGS=[
 ['input','技の出し方',[['btn','ボタン＋方向'],['cmd','コマンド（威力+10%）']]],
 ['bgm','BGM',[[0,'オフ'],[.5,'小'],[1,'中'],[1.6,'大']]],
 ['se','効果音',[[0,'オフ'],[.5,'小'],[1,'中'],[1.6,'大']]],
 ['call','キャラ名の読み上げ',[[1,'オン'],[0,'オフ']]],
 ['cpu','CPUの強さ',[[0,'やさしい'],[1,'ふつう'],[2,'むずかしい']]],
 ['bsize','ボタンの大きさ',[[.85,'小'],[1,'中'],[1.2,'大']]],
 ['layout','ボタンの位置',[['r','右手でボタン'],['l','左手でボタン']]],
 ['stk','スティック',[['pad8','8方向パッド'],['free','さわった所に出る'],['fix','位置を固定']]],
 ['rounds','勝利ラウンド',[[1,'1本先取'],[2,'2本先取'],[3,'3本先取']]],
 ['time','制限時間',[[30,'30秒'],[60,'60秒'],[99,'99秒'],[0,'無制限']]],
 ['adv','ダッシュ・投げ抜け',[[1,'あり'],[0,'なし']]]
];

/* ---------- moves & fighters ---------- */
const AT={
 P:{s:3,a:3,r:8,d:5,rg:24,h:'high',kb:2.2,po:'punch'},
 K:{s:5,a:4,r:13,d:8,rg:34,h:'mid',kb:3,po:'kick'},
 cP:{s:3,a:3,r:8,d:4,rg:24,h:'mid2',kb:2,po:'cpunch',cr:1},
 cK:{s:6,a:4,r:18,d:7,rg:36,h:'low',kb:2,po:'sweep',cr:1,kd:1},
 jP:{s:3,a:10,d:7,rg:24,h:'air',kb:2,po:'jpunch'},
 jK:{s:4,a:10,d:9,rg:30,h:'air',kb:2.5,po:'jkick'},
 fK:{s:7,a:4,r:16,d:6,rg:32,h:'mid',kb:1,po:'highkick',launch:1},
 dP:{n:'叩き落とし',ds:'空中で真下へ打ち下ろす。浮いた相手に当てると床ではね返り、もう一度追撃できる（1コンボ1回）',s:5,a:6,d:8,rg:22,band:[-38,6],kb:1.5,po:'dpunch',spike:1,lr:8},
 dK:{n:'急降下キック',ds:'斜め下へ急降下する蹴り。当てれば着地からつなげられる',s:3,a:30,d:7,rg:24,band:[-34,4],kb:2,po:'dkick',vy:4.2,vx:3,lr:12}
};
/* air move of a fighter: c.ja overrides the common one */
const AK=(f,k)=>(f.c.ja&&f.c.ja[k])||AT[k];
/* ground normal of a fighter (P K cP cK): c.nm overrides the common one */
const NA=(f,k)=>(f.c.nm&&f.c.nm[k])||AT[k];
/* common grab for every fighter: P＋K together (or the つかみ button). Cannot be guarded, cannot grab a fighter in hit/block stun */
const GRAB={n:'つかみ投げ',ds:'近くの相手をつかむ（ガード不能）。つかんだあと方向で投げ分け：→か方向なし＝前投げ（遠くへ）／←＝後ろ投げ（入れかわる）／↑＝上投げ（高く浮かせて、落ちてくる相手にK・P・SPで追撃できる）',ty:'throw',st:4,rg:24,dmg:12,rec:26,role:'close',ns:1};
const BAND={high:[-66,-50],mid:[-56,-30],mid2:[-46,-26],low:[-14,0],air:[-48,-4],sp:[-62,-8],up:[-92,-10],body:[-62,0],knee:[-62,-18]};
const CH=[
 {n:'KAI',ja:{dK:{n:'隼落とし',ds:'斜め下へ鋭く急降下する蹴り。当てれば着地から P→K→SP までつながる',cb:'ジャンプして 空中↓＋K（隼落とし）→ 着地 → P → K → SP',s:2,a:30,d:8,rg:24,band:[-34,4],kb:2,po:'dkick',vy:4.8,vx:3.6,lr:12}},jp:'カイ',from:'日本',sty:'空手',tag:'静かな求道者',focus:1,trait:'溜め撃ち：SPを長押しすると蒼波弾に気が溜まる（3段階・手元の光が大きくなる）。指を離すと発射。溜めるほど大きく強くなる（最大約2倍）。3段階まで溜めた蒼波弾はガードを崩す',vp:330,spd:1.7,pow:1,hp:100,sc:1,hair:'spiky',idle:'idle',intro:'bow',win:'win',bob:1,
  q:'拳に迷いはない。次の相手はどこだ。',
  col:{gi:'#f3f0e6',gi2:'#b9b2a0',belt:'#1a1a1a',skin:'#f0bf91',hair:'#1a120d',pants:'#f3f0e6',arm:'gi',feet:'skin',fist:'skin'},
  mv:{s:{n:'蒼波弾',ds:'まっすぐ飛ぶ気弾。SP長押しで溜めると強くなる',wind:'kaiHip',pose:'kaiThrust',fx:'ki',ty:'proj',st:12,rec:22,spd:3.8,dmg:10,r:8,role:'far',col:'95,211,255'},
      f:{n:'岩砕き',ds:'踏み込み正拳・ガードを崩す',wpose:'kaiChamber',fx:'crack',ty:'strike',st:10,act:4,rec:16,rg:30,dmg:12,kb:4,band:BAND.mid,gb:1,lunge:3.2,pose:'seiken',role:'mid'},
      d:{n:'流水返し',ds:'攻撃を受け止めて反撃',cp:'uke1',cp2:'uke2',cr:'seiken',fx:'flow',ty:'counter',st:3,dur:20,rec:16,dmg:14,role:'close'},
      x:{n:'蒼波烈弾',ds:'巨大な気弾でダウンを奪う',wind:'kaiCircle',pose:'kaiThrust',fx:'ki',ty:'proj',st:14,rec:28,spd:5,dmg:24,r:14,big:1,kd:1,role:'far',col:'150,235,255'}}},
 {n:'MEI',ja:{dK:{n:'二段燕蹴り',ds:'空中で2回つづけて蹴る。空中コンボの途中にも入る',cb:'K → K → ↑ → 空中P → 空中↓＋K（二段燕蹴り）→ 空中↓＋P → はね返りに K',s:3,a:14,iv:7,d:5,rg:30,kb:1.5,po:'jkick',lr:6}},fem:1,jp:'メイ',from:'韓国',sty:'テコンドー',tag:'跳ねる稲妻',air:1,trait:'空中でも必殺技が出せる：空中でSP＝空中旋風脚／↓＋SP＝稲妻落とし／ゲージMAXで←＋SP（MAXボタン）＝空中百烈脚',vp:540,spd:2.05,pow:.85,hp:90,sc:.95,hair:'pony',idle:'meiIdle',intro:'highkick',win:'highkick',bob:2,
  q:'足は手の三倍強い。覚えておいて！',
  col:{gi:'#f7f7f7',gi2:'#111111',belt:'#111111',skin:'#f6cfa8',hair:'#2b160e',pants:'#f7f7f7',arm:'gi',feet:'skin',fist:'skin'},
  mv:{s:{n:'旋風連脚',ds:'回転しながら前進する連続蹴り',ty:'dash',st:6,dur:26,spd:3.1,dmg:4,iv:8,rg:26,band:BAND.sp,rec:14,pose:'spin',pseq:['spin','mDollyo'],pst:4,lift:6,fx:'wind',spin:1,role:'mid'},
      f:{n:'鶴落とし',ds:'跳んでかかと落とし（立ちガード必須）。当たったらSPでさらに2回まで跳んで追撃',ty:'drop',st:5,vy:-6,vx:2.6,dmg:9,chain:2,h:'air',kd:1,rg:24,pose:'heel',pose2:'heel2',spose:'crane',rec:10,role:'mid'},
      d:{n:'旋輪掃脚',ds:'遠くまで届く下段払い',ty:'strike',st:7,act:5,rec:16,rg:44,dmg:8,kb:2,band:BAND.low,h:'low',kd:1,lunge:2.5,pose:'mSweep',wpose:'crouch',fx:'dust',role:'close'},
      x:{n:'旋風百烈脚',ds:'高速回転の6連撃',ty:'dash',st:6,dur:44,spd:3.2,dmg:5,iv:7,kd:'last',rg:28,band:BAND.sp,rec:16,pose:'spin',pseq:['mDollyo','highkick','mBack','jkick'],pst:3,lift:12,fx:'wind',spin:1,role:'mid'},
      as:{n:'空中旋風脚',ds:'空中で回りながら進む連続蹴り（着地にスキ）',ty:'dash',st:3,dur:18,spd:2.6,dmg:4,iv:6,rg:26,band:BAND.sp,rec:12,pose:'spin',spin:1,hang:1,role:'mid'},
      ad:{n:'稲妻落とし',ds:'空中から真下へ急降下するかかと落とし（着地にスキ）',ty:'drop',st:3,vy:7.5,vx:1.4,dmg:10,h:'air',kd:1,rg:26,pose:'heel',pose2:'heel2',rec:18,role:'mid'},
      ax:{n:'空中百烈脚',ds:'空中で放つ高速回転の連撃',ty:'dash',st:4,dur:40,spd:2.8,dmg:5,iv:6,kd:'last',rg:28,band:BAND.sp,rec:8,pose:'spin',spin:1,hang:1,role:'mid'}}},
 {n:'BRUNO',ja:{dK:{n:'ボディプレス',ds:'体ごと真下に落ちてつぶす。前にも後ろにも当たり、相手はダウン',cb:'相手の真上で 空中↓＋K（ボディプレス）→ ダウンした相手に近づいて圧力',s:4,a:30,d:11,rg:26,both:1,band:[-46,6],kb:3,po:'plancha',vy:3.6,vx:.8,lr:16,kd:1}},jp:'ブルーノ',from:'メキシコ',sty:'ルチャ',tag:'闘技場の英雄',cheer:1,trait:'歓声ゲージ（頭上）：技を当てると観客が盛り上がる。満タンで約10秒「大歓声」＝攻撃1.25倍・必殺技が攻撃を1回耐える。壁を背にしたプランチャは三角跳びで威力アップ',vp:170,spd:1.25,pow:1.3,hp:120,sc:1.12,hair:'mask',idle:'bIdle',intro:'flex',win:'flex',bob:1,cape:'#c1121f',
  q:'観客の声が聞こえるか？ これがルチャだ！',
  col:{gi:'skin',belt:'#ffd23f',skin:'#c98a5e',hair:'#1fae63',pants:'#1fae63',arm:'skin',feet:'#222222',fist:'skin',band:'#ffd23f'},
  mv:{s:{n:'猛牛タックル',ds:'一直線の体当たり',ty:'dash',st:9,back:.5,dur:18,spd:6,dmg:13,kd:1,single:1,rg:16,rec:14,pose:'bullRush',spose:'bullHorns',fx:'dust',role:'mid'},
      f:{n:'プランチャ',ds:'飛びかかって押しつぶす（立ちガード必須）',ty:'drop',st:6,vy:-5.6,vx:3.4,dmg:14,kd:1,h:'air',rg:20,band:BAND.body,pose:'plancha',spose:'luchaPose',rot:1,rec:16,role:'mid'},
      d:{n:'猛牛落とし',ds:'ガードできない投げ',gp:'luchaGrab',lp:'bomb',fx:'dust',ty:'throw',st:5,rg:26,dmg:18,rec:24,role:'close'},
      x:{n:'闘技場の嵐',ds:'超威力のガード不能投げ',gp:'luchaGrab',lp:'bomb',lr2:.45,fx:'confetti',ty:'throw',st:3,rg:44,dmg:30,rec:30,role:'close'}}},
 {n:'ZARA',ja:{dK:{n:'ホバーフック',ds:'空中で一瞬止まってから強いフックを打つ。着地のタイミングをずらせる',cb:'ジャンプして 空中↓＋K（ホバーフック）→ 着地 → P → P → SP',s:9,a:6,d:10,rg:28,band:[-44,4],kb:3,po:'punch',stall:1,lunge:3,lr:6}},fem:1,jp:'ザラ',from:'モロッコ',sty:'ボクシング',tag:'砂漠の拳姫',vp:450,spd:1.85,pow:1.05,hp:95,sc:1,hair:'bun',idle:'zIdle',intro:'gloves',win:'gloves',bob:1.5,robe:'#0f7c80',weave:1,trait:'ウィービング：上段・空中攻撃・飛び道具を自動でかわす（約1.7秒に1回）。かわした直後の一撃はダメージ2倍',
  q:'リングの外でも、私の勝ち。',
  col:{gi:'#0f7c80',gi2:'#e0b040',belt:'#e0b040',skin:'#8d5a3b',hair:'#120c0a',pants:'#e9c46a',shin:'skin',arm:'skin',feet:'#e8452c',fist:'#d01f2e',glove:1},
  mv:{s:{n:'昇陽拳',ds:'無敵で突き上げる対空拳',pose:'uppercut',fx:'sun',ty:'rise',vy:-7.4,dmg:12,role:'aa'},
      f:{n:'閃光ジャブ',ds:'素早いジャブ。SPを連打すると最大8発まで伸びる',ty:'dash',st:4,dur:20,ext:2,spd:1.8,dmg:3,iv:5,rg:26,band:BAND.mid,rec:12,pose:'zJab',pseq:['zJab','zJab2','zJab','zHook'],pst:3,fx:'flash',role:'close'},
      d:{n:'幻影スウェー',ds:'のけぞってかわし反撃',sp1:'zSway',sp2:'zJab2',fx:'mirage',ty:'sway',dmg:10,role:'close'},
      x:{n:'蜃気楼ブロー',ds:'消えて相手の背後に現れ、3連続アッパー（ガードは逆向きに）',spose:'zSway',bp1:'zHook',bp2:'uppercut',fx:'mirage',ty:'blink',st:8,iv:8,hits:3,dmg:7,rg:30,rec:18,role:'far'}}},
 {n:'CHAI',ja:{dK:{n:'跳びひざ蹴り',ds:'前へ飛び込むひざ。威力が高い',cb:'ジャンプして 空中↓＋K（跳びひざ蹴り）→ 着地 → K → K（浮かせ）→ ↑ → 空中K',s:3,a:10,d:11,rg:20,band:[-60,-16],kb:3,po:'knee',vy:-1.2,vx:3.4,lr:8}},jp:'チャイ',from:'タイ',sty:'ムエタイ',tag:'寺院育ちの若き戦士',trait:'首相撲：→＋SPでつかんで離さない（ガード不能）。つかんでいる間にP・Kでひざ蹴り（4回まで）、SPで肘で投げ捨てる',vp:380,spd:1.9,pow:1.05,hp:95,sc:1,hair:'short',idle:'cIdle',intro:'waiKneel',win:'wai',bob:1.5,mongkol:1,
  q:'師匠に、この勝利を捧げる。',
  col:{gi:'skin',belt:'#ffffff',skin:'#b07a52',hair:'#111111',pants:'#2456d6',shin:'skin',arm:'skin',feet:'skin',fist:'#f4f1e8',armband:'#d62828'},
  mv:{s:{n:'飛びひざ蹴り',ds:'一気に間合いを詰めるひざ',ty:'drop',st:4,vy:-5,vx:3.6,dmg:12,h:'mid',kd:1,rg:18,band:BAND.knee,pose:'flyKnee',spose:'crouch',rec:10,role:'mid'},
      f:{n:'首相撲',ds:'つかんで動きを封じる（ガード不能）。P・Kでひざ蹴り、SPで肘で投げ捨てる',cg:'plum',ck:'plumKnee',ty:'clinch',st:5,rg:24,dmg:5,fin:9,rec:20,role:'close'},
      d:{n:'白象蹴り',ds:'前蹴りで大きく突き放す',ty:'strike',st:6,act:4,rec:14,rg:40,dmg:8,kb:6.5,band:BAND.mid,pose:'teep',wpose:'teepCh',role:'close'},
      x:{n:'ナーガの抱擁',ds:'つかんで（ガード不能）、ひざ4発と肘を自動で叩き込む',cg:'plum',ck:'plumKnee',fx:'naga',ty:'clinch',auto:1,st:3,rg:30,dmg:5,fin:12,rec:22,role:'close'}}},
 {n:'DUNCAN',ja:{dK:{n:'地響き落とし',ds:'真下に落ちて地面を揺らす。外れても近くで立っている相手を転ばせる（しゃがみガードでふせげる）',cb:'相手の近くで 空中↓＋K（地響き落とし）→ 転んだ相手に丸太投げ',s:4,a:30,d:9,rg:20,band:[-40,6],kb:2,po:'stomp',vy:6,vx:0,lr:14,quake:70,qd:6}},jp:'ダンカン',from:'スコットランド',sty:'怪力',tag:'丸太を投げる大男',logs:1,trait:'丸太置き：外れた丸太は地面に突き刺さって残り、相手の歩きと飛び道具をふさぐ（2回当てると壊れる）。丸太の近くでSPを押すと拾って大丸太を投げる',vp:140,spd:1.15,pow:1.25,hp:125,sc:1.16,hair:'short',beard:1,idle:'dIdle',intro:'crossed',win:'roar',bob:1,kilt:1,
  q:'ハッハ！ 丸太より軽かったな！',
  col:{gi:'#f4f1e8',belt:'#4a2f1a',skin:'#f2c4a0',hair:'#b5451b',pants:'skin',shin:'#efe9dc',arm:'gi',feet:'#4a2f1a',fist:'skin'},
  mv:{s:{n:'丸太投げ',ds:'山なりに飛ぶ丸太',ty:'proj',st:16,rec:24,spd:3.2,vy:-3.6,gv:.14,dmg:14,r:9,kd:1,kind:'log',role:'far',wind:'logup',pose:'logthrow'},
      f:{n:'ハイランド突進',ds:'攻撃を1回耐えて突進',ty:'dash',st:10,dur:20,spd:5,dmg:12,kd:1,single:1,armor:1,rg:18,rec:16,pose:'hlCharge',spose:'roar',fx:'dust',role:'mid'},
      d:{n:'大地割り',ds:'地面を走る衝撃波（しゃがみガード）',ty:'proj',st:14,rec:20,spd:3.4,dmg:9,r:7,ground:1,kd:1,kind:'wave',role:'far',wind:'dHammer',pose:'dSmash',fx:'dust'},
      x:{n:'バグパイプの咆哮',ds:'地上の相手にどこでも届く',ty:'screen',st:22,rec:26,dmg:26,role:'far',wind:'bagIn',pose:'bagpipe',fx:'notes'}}},
 {n:'BATU',ja:{dK:{n:'空中弓',ds:'空中から斜め下へ矢を放つ。離れた相手をけん制できる',cb:'空中↓＋K（空中弓）で近づく → 着地 → つかみ＋↑（上投げ）→ K',s:6,a:1,d:6,po:'shoot',shot:1,lr:8}},jp:'バトゥ',from:'モンゴル',sty:'ブフ',tag:'草原の鷹',trait:'相棒の鷹：→＋SPで鷹を放つ（立ちガードで防ぐ）。鷹が当たった相手は約2秒、投げの間合いが1.6倍に広がる',vp:160,spd:1.3,pow:1.2,hp:120,sc:1.12,hair:'short',idle:'mIdle',intro:'eagle',win:'eagle',bob:1,zodog:1,malgai:1,
  q:'鷹は空から、すべてを見ている。',
  col:{gi:'#1d4fb0',belt:'#c1121f',skin:'#d9a273',hair:'#111111',pants:'skin',shin:'#7a3b1e',arm:'gi',feet:'#7a3b1e',fist:'skin'},
  mv:{s:{n:'草原投げ',ds:'組みついて投げる（ガード不能）',gp:'bukhGrip',lp:'hipToss',lr2:.4,fx:'dust',ty:'throw',st:5,rg:30,dmg:16,rec:22,role:'close'},
      f:{n:'鷹放ち',ds:'相棒の鷹が上から襲いかかる（立ちガード必須）。放ったあとはすぐ動ける',ty:'proj',kind:'hawk',st:8,rec:20,spd:3,dmg:8,r:10,mh:2,role:'far',wind:'falconArm',pose:'eagle'},
      d:{n:'狼の足狩り',ds:'低く飛びこみ足をすくう（しゃがみガード）',ty:'strike',st:8,act:5,rec:18,rg:34,dmg:10,kb:2,band:BAND.low,h:'low',kd:1,lunge:4.2,pose:'shoot',wpose:'wolfCrouch',fx:'dust',role:'close'},
      x:{n:'蒼き狼の捕縛',ds:'攻撃を受け止めて豪快に投げる',cp:'wolfGuard',cp2:'wolfGuard2',cr:'hipToss',fx:'wolf',ty:'counter',st:3,dur:40,rec:18,dmg:30,role:'close'}}},
 {n:'TIAGO',ja:{dK:{n:'空中メイア・ルーア',ds:'空中で回りながら3回蹴る。後ろにも当たる',cb:'K → K → ↑ → 空中↓＋K（空中メイア・ルーア 3HIT）→ 空中↓＋P → はね返りに SP',s:3,a:15,iv:5,d:4,rg:26,both:1,band:[-50,-8],kb:1.2,po:'spin',lr:8}},jp:'チアゴ',from:'ブラジル',sty:'カポエイラ',tag:'踊る旋風',vp:300,spd:2,pow:.95,hp:95,sc:1,hair:'locs',idle:'gIdle',intro:'au',win:'win',bob:2.5,cordao:'#1fae63',ginga:1,trait:'ジンガ：いつも体を揺らしていて、揺れている間（足元の輪が明るいとき）は下段攻撃が当たらない。↓＋SP「ジンガ・ステップ」で飛び道具と上段攻撃をすり抜けながら近づける',
  q:'ホーダはまだ終わらない。もう一曲いこうぜ！',
  col:{gi:'skin',belt:'#ffd23f',skin:'#8a5a3c',hair:'#1a0f0a',pants:'#f7f7f7',arm:'skin',feet:'skin',fist:'skin'},
  mv:{s:{n:'メイア・ルーア',ds:'回りながら放つ半月蹴り',ty:'dash',st:6,dur:16,spd:2.4,dmg:11,single:1,rg:34,band:BAND.mid,pose:'meia',spose:'gingaA',fx:'wind',spin:1,rec:14,role:'mid'},
      f:{n:'アウ',ds:'側転で相手を跳び越え、背後から蹴る（ガードは逆向きに）',ty:'drop',over:1,st:5,vy:-5.4,vx:3.6,dmg:11,kd:1,h:'air',rg:22,band:BAND.body,pose:'au',spose:'gingaB',rot:1,rec:12,role:'mid'},
      d:{n:'ジンガ・ステップ',ds:'体を揺らしながら前進。その間は飛び道具と上段攻撃をすり抜け、近づいたら回し蹴り',g1:'gingaA',g2:'gingaB',gkp:'armada',fx:'wind',ty:'gstep',st:4,dur:50,spd:3.6,rg:40,dmg:11,rec:16,role:'far'},
      x:{n:'ホーダの祭り',ds:'約5秒間、すべての攻撃が1.3倍・下段攻撃が当たらない・足も速くなる',ty:'buff',pseq:['samba1','samba2'],pst:5,fx:'confetti',st:10,dur:300,rec:14,role:'far'}}}
];
/* final bosses: appear after all 7 rivals in the arcade of the fighter named by "of", then unlock */
CH.push({n:'GENSAI',jp:'ゲンサイ',from:'日本',sty:'鬼門空手・残影',tag:'影を従える元師範',boss:1,of:0,echo:45,vp:120,spd:1.7,pow:1.2,hp:150,sc:1.08,hair:'spiky',beard:1,tail:1,eye:'#ff3b3b',aura:'160,60,230',idle:'idle',intro:'crossed',win:'roar',bob:1,
  q:'迷いを断てぬ拳では、わしには届かんぞ。',
  col:{gi:'#231a2e',gi2:'#8b1e3f',belt:'#c1121f',skin:'#d8a47f',hair:'#e9e4da',pants:'#231a2e',arm:'gi',feet:'skin',fist:'skin'},
  mv:{s:{n:'黒雷弾',ds:'闇の気弾。影も遅れてもう1発撃つ',ty:'proj',st:11,rec:20,spd:4.6,dmg:12,r:9,role:'far',col:'190,110,255'},
      f:{n:'影縫い',ds:'地をはう影。当たると長く動けない（しゃがみガード）。影も追って放つ',ty:'proj',st:12,rec:18,spd:3.4,dmg:8,r:7,ground:1,hs:46,kind:'shadow',col:'90,30,140',role:'far',pose:'stomp'},
      d:{n:'影渡り',ds:'0.75秒前の自分の影と入れかわり、すぐに打つ（無敵あり）',ty:'swap',st:4,rec:14,dmg:12,role:'close'},
      x:{n:'修羅残影陣',ds:'巨大気弾。さらに5秒間、影が2体あらわれる',ty:'proj',st:12,rec:26,spd:5.6,dmg:26,r:16,big:1,kd:1,echo2:300,role:'far',col:'200,90,255'}}});
CH.push({n:'TEMUR',jp:'テムル',from:'モンゴル',sty:'騎射術',tag:'草原最強の弓騎兵',boss:1,of:6,vp:150,spd:1.6,pow:1.1,hp:140,sc:1.04,hair:'short',hat:1,hatc:'#6b4a2a',quiver:1,aura:'255,90,60',idle:'mIdle',intro:'eagle',win:'eagle',bob:1,
  q:'鷹の目からは逃げられん。次は、空から来るぞ。',
  col:{gi:'#7a1020',gi2:'#e0b040',belt:'#e0b040',skin:'#c98e62',hair:'#111111',pants:'#3a2a1a',shin:'#5a3a1a',arm:'gi',feet:'#5a3a1a',fist:'skin'},
  mv:{s:{n:'矢の雨',ds:'相手を追いかける印。直前で止まり矢が降る（ガードか移動でよける）',ty:'rain',st:10,rec:18,cnt:1,gap:0,delay:50,trk:1,w:16,dmg:14,role:'far',pose:'logup'},
      f:{n:'三星落矢',ds:'3か所に印をつけ、順番に矢が降る',ty:'rain',st:12,rec:22,cnt:3,gap:44,delay:44,step:10,w:14,dmg:10,role:'far',pose:'logup'},
      d:{n:'疾風騎射',ds:'後ろへ跳びながら矢を放つ。近づかれたら距離をとる',ty:'backshot',st:10,spd:7.5,dmg:10,r:6,role:'close'},
      x:{n:'天空千矢',ds:'5か所に矢が降りそそぐ（印の外へ逃げろ）',ty:'rain',st:14,rec:26,cnt:5,gap:56,delay:54,step:6,w:18,dmg:15,kd:1,role:'far',pose:'logup'}}});
CH.push({n:'HANEUL',fem:1,jp:'ハヌル',from:'韓国',sty:'扇舞・風術',tag:'風を読む扇の老師',boss:1,of:1,vp:380,spd:1.8,pow:1.15,hp:130,sc:1,hair:'bun',fan:1,aura:'150,220,255',idle:'meiIdle',intro:'bow',win:'bow',bob:2,
  q:'風は目に見えぬもの。見えぬものに、どう蹴りを当てる？',
  col:{gi:'#eef3f8',gi2:'#2a6fb0',belt:'#d23c6e',skin:'#f1c9a4',hair:'#e9e4da',pants:'#2a6fb0',arm:'gi',feet:'#f4f1e8',fist:'skin'},
  mv:{s:{n:'疾風扇',ds:'風の刃を飛ばしながら押し返す。壁に押しつけると削る',ty:'wind',st:10,dur:34,rec:12,push:3,rg:300,blade:9,role:'mid',pose:'punch'},
      f:{n:'渦風引き',ds:'遠くの相手を引き寄せ、そのまま扇で打ち倒す',ty:'wind',st:10,dur:30,rec:8,push:-3.4,rg:320,fin:13,role:'far',pose:'charge'},
      d:{n:'鏡風返し',ds:'飛び道具を強くして跳ね返す。近くの相手も風で打つ',ty:'reflect',st:4,dur:22,rec:14,rg:96,dmg:9,role:'close'},
      x:{n:'大竜巻',ds:'ゆっくり進む竜巻。巻き込んで4回当たる',ty:'proj',kind:'tornado',st:12,rec:24,spd:1.9,dmg:9,mh:4,r:24,big:1,kd:1,col:'150,220,255',role:'far'}}});
CH.push({n:'EL CADENA',jp:'エル・カデナ',from:'メキシコ',sty:'鎖ルチャ',tag:'鎖をあやつる元王者',boss:1,of:2,vp:150,spd:1.2,pow:1.2,hp:150,sc:1.18,hair:'mask',idle:'bIdle',intro:'flex',win:'flex',bob:1,cape:'#2a2a34',aura:'200,200,215',eye:'#ffd23f',
  q:'この鎖からは、だれも逃げられん。',
  col:{gi:'skin',belt:'#c0c0c8',skin:'#b87a52',hair:'#1a1a22',pants:'#4a4a58',arm:'skin',feet:'#1a1a22',fist:'skin',band:'#c0c0c8'},
  mv:{s:{n:'地獄の鎖',ds:'鎖を投げ、当たると引き寄せてたたきつける（ガードで防げる）',ty:'chain',st:10,ext:15,rg:210,dmg:5,fin:10,rec:16,role:'far'},
      f:{n:'鉄柱ラリアット',ds:'吹き飛ばす腕の一撃。壁に当たると跳ね返る',ty:'strike',st:10,act:6,rec:18,rg:30,dmg:15,kb:3,band:BAND.mid,kd:1,wb:1,lunge:3,pose:'punch',role:'mid'},
      d:{n:'蛇鎖払い',ds:'遠くの足元まで届く鎖の払い（しゃがみガード）',ty:'strike',st:11,act:5,rec:18,rg:74,dmg:10,kb:2,band:BAND.low,h:'low',kd:1,whip:1,pose:'sweep',role:'mid'},
      x:{n:'鉄鎖地獄',ds:'長い鎖で引き寄せ、壁へたたきつける',ty:'chain',st:8,ext:17,rg:250,dmg:6,fin:26,wb:1,rec:18,role:'far'}}});
CH.push({n:'SAHAR',fem:1,jp:'サハル',from:'モロッコ',sty:'砂術',tag:'流砂の魔女',boss:1,of:3,vp:330,spd:1.6,pow:1,hp:130,sc:1,hair:'bun',robe:'#a8743a',aura:'235,195,110',eye:'#ffb347',idle:'zIdle',intro:'crossed',win:'crossed',bob:1,
  q:'足元に気をつけな。砂はいつでも口を開けているよ。',
  col:{gi:'#e8d6a8',gi2:'#a8743a',belt:'#7a1020',skin:'#b97c52',hair:'#d9d2c5',pants:'#e8d6a8',arm:'gi',feet:'#7a4b24',fist:'skin'},
  mv:{s:{n:'流砂の罠',ds:'相手の足元に流砂（3つまで）。踏むと沈んで動けず、体力も吸われる',ty:'trap',st:12,rec:14,cnt:1,gap:0,w:20,arm:24,life:600,hold:42,dmg:6,role:'far',pose:'stomp'},
      f:{n:'砂塵の柱',ds:'置いた流砂が一気に砂の柱になって噴き上がる。罠がなければ相手の足元から',ty:'pillar',st:10,rec:18,dmg:13,role:'far',pose:'stompup'},
      d:{n:'砂潜り奇襲',ds:'砂にもぐり、いちばん新しい流砂から飛び出して打ち上げる',ty:'sandwarp',st:14,rec:14,dmg:10,role:'mid'},
      x:{n:'大流砂',ds:'3か所に大きな流砂。すぐに効く',ty:'trap',st:14,rec:22,cnt:3,gap:84,w:34,arm:6,life:110,hold:66,dmg:16,role:'far',pose:'stomp'}}});
CH.push({n:'YAK',jp:'ヤック',from:'タイ',sty:'守護神像',tag:'寺院を守る巨像',boss:1,of:4,heavy:1,vp:90,spd:1.05,pow:1.25,hp:170,sc:1.3,hair:'short',hat:1,hatc:'#d4a017',aura:'120,255,140',eye:'#ffd23f',idle:'dIdle',intro:'crossed',win:'roar',bob:.5,
  q:'寺の門をくぐる資格があるか、確かめてやろう。',
  col:{gi:'#d4a017',gi2:'#c1121f',belt:'#c1121f',skin:'#3f8f5a',hair:'#1a3a24',pants:'#c1121f',arm:'skin',feet:'#d4a017',fist:'skin'},
  mv:{s:{n:'呪印掌',ds:'当たると呪いの印。約2.5秒後に爆発（ガードか反撃で消える）',ty:'strike',st:14,act:5,rec:18,rg:30,dmg:7,kb:2,band:BAND.mid,lunge:2,armor:1,cu:150,cud:20,pose:'punch',role:'close'},
      f:{n:'鬼神の四股',ds:'ガードできない地ひびき（跳べばよけられる）。呪いの印をすぐ爆発させる',ty:'quake',st:18,rec:18,rg:220,dmg:9,armor:1,role:'mid'},
      d:{n:'呪霊弾',ds:'ゆっくり進む呪いの弾。当たると印がつく',ty:'proj',st:14,rec:20,spd:2.4,dmg:5,r:10,cu:150,cud:18,col:'110,255,130',role:'far'},
      x:{n:'大呪爆',ds:'どこにいても呪いの印。1.5秒後に大爆発（反撃で消せる）',ty:'curse',st:16,rec:20,fuse:90,dmg:32,role:'far',pose:'roar'}}});
CH.push({n:'MORAG',jp:'モラグ',from:'スコットランド',sty:'霧の剣術',tag:'湖の霧の騎士',boss:1,of:5,vp:120,spd:1.6,pow:1.15,hp:140,sc:1.12,hair:'short',beard:1,kilt:1,aura:'170,210,230',eye:'#9fe8ff',idle:'dIdle',intro:'crossed',win:'crossed',bob:1,
  q:'霧の中で、お前には何が見える？',
  col:{gi:'#5a6a78',belt:'#2a3440',skin:'#c9d6e0',hair:'#2a3440',pants:'skin',shin:'#5a6a78',arm:'gi',feet:'#2a3440',fist:'#5a6a78'},
  mv:{s:{n:'白霧隠れ',ds:'霧のしぶきを左右に飛ばし、約3秒完全に姿を消す。消えている間は速く動け、攻撃の威力1.5倍',ty:'mist',st:8,rec:10,dur:200,dmg:8,spd:4.2,r:9,role:'far',pose:'crossed'},
      f:{n:'霧走り斬り',ds:'霧のように相手をすり抜けながら斬る',ty:'dash',st:8,dur:22,spd:6.4,dmg:13,kd:1,single:1,pass:1,rg:20,rec:14,pose:'rush',role:'mid'},
      d:{n:'湖面の水鏡',ds:'攻撃を受け止め、霧になって相手の背後から斬る',ty:'counter',st:3,dur:24,rec:16,dmg:16,mirror:1,role:'close'},
      x:{n:'霧の湖',ds:'霧の大波を左右に放ち、約6秒完全に姿を消す。霧の間は速く動け、攻撃1.5倍、体力も回復',ty:'mist',st:10,rec:12,dur:360,fog:1,dmg:18,spd:6,r:16,kd:1,role:'far',pose:'roar'}}});
CH.push({n:'MIRAGE',jp:'ミラージュ',from:'ブラジル',sty:'幻術',tag:'カーニバルの奇術師',boss:1,of:7,vp:260,spd:1.9,pow:1.1,hp:125,sc:1,hair:'locs',hat:1,hatc:'#7a1fae',cape:'#7a1fae',aura:'220,120,255',eye:'#ff7ad9',idle:'gIdle',intro:'bow',win:'bow',bob:2,
  q:'さあ、どれが本物か当ててごらん！',
  col:{gi:'#2a1a4a',gi2:'#ffd23f',belt:'#ffd23f',skin:'#c98e62',hair:'#1a1020',pants:'#2a1a4a',arm:'gi',feet:'#ffd23f',fist:'skin'},
  mv:{s:{n:'トリプル・ミラージュ',ds:'3人に分かれる。分身も同じ攻撃をする（本物が攻撃を受けると消える）',ty:'clone',st:10,rec:12,dur:300,role:'far'},
      f:{n:'イリュージョン・ワープ',ds:'消えて相手の後ろに現れ、打つ',ty:'warp',st:8,cnt:1,cyc:18,rg:22,dmg:12,kd:1,rec:12,role:'mid'},
      d:{n:'ジョーカー・トリック',ds:'上・中・下に広がる3枚のカード',ty:'proj',st:8,rec:16,spd:5.4,dmg:6,r:6,spread:1,kind:'card',col:'255,122,217',role:'far',pose:'punch'},
      x:{n:'幻影カーニバル',ds:'左右に4回ワープしながら連続攻撃',ty:'warp',st:8,cnt:4,cyc:16,rg:22,dmg:8,kd:1,rec:16,role:'mid'}}});
/* ---------- new fighters 16-23 (v1.34.0): regulars, each with a fixed final boss rb ---------- */
CH.push({n:'NOA',rb:'VOLKA',ja:{dK:{n:'波砕き',ds:'真下に近い角度で落ちるひざ。当てれば着地から P → K → SP',cb:'ジャンプして 空中↓＋K（波砕き）→ 着地 → P → K → SP',s:2,a:26,d:9,rg:22,band:[-36,4],kb:2,po:'dkick',vy:5.4,vx:1.6,lr:12}},jp:'ノア',from:'ハワイ',sty:'ルア',tag:'波乗りの守り手',vp:300,spd:1.75,pow:1.08,hp:108,sc:1.02,hair:'long',hb:'#f6d04d',idle:'idle',intro:'crossed',win:'flex',
  q:'波は、待つ者にだけやってくる。',
  col:{gi:'#2a9d8f',gi2:'#f6d04d',belt:'#f6d04d',skin:'#b97a50',hair:'#1a120d',pants:'#264653',arm:'skin',feet:'skin',fist:'skin'},
  mv:{s:{n:'潮打ち',ds:'手のひらから水の玉を押し出す',wind:'noaGather',pose:'noaPush',fx:'water',ty:'proj',st:12,rec:20,spd:3.3,dmg:9,r:9,role:'far',col:'90,200,255'},
      f:{n:'大波返し',ds:'攻撃を波のように受け流して反撃',cp:'noaWave1',cp2:'noaWave2',ty:'counter',st:3,dur:24,rec:16,dmg:13,role:'close'},
      d:{n:'岩礁すくい',ds:'低く踏みこんで足をすくう（しゃがみガード）',wpose:'noaGather',fx:'water',ty:'strike',st:7,act:5,rec:16,rg:34,dmg:9,kb:2,band:BAND.low,h:'low',kd:1,lunge:3.6,pose:'sweep',role:'close'},
      x:{n:'ビッグ・ウェーブ',ds:'大波に乗って突き進む連続攻撃（1回だけ攻撃を耐える）',ty:'dash',st:8,dur:30,spd:4.2,dmg:5,iv:6,rg:28,band:BAND.sp,armor:1,rec:16,pose:'surf',spose:'noaGather',lift:10,fx:'water',role:'far'}}});
CH.push({n:'INES',rb:'LE VIDE',fem:1,ja:{dK:{n:'鋭角シャッセ',ds:'斜めに鋭く落ちる靴の蹴り',cb:'ジャンプして 空中↓＋K（鋭角シャッセ）→ 着地 → P → K → SP',s:2,a:28,d:8,rg:26,band:[-34,4],kb:2,po:'dkick',vy:4.6,vx:4,lr:10}},jp:'イネス',from:'フランス',sty:'サバット',tag:'靴音のフェンサー',vp:560,spd:1.95,pow:1,hp:98,sc:.96,hair:'twin',idle:'zIdle',intro:'bow',win:'bow',bob:1,
  q:'足さばきは、剣より速いのよ。',
  col:{gi:'#1d3557',gi2:'#e63946',belt:'#e63946',skin:'#f3d2b3',hair:'#8a5a2b',pants:'#1d3557',arm:'gi',feet:'#111111',fist:'skin'},
  mv:{s:{n:'シャッセ',ds:'すべるように近づいて中段蹴り',ty:'dash',st:5,dur:14,spd:3.8,dmg:10,single:1,rg:36,band:BAND.mid,rec:12,pose:'chasse',spose:'coupBas',role:'mid'},
      f:{n:'クー・ド・ピエ・バ',ds:'すねを狙う遠い下段蹴り（しゃがみガード）',ty:'strike',st:5,act:4,rec:12,rg:44,dmg:7,kb:2.5,band:BAND.low,h:'low',pose:'coupBas',wpose:'chasse',role:'close'},
      d:{n:'ルヴェルセ',ds:'回りながら跳ね上がる対空蹴り（出だし無敵）',pose:'revers',flip:.34,ty:'rise',vy:-6.8,dmg:11,role:'aa'},
      x:{n:'エトワール連脚',ds:'星を描くように7回蹴りつなぐ',ty:'dash',st:6,dur:30,spd:2.6,dmg:4,iv:5,rg:32,band:BAND.mid,rec:16,pose:'chasse',pseq:['chasse','coupBas','highkick','revers'],pst:4,fx:'stars',role:'mid'}}});
CH.push({n:'OBI',rb:'AMADOU',ja:{dK:{n:'鉄槌落とし',ds:'両こぶしを振り下ろしながら落ちる。ダウンを奪う',cb:'K → K → ↑ → 空中P → 空中↓＋K（鉄槌落とし）',s:4,a:24,d:11,rg:24,band:[-40,4],kb:3,po:'dpunch',vy:5.2,vx:1.4,kd:1,lr:16}},jp:'オビ',from:'ナイジェリア',sty:'ダンベ',tag:'鉄の片腕',trait:'鉄の片腕：SP技（鎚拳・ダンベ突進・王者の連打）は、出している間に相手の攻撃を1回耐える。そのかわり足はおそい',vp:190,spd:1.5,pow:1.08,hp:112,sc:1.1,hair:'skin',beard:1,idle:'bIdle',intro:'gloves',win:'roar',
  q:'この拳は、村の太鼓より重いぞ。',
  col:{gi:'skin',belt:'#e9c46a',skin:'#6b3f26',hair:'#1a120d',pants:'#e9c46a',arm:'skin',feet:'skin',fist:'#f4f1e8',band:'#f4f1e8',glove:1},
  mv:{s:{n:'鎚拳',ds:'重い一撃。ガードを崩す（攻撃を1回耐える）',ty:'strike',st:13,act:4,rec:18,rg:32,dmg:14,kb:5,band:BAND.mid,gb:1,armor:1,lunge:2.6,pose:'hamDown',wpose:'hamUp',role:'mid'},
      f:{n:'ダンベ突進',ds:'まっすぐ突っこむ肩の体当たり（攻撃を1回耐える）',ty:'dash',st:10,dur:18,spd:4.8,dmg:12,kd:1,single:1,armor:1,rg:18,rec:16,pose:'shoulder',spose:'hamUp',fx:'dust',role:'mid'},
      d:{n:'片腕投げ',ds:'片腕でつかんで地面にたたきつける（ガード不能）',lp:'oneLift',ty:'throw',st:5,rg:26,dmg:16,rec:24,role:'close'},
      x:{n:'王者の連打',ds:'前に出ながら6連打（攻撃を1回耐える）',ty:'dash',st:6,dur:30,spd:2,dmg:6,iv:6,rg:30,band:BAND.mid,armor:1,rec:18,pose:'spear',pseq:['spear','hook1','spear','hamDown'],pst:5,role:'close'}}});
CH.push({n:'RAVI',rb:'VIRANA',ja:{dK:{n:'鷲の爪',ds:'空中で一瞬止まり、急降下して2回つかみかかる',cb:'ジャンプして 空中↓＋K（鷲の爪）→ 着地 → P → K → SP',s:6,a:18,d:5,iv:7,rg:26,band:[-44,4],kb:1.5,po:'dkick',stall:1,vy:3.8,vx:2.6,lr:10}},jp:'ラヴィ',from:'インド',sty:'カラリパヤット',tag:'獣の構えの若き師',vp:380,spd:1.85,pow:1.08,hp:106,sc:1,hair:'bun',idle:'cIdle',intro:'waiKneel',win:'crossed',
  q:'獅子も蛇も、ぼくの中にいる。',
  col:{gi:'skin',gi2:'#e76f51',belt:'#e76f51',skin:'#a86b45',hair:'#140c08',pants:'#f4a261',arm:'skin',feet:'skin',fist:'skin',armband:'#e9c46a'},
  mv:{s:{n:'獅子の跳躍',ds:'高く跳んでかかとを落とす（立ちガード必須）',ty:'drop',st:5,vy:-6,vx:3,dmg:11,h:'air',kd:1,rg:24,pose:'lion',pose2:'lion2',spose:'cat',fx:'claw',rec:12,role:'mid'},
      f:{n:'蛇の一撃',ds:'地をはうように飛びこむ低い突き（しゃがみガード）',ty:'strike',st:8,act:5,rec:16,rg:36,dmg:10,kb:2,band:BAND.low,h:'low',kd:1,lunge:4.4,pose:'snake',wpose:'cat',role:'close'},
      d:{n:'猫の身かわし',ds:'しなやかにのけぞってかわし、反撃',sp1:'cat',sp2:'catPaw',ty:'sway',dmg:11,role:'close'},
      x:{n:'八獣乱舞',ds:'8つの獣の型を次々に打ちこむ',ty:'dash',st:6,dur:32,spd:2.8,dmg:4,iv:4,rg:30,band:BAND.sp,rec:16,pose:'lion2',pseq:['lion2','elephant','snake','peacock'],pst:4,fx:'claw',role:'mid'}}});
CH.push({n:'EIRA',rb:'FROSTOR',fem:1,ja:{dK:{n:'氷柱落とし',ds:'まっすぐ落ちて着地で氷の地ひびき（しゃがみガード）',cb:'ジャンプして 空中↓＋K（氷柱落とし）。外れても着地の地ひびきが近くの相手に当たる（しゃがみガード）',s:4,a:30,d:8,rg:22,band:[-36,4],kb:2,po:'dkick',vy:5.6,vx:.8,quake:60,qd:5,lr:14}},jp:'エイラ',from:'アイスランド',sty:'グリマ',tag:'氷河の投げ手',vp:470,spd:1.7,pow:1.08,hp:108,sc:1.03,hair:'twin',idle:'mIdle',intro:'flex',win:'flex',
  q:'寒さも、投げも、まっすぐ受けとめるだけ。',
  col:{gi:'#457b9d',gi2:'#f1faee',belt:'#a8dadc',skin:'#f6dccb',hair:'#f1e3a0',pants:'#1d3557',arm:'gi',feet:'#5a3a1a',fist:'skin'},
  mv:{s:{n:'氷河投げ',ds:'組みついて背中から投げる（ガード不能）',gp:'hug',lp:'arch',ty:'throw',st:5,rg:30,dmg:16,rec:22,role:'close'},
      f:{n:'吹雪の息',ds:'ゆっくり進む大きな冷気の玉',wind:'breathIn',pose:'breathOut',fx:'snow',ty:'proj',st:12,rec:20,spd:2.4,dmg:8,r:12,role:'far',col:'200,240,255'},
      d:{n:'足かけ倒し',ds:'低く踏みこんで足をかける（しゃがみガード）',ty:'strike',st:7,act:5,rec:16,rg:32,dmg:9,kb:2,band:BAND.low,h:'low',kd:1,lunge:3.4,pose:'legHook',wpose:'hug',role:'close'},
      x:{n:'オーロラ・スープレックス',ds:'遠くからでもつかむ大投げ（ガード不能）',gp:'hug',lp:'bridge',fx:'aurora',ty:'throw',st:3,rg:44,dmg:29,rec:30,role:'close'}}});
CH.push({n:'DAMAR',rb:'RATU GELAP',ja:{dK:{n:'虎の爪落とし',ds:'前後どちらにも当たる、ひっかくような落下攻撃',cb:'ジャンプして 空中↓＋K（虎の爪落とし）→ 着地 → P → K → SP',s:3,a:24,d:8,rg:26,band:[-40,4],kb:2,po:'dpunch',both:1,vy:4.4,vx:2.4,lr:10}},jp:'ダマル',from:'インドネシア',sty:'シラット',tag:'低く舞う虎',vp:340,spd:1.9,pow:1.1,hp:108,sc:.98,hair:'short',hb:'#c1121f',idle:'gIdle',intro:'waiKneel',win:'wai',bob:1,
  q:'虎は、いちばん低い所から跳ぶ。',
  col:{gi:'#2b2d42',gi2:'#e0b040',belt:'#e0b040',skin:'#b5835a',hair:'#140c08',pants:'#2b2d42',arm:'gi',feet:'skin',fist:'skin'},
  mv:{s:{n:'虎の爪',ds:'すばやく踏みこんで爪のような突き',ty:'dash',st:5,dur:14,spd:4,dmg:10,single:1,rg:30,band:BAND.mid,rec:12,pose:'claw',spose:'silat',fx:'claw',role:'mid'},
      f:{n:'低空の足刈り',ds:'しゃがんだまま回って足を刈る（しゃがみガード）',ty:'strike',st:6,act:5,rec:16,rg:38,dmg:9,kb:2,band:BAND.low,h:'low',kd:1,lunge:3.8,pose:'tigerSweep',wpose:'silat',fx:'dust',role:'close'},
      d:{n:'受け流し',ds:'攻撃を受け流して反撃',cp:'silat',ty:'counter',st:3,dur:18,rec:14,dmg:12,role:'close'},
      x:{n:'虎王の舞',ds:'側転で相手を跳び越え、背後から2回打つ（ガードは逆向きに）',ty:'drop',over:1,st:4,vy:-5.6,vx:3.8,dmg:22,kd:1,h:'air',rg:24,band:BAND.body,pose:'tigerLeap',pose2:'tigerPounce',spose:'silat',fx:'claw',rec:14,role:'mid'}}});
CH.push({n:'LINH',rb:'THUY LONG',fem:1,ja:{dK:{n:'燕返し',ds:'空中で止まってから、前へ鋭く蹴りこむ',cb:'ジャンプして 空中↓＋K（燕返し）→ 着地 → P → K → SP',s:6,a:10,d:9,rg:30,band:[-44,4],kb:3,po:'jkick',stall:1,lunge:3.4,lr:8}},jp:'リン',from:'ベトナム',sty:'ボビナム',tag:'はさみ跳びの名手',vp:600,spd:2,pow:1,hp:98,sc:.95,hair:'long',idle:'meiIdle',intro:'highkick',win:'highkick',bob:2,
  q:'足で、あなたをはさんでみせる！',
  col:{gi:'#1f6fb2',gi2:'#f4f1e8',belt:'#ffd23f',skin:'#f1c9a0',hair:'#1a120d',pants:'#1f6fb2',arm:'gi',feet:'skin',fist:'skin'},
  mv:{s:{n:'蓮花脚',ds:'踏みこんで高い回し蹴り',ty:'strike',st:7,act:5,rec:14,rg:40,dmg:11,kb:4,band:BAND.mid,lunge:3.4,pose:'lotus',wpose:'crouch',fx:'petal',role:'mid'},
      f:{n:'はさみ跳び',ds:'跳びついて両足ではさみ倒す（ガード不能）',gp:'scissor',lp:'scissor2',gy:18,lr2:.6,ty:'throw',st:6,rg:40,dmg:14,rec:26,role:'close'},
      d:{n:'天翔脚',ds:'無敵で真上に蹴り上がる対空技',pose:'skyKick',flip:.3,ty:'rise',vy:-7.2,dmg:11,role:'aa'},
      x:{n:'百蓮旋風',ds:'回転しながら前進する連続蹴り',ty:'dash',st:6,dur:30,spd:3,dmg:4,iv:5,rg:28,band:BAND.sp,rec:14,pose:'split',vrot:.42,lift:22,fx:'petal',role:'mid'}}});
CH.push({n:'HAMID',rb:'ZAMAN',ja:{dK:{n:'巨岩落とし',ds:'体ごと落ちて、前後どちらにも当たる',cb:'K → K → ↑ → 空中P → 空中↓＋K（巨岩落とし）',s:4,a:24,d:12,rg:24,band:[-40,4],kb:3,po:'dpunch',both:1,kd:1,vy:5,vx:1.2,lr:16}},jp:'ハミド',from:'イラン',sty:'ズールハーネ',tag:'回る巨岩',vp:170,spd:1.5,pow:1.04,hp:110,sc:1.1,hair:'short',beard:1,idle:'dIdle',intro:'flex',win:'roar',
  q:'百回回っても、わしの足はぶれん。',
  col:{gi:'skin',gi2:'#e0b040',belt:'#0f7c80',skin:'#c68b5e',hair:'#2a1a12',pants:'#0f7c80',arm:'skin',feet:'skin',fist:'skin',thigh:'#0f7c80',shin:'skin'},
  mv:{s:{n:'回転突進',ds:'回りながら前進し、何度も打つ',ty:'dash',st:9,dur:28,spd:2.4,dmg:4,iv:7,rg:30,band:BAND.sp,rec:20,pose:'charkh',spose:'clubUp',spin:1,club:1,fx:'dust',role:'mid'},
      f:{n:'大地の踏みこみ',ds:'地面を走る衝撃（しゃがみガード）',ty:'proj',st:14,rec:20,spd:3.2,dmg:9,r:7,ground:1,kd:1,kind:'wave',role:'far',wind:'clubUp',pose:'clubDown',club:1},
      d:{n:'岩の受け',ds:'攻撃を受け止めて押し返す',cp:'rockGuard',ty:'counter',st:3,dur:22,rec:20,dmg:14,role:'close'},
      x:{n:'千回転の嵐',ds:'回りながら突き進む。1回だけ攻撃を耐える',ty:'dash',st:6,dur:40,spd:2.8,dmg:4,iv:5,rg:34,band:BAND.sp,armor:1,rec:18,pose:'charkh2',spose:'clubUp',spin:1,club:1,fx:'dust',role:'mid'}}});
/* ---------- fantasy bosses of the new fighters (v1.40.0〜): 24 VOLKA = Noa's boss (lava floor, heat), 25 AMADOU = Obi's boss (charge, shock) ---------- */
CH.push({n:'VOLKA',jp:'ヴォルカ',from:'火の山の底',sty:'溶岩の大剣',tag:'溶岩の王',boss:1,of:16,lava:1,wpn:'sword',crack:'#ff7a1a',vp:70,spd:1.15,pow:1.22,hp:165,sc:1.32,hair:'spiky',aura:'255,110,30',eye:'#ffb000',idle:'dIdle',intro:'crossed',win:'roar',bob:.5,
  trait:'溶岩の床：ときどき相手の足元に印が出て、約1秒後に床が溶岩になる。上に立っている間、体力が減る（ヴォルカは平気）／熱の段階：攻撃を当てる・ガードさせると熱がたまる（体力バーの下）。3段階になると約6秒、攻撃のリーチが伸びて威力も強くなる',
  q:'波など、溶岩の前では湯気にすぎぬ。',
  col:{gi:'#2a2228',gi2:'#ff7a1a',belt:'#ff7a1a',skin:'#56484c',hair:'#1a1416',pants:'#2a2228',arm:'gi',feet:'#1a1416',fist:'#56484c'},
  mv:{s:{n:'溶岩の斬撃',ds:'大剣で地面を斬り、床を走る炎を飛ばす（しゃがみガード）',ty:'proj',st:13,rec:20,spd:3.6,dmg:10,r:8,ground:1,kind:'lava',col:'255,120,30',role:'far',wind:'hamUp',pose:'hamDown'},
      f:{n:'噴火突進',ds:'炎をまとって突っこむ（攻撃を1回耐える）',ty:'dash',st:10,dur:20,spd:5,dmg:13,kd:1,single:1,armor:1,rg:24,rec:18,pose:'shoulder',spose:'hamUp',fx:'dust',role:'mid'},
      d:{n:'溶岩の柱',ds:'相手の足元から溶岩が噴き上がり、そこがしばらく溶岩の床になる',ty:'rain',st:12,rec:18,cnt:1,gap:0,delay:40,w:20,dmg:13,kd:1,zk:'lava',pool:1,role:'far',pose:'stomp'},
      x:{n:'大噴火',ds:'火山の岩が5か所に降りそそぐ。熱がすぐ3段階になる',ty:'rain',st:14,rec:24,cnt:5,gap:58,delay:50,step:8,w:18,dmg:15,kd:1,zk:'rock',heat:1,role:'far',pose:'roar'}}});
CH.push({n:'AMADOU',jp:'アマドゥ',from:'雷雲の鍛冶場',sty:'雷の大槌',tag:'雷の鍛冶神',boss:1,of:18,thunder:1,bolth:1,wpn:'hammer',crack:'#ffe14a',vp:60,spd:1.2,pow:1.2,hp:170,sc:1.34,hair:'skin',aura:'255,230,90',eye:'#fff07a',idle:'bIdle',intro:'gloves',win:'roar',bob:.5,
  trait:'帯電：攻撃が当たる・ガードされるたびに、相手に電気がたまる（頭の上の稲妻、最大3つ）／感電：電気が2つ以上の相手がガードすると、しびれて動けなくなり少しダメージ。約5秒攻撃を受けなければ電気は消える',
  q:'鉄も、雷も、わしの槌で形を変える。',
  col:{gi:'#1a1e2e',gi2:'#ffe14a',belt:'#ffe14a',skin:'#262838',hair:'#ffe14a',pants:'#14161f',arm:'skin',feet:'#14161f',fist:'#e0b040',armband:'#e0b040'},
  mv:{s:{n:'雷槌ブーメラン',ds:'大槌を投げる。行きと帰りで2回当たる',ty:'proj',st:12,rec:16,spd:4.6,dmg:7,r:10,mh:2,kind:'hammer',col:'255,230,90',role:'far',wind:'hamUp',pose:'spear'},
      f:{n:'雷鳴突進',ds:'稲妻になって突き進む（攻撃を1回耐える）',ty:'dash',st:8,dur:18,spd:6,dmg:12,kd:1,single:1,armor:1,rg:22,rec:16,pose:'bullRush',spose:'hamUp',role:'mid'},
      d:{n:'落雷の槌',ds:'槌を地面にたたきつけ、相手を追う雷を落とす（よけるかガード）',ty:'rain',st:14,rec:18,cnt:1,gap:0,delay:30,trk:1,w:16,dmg:13,kd:1,zk:'bolt',role:'far',pose:'dSmash'},
      x:{n:'三柱の雷',ds:'3本の大きな雷柱。相手の電気がすぐ最大になる',ty:'rain',st:14,rec:24,cnt:3,gap:72,delay:44,step:12,w:22,dmg:16,kd:1,zk:'bolt',elc:1,role:'far',pose:'roar'}}});
/* 26-31 (v1.41.0〜): LE VIDE = Ines's boss (armor stages, flying pieces), VIRANA = Ravi's (3 stances, stn), FROSTOR = Eira's (ice floor, freeze, ice wall), RATU GELAP = Damar's (3 masks), THUY LONG = Linh's (water dragons), ZAMAN = Hamid's (time circle, rewind) */
CH.push({n:'LE VIDE',jp:'ル・ヴィド',from:'鐘の聖堂',sty:'細剣と小盾',tag:'空っぽの騎士',boss:1,of:17,vide:1,wpn:'rapier',buckler:1,helm:1,vp:200,spd:1.7,pow:1.12,hp:150,sc:1.15,hair:'skin',aura:'90,200,255',eye:'#5fd3ff',idle:'zIdle',intro:'bow',win:'bow',
  trait:'はがれる鎧：体力が3分の2・3分の1を切るたびに鎧がはがれる。はがれるほど速く動けるが、受けるダメージも増える／飛んでくる鎧：はがれた鎧のかけらが、相手を追いかけて攻撃する',
  q:'……主ナキ剣ニ、意味ハアルカ。',
  col:{gi:'#8a94a8',gi2:'#5fd3ff',belt:'#3a4458',skin:'#10141e',hair:'#10141e',pants:'#6a7488',arm:'gi',feet:'#5a6478',fist:'#8a94a8'},
  mv:{s:{n:'連続突き',ds:'細剣ですばやく5回突く',ty:'dash',st:6,dur:20,spd:1.4,dmg:3.4,iv:4,rg:48,band:BAND.mid,rec:14,pose:'spear',pseq:['spear','zJab'],pst:4,role:'close'},
      f:{n:'盾押し',ds:'小盾で押しこむ。ガードを崩す',ty:'dash',st:8,dur:14,spd:4.6,dmg:9,single:1,gb:1,kb:5,rg:20,rec:16,pose:'shoulder',spose:'rockGuard',role:'mid'},
      d:{n:'受け流し突き',ds:'攻撃を盾で受け流し、細剣で突き返す',cp:'rockGuard',ty:'counter',st:3,dur:22,rec:16,dmg:15,role:'close'},
      x:{n:'鎧一斉攻撃',ds:'鎧のかけら5つが、相手を追って次々に飛んでいく',ty:'volley',st:12,rec:20,cnt:5,gap:10,dmg:7,r:9,spd:4.4,pk:'piece',role:'far',pose:'roar'}}});
CH.push({n:'VIRANA',fem:1,jp:'ヴィラーナ',from:'壁画の神殿',sty:'六腕の舞',tag:'六本腕の舞の主',boss:1,of:19,six:1,vp:480,spd:1.6,pow:1.15,hp:150,sc:1.18,hair:'bun',aura:'255,210,90',eye:'#ffd23f',idle:'cIdle',intro:'waiKneel',win:'crossed',
  trait:'三つの構え：↓＋SPで「剣→盾→弓」の順に構えを変える（武器はSP技の間だけ現れる）。構えでSP技と→＋SP技が変わる（体力バーの下に今の構え）／剣の構え：速く動き、近くで連続で斬る／盾の構え：動きはおそいが受けるダメージが少なく、飛び道具を自動で跳ね返す／弓の構え：遠くから矢を放つ',
  q:'剣も盾も弓も、すべては舞のため。',
  col:{gi:'#c0392b',gi2:'#ffd23f',belt:'#ffd23f',skin:'#5a8ad0',hair:'#1a1030',pants:'#ffd23f',arm:'skin',feet:'skin',fist:'skin',armband:'#ffd23f'},
  mv:{s:{n:'三剣連斬',ds:'剣の構え：3本の剣で連続で斬る／盾の構え：盾の突撃（攻撃を1回耐える）／弓の構え：上・中・下に3本の矢',ty:'dash',st:6,dur:24,spd:2.2,dmg:4,iv:6,rg:36,band:BAND.mid,rec:14,pose:'lion2',pseq:['lion2','peacock'],pst:6,role:'close'},
      f:{n:'跳び斬り',ds:'剣の構え：跳びこんで斬り下ろす／盾の構え：盾で飛び道具を跳ね返し、近くの相手を打つ／弓の構え：相手を追う矢の雨',ty:'drop',st:5,vy:-5.6,vx:3.2,dmg:11,h:'air',kd:1,rg:26,pose:'lion',pose2:'lion2',spose:'cat',rec:12,role:'mid'},
      d:{n:'構え替え',ds:'剣→盾→弓の順に構えを変える',ty:'stance',st:4,rec:8,role:'far'},
      x:{n:'六腕乱舞',ds:'六本の腕で四方から斬りつける連続攻撃',ty:'dash',st:6,dur:36,spd:2.4,dmg:4,iv:4,rg:34,band:BAND.sp,rec:16,pose:'lion2',pseq:['lion2','peacock','elephant','snake'],pst:3,fx:'claw',role:'mid'}},
  stn:[null,{s:{n:'盾の突撃',ds:'盾を前に突進（攻撃を1回耐える）',ty:'dash',st:8,dur:18,spd:4.2,dmg:11,single:1,armor:1,kd:1,rg:22,rec:16,pose:'shoulder',spose:'rockGuard',role:'mid'},f:{n:'盾返し',ds:'盾で飛び道具を跳ね返し、近くの相手を打つ',ty:'reflect',st:4,dur:22,rec:14,rg:96,dmg:9,role:'close'}},
   {s:{n:'三本矢',ds:'上・中・下に広がる3本の矢',ty:'proj',st:10,rec:16,spd:6,dmg:6,r:6,spread:1,kind:'arrow',col:'255,255,255',role:'far',pose:'punch'},f:{n:'追い矢の雨',ds:'相手を追う印に矢が降る',ty:'rain',st:10,rec:18,cnt:1,gap:0,delay:46,trk:1,w:16,dmg:12,role:'far',pose:'logup'}}]});
CH.push({n:'FROSTOR',jp:'フロストル',from:'氷河の奥',sty:'つららの槍',tag:'氷の巨人',boss:1,of:20,icy:1,icewall:1,icecrown:1,wpn:'spear',crack:'#e8f8ff',vp:60,spd:1.1,pow:1.2,hp:170,sc:1.36,hair:'skin',aura:'200,240,255',eye:'#9fe8ff',idle:'dIdle',intro:'crossed',win:'roar',bob:.5,
  trait:'凍った床：フロストルと戦う間、相手の足元は氷。歩くのをやめても少しすべる／氷づけ：攻撃が3回当たると（頭の上の雪の結晶）、相手は少しの間こおって動けない',
  q:'すべての熱は、やがて氷になる。',
  col:{gi:'#1f3a6a',gi2:'#e8f8ff',belt:'#e8f8ff',skin:'#7fb3d9',hair:'#e8f8ff',pants:'#16294a',arm:'skin',feet:'#e8f8ff',fist:'#e8f8ff'},
  mv:{s:{n:'つらら投げ',ds:'速いつららを投げる',ty:'proj',st:12,rec:16,spd:6.2,dmg:8,r:7,kind:'icicle',col:'200,240,255',role:'far',wind:'hamUp',pose:'spear'},
      f:{n:'氷すべり突進',ds:'氷の上をすべって長く突き進む（攻撃を1回耐える）',ty:'dash',st:8,dur:26,spd:5.4,dmg:12,kd:1,single:1,armor:1,rg:30,rec:16,pose:'spear',spose:'hamUp',role:'mid'},
      d:{n:'氷の壁',ds:'目の前に氷の壁。飛び道具を3回ふせぎ、相手は通れない（約5秒）',ty:'icewall',st:10,rec:14,role:'far',pose:'stomp'},
      x:{n:'大吹雪',ds:'吹雪で押し返しながら、何度も凍える雪を当てる',ty:'wind',st:10,dur:84,rec:12,push:1.1,rg:420,snow:3,role:'far',pose:'roar'}}});
CH.push({n:'RATU GELAP',jp:'ラトゥ・ゲラップ',from:'仮面の森',sty:'波刃の双剣',tag:'仮面の呪術王',boss:1,of:21,masks:1,wpn:'kris',crack:'#3a8a3a',vp:110,spd:1.55,pow:1.15,hp:155,sc:1.2,hair:'locs',aura:'120,220,120',eye:'#ffd23f',idle:'cIdle',intro:'crossed',win:'roar',
  trait:'三つの仮面：約5秒ごとに仮面が変わる（体力バーの下に今の仮面）。怒り（赤）＝攻撃が1.25倍／笑い（黄）＝とても速く動く／涙（青）＝体力が少しずつ回復する',
  q:'怒るか、笑うか、泣くか……選ぶのは、わしだ。',
  col:{gi:'#3a5a2a',gi2:'#c9a227',belt:'#7a1020',skin:'#7a5034',hair:'#2a4a1a',pants:'#5a3a1a',arm:'skin',feet:'skin',fist:'skin',armband:'#3a8a3a'},
  mv:{s:{n:'双剣乱れ斬り',ds:'2本の波刃の短剣で連続で斬る',ty:'dash',st:6,dur:24,spd:2.6,dmg:3.5,iv:4,rg:30,band:BAND.mid,rec:14,pose:'silat',pseq:['silat','tigerSweep'],pst:4,role:'close'},
      f:{n:'つる引き',ds:'つるを伸ばして相手を引き寄せ、短剣で突く（ガードで防げる）',ty:'chain',st:10,ext:14,rg:200,dmg:5,fin:10,rec:16,vine:1,role:'far'},
      d:{n:'地からの根',ds:'相手の足元から3本の根が突き出る',ty:'rain',st:12,rec:18,cnt:3,gap:34,delay:30,step:6,w:14,dmg:9,zk:'root',role:'far',pose:'stomp'},
      x:{n:'三面の乱舞',ds:'怒り・笑い・涙の3つの仮面が飛び出し、相手を追って襲う',ty:'volley',st:12,rec:20,cnt:3,gap:14,dmg:11,r:11,spd:4,pk:'mask',role:'far',pose:'roar'}}});
CH.push({n:'THUY LONG',fem:1,jp:'トゥイ・ロン',from:'龍の滝',sty:'大薙刀',tag:'龍に乗る水の姫',boss:1,of:22,dragon:1,wpn:'naginata',vp:620,spd:1.7,pow:1.12,hp:145,sc:1.08,hair:'long',hb:'#ffd23f',aura:'90,200,255',eye:'#5fd3ff',idle:'mIdle',intro:'bow',win:'bow',
  trait:'水の龍：SP技「龍呼び」で、うしろから水の龍が画面を横切る。使うたびに低い龍と高い龍が入れかわる（体力バーの下に次の龍）／よけ方：低い龍はジャンプ、高い龍はしゃがんでよける。ガードはできない。龍が画面にいる間は次の龍を呼べない',
  q:'龍の背の上から、失礼するわね。',
  col:{gi:'#eef6f2',gi2:'#1d8a8a',belt:'#1d8a8a',skin:'#f3d2b3',hair:'#0a1a2a',pants:'#1d6a8a',arm:'gi',feet:'#1d6a8a',fist:'skin'},
  mv:{s:{n:'龍呼び',ds:'うしろから水の龍を呼ぶ。使うたびに低い龍（ジャンプでよける）と高い龍（しゃがんでよける）が入れかわる',ty:'summon',st:12,rec:18,dmg:11,role:'far',pose:'noaGather'},
      f:{n:'龍の頭突き',ds:'水の龍の頭が突き進む（攻撃を1回耐える）',ty:'dash',st:8,dur:20,spd:5.6,dmg:12,kd:1,single:1,armor:1,rg:28,rec:16,pose:'surf',spose:'noaGather',lift:10,fx:'water',role:'mid'},
      d:{n:'水の渦',ds:'ゆっくり進む渦。何度も当たり、相手を引き寄せる',ty:'proj',st:12,rec:18,spd:1.8,dmg:3,r:14,mh:5,kind:'whirl',col:'90,200,255',role:'far',pose:'punch'},
      x:{n:'龍の三連渡り',ds:'水の龍が低・高・低と3回横切る（ジャンプとしゃがみでよける）',ty:'dragons',st:12,rec:20,dmg:13,role:'far',pose:'roar'}}});
CH.push({n:'ZAMAN',jp:'ザマーン',from:'止まった時計塔',sty:'三日月の双刀',tag:'時計仕掛けの魔人',boss:1,of:23,clock:1,gearhead:1,wpn:'saber',vp:90,spd:1.4,pow:1.18,hp:160,sc:1.26,hair:'skin',aura:'255,210,120',eye:'#ffd23f',idle:'dIdle',intro:'crossed',win:'crossed',
  trait:'時の円：ときどき相手の足元に時計の円が出る。円の中では相手の動きが半分の速さになる（ザマーンは平気）／↓＋SPの円は、入った相手の時を少しの間止める',
  q:'お前の一秒は、わたしの歯車の中にある。',
  col:{gi:'#3a2a1a',gi2:'#d4a017',belt:'#d4a017',skin:'#c9a227',hair:'#5a3a1a',pants:'#2a1e12',arm:'skin',feet:'#5a3a1a',fist:'#c9a227'},
  mv:{s:{n:'回転斬り',ds:'三日月刀で回りながら斬る',ty:'dash',st:7,dur:24,spd:2.4,dmg:4,iv:6,rg:32,band:BAND.sp,rec:16,pose:'charkh',spin:1,role:'mid'},
      f:{n:'転がる歯車',ds:'地面を転がる大きな歯車（しゃがみガード）',ty:'proj',st:12,rec:18,spd:3.4,dmg:10,r:10,ground:1,kd:1,kind:'gear',col:'212,160,23',role:'far',pose:'hamDown',wind:'hamUp'},
      d:{n:'時止めの円',ds:'相手の足元に時計の円。入ると少しの間止まり、そのあともおそくなる',ty:'tclock',st:12,rec:16,stop:45,role:'far',pose:'logup'},
      x:{n:'時の巻き戻し',ds:'少し前の場所に巻き戻って体力を少し回復し、まわりを時の衝撃で打つ',ty:'rewind',st:10,rec:16,dmg:14,heal:.08,role:'mid',pose:'roar'}}});
/* per-fighter normals: rt = 速さ／リーチ／威力 (◎○△). h2 = second hit frame, lunge = move forward, lowInv = lows miss, prop/fx = drawing only */
const NMS={
 KAI:{P:{n:'刻み突き',rt:'○○○',ds:'標準の突き。のけぞりが少し長く、P→Pがつながりやすい',hs:17},K:{n:'前蹴り',rt:'○○○',ds:'標準の中段蹴り'},cP:{n:'下突き',rt:'○○○',ds:'しゃがんで突く'},cK:{n:'足払い',rt:'○○○',ds:'下段。当たるとダウン'}},
 MEI:{P:{n:'手刀',rt:'◎△△',ds:'すばやいが短く弱い',s:2,r:6,d:5,rg:18,po:'meiChop'},K:{n:'横蹴り',rt:'○◎○',ds:'全キャラでいちばん長いK',rg:50,po:'yopChagi'},cP:{n:'突き上げ',rt:'○△△',ds:'上に強い。跳んでくる相手に',d:3,rg:18,band:[-92,-26],po:'meiUp'},cK:{n:'後ろ回し払い',rt:'△◎○',ds:'遠い下段。当たるとダウン。スキが大きい',s:8,a:5,r:20,d:8,rg:52,po:'mSweep'}},
 BRUNO:{P:{n:'逆水平チョップ',rt:'△△◎',ds:'遅いが重い。相手を大きく押す',s:6,r:12,d:8,rg:20,kb:4.5,po:'chop'},K:{n:'ビッグブーツ',rt:'△○◎',ds:'重い中段蹴り',s:8,r:16,d:11,kb:4,po:'bigBoot'},cP:{n:'ボディブロー',rt:'○△○',ds:'近くの相手に',d:5,rg:18,po:'bBody'},cK:{n:'スライディング',rt:'△◎○',ds:'前に滑りこむ下段。当たるとダウン。外すとスキが大きい',s:8,a:8,r:24,d:8,rg:24,lunge:4.5,po:'slide'}},
 ZARA:{P:{n:'ジャブ',rt:'◎○△',ds:'全キャラで最速。P→P→Pと3回までつながる',s:2,r:6,d:4,po:'zJab'},K:{n:'踏みこみストレート',rt:'○○○',ds:'前に踏みこむ中段のパンチ（ボクサーなのでKもパンチ）',rg:28,lunge:2.5,po:'zJab2'},cP:{n:'ボディアッパー',rt:'◎△○',ds:'すばやく近い',s:2,d:5,rg:18,po:'zBodyUp'},cK:{n:'ローキック',rt:'△○△',ds:'弱いが下段。ダウンはしない',s:8,d:5,rg:32,kd:0,po:'zLow'}},
 CHAI:{P:{n:'肘打ち',rt:'○△◎',ds:'短いが強い。のけぞりが長くコンボにつなげやすい',r:9,d:7,rg:16,hs:19,po:'elbow'},K:{n:'ミドルキック',rt:'△○◎',ds:'重い中段蹴り',s:7,r:15,d:11,po:'midKick'},cP:{n:'縦肘',rt:'○△○',ds:'上に強い。跳んでくる相手に',d:5,rg:16,band:[-92,-26],po:'upElbow'},cK:{n:'ローキック',rt:'○○○',ds:'下段。ダウンしない代わりにのけぞりが長く、次の技につながる',r:16,d:6,rg:34,kd:0,hs:20,po:'thaiLow'}},
 DUNCAN:{P:{n:'大振りフック',rt:'△○◎',ds:'遅いが重い',s:7,a:4,r:14,d:9,rg:28,kb:3.5,po:'bigHook'},K:{n:'丸太蹴り',rt:'△◎○',ds:'長い足で遠くまで届く',s:8,r:16,d:8,rg:46,po:'logKick'},cP:{n:'地面殴り',rt:'△○○',ds:'しゃがんで重く殴る',s:5,r:12,d:5,rg:26,po:'dSmash'},cK:{n:'大足払い',rt:'△○◎',ds:'重い下段。当たるとダウン',s:9,a:5,r:22,d:10,rg:38,po:'bigSweep'}},
 BATU:{P:{n:'つかみ手',rt:'○○○',ds:'当たると相手を引き寄せる。ガードされても近づくので、つかみ（P＋K）を狙いやすい',kb:-1.5,po:'grabHand'},K:{n:'肩押し',rt:'○○○',ds:'体で押す中段。ガードされても押し返して安全',r:12,d:7,rg:28,kb:4,bs:13,po:'bShove'},cP:{n:'低い突き',rt:'△○○',ds:'低く長めに突く',s:5,r:10,d:5,rg:28,po:'lowThrust'},cK:{n:'内股払い',rt:'○△○',ds:'短い下段。当たるとダウン',s:5,r:16,rg:26,po:'uchimata'}},
 TIAGO:{P:{n:'肘打ち',rt:'○△△',ds:'近くの相手に',d:5,rg:18,po:'qElbow'},K:{n:'アルマーダ',rt:'△◎○',ds:'回転蹴り。遠いが遅い',s:7,a:5,r:16,rg:48,po:'armada'},cP:{n:'ネガチーバ',rt:'○○△',ds:'床すれすれの低い姿勢で突く',d:3,rg:26,po:'negativa'},cK:{n:'ハステイラ',rt:'○○○',ds:'下段。当たるとダウン',po:'rasteira'}},
 NOA:{P:{n:'掌底',rt:'○○○',ds:'波のように2回当たる',a:5,r:9,d:3,h2:2,po:'palm'},K:{n:'押し出し前蹴り',rt:'○○△',ds:'大きく押し出す。ガードされても距離が離れて安全',r:12,d:6,rg:32,kb:5.5,bs:14,po:'pushKick'},cP:{n:'低い掌底',rt:'○○○',ds:'しゃがんで押す',po:'lowPalm'},cK:{n:'足すくい',rt:'○○○',ds:'下段。当たるとダウン',po:'nScoop'}},
 INES:{P:{n:'ジャブ',rt:'◎△△',ds:'すばやいが短い',s:2,r:6,d:4,rg:18,po:'iJab'},K:{n:'フエテ',rt:'○◎○',ds:'しなる回し蹴り。遠くまで届く',rg:48,po:'fouette'},cP:{n:'下突き',rt:'○△△',ds:'しゃがんで突く',d:3,rg:18,po:'iLowJab'},cK:{n:'すね蹴り',rt:'○◎△',ds:'遠い下段。ダウンはしない',r:16,d:5,rg:54,kd:0,po:'iShin'}},
 OBI:{P:{n:'槍拳',rt:'△◎○',ds:'片腕でまっすぐ長く突く',s:6,a:4,r:12,d:6,rg:40,po:'spear'},K:{n:'踏みこみ蹴り',rt:'○○○',ds:'標準の中段蹴り',po:'obiKick'},cP:{n:'低い突き',rt:'○○○',ds:'しゃがんで突く',po:'obiCp'},cK:{n:'踏みこみ足刈り',rt:'△○◎',ds:'踏みこむ重い下段。当たるとダウン',s:9,r:20,d:10,rg:34,lunge:2.5,po:'obiReap'}},
 RAVI:{P:{n:'獅子の爪',rt:'○○○',ds:'2回当たる',a:5,r:9,d:3,h2:2,po:'catPaw'},K:{n:'蹴り上げ',rt:'○○○',ds:'足を高く振り上げる。上に広く、跳んでくる相手に強い',band:[-92,-30],po:'raviKick'},cP:{n:'蛇の突き',rt:'○◎△',ds:'低い姿勢で長く突く',s:4,d:3,rg:40,po:'snake'},cK:{n:'象の払い',rt:'△○◎',ds:'重い下段。当たるとダウン',s:9,a:5,r:22,d:10,po:'raviSweep'}},
 EIRA:{P:{n:'押し手',rt:'○△○',ds:'当たると相手を引き寄せる',d:5,rg:18,kb:-2,po:'eiraPush'},K:{n:'ひざ蹴り',rt:'○△◎',ds:'短いが強い',s:4,r:12,d:10,rg:18,po:'eKnee'},cP:{n:'低い押し',rt:'○△○',ds:'しゃがんで押す',d:4,rg:18,po:'eLow'},cK:{n:'足かけ',rt:'○○○',ds:'下段。当たるとダウン',po:'eHook'}},
 DAMAR:{P:{n:'連打',rt:'◎△○',ds:'すばやく2回当たる',s:2,a:5,r:7,d:3,rg:18,h2:2,po:'dRapid'},K:{n:'低い横蹴り',rt:'○○○',ds:'標準の中段蹴り',po:'dSide'},cP:{n:'虎の爪払い',rt:'○○△',ds:'しゃがみPなのに下段（しゃがみガードが必要）',s:4,d:3,rg:28,h:'low',po:'dPaw'},cK:{n:'回転足刈り',rt:'○○○',ds:'下段。当たるとダウン',po:'dSpinSweep'}},
 LINH:{P:{n:'手刀',rt:'○○△',ds:'標準の速さで少し弱い',d:5,po:'lChop'},K:{n:'跳び蹴り',rt:'△◎○',ds:'少し前に跳んで蹴る。出ている間は下段が当たらない',s:7,a:5,r:15,rg:40,lunge:2.2,lowInv:1,lift:14,po:'flyKick'},cP:{n:'肘打ち',rt:'○△○',ds:'近くの相手に',d:5,rg:16,po:'lElbow'},cK:{n:'足払い',rt:'○○○',ds:'下段。当たるとダウン',po:'lSweep'}},
 HAMID:{P:{n:'棍棒の突き',rt:'△◎○',ds:'棍棒で長く突く',s:5,a:4,r:13,d:6,rg:40,prop:'club',po:'clubThrust'},K:{n:'重い前蹴り',rt:'△○○',ds:'遅めの中段蹴り',s:7,r:15,po:'hKick'},cP:{n:'低い突き',rt:'○○○',ds:'しゃがんで突く',po:'hLow'},cK:{n:'棍棒払い',rt:'△◎○',ds:'棍棒で足元を長く払う。当たるとダウン',s:9,a:5,r:22,rg:48,prop:'club',po:'clubSweep'}},
 GENSAI:{P:{n:'闇の刻み突き',rt:'◎○△',ds:'すばやい突き',s:3,r:7,d:4,po:'gJab'},K:{n:'影蹴り',rt:'○○○',ds:'本体と影で2回当たる',a:6,d:3,h2:3,fx:'shadow',po:'gKick'},cP:{n:'地這い掌',rt:'○○△',ds:'下段の掌打（しゃがみガードが必要）',s:4,d:3,rg:26,h:'low',po:'gPalm'},cK:{n:'影払い',rt:'△◎○',ds:'影が地面を伸びる遠い下段。当たるとダウン',s:9,a:5,r:20,rg:46,fx:'shadowL',po:'gSweep'}},
 TEMUR:{P:{n:'弓打ち',rt:'○○○',ds:'弓で叩く',rg:26,prop:'bow',po:'bowHit'},K:{n:'後ろ蹴り',rt:'△○○',ds:'体を回して蹴る中段',s:7,r:15,rg:32,po:'tKick'},cP:{n:'至近の矢',rt:'△◎△',ds:'しゃがんで弱い矢を放つ。画面の4分の1まで届く',s:8,r:16,d:4,rg:110,prop:'bow',fx:'arrow',po:'tBow'},cK:{n:'足払い',rt:'○○○',ds:'下段。当たるとダウン',po:'tSweep'}},
 HANEUL:{P:{n:'扇打ち',rt:'○○△',ds:'当たると風で大きく押し離す',d:4,kb:5,prop:'fan',fx:'fan',po:'fanHit'},K:{n:'風の蹴り',rt:'○◎△',ds:'風が先まで届く。遠いが弱い',d:6,rg:56,fx:'wind',po:'hKick2'},cP:{n:'扇払い上げ',rt:'○○○',ds:'上に広い。跳んでくる相手に強い',band:[-92,-26],prop:'fan',po:'fanUp'},cK:{n:'旋風払い',rt:'△○○',ds:'下段。当たるとダウン',s:8,r:20,po:'hSweep'}},
 'EL CADENA':{P:{n:'鎖巻きの拳',rt:'△○◎',ds:'鎖を巻いた重い拳',s:6,r:12,d:9,po:'chainFist'},K:{n:'鎖鞭',rt:'△◎○',ds:'鎖がしなって遠くまで届く中段',s:7,r:16,rg:62,fx:'whip',po:'whipArm'},cP:{n:'低い拳',rt:'○○○',ds:'しゃがんで殴る',po:'cLowFist'},cK:{n:'鎖の足払い',rt:'△○○',ds:'下段。当たるとダウン',s:8,r:20,po:'cSweep'}},
 SAHAR:{P:{n:'砂かけ',rt:'○○△',ds:'目つぶし。当たると相手ののけぞりが長い',d:4,rg:26,hs:20,fx:'sand',po:'sandToss'},K:{n:'砂嵐の回し蹴り',rt:'○○○',ds:'標準の中段蹴り',fx:'sand',po:'sKick'},cP:{n:'砂の手',rt:'○◎△',ds:'地面から砂の手が伸びる遠い下段',s:5,a:4,r:10,d:3,rg:54,h:'low',fx:'sandhand',po:'sHand'},cK:{n:'足払い',rt:'○○○',ds:'下段。当たるとダウン',po:'sSweep'}},
 YAK:{P:{n:'大張り手',rt:'△○◎',ds:'遅いが重い',s:7,a:4,r:14,d:9,rg:28,po:'ySlap'},K:{n:'踏みつけ蹴り',rt:'△○◎',ds:'重い中段蹴り',s:8,r:16,d:11,po:'yStompK'},cP:{n:'低い張り手',rt:'△○○',ds:'しゃがんで重く叩く',s:5,r:12,d:5,rg:26,po:'yLow'},cK:{n:'地響き踏み',rt:'△△◎',ds:'足元だけ届く重い下段。当たるとダウン',s:9,r:20,d:11,rg:22,fx:'quake',po:'stomp'}},
 MORAG:{P:{n:'水の手刀',rt:'○○○',ds:'標準の手刀',d:4.5,po:'mChop'},K:{n:'しぶき蹴り',rt:'○◎△',ds:'水しぶきが先まで届く',d:5,rg:44,fx:'splash',po:'mKick'},cP:{n:'低い突き',rt:'◎△△',ds:'すばやいが短い',s:2,r:6,d:3,rg:18,po:'mLow'},cK:{n:'波の払い',rt:'○○○',ds:'下段。当たるとダウン',fx:'splash',po:'mWave'}},
 VOLKA:{P:{n:'溶岩の拳',rt:'○○○',ds:'熱い拳でなぐる',po:'chainFist'},K:{n:'溶岩の回し蹴り',rt:'△◎◎',ds:'大きく回して蹴る。遠くまで届く',s:8,r:16,d:10,rg:54,po:'kick'},cP:{n:'低い拳',rt:'○○○',ds:'しゃがんで殴る',po:'cLowFist'},cK:{n:'溶岩払い',rt:'△◎○',ds:'足で払う下段。当たるとダウン',s:9,a:5,r:20,rg:50,po:'cSweep'}},
 AMADOU:{P:{n:'鉄腕の拳',rt:'△○◎',ds:'金の腕の重い拳',s:5,r:11,d:8,po:'chainFist'},K:{n:'雷のすくい打ち',rt:'△○◎',ds:'金の腕で下からすくい上げる中段',s:8,r:16,d:10,rg:40,po:'uppercut'},cP:{n:'低い拳',rt:'○○○',ds:'しゃがんで殴る',po:'cLowFist'},cK:{n:'雷の足払い',rt:'△◎○',ds:'足で払う下段。当たるとダウン',s:9,r:20,rg:44,po:'cSweep'}},
 'LE VIDE':{P:{n:'細剣の突き',rt:'◎◎△',ds:'すばやく遠くまで届く突き',s:3,r:8,d:4,rg:38,po:'spear'},K:{n:'鉄靴の蹴り',rt:'○○○',ds:'標準の中段蹴り',po:'kick'},cP:{n:'低い突き',rt:'○◎○',ds:'しゃがんで細剣で突く',rg:32,po:'cLowFist'},cK:{n:'足払い',rt:'○○○',ds:'下段。当たるとダウン',po:'cSweep'}},
 VIRANA:{P:{n:'四本の手刀',rt:'◎○△',ds:'すばやく2回当たる',a:5,d:3,h2:2,po:'peacock'},K:{n:'舞の蹴り',rt:'○○○',ds:'標準の中段蹴り',po:'kick'},cP:{n:'低い掌',rt:'○○○',ds:'しゃがんで打つ',po:'cLowFist'},cK:{n:'蛇の払い',rt:'△◎○',ds:'遠い下段。当たるとダウン',s:8,r:20,rg:44,po:'snake'}},
 FROSTOR:{P:{n:'氷の拳',rt:'△○◎',ds:'重い拳',s:5,r:11,d:8,rg:34,po:'chainFist'},K:{n:'氷の前蹴り',rt:'△◎○',ds:'長い脚で遠くまで蹴る中段',s:8,r:16,d:9,rg:56,po:'kick'},cP:{n:'低い拳',rt:'○○○',ds:'しゃがんで殴る',po:'cLowFist'},cK:{n:'氷の足払い',rt:'△◎○',ds:'大きな足で払う下段。当たるとダウン',s:9,r:20,rg:50,po:'cSweep'}},
 'RATU GELAP':{P:{n:'爪の手刀',rt:'◎○○',ds:'すばやい手刀',s:3,r:7,po:'silat'},K:{n:'つる蹴り',rt:'○◎○',ds:'つるが伸びて遠くまで届く',rg:46,fx:'whip',po:'kick'},cP:{n:'低い手刀',rt:'◎○△',ds:'すばやい',s:2,r:7,po:'cLowFist'},cK:{n:'根の払い',rt:'△○○',ds:'下段。当たるとダウン',po:'tigerSweep'}},
 'THUY LONG':{P:{n:'水の掌',rt:'○◎△',ds:'手のひらで遠くまで突く',rg:36,po:'zJab'},K:{n:'水の回し蹴り',rt:'△◎○',ds:'大きく回して蹴る',s:7,r:15,d:9,rg:58,po:'kick'},cP:{n:'低い掌',rt:'○○○',ds:'しゃがんで突く',po:'cLowFist'},cK:{n:'水の足払い',rt:'△◎○',ds:'遠い下段。当たるとダウン',s:9,r:20,rg:54,po:'cSweep'}},
 ZAMAN:{P:{n:'真鍮の拳',rt:'○○○',ds:'標準の打撃',po:'chainFist'},K:{n:'歯車の蹴り上げ',rt:'△◎○',ds:'下から蹴り上げる中段',s:7,r:15,d:9,rg:48,po:'kick'},cP:{n:'低い拳',rt:'○○○',ds:'しゃがんで殴る',po:'cLowFist'},cK:{n:'歯車の足払い',rt:'△○○',ds:'下段。当たるとダウン',po:'cSweep'}},
 MIRAGE:{P:{n:'トランプ切り',rt:'◎○△',ds:'カードで切る。すばやい',s:2,r:7,d:5,prop:'card',po:'cardCut'},K:{n:'ステッキ突き',rt:'△◎○',ds:'ステッキで長く突く中段',s:6,r:14,rg:48,prop:'cane',po:'caneThrust'},cP:{n:'帽子打ち',rt:'○△○',ds:'帽子から鳩が飛び出す。上に強い',d:5,rg:18,band:[-92,-26],fx:'dove',po:'hatUp'},cK:{n:'ステッキ払い',rt:'○◎△',ds:'ステッキで足元を長く払う。当たるとダウン',d:5,rg:48,prop:'cane',po:'caneSweep'}}
};
for(const c of CH){const o=NMS[c.n];if(!o)continue;c.nm={};for(const k in o)c.nm[k]=Object.assign({},AT[k],o[k])}
CH[3].pch=2;CH[20].grg=34;
const NREG=CH.filter(c=>!c.boss).length,REGS=CH.map((c,i)=>i).filter(i=>!CH[i].boss),CORD=REGS.concat(CH.map((c,i)=>i).filter(i=>CH[i].boss));
const ENDS={0:[
 'ゲンサイ「……見事だ、カイ。わしは力を求めるあまり、鬼門の闇に心を明け渡してしまった。」',
 'カイ「師範。強さとは、誰かを倒すことではない。それを最初に教えてくれたのは、あなたです。」',
 '黒い気がほどけるように消え、ゲンサイは静かに目を閉じた。夜明けの光が、荒れ寺の石畳を照らしていく。',
 '数か月後――ふたたび開かれた道場に、子どもたちの元気な声が響いていた。その真ん中で、カイは今日も拳を構える。\n〜 カイ編 おわり 〜'],
 1:['ハヌル「……私の風を、跳んでかわすとはね。風に逆らわず、風に乗ったのだね。」',
 'メイ「おばあさんの扇、ずっとこわかった。でも今は、風の音が聞こえる気がする！」',
 'ハヌルは笑って、扇をそっと閉じた。「蹴りは稲妻、心は風。もう一人前の武道家だよ。」',
 '春の山。花びらが舞う中、メイは高く跳び、風といっしょに空を蹴った。\n〜 メイ編 おわり 〜'],
 2:['エル・カデナ「……鎖が切れたか。俺を縛っていたのは、勝ちへの執着だったのかもしれん。」',
 'ブルーノ「あんたは俺のあこがれだった。だから、もう一度あの光の下で戦ってくれ！」',
 'エル・カデナは切れた鎖を拾い、静かにうなずいた。「次はリングの上で会おう、英雄。」',
 '満員の闘技場。大歓声の中、ブルーノとエル・カデナが並んで観客に手を振った。\n〜 ブルーノ編 おわり 〜'],
 3:['サハル「その拳……あの踊り子の孫か。砂は、お前の足を止められなかったね。」',
 'ザラ「おばあちゃんが言ってた。砂に沈まないコツは、止まらないことだって！」',
 'サハルは杖を砂に突き立てた。「なら伝えておくれ。五十年ごしの勝負は、お前たちの勝ちだと。」',
 '砂漠の夜祭り。たき火のそばで、ザラは祖母と並んで満天の星を見上げた。\n〜 ザラ編 おわり 〜'],
 4:['ヤック「……見事。呪いにおびえず、まっすぐ打ちこんだな、小さき戦士よ。」',
 'チャイ「ずっと寺の門の前で、あなたを見上げて育ったんです。」',
 '巨大な守護像はゆっくりと石にもどった。その顔は、少しだけ笑っているように見えた。',
 '夜明けの寺院。チャイは門の前で手を合わせ、今日も修行を始めた。\n〜 チャイ編 おわり 〜'],
 5:['モラグ「霧の中でも、お前は退かなかった。……湖の主として、この剣を託そう。」',
 'ダンカン「かぶとの下の顔……まさか、ご先祖さま？」',
 '霧が晴れると騎士の姿は消え、湖のほとりに古い剣だけが残っていた。',
 'ハイランドの祭り。バグパイプが鳴りひびく中、ダンカンは丸太を空高く投げ上げた。\n〜 ダンカン編 おわり 〜'],
 7:['ミラージュ「ブラボー！ 三人の私から、本物を見抜くとはね。」',
 'チアゴ「かんたんさ。本物だけが、リズムに乗ってたんだ！」',
 'ミラージュはとんがり帽子を取り、深々とおじぎをした。「では、今夜の主役は君にゆずろう。」',
 'カーニバルの夜。パレードの先頭で、チアゴは観客といっしょに踊り続けた。\n〜 チアゴ編 おわり 〜'],
 6:['テムル「……ふっ。馬を降りた鷹は、もう空から見下ろすことはできんな。」',
 'バトゥ「兄弟子。あなたの矢があったから、私は空を見上げて強くなれた。」',
 'テムルは使い込んだ弓をバトゥに手渡した。「次の夏の祭りでは、お前が草原の鷹だ。」',
 '夏の大草原。大歓声の中、バトゥは鷹の舞を踊り、青い空へ両腕を広げた。\n〜 バトゥ編 おわり 〜']};
/* story: prologue, pre-boss scene, pre-fight lines */
const STORY={0:['港町の小さな道場。師範ゲンサイが姿を消して、ひと月がたった。','世界中の格闘家が集う「旋風トーナメント」。そこに師範の手がかりがあるかもしれない。カイは黙って拳を握った。'],
 1:['夜市でにぎわう路地。メイは、祖母ハヌルが残した一枚の手紙を見つけた。','「風を蹴れるようになったら、山へおいで」――メイは旋風トーナメントに出て、強さを証明することにした。'],
 2:['ルチャ闘技場の英雄、ブルーノ。けれど彼には、ずっと追いかけている背中があった。','伝説のルチャドール「エル・カデナ」がトーナメントに現れたといううわさ。ブルーノは覆面のひもを固く結んだ。'],
 3:['砂漠の遺跡の町で育ったボクサー、ザラ。祖母はかつて、伝説の踊り子だった。','「五十年前の勝負は、まだ終わっていない」――祖母のつぶやきの意味を知るため、ザラはグローブをはめた。'],
 4:['水上マーケットのはずれにある古い寺院。チャイはそこで育ち、毎日ムエタイの修行を積んできた。','ある夜、寺の守護像の目が光った。「強き者を連れてこい」――その声に導かれ、チャイは旅に出た。'],
 5:['ハイランドの古城に住む力持ち、ダンカン。丸太投げなら、村でかなう者はいない。','城に伝わる「霧の湖の騎士」が、トーナメントの強者を待っているという。ダンカンは丸太をかついで山を下りた。'],
 6:['モンゴルの大草原。夏の祭りで勝ち続けたバトゥは「草原の鷹」と呼ばれていた。','だが、その名は自分のものだと言う男がいた。兄弟子テムル――バトゥは彼と向き合うため、トーナメントへ向かった。'],
 7:['サルバドールの石畳に、ベリンバウの音が響く。チアゴは今日もホーダの真ん中で踊っていた。','カーニバルの夜、謎の奇術師が「世界一の踊り手を連れてこい」と言い残して消えた。チアゴは笑った。「最高のショーにしてやるよ！」']};
const MID={0:'トーナメントの最後の試合のあと、荒れ寺から黒い気が立ちのぼった。その中心に立つのは――師範ゲンサイだった。',
 1:'最後の試合を終えると、山から強い風が吹きおろしてきた。風の中で、祖母ハヌルが扇を広げて待っていた。',
 2:'優勝を祝う歓声の中、闘技場の照明が消えた。鎖の音とともに、リングに黒い影が降り立つ。',
 3:'勝ち名乗りを受けたザラの足元で、砂が渦を巻きはじめた。砂の中から、杖をついた老婆が現れる。',
 4:'最後の相手を倒したとき、寺院の方角で地鳴りが響いた。石の守護像が、ゆっくりと歩き出す。',
 5:'優勝の瞬間、会場に冷たい霧が流れこんだ。霧の向こうに、かぶとをかぶった騎士の影が見える。',
 6:'最後の試合が終わると、草原の向こうから蹄の音が近づいてきた。馬上で弓を構える男――兄弟子テムルだ。',
 7:'優勝したチアゴにスポットライトが当たる。ところが光の中に、とんがり帽子の奇術師が三人も現れた！'};
const PRE=['カイ「構えろ。言葉はいらない。」','メイ「準備運動は終わり！ 本気でいくよ！」','ブルーノ「さあ、観客を沸かせようぜ！」','ザラ「3ラウンドもいらない。1ラウンドで決める。」',
 'チャイ「師匠の名にかけて、負けられない。」','ダンカン「ハッハ！ 丸太より重いか、試してやろう！」','バトゥ「草原の風が、お前の動きを教えてくれる。」','チアゴ「音楽はもう鳴ってるぜ。踊ろうか！」',
 'ゲンサイ「闇を恐れぬ者だけが、わしの前に立てる。」','テムル「この矢から逃げられた者はいない。」','ハヌル「風は、気まぐれだよ。」','エル・カデナ「鎖の重さを、その身で知れ。」',
 'サハル「砂は、すべてを飲みこむ。」','ヤック「……試練を受けよ。」','モラグ「霧の湖に、足を踏み入れたな。」','ミラージュ「さあ、ショーの始まりだ！ 本物の私はどれかな？」'];
const TALK={'0-3':['カイ「その拳、よく鍛えられているな。」','ザラ「ほめても手加減しないよ、空手家さん。」'],'3-0':['ザラ「あんたの正拳と私のジャブ、どっちが速いか勝負よ。」','カイ「速さだけでは、一撃の重さは越えられない。」'],
 '1-4':['メイ「蹴りなら負けない！ テコンドーの足、見せてあげる！」','チャイ「ムエタイのすねは、鉄より硬いですよ。」'],'4-1':['チャイ「あなたの蹴りは、寺の鐘より速いと聞きました。」','メイ「じゃあ、鐘が鳴る前に決めちゃうね！」'],
 '2-5':['ブルーノ「でっかいな！ あんたを持ち上げたら、観客は大喜びだ！」','ダンカン「ハッハ！ 丸太より重いぞ、覆面の兄ちゃん！」'],'5-2':['ダンカン「その覆面、力くらべで取ってやろう！」','ブルーノ「この覆面だけは、だれにもわたさない！」'],
 '6-2':['バトゥ「組み合いなら、草原一の私が相手だ。」','ブルーノ「ルチャの投げは空を飛ぶぜ。ついてこられるか？」'],'2-6':['ブルーノ「投げ技使いどうし、いい試合になりそうだ！」','バトゥ「先に背中をつけたほうが負け。シンプルだろう？」'],
 '7-1':['チアゴ「おっ、いい跳びっぷり！ いっしょに踊らない？」','メイ「踊りじゃないよ、これは稲妻なの！」'],'1-7':['メイ「くるくる回って、目が回らないの？」','チアゴ「回るほど、リズムが見えてくるのさ！」'],
 '3-7':['ザラ「ステップには自信があるの。あんたのジンガとどっちが上かな。」','チアゴ「いいね！ ボクシングとカポエイラのセッションだ！」'],'7-3':['チアゴ「きみのフットワーク、まるで音楽みたいだ。」','ザラ「なら最後まで聞いていきなさい。KOのゴングまでね。」'],
 '0-4':['カイ「寺で修行してきた者の目だな。」','チャイ「あなたからも道場の匂いがします。礼をつくして戦いましょう。」'],'4-0':['チャイ「空手の達人とお手合わせできるなんて、光栄です！」','カイ「礼は勝負のあとだ。来い。」'],
 '5-6':['ダンカン「草原育ちか！ ハイランドの丘とどっちが広いかな？」','バトゥ「広さより、そこで鍛えた足腰で比べよう。」'],'6-5':['バトゥ「その腕っぷし、馬も持ち上げられそうだな。」','ダンカン「馬どころか、お前ごと投げてやるさ！」']};
const BTALK={0:['カイ「師範……その黒い気は、いったい何なのですか。」','ゲンサイ「力だ、カイ。お前もこの闇を受け入れれば、もっと強くなれる。」'],
 1:['メイ「おばあさん！ どうして私の前に立つの？」','ハヌル「風に勝てない者に、空は蹴れないよ。さあ、おいで。」'],
 2:['ブルーノ「エル・カデナ……！ 子どものころ、あんたにあこがれてたんだ。」','エル・カデナ「英雄など、とうに死んだ。今の俺には、この鎖だけだ。」'],
 3:['ザラ「あなたが、おばあちゃんの昔のライバル……？」','サハル「五十年前の決着を、孫のお前でつけてやろう。砂に沈め！」'],
 4:['チャイ「寺の守護像が……動いている！？」','ヤック「……試練を受けよ、小さき戦士。呪いを越えられるか。」'],
 5:['ダンカン「霧の湖の騎士……伝説はほんとうだったのか！」','モラグ「この湖を越えたくば、霧の中のわしを打ってみよ。」'],
 6:['バトゥ「テムル兄弟子！ なぜ馬上から、私に弓を向けるのです。」','テムル「鷹の名は一羽だけのものだ。お前に、空からの矢がかわせるか？」'],
 7:['チアゴ「カーニバルの夜に、ショーをじゃまするのはだれだ！」','ミラージュ「ようこそ、私の舞台へ！ さて、本物の私を見つけられるかな？」']};
/* story and lines for fighters 16-23 */
PRE.push('ノア「いい波が来てる。いっしょに乗ろうぜ。」','イネス「アン・ガルド！ 構えて。」','オビ「村の名にかけて、一歩も下がらん。」','ラヴィ「獣たちよ、ぼくに力を。」',
 'エイラ「氷の上で鍛えた足、見せてあげる。」','ダマル「低く、静かに……虎のように。」','リン「はさまれたくなかったら、よけてね！」','ハミド「回れ、回れ。大地とともに。」','ヴォルカ「燃えつきるまで、立っていられるか。」','アマドゥ「さあ、槌の音を聞け！」','ル・ヴィド「……構エヨ。」','ヴィラーナ「さあ、舞いましょう。」','フロストル「凍りつく前に、かかってこい。」','ラトゥ・ゲラップ「どの顔で相手をしてやろうか。」','トゥイ・ロン「龍の背から、失礼するわね。」','ザマーン「時間切れだ。」');
Object.assign(STORY,{
 16:['ハワイの小さな浜辺。ノアは毎朝、波に乗ってから島の古い格闘術ルアの稽古をする。','ある日、海の向こうの火の山が赤く燃え、島の海が熱くなった。「炎の主が、強い者を探している」――ノアはサーフボードを置き、旋風トーナメントへ向かった。'],
 17:['夜の河岸通り。イネスは、靴で戦う古い護身術サバットの道場の娘。','ある夜、古い聖堂の鐘がひとりでに鳴り、からっぽの鎧が歩き出したといううわさが立った。「剣の腕の立つ者を待つ」――イネスは靴ひもを固く結んだ。'],
 18:['夕陽のサバンナ広場。片腕に布を巻いて打ち合うダンベの大会で、オビは十年負けていない。','ある夜、村の鍛冶場に雷が落ち、「最も強い拳を、わしの槌で打ち直してやる」という声が響いた。オビは村の太鼓に送られて旅立った。'],
 19:['雨上がりの寺院の庭。ラヴィは、獣の構えを学ぶカラリパヤットのいちばん若い師範。','ある朝、寺院の壁画から六本腕の舞い手が抜け出したという。「すべての構えを知る者は、わたしの舞いについて来られるか」――ラヴィはトーナメントへ向かった。'],
 20:['氷河の入り江。エイラは、つかんで投げる北の国の格闘技グリマの名手。','ある冬、氷河が音を立てて動き出し、村の港が凍りついた。「氷の巨人が目を覚ました」――エイラは村を守るため、トーナメントで力を試すことにした。'],
 21:['火山のふもと、棚田の村。ダマルは、低く舞うシラットを祖父から受けついだ。','ある夜、森の奥の古い仮面が消え、村に「怒り」「笑い」「涙」の声が響くようになった。ダマルは仮面の主を追って、トーナメントに名乗りを上げた。'],
 22:['灯籠の流れる川辺。リンは、はさみ跳びが得意なボビナムの選手。','ある晩、川の灯籠がいっせいに逆に流れ、水の中に大きな龍の影が見えた。「龍に乗る姫が、跳ぶ者を探している」――リンは笑って旅立った。'],
 23:['青いタイルの円形道場。ハミドは、重い木の棒を振り、何百回も回る古い鍛錬を続けてきた。','ある日、町じゅうの時計が止まり、人々の動きがゆっくりになった。「時を回すのは、わたしだけでよい」――声の主を探しに、ハミドは静かに立ち上がった。']});
Object.assign(MID,{16:'最後の試合のあと、遠くの海から火柱が上がった。溶岩の王ヴォルカが、燃える大剣を手にノアを待っていた。',
 17:'最後の試合のあと、遠くで聖堂の鐘が鳴った。青い炎を宿した空っぽの騎士ル・ヴィドが、細い剣を構えていた。',
 18:'最後の試合が終わると、空が黒い雲でおおわれた。雷鳴とともに、金の腕を持つ鍛冶神アマドゥが降り立った。',
 19:'最後の試合のあと、鈴の音とともに金色の光が満ちた。六本の腕に剣と盾と弓を持つ舞の主ヴィラーナが、ゆっくりと舞い降りた。',
 20:'最後の試合を終えると、足元がみるみる凍りついた。つららの槍を持つ氷の巨人フロストルが、白い息をはいて立っていた。',
 21:'最後の試合のあと、森から太鼓の音が近づいてきた。つるに包まれた仮面の呪術王ラトゥ・ゲラップが、波打つ短剣を手に現れた。',
 22:'最後の試合のあと、空から雨のように水しぶきが降ってきた。水の龍に乗った姫トゥイ・ロンが、大きな薙刀を手に舞い降りた。',
 23:'最後の試合のあと、カチリ、カチリと歯車の音が響いた。胸に時計を持つ時計仕掛けの魔人ザマーンが、三日月の刀を交差させた。'});
Object.assign(BTALK,{16:['ノア「海を熱くしているのは、あんたか！」','ヴォルカ「波など、溶岩の前では湯気にすぎぬ。その足元ごと、焼きつくしてやろう。」'],
 17:['イネス「中身がからっぽの騎士……本当にいたのね。」','ル・ヴィド「……我ハ、主ヲ失イシ鎧。最後ノ一騎打チヲ、望ム。」'],
 18:['オビ「村の鍛冶場に雷を落としたのは、あんたか。」','アマドゥ「お前の拳は、まだやわらかい鉄だ。わしの雷槌で、打ち直してやろう。」'],
 19:['ラヴィ「壁画から抜け出した舞の主……あなたが、ヴィラーナ。」','ヴィラーナ「剣の舞、盾の舞、弓の舞。若き師範よ、すべてを見切れるか。」'],
 20:['エイラ「港を凍らせたのは、あなたね。」','フロストル「氷の上で立っていられる者は少ない。北の娘よ、すべらずに組めるか。」'],
 21:['ダマル「森の仮面を持ち出したのは、あんたか！」','ラトゥ・ゲラップ「怒り、笑い、涙……どの顔のわしと踊りたい、虎の子よ。」'],
 22:['リン「川の灯籠を逆さに流したのは、あなた？」','トゥイ・ロン「龍の背をこえて跳べる娘がいると聞いたわ。わたしの龍から、逃げきれるかしら。」'],
 23:['ハミド「町の時計を止めたのは、お前さんか。」','ザマーン「時は、わたしの歯車の中で回る。老いた回り手よ、時の外で回れるか。」']});
Object.assign(ENDS,{16:['ヴォルカ「……溶岩の上で、最後まで足を止めなかったか。」','ノア「波は熱くても冷たくても、待てば必ずやってくる。あんたの炎も、いつかは静まるさ。」','ヴォルカの体のひびから炎が消え、火の山は静かな湯気を立てた。冷えた溶岩は、新しい黒い浜辺になった。','島に帰ったノアは、今日も朝いちばんの波に乗る。黒い砂の浜辺に、魚たちがもどってきていた。\n〜 ノア編 おわり 〜'],
 17:['ル・ヴィド「……見事ナリ。鎧ガスベテ外レテモ……満足ダ。」','イネス「足さばきは、剣より速いの。あなたの突きも、ちゃんと見えていたわ。」','青い炎は静かにほどけ、鎧は聖堂の床にきちんと並んだ。まるで、長い眠りにつくように。','河岸通りの道場には、今日も靴音が響く。壁には、小さな盾がひとつ飾られていた。\n〜 イネス編 おわり 〜'],
 18:['アマドゥ「……しびれても、最後まで構えを捨てなかったか。」','オビ「おれの拳は、だれかに打ち直してもらうものじゃない。村のみんなと鍛えてきたんだ。」','アマドゥは雷の大槌を下ろし、大きく笑った。「よかろう。その拳は、もう立派な鋼だ」','村に帰ったオビを、太鼓の音が迎えた。鍛冶場には、雷の模様が入った新しい腕輪がひとつ置かれていた。\n〜 オビ編 おわり 〜'],
 19:['ヴィラーナ「……三つの舞を、すべて見切ったのね。」','ラヴィ「構えが変わっても、心はひとつ。獣たちが教えてくれたんだ。」','ヴィラーナはほほえみ、六本の腕で静かに合掌した。そして光になって、壁画の中へもどっていった。','ラヴィの道場の壁には、新しい絵が加わった。六本腕の舞い手と、その前で構える若い師範の絵だ。\n〜 ラヴィ編 おわり 〜'],
 20:['フロストル「……凍った床の上で、一度も倒れなかったか。」','エイラ「氷の上で転ばないこつは、まっすぐ立つこと。小さいころから知ってるわ。」','巨人は大きく笑い、槍を氷河に突き立てた。すると港の氷がとけ、船が静かにゆれ始めた。','氷河の入り江に帰ったエイラの空に、いつもより明るいオーロラがかかっていた。\n〜 エイラ編 おわり 〜'],
 21:['ラトゥ・ゲラップ「……三つの顔のどれにも、心を乱されなかったか。」','ダマル「虎は、相手の顔じゃなくて、足を見るんだ。」','仮面はひとりでに外れ、つるはほどけて森へ帰っていった。中から出てきたのは、やさしい目をした老人だった。','棚田の村に、ふたたび静かな夜が来た。森の祠には、三つの仮面が並んで飾られている。\n〜 ダマル編 おわり 〜'],
 22:['トゥイ・ロン「……龍を何度も跳びこえるなんて。あなたの足は、水より軽いのね。」','リン「跳ぶのは得意だもん！ 龍に乗るのも、ちょっと楽しそうだけど。」','姫はほほえんで龍の背からおり、川の灯籠をもとの向きにもどした。龍はリンのほおをそっとなでて、川へ帰っていった。','灯籠の川に、今夜も明かりが流れる。水面には、ときどき龍のうろこが光って見える。\n〜 リン編 おわり 〜'],
 23:['ザマーン「……時をおそくしても、巻きもどしても、お前の回転は止まらなかった。」','ハミド「回る者は、時計よりも正直だ。一回ずつ、ちゃんと数えておる。」','ザマーンの胸の時計が、正しい時をきざみ始めた。町じゅうの時計が、いっせいに鳴りひびいた。','円形道場に帰ったハミドは、今日も回る。その足元には、小さな真鍮の歯車がひとつ置かれていた。\n〜 ハミド編 おわり 〜']});
Object.assign(TALK,{'16-0':['ノア「静かな目をしてるな。波を待つ人の目だ。」','カイ「待つことも、修行のうちだ。」'],
 '17-3':['イネス「ボクサーさん、足もとがお留守よ。」','ザラ「言ったね、蹴り屋さん。その足ごと打ち抜いてあげる。」'],
 '18-2':['オビ「覆面の兄弟、拳だけで勝負しないか。」','ブルーノ「おっと、ルチャは投げも空も使うんだぜ！」'],
 '19-4':['ラヴィ「同じ寺の匂いがする。礼をつくして戦おう。」','チャイ「はい。獣の構え、楽しみにしています。」'],
 '20-6':['エイラ「あなたも組み合いが得意なんでしょ？」','バトゥ「草原の投げと氷の投げ、どちらが上か比べよう。」'],
 '21-7':['ダマル「ゆれる動き……虎も、ゆれながら近づくんだ。」','チアゴ「いいね！ 虎とジンガ、どっちが低く踊れるかな！」'],
 '22-1':['リン「あなたの蹴りも空を飛ぶんだね！」','メイ「どっちが高く跳べるか、勝負だよ！」'],
 '23-5':['ハミド「力自慢か。丸太とわしの回転、どちらが重いかな。」','ダンカン「ハッハ！ 回って目を回すなよ、おやじさん！」']});
const talkOf=(a,b)=>CH[b]&&CH[b].boss&&BOSS_OF(a)===b&&BTALK[a]?BTALK[a]:TALK[a+'-'+b]||[PRE[a]||'',PRE[b]||''];
let UNL=[];try{UNL=JSON.parse(localStorage.getItem('senpu.unlock')||'[]').filter(i=>CH[i]&&CH[i].boss)}catch(e){}
const OPEN=i=>!!CH[i]&&(!CH[i].boss||UNL.includes(i));
const BOSS_OF=ci=>CH[ci]&&CH[ci].rb?CH.findIndex(c=>c.n===CH[ci].rb):CH.findIndex(c=>c.boss&&c.of===ci);
const STG=['夕焼けの港','夜市の路地','ルチャ闘技場','砂漠の遺跡','水上マーケット','ハイランドの古城','モンゴルの大草原','サルバドールの石畳','鬼門山の荒れ寺','天空の岩山','風の楼閣','地下の鎖闘技場','砂に沈む遺跡','黄金寺院の夜','霧の湖の古城','夜のカーニバル','夕暮れのビーチ','夜の河岸通り','夕陽のサバンナ広場','雨上がりの寺院','オーロラの入り江','火山と棚田の村','灯籠の川','青いタイルの円形道場','火の山の溶岩洞','雷雲の鍛冶場','鐘の鳴る廃聖堂','千の柱の神殿','氷の巨人の玉座','仮面の密林','龍の住む滝','時計塔の機関室'];
const BGC=['#8a6a3a','#5a3d8f','#1fae63','#0f7c80','#2456d6','#2e6b3a','#3a86ff','#e8a317','#4a1f6b','#9a4a24','#2f6f8f','#3a1a1a','#c0702a','#1b2350','#5d7480','#3a1660','#e07a3a','#1d3557','#c0603a','#5a8a6a','#2a5a8a','#6aa84f','#4a2a6a','#0f7c80','#8a2a10','#3a4a7a','#2a3a5a','#c08a2a','#6aa8d8','#2a5a2a','#2a6a8a','#8a6a2a'];
const PO={
 idle:{ln:.08,ba:[.5,2.6],fa:[.9,2.5],bl:[-.4,-.15],fl:[.45,.05]},
 meiIdle:{ln:-.05,ba:[.3,1.6],fa:[.7,2.2],bl:[-.35,-.15],fl:[.35,.1]},
 bIdle:{ln:.35,ba:[1,1.7],fa:[1.2,1.6],bl:[-.65,-.2],fl:[.65,.1]},
 zIdle:{ln:.15,ba:[.6,2.85],fa:[.85,2.95],bl:[-.4,-.15],fl:[.4,.05]},
 cIdle:{ln:-.05,ba:[.45,2.9],fa:[.75,2.95],bl:[-.3,-.05],fl:[.3,-.15]},
 dIdle:{ln:.05,ba:[.25,.7],fa:[.5,1.2],bl:[-.45,-.2],fl:[.45,.1]},
 crouch:{ln:.3,ba:[.9,2.7],fa:[1.2,2.5],bl:[1,-.9],fl:[1.5,-.1]},
 jump:{ln:.1,ba:[1.2,2.8],fa:[1.4,2.6],bl:[1,-.6],fl:[1.7,.1]},
 punch:{ln:.22,ba:[.3,2.5],fa:[1.57,1.57],bl:[-.55,-.3],fl:[.55,.15]},
 jab2:{ln:.25,ba:[1.57,1.57],fa:[.5,2.6],bl:[-.55,-.3],fl:[.55,.15]},
 kick:{ln:-.35,ba:[.8,2.4],fa:[1,2.4],bl:[-.15,-.1],fl:[1.62,1.62]},
 cpunch:{ln:.35,ba:[.9,2.7],fa:[1.62,1.62],bl:[1,-.9],fl:[1.5,-.1]},
 sweep:{ln:.5,ba:[1.2,1.8],fa:[.6,.4],bl:[1,-1.1],fl:[1.5,1.52]},
 jpunch:{ln:.15,ba:[1,2.7],fa:[1.15,1.15],bl:[1,-.6],fl:[1.6,.2]},
 jkick:{ln:-.2,ba:[1.3,2.7],fa:[1.5,2.6],bl:[.9,-.7],fl:[1.15,1.15]},
  dpunch:{ln:.4,ba:[1,2.7],fa:[.7,.45],bl:[1,-.6],fl:[1.5,.2]},
  dkick:{ln:.25,ba:[1.4,2.8],fa:[1.6,2.7],bl:[1.1,-.4],fl:[.72,.72]},
 block:{ln:-.12,ba:[1,2.9],fa:[1.3,3],bl:[-.45,-.2],fl:[.4,.05]},
 cblock:{ln:.15,ba:[1,2.9],fa:[1.3,3],bl:[1,-.9],fl:[1.5,-.1]},
 hit:{ln:-.45,ba:[-.6,-.3],fa:[-.3,.3],bl:[-.3,-.2],fl:[.5,.2]},
 charge:{ln:-.1,ba:[.2,.2],fa:[.3,.3],bl:[-.6,-.4],fl:[.6,.2]},
 ball:{ln:.25,ba:[1.5,1.5],fa:[1.62,1.62],bl:[-.65,-.4],fl:[.65,.2]},
 spin:{ln:-.25,ba:[1.4,1.4],fa:[-1.2,-1.2],bl:[-1.3,-1.3],fl:[1.65,1.65]},
 rush:{ln:.75,ba:[-.4,.5],fa:[.5,1],bl:[-.9,-1.3],fl:[1,.3]},
 rise:{ln:-.05,ba:[.6,2],fa:[3,3.1],bl:[.1,-.4],fl:[1.4,.2]},
 land:{ln:.35,ba:[.9,2.4],fa:[1,2.2],bl:[1,-.9],fl:[1.5,-.1]},
 heel:{ln:-.3,ba:[1.1,2],fa:[1.3,2.2],bl:[.6,-.4],fl:[2.95,2.95]},
 heel2:{ln:.2,ba:[1.1,2],fa:[1.3,2.2],bl:[.6,-.4],fl:[1.3,1]},
 plancha:{ln:.1,ba:[1.9,1.9],fa:[1.7,1.7],bl:[-.3,-.3],fl:[.3,.3]},
 grab:{ln:.35,ba:[1.45,1.6],fa:[1.55,1.7],bl:[-.6,-.3],fl:[.6,.15]},
 lift:{ln:-.35,ba:[2.7,3.1],fa:[2.8,3.1],bl:[-.5,-.2],fl:[.5,.1]},
 parry:{ln:-.05,ba:[.9,2.6],fa:[1.9,2.6],bl:[-.5,-.2],fl:[.45,.05]},
 sway:{ln:-.65,ba:[.6,2.8],fa:[.8,2.9],bl:[-.5,-.4],fl:[.55,.1]},
 logup:{ln:-.15,ba:[2.8,3.1],fa:[2.9,3.1],bl:[-.5,-.2],fl:[.5,.1]},
 logthrow:{ln:.35,ba:[1.9,1.7],fa:[2,1.8],bl:[-.6,-.3],fl:[.6,.2]},
 stompup:{ln:-.1,ba:[2.6,3],fa:[2.7,3],bl:[-.4,-.2],fl:[1.6,.2]},
 stomp:{ln:.6,ba:[1,.6],fa:[.8,.3],bl:[1,-.9],fl:[1.5,-.1]},
 roar:{ln:-.3,ba:[2.1,2.4],fa:[2,2.3],bl:[-.55,-.2],fl:[.55,.1]},
 knee:{ln:-.05,ba:[.8,2.9],fa:[1,2.95],bl:[.1,-.3],fl:[2,-.6]},
 elbow:{ln:.3,ba:[.4,2.6],fa:[1.75,3.8],bl:[-.5,-.25],fl:[.5,.1]},
 elbow2:{ln:.3,ba:[1.75,3.8],fa:[.5,2.6],bl:[-.5,-.25],fl:[.5,.1]},
 win:{ln:0,ba:[.25,.6],fa:[2.95,3.1],bl:[-.25,-.1],fl:[.25,.05]},
 bow:{ln:.8,ba:[.15,.15],fa:[.2,.2],bl:[-.1,-.05],fl:[.1,.05]},
 highkick:{ln:-.45,ba:[.6,2.4],fa:[.9,2.5],bl:[-.05,-.05],fl:[2.85,2.85]},
 flex:{ln:0,ba:[-1.5,-3],fa:[1.5,3],bl:[-.45,-.15],fl:[.45,.05]},
 gloves:{ln:0,ba:[2.6,3],fa:[2.75,3.1],bl:[-.35,-.1],fl:[.35,.05]},
 waiKneel:{ln:.1,ba:[.9,2.7],fa:[.75,2.8],bl:[1.3,-1.5],fl:[1.5,0]},
 wai:{ln:.05,ba:[.9,2.7],fa:[.75,2.8],bl:[-.2,-.05],fl:[.2,.05]},
 crossed:{ln:-.05,ba:[.9,2.3],fa:[1.1,2.1],bl:[-.45,-.2],fl:[.45,.1]},
 mIdle:{ln:.32,ba:[1.15,1.7],fa:[1.35,1.55],bl:[-.6,-.2],fl:[.6,.1]},
 eagle:{ln:-.1,ba:[-2.1,-2.5],fa:[2.2,2.5],bl:[-.2,-.1],fl:[1.25,-.2]},
 shoot:{ln:1.05,ba:[1.35,1.45],fa:[1.5,1.6],bl:[-1.1,-1.45],fl:[1.3,.15]},
 gIdle:{ln:.3,ba:[.7,2.8],fa:[1.15,1.95],bl:[-.9,-.4],fl:[.55,-.15]},
 au:{ln:0,ba:[2.7,2.95],fa:[2.75,3],bl:[-.95,-.95],fl:[.95,.95]},
 meia:{ln:-.55,ba:[.7,2.2],fa:[1,2.4],bl:[-.1,-.05],fl:[2.35,2.35]},
 /* normal-attack poses per fighter */
 meiChop:{ln:.15,ba:[.8,2.7],fa:[2.2,1.3],bl:[-.4,-.15],fl:[.45,.05]},
 yopChagi:{ln:-.8,ba:[.9,2.6],fa:[1.1,2.5],bl:[-.2,-.1],fl:[1.62,1.62]},
 meiUp:{ln:.05,ba:[.9,2.7],fa:[2.6,3.05],bl:[1,-.9],fl:[1.5,-.1]},
 chop:{ln:.3,ba:[-.8,-.3],fa:[1.35,2.05],bl:[-.6,-.3],fl:[.6,.1]},
 bigBoot:{ln:-.5,ba:[.6,1.8],fa:[1,2.2],bl:[-.15,-.05],fl:[1.8,1.95]},
 bBody:{ln:.4,ba:[.9,2.7],fa:[1.2,2.3],bl:[1,-.9],fl:[1.5,-.1]},
 slide:{ln:-1.15,ba:[-.8,-.6],fa:[.9,1.7],bl:[1.25,1],fl:[1.57,1.6]},
 zBodyUp:{ln:.2,ba:[.9,2.8],fa:[1.6,2.6],bl:[1,-.9],fl:[1.5,-.1]},
 zLow:{ln:-.1,ba:[.9,2.8],fa:[1.2,2.9],bl:[1,-.9],fl:[1.2,.95]},
 midKick:{ln:-.45,ba:[-.8,-.3],fa:[1.1,2.5],bl:[-.12,-.05],fl:[1.45,1.35]},
 upElbow:{ln:0,ba:[.9,2.7],fa:[2.7,-.9],bl:[1,-.9],fl:[1.5,-.1]},
 thaiLow:{ln:.05,ba:[1,2.8],fa:[1.2,2.9],bl:[1,-.9],fl:[1.1,1]},
 bigHook:{ln:.35,ba:[-.6,-.2],fa:[1.6,2.35],bl:[-.7,-.4],fl:[.7,.1]},
 logKick:{ln:-.55,ba:[.3,.6],fa:[.5,.9],bl:[-.15,-.05],fl:[1.6,1.65]},
 bigSweep:{ln:.8,ba:[.3,.2],fa:[.7,.4],bl:[1.2,-1],fl:[1.5,1.52]},
 grabHand:{ln:.4,ba:[.6,1.2],fa:[1.6,1.3],bl:[-.7,-.35],fl:[.7,.1]},
 bShove:{ln:.85,ba:[.3,1.1],fa:[.8,2.2],bl:[-.9,-.8],fl:[.8,.2]},
 lowThrust:{ln:.6,ba:[.4,1.2],fa:[1.45,1.5],bl:[1,-.9],fl:[1.5,-.1]},
 uchimata:{ln:.2,ba:[1.2,2],fa:[1.4,2.2],bl:[1,-.9],fl:[.9,.6]},
 qElbow:{ln:.3,ba:[.6,2.9],fa:[1.5,-1.3],bl:[-.9,-.5],fl:[.5,-.1]},
 negativa:{ln:.9,ba:[.3,0],fa:[1,2.6],bl:[1.6,-1.2],fl:[1.3,1.4]},
 rasteira:{ln:.7,ba:[-.3,-.2],fa:[.6,.3],bl:[1.4,-1.2],fl:[1.57,1.57]},
 palm:{ln:.3,ba:[1.5,1.75],fa:[1.6,1.95],bl:[-.7,-.4],fl:[.7,.1]},
 pushKick:{ln:-.55,ba:[1,2.5],fa:[1.2,2.6],bl:[-.1,-.05],fl:[1.57,1.4]},
 lowPalm:{ln:.4,ba:[1.2,1.5],fa:[1.4,1.65],bl:[1,-.9],fl:[1.5,-.1]},
 nScoop:{ln:.75,ba:[-.35,.2],fa:[.9,1.6],bl:[1.1,-1],fl:[1.5,1.45]},
 iJab:{ln:.1,ba:[-.4,1.4],fa:[1.6,1.55],bl:[-.35,-.1],fl:[.5,.2]},
 fouette:{ln:-.6,ba:[-.3,.4],fa:[1.4,2.4],bl:[-.1,-.05],fl:[1.95,2.1]},
 iLowJab:{ln:.2,ba:[-.4,1.4],fa:[1.6,1.5],bl:[1,-.9],fl:[1.5,-.1]},
 iShin:{ln:-.3,ba:[.9,2.6],fa:[1.2,2.7],bl:[.9,-.9],fl:[1.4,1.45]},
 obiKick:{ln:-.25,ba:[.3,1.4],fa:[.4,2.7],bl:[-.2,-.1],fl:[1.3,1.25]},
 obiCp:{ln:.4,ba:[.3,.5],fa:[1.55,1.55],bl:[1,-.9],fl:[1.5,-.1]},
 obiReap:{ln:.6,ba:[.2,1],fa:[.8,2.5],bl:[1.2,-1],fl:[1.4,.9]},
 raviKick:{ln:-.3,ba:[.5,2.4],fa:[.9,2.5],bl:[-.1,-.05],fl:[2.6,2.7]},
 raviSweep:{ln:.7,ba:[.2,.1],fa:[.9,.3],bl:[1.2,-1],fl:[1.55,1.5]},
 eiraPush:{ln:.35,ba:[1.4,1.5],fa:[1.2,1],bl:[-.6,-.3],fl:[.6,.05]},
 eKnee:{ln:-.05,ba:[1.6,2.4],fa:[1.8,2.6],bl:[-.1,-.2],fl:[2.1,-.5]},
 eHook:{ln:.3,ba:[1.2,2.3],fa:[1.3,2.4],bl:[1,-.9],fl:[1.4,1.5]},
 eLow:{ln:.5,ba:[1.3,1.5],fa:[1.5,1.6],bl:[1,-.9],fl:[1.5,-.1]},
 dRapid:{ln:.3,ba:[1.4,1.45],fa:[1.2,2.2],bl:[-.8,-.3],fl:[.7,-.2]},
 dSide:{ln:-.6,ba:[.6,2.5],fa:[1.2,1.8],bl:[.3,-.6],fl:[1.5,1.45]},
 dPaw:{ln:.7,ba:[.5,.3],fa:[.9,.5],bl:[1.2,-1],fl:[1.5,-.2]},
 dSpinSweep:{ln:.6,ba:[-.2,-.4],fa:[.3,.1],bl:[1.6,-1.3],fl:[1.6,1.55]},
 lChop:{ln:.2,ba:[-.5,1.3],fa:[1.9,1.6],bl:[-.5,-.2],fl:[.55,.1]},
 flyKick:{ln:-.4,ba:[1.4,2.6],fa:[1.6,2.7],bl:[.6,-.8],fl:[1.6,1.6]},
 lElbow:{ln:.35,ba:[.9,2.7],fa:[1.6,-1.3],bl:[1,-.9],fl:[1.5,-.1]},
 lSweep:{ln:.6,ba:[.4,.2],fa:[.8,.6],bl:[1.1,-1],fl:[1.55,1.5]},
 clubThrust:{ln:.4,ba:[.4,1.2],fa:[1.57,1.57],bl:[-.8,-.5],fl:[.8,.1]},
 hKick:{ln:-.3,ba:[.8,1.6],fa:[.9,1.7],bl:[-.15,-.05],fl:[1.5,1.7]},
 hLow:{ln:.45,ba:[.6,1.5],fa:[1.5,1.5],bl:[1,-.9],fl:[1.5,-.1]},
 clubSweep:{ln:.6,ba:[.6,.4],fa:[1.2,1],bl:[1,-.9],fl:[1.5,-.1]},
 gJab:{ln:.3,ba:[-.3,1],fa:[1.6,1.6],bl:[-.7,-.4],fl:[.65,.1]},
 gKick:{ln:-.4,ba:[-.9,-.6],fa:[-.6,-.3],bl:[-.1,-.05],fl:[1.7,1.7]},
 gPalm:{ln:.9,ba:[-.6,-.4],fa:[.9,.6],bl:[1.2,-1],fl:[1.5,-.2]},
 gSweep:{ln:.7,ba:[-.7,-.5],fa:[.5,.3],bl:[1.4,-1.2],fl:[1.6,1.6]},
 bowHit:{ln:.25,ba:[-.4,.6],fa:[1.9,1.4],bl:[-.6,-.3],fl:[.6,.1]},
 tKick:{ln:-.5,ba:[-.6,.2],fa:[.9,2.2],bl:[-.1,-.05],fl:[1.65,1.5]},
 tBow:{ln:.1,ba:[1.3,-1.3],fa:[1.57,1.57],bl:[1,-.9],fl:[1.5,-.1]},
 tSweep:{ln:.5,ba:[.3,.6],fa:[.9,1.2],bl:[1.1,-1],fl:[1.5,1.45]},
 fanHit:{ln:.2,ba:[.6,2.4],fa:[1.9,1.3],bl:[-.5,-.2],fl:[.5,.05]},
 hKick2:{ln:-.55,ba:[-1.6,-1.8],fa:[1.4,2.4],bl:[-.1,-.05],fl:[1.85,1.85]},
 fanUp:{ln:-.05,ba:[.9,2.6],fa:[2.8,3.1],bl:[1,-.9],fl:[1.5,-.1]},
 hSweep:{ln:.5,ba:[-1.3,-1.6],fa:[1.3,1.8],bl:[1.3,-1.1],fl:[1.57,1.55]},
 chainFist:{ln:.4,ba:[-.6,-.2],fa:[1.57,1.6],bl:[-.75,-.45],fl:[.75,.1]},
 whipArm:{ln:.3,ba:[-.5,0],fa:[1.8,1.7],bl:[-.65,-.35],fl:[.65,.1]},
 cLowFist:{ln:.45,ba:[.4,1],fa:[1.5,1.6],bl:[1,-.9],fl:[1.5,-.1]},
 cSweep:{ln:.6,ba:[.3,.4],fa:[.9,.9],bl:[1.2,-1],fl:[1.55,1.5]},
 sandToss:{ln:.2,ba:[-.3,.2],fa:[1.7,2.3],bl:[-.55,-.25],fl:[.6,.1]},
 sKick:{ln:-.5,ba:[1.6,2],fa:[-1.2,-1.6],bl:[-.1,-.05],fl:[1.75,1.6]},
 sHand:{ln:.5,ba:[.4,.6],fa:[1.1,.4],bl:[1,-.9],fl:[1.5,-.1]},
 sSweep:{ln:.6,ba:[.2,-.2],fa:[.6,.2],bl:[1.3,-1.1],fl:[1.57,1.5]},
 ySlap:{ln:.35,ba:[-.4,.2],fa:[1.4,2.1],bl:[-.7,-.4],fl:[.7,.1]},
 yStompK:{ln:-.25,ba:[.6,1.4],fa:[.8,1.6],bl:[-.15,-.05],fl:[1.4,.9]},
 yLow:{ln:.5,ba:[.3,.8],fa:[1.3,1.9],bl:[1,-.9],fl:[1.5,-.1]},
 mChop:{ln:.2,ba:[.5,2],fa:[1.9,1.5],bl:[-.5,-.2],fl:[.55,.1]},
 mKick:{ln:-.55,ba:[.4,1.8],fa:[.8,2.2],bl:[-.15,-.05],fl:[1.7,1.75]},
 mLow:{ln:.4,ba:[.9,2.6],fa:[1.5,1.55],bl:[1,-.9],fl:[1.5,-.1]},
 mWave:{ln:.6,ba:[1.4,1],fa:[1.6,1.1],bl:[1.2,-1],fl:[1.55,1.5]},
 cardCut:{ln:.15,ba:[-.3,.3],fa:[1.4,2.1],bl:[-.45,-.2],fl:[.5,.1]},
 caneThrust:{ln:.35,ba:[-.5,0],fa:[1.57,1.57],bl:[-.75,-.45],fl:[.75,.1]},
 hatUp:{ln:-.05,ba:[.9,2.6],fa:[2.9,3.1],bl:[1,-.9],fl:[1.5,-.1]},
 caneSweep:{ln:.55,ba:[-.4,-.2],fa:[1.2,1],bl:[1,-.9],fl:[1.5,-.1]},
 /* SP poses for fighters 0-7 */
 kaiHip:{ln:.2,ba:[-.6,1.25],fa:[-.45,1.35],bl:[-.75,-.35],fl:[.75,.05]},
 kaiThrust:{ln:.38,ba:[1.3,1.42],fa:[1.75,1.8],bl:[-.95,-.6],fl:[.9,-.1]},
 kaiCircle:{ln:-.2,ba:[2.85,2.3],fa:[2.95,2.45],bl:[-.6,-.25],fl:[.6,.05]},
 kaiChamber:{ln:.05,ba:[-.7,1.3],fa:[1.35,1.6],bl:[-.6,-.25],fl:[.6,.05]},
 seiken:{ln:.45,ba:[1.6,1.6],fa:[-.6,1.3],bl:[-1.05,-.75],fl:[1,-.05]},
 uke1:{ln:-.1,ba:[.6,2.2],fa:[2.3,3.05],bl:[-.55,-.25],fl:[.3,.05]},
 uke2:{ln:.05,ba:[2.05,2.75],fa:[.85,1.9],bl:[-.55,-.25],fl:[.3,.05]},
 mDollyo:{ln:-.5,ba:[.45,1.7],fa:[.9,2.3],bl:[-.12,-.05],fl:[1.8,1.45]},
 mBack:{ln:.65,ba:[.6,2.2],fa:[.8,2.4],bl:[-1.65,-1.6],fl:[.12,0]},
 crane:{ln:-.05,ba:[-1.9,-2.35],fa:[1.9,2.35],bl:[-.08,-.03],fl:[1.65,-.15]},
 mSweep:{ln:1,ba:[.15,-.1],fa:[.55,.25],bl:[1.55,-1.3],fl:[1.57,1.57]},
 bullHorns:{ln:.65,ba:[2.25,1.35],fa:[2.4,1.55],bl:[-.75,-.4],fl:[.75,.1]},
 bullRush:{ln:1,ba:[1.05,1.95],fa:[1.25,2.2],bl:[-1.15,-1.2],fl:[1,.2]},
 luchaPose:{ln:-.1,ba:[-2.2,-3.1],fa:[2.2,3.1],bl:[-.5,-.2],fl:[.5,.05]},
 luchaGrab:{ln:.5,ba:[1.6,2.4],fa:[1.4,2.1],bl:[-.75,-.45],fl:[.7,0]},
 bomb:{ln:.2,ba:[2.6,2],fa:[2.7,2.1],bl:[1,-.8],fl:[1.4,-.1]},
 uppercut:{ln:-.35,ba:[.9,2.8],fa:[2.45,3.1],bl:[.25,-.5],fl:[.45,.1]},
 zJab:{ln:.32,ba:[.9,2.85],fa:[1.6,1.6],bl:[-.6,-.35],fl:[.6,.15]},
 zJab2:{ln:.48,ba:[1.62,1.6],fa:[.75,2.85],bl:[-.75,-.5],fl:[.7,.1]},
 zHook:{ln:.2,ba:[.9,2.8],fa:[1.5,2.45],bl:[-.55,-.3],fl:[.55,.1]},
 zSway:{ln:-.85,ba:[1.1,3],fa:[1.3,3.1],bl:[-.65,-.5],fl:[.5,.15]},
 flyKnee:{ln:-.25,ba:[2.5,3],fa:[2.2,1],bl:[-.4,-.6],fl:[2.3,-.3]},
 teepCh:{ln:-.1,ba:[1,2.8],fa:[1.2,2.9],bl:[-.2,-.1],fl:[1.95,-.2]},
 teep:{ln:-.45,ba:[-.9,-.5],fa:[1.3,2.9],bl:[-.1,-.05],fl:[1.75,1.75]},
 plum:{ln:.3,ba:[2.1,1.35],fa:[2.3,1.5],bl:[-.5,-.25],fl:[.5,0]},
 plumKnee:{ln:-.05,ba:[2.1,1.25],fa:[2.3,1.4],bl:[.05,-.25],fl:[2.05,-.6]},
 hlCharge:{ln:.85,ba:[1.3,2.45],fa:[1.5,2.65],bl:[-1,-1.1],fl:[.9,.2]},
 dHammer:{ln:-.2,ba:[2.9,2.7],fa:[3,2.8],bl:[-.45,-.2],fl:[.45,.05]},
 dSmash:{ln:.9,ba:[1.2,.2],fa:[1.3,.3],bl:[1.1,-1],fl:[1.5,-.1]},
 bagIn:{ln:-.35,ba:[1,2.3],fa:[1.2,2.1],bl:[-.45,-.2],fl:[.45,.1]},
 bagpipe:{ln:-.15,ba:[1.15,2.6],fa:[2.35,2.9],bl:[-.45,-.2],fl:[.45,.05]},
 bukhGrip:{ln:.7,ba:[1.4,2],fa:[1.6,2.2],bl:[-.9,-.6],fl:[.8,-.1]},
 hipToss:{ln:-.4,ba:[2.2,2.9],fa:[1,2.6],bl:[-.2,-.4],fl:[.9,.3]},
 falconArm:{ln:0,ba:[.4,.3],fa:[2.2,2.85],bl:[-.45,-.2],fl:[.45,.05]},
 wolfCrouch:{ln:.9,ba:[.8,.4],fa:[1.2,.8],bl:[1.2,-1.1],fl:[1.6,-.2]},
 wolfGuard:{ln:.35,ba:[1.9,2.3],fa:[2.1,2.5],bl:[-.75,-.4],fl:[.75,0]},
 wolfGuard2:{ln:.45,ba:[1.7,2.1],fa:[1.95,2.35],bl:[-.8,-.45],fl:[.8,0]},
 gingaA:{ln:.35,ba:[.6,2.9],fa:[1.6,2],bl:[-1,-.6],fl:[.5,-.1]},
 gingaB:{ln:.25,ba:[1.6,2],fa:[.6,2.9],bl:[-.45,-.15],fl:[1.05,.55]},
 armada:{ln:-.6,ba:[-.5,1],fa:[1.2,2.5],bl:[-.05,-.05],fl:[2.6,2.6]},
 samba1:{ln:-.1,ba:[2.6,3.1],fa:[1,2.6],bl:[-.1,-.4],fl:[.6,.1]},
 samba2:{ln:-.1,ba:[1,2.6],fa:[2.6,3.1],bl:[-.5,-.1],fl:[.2,-.5]},
 /* poses for fighters 16-23 */
 noaGather:{ln:-.2,ba:[-.7,-.3],fa:[-.45,.15],bl:[-.5,-.2],fl:[.6,.1]},
 noaPush:{ln:.35,ba:[1.2,1.9],fa:[1.75,1.35],bl:[-.85,-.4],fl:[.8,0]},
 noaWave1:{ln:-.1,ba:[2.4,3],fa:[.6,1.4],bl:[-.55,-.2],fl:[.5,.05]},
 noaWave2:{ln:.12,ba:[.6,1.4],fa:[2.4,3],bl:[-.5,-.2],fl:[.55,.05]},
 noaScoop:{ln:.75,ba:[-.35,.2],fa:[.9,2.1],bl:[-1,-1.2],fl:[1.3,-.2]},
 surf:{ln:.08,ba:[-1.35,-1.65],fa:[1.4,1.75],bl:[-.65,.25],fl:[.85,-.25]},
 chasse:{ln:-.8,ba:[1.6,2.7],fa:[2,2.85],bl:[-.35,.1],fl:[1.57,1.57]},
 coupBas:{ln:.05,ba:[.9,2.7],fa:[1.15,2.85],bl:[-.3,-.1],fl:[1,1.15]},
 revers:{ln:-.5,ba:[-.8,-.4],fa:[2.6,3],bl:[-.1,-.05],fl:[2.9,3]},
 hamUp:{ln:-.3,ba:[.6,2.2],fa:[3,2.55],bl:[-.5,-.2],fl:[.5,.1]},
 hamDown:{ln:.6,ba:[.6,2],fa:[1.25,.6],bl:[-.75,-.4],fl:[.85,0]},
 shoulder:{ln:1.05,ba:[.2,1.2],fa:[.7,2.45],bl:[-1.1,-1],fl:[1,.2]},
 oneLift:{ln:-.25,ba:[.4,1.2],fa:[3,3.1],bl:[-.55,-.2],fl:[.55,.1]},
 spear:{ln:.45,ba:[1.1,2.65],fa:[1.57,1.57],bl:[-.65,-.3],fl:[.65,.15]},
 hook1:{ln:.15,ba:[1.1,2.65],fa:[1.25,2.35],bl:[-.5,-.3],fl:[.55,.1]},
 lion:{ln:.2,ba:[2,2.4],fa:[2.1,2.25],bl:[1.2,-.8],fl:[1.6,-.2]},
 lion2:{ln:.5,ba:[1.2,.9],fa:[1.3,1],bl:[.8,-.6],fl:[1.4,.6]},
 snake:{ln:1.25,ba:[-.4,-.2],fa:[1.45,1.65],bl:[-1.3,-1.5],fl:[1.4,.3]},
 cat:{ln:-.5,ba:[1,2.6],fa:[1.4,2.4],bl:[.9,-1],fl:[1.3,-.3]},
 catPaw:{ln:.45,ba:[.8,2.4],fa:[1.7,1.35],bl:[-.6,-.3],fl:[.7,.1]},
 elephant:{ln:.6,ba:[.2,.1],fa:[.9,.3],bl:[-.7,-.3],fl:[.9,-.4]},
 peacock:{ln:-.4,ba:[-1.6,-1.85],fa:[1.6,1.85],bl:[-.1,-.05],fl:[2.5,2.2]},
 hug:{ln:.6,ba:[1.2,2.3],fa:[1.3,2.45],bl:[-.7,-.5],fl:[.8,-.1]},
 arch:{ln:-1,ba:[3,3.1],fa:[2.9,3.1],bl:[-.3,-.2],fl:[.5,.3]},
 breathIn:{ln:-.35,ba:[2.3,3],fa:[2.5,3.1],bl:[-.5,-.2],fl:[.5,.1]},
 breathOut:{ln:.35,ba:[1.4,2],fa:[1.7,1.9],bl:[-.65,-.3],fl:[.6,.15]},
 legHook:{ln:.45,ba:[-.3,.3],fa:[.3,1],bl:[-.6,-.3],fl:[1.1,-.5]},
 bridge:{ln:-1.35,ba:[2.6,2.9],fa:[2.7,3],bl:[.3,-.5],fl:[.6,-.3]},
 claw:{ln:.55,ba:[1.2,2.2],fa:[1.5,.85],bl:[-.8,-.5],fl:[.9,-.1]},
 tigerSweep:{ln:1,ba:[.3,.1],fa:[.9,2],bl:[1.5,-1.4],fl:[1.62,1.57]},
 silat:{ln:.1,ba:[1.9,3.2],fa:[1,2.4],bl:[-.8,-.1],fl:[.9,-.3]},
 tigerLeap:{ln:.3,ba:[2.6,2.3],fa:[2.7,2.4],bl:[1.1,-.6],fl:[1.5,.1]},
 tigerPounce:{ln:.8,ba:[1.5,1.1],fa:[1.6,1.2],bl:[-.4,-.4],fl:[1,.5]},
 lotus:{ln:-.6,ba:[-1.2,-1.6],fa:[.4,1],bl:[-.05,-.05],fl:[2.2,1.8]},
 scissor:{ln:-1.4,ba:[2.8,3],fa:[2.6,2.9],bl:[1.5,1.55],fl:[1.65,1.6]},
 scissor2:{ln:-1.2,ba:[3,3.1],fa:[3,3.1],bl:[1.3,1.2],fl:[1.9,1.9]},
 skyKick:{ln:-.3,ba:[.3,.1],fa:[.4,.2],bl:[-.15,-.05],fl:[3.05,3.1]},
 split:{ln:-.2,ba:[-1.7,-1.6],fa:[1.7,1.6],bl:[-1.4,-1.5],fl:[1.5,1.6]},
 charkh:{ln:-.1,ba:[-1.7,-1.9],fa:[1.9,2.4],bl:[-.3,-.1],fl:[.3,.05]},
 charkh2:{ln:-.1,ba:[-2.6,-3],fa:[2.6,3],bl:[-.3,-.1],fl:[.3,.05]},
 clubUp:{ln:-.3,ba:[2.9,3.1],fa:[3,3.1],bl:[-.5,-.2],fl:[.5,.1]},
 clubDown:{ln:.7,ba:[1.2,.6],fa:[1.3,.7],bl:[.9,-.9],fl:[1.4,-.1]},
 rockGuard:{ln:.05,ba:[1.3,3],fa:[1.5,3.1],bl:[-.75,-.25],fl:[.75,.1]}
};
const lerpP=(a,b,k)=>{const o={ln:a.ln+(b.ln-a.ln)*k};for(const j of['ba','fa','bl','fl'])o[j]=[a[j][0]+(b[j][0]-a[j][0])*k,a[j][1]+(b[j][1]-a[j][1])*k];return o};

/* ---------- drawing a fighter ---------- */
const DK={};
function dk(h){if(DK[h])return DK[h];const n=parseInt(h.slice(1),16),f=v=>Math.round(v*.72).toString(16).padStart(2,'0');return DK[h]='#'+f(n>>16)+f(n>>8&255)+f(n&255)}
const limb=(p,a,l,d)=>[p[0]+Math.sin(a)*l*d,p[1]+Math.cos(a)*l];
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
function drawF(ctx,x,y,c,dir,P,o){
 o=o||{};if(c.wpn&&(o.wsp||c.vide)&&!o.club)o=Object.assign({},o,{club:c.wpn});const C=c.col,res=k=>k==='skin'?C.skin:k,cl=k=>o.fl?'#ffffff':res(k),D=k=>o.fl?'#ffffff':dk(res(k));
 const kb=limb([0,0],P.bl[0],16,dir),fb=limb(kb,P.bl[1],16,dir),kf=limb([0,0],P.fl[0],16,dir),ff=limb(kf,P.fl[1],16,dir);
 const oy=-Math.max(fb[1],ff[1]),L=t=>[t[0],t[1]+oy],h0=[0,oy];
 const sn=Math.sin(P.ln)*dir,cs=Math.cos(P.ln);
 const nk=[h0[0]+sn*24,h0[1]-cs*24],sh=[h0[0]+sn*20.5,h0[1]-cs*20.5],hd=[nk[0]+sn*7,nk[1]-cs*7];
 const eb=limb(sh,P.ba[0],12,dir),hb=limb(eb,P.ba[1],11,dir),ef=limb(sh,P.fa[0],12,dir),hf=limb(ef,P.fa[1],11,dir);
 const parts=[],seg=(a,b,w,col)=>parts.push([0,a,b,w,col]),dot=(a,r,col)=>parts.push([1,a,r,col]),poly=(pts,col)=>parts.push([2,pts,col]);
 const armc=C.arm==='gi'?C.gi:'skin',fr=C.glove?4.6:3.3,ft=C.feet,th=C.thigh||C.pants,shn=C.shin||C.pants;
 const hp=(dx,dy)=>[hd[0]+dx*dir,hd[1]+dy],sw=Math.sin((o.t||0)*.15);
 const cape=c.cape||(o.cer&&c.robe);
 if(cape){const cp=c.cape?c.cape:c.robe;poly([[sh[0]-3*dir,sh[1]-2],[sh[0]+3*dir,sh[1]],[h0[0]-8*dir,h0[1]+16],[h0[0]-20*dir+sw*2*dir,h0[1]+10+sw]],D(cp))}
 if(c.quiver){const bk=(al,fw)=>[h0[0]+sn*al-cs*dir*fw,h0[1]-cs*al-sn*dir*fw];seg(bk(6,6),bk(24,9),5,D('#5a3a1a'));for(let k=0;k<3;k++)seg(bk(23,8+k*1.6),bk(30,9+k*2),1.2,D('#e9e4da'))}
 if(c.six){for(const[a0,a1]of[[-2.4,-2.9],[-1.5,-2.1],[2.5,2.9],[1.7,2.3]]){const e=limb(sh,a0+sw*.08,11,dir),h=limb(e,a1,10,dir);seg(sh,e,4,D('skin'));seg(e,h,3.6,D('skin'));dot(h,2.8,D(C.armband||C.fist))}}
 seg(sh,eb,5,D(armc));seg(eb,hb,4.5,D('skin'));
 if(C.armband)seg(mix(sh,eb,.45),mix(sh,eb,.6),6.6,D(C.armband));
 if(C.band)seg(limb(eb,P.ba[1],6,dir),limb(eb,P.ba[1],8,dir),5.5,D(C.band));dot(hb,fr,D(C.fist));if(c.buckler)dot(hb,7,D('#8a94a8'));
 seg(h0,L(kb),7,D(th));seg(L(kb),L(fb),6,D(shn));seg(L(fb),[L(fb)[0]+4*dir,L(fb)[1]],4,D(ft));
 if(c.hair==='pony')seg(hp(-5,-4),hp(-12,4+sw*2),4,cl(C.hair));
 if(c.hair==='long'){seg(hp(-5,-5),hp(-9,12+sw*1.5),6,cl(C.hair));seg(hp(-2,-7),hp(-6,10+sw),4,cl(C.hair))}
 if(c.hair==='twin'){seg(hp(-5,-6),hp(-13,3+sw*2),3.4,cl(C.hair));seg(hp(-3,-7),hp(-9,8+sw*1.5),3.4,cl(C.hair))}
 if(c.mongkol)seg(hp(-6,-3),hp(-12,2+sw*2),1.8,cl('#d62828'));
 seg(h0,nk,12,cl(C.gi));
 if(c.crack){const q=k=>mix(h0,nk,k);seg([q(.12)[0]+3*dir,q(.12)[1]],[q(.5)[0]-2*dir,q(.5)[1]],1.4,cl(c.crack));seg([q(.5)[0]-2*dir,q(.5)[1]],[q(.88)[0]+2*dir,q(.88)[1]],1.4,cl(c.crack))}
 if(c.zodog){const pt=(al,fw)=>[h0[0]+sn*al+cs*dir*fw,h0[1]-cs*al+sn*dir*fw];seg(pt(7,3.6),pt(23,3),4.6,cl('skin'))}
 if(C.gi2){seg([h0[0]+sn*13+2*dir,h0[1]-cs*13],[nk[0]+1*dir,nk[1]+1],1.8,cl(C.gi2))}
 seg([h0[0]+sn*1,h0[1]-cs*1],[h0[0]+sn*3.5,h0[1]-cs*3.5],12.4,cl(C.belt));
 if(c.cordao){seg([h0[0]+2*dir,h0[1]-1],[h0[0]+5*dir,h0[1]+9],2,cl(c.cordao));dot([h0[0]+5*dir,h0[1]+10],1.6,cl(C.belt))}
 if(c.n==='KAI'||c.n==='MEI'||c.tail)seg([h0[0]-1*dir,h0[1]-2],[h0[0]-6*dir,h0[1]+6],2,cl(C.belt));
 seg(h0,L(kf),7,cl(th));seg(L(kf),L(ff),6,cl(shn));seg(L(ff),[L(ff)[0]+4*dir,L(ff)[1]],4,cl(ft));
 if(c.kilt){const w0=[h0[0]-7*dir,h0[1]-3],w1=[h0[0]+7*dir,h0[1]-3],k0=mix(h0,L(kb),.8),k1=mix(h0,L(kf),.8);poly([w0,w1,[k1[0]+4*dir,k1[1]],[k0[0]-4*dir,k0[1]]],cl(C.kilt||'#2e6b3a'));parts.push([3,w0,w1,k1,k0]);dot([h0[0]+2*dir,h0[1]+4],2.6,cl('#f4f1e8'))}
 if(c.hair==='bun')dot(hp(-6,-6),3.6,cl(C.hair));
 if(c.hair==='locs'){seg(hp(-4,-6),hp(-11,5+sw*1.5),2.6,cl(C.hair));seg(hp(-6,-2),hp(-11,9+sw),2.4,cl(C.hair));seg(hp(-1,-7),hp(-7,7+sw*2),2.4,cl(C.hair))}
 dot(hd,7,cl(c.hair==='mask'?C.hair:'skin'));if(o.hdo){o.hdo.x=x+hd[0]*c.sc;o.hdo.y=y+hd[1]*c.sc}
 if(c.hair==='spiky')poly([hp(7,-3),hp(6,-7),hp(3,-12),hp(0,-8),hp(-4,-12),hp(-5,-7),hp(-11,-8),hp(-7,-2),hp(-8,3),hp(-3,1),hp(-1,-3),hp(4,-4)],cl(C.hair));
 if(c.hair==='pony'||c.hair==='bun'||c.hair==='short'||c.hair==='locs'||c.hair==='long'||c.hair==='twin')poly([hp(7,-2),hp(5,-7),hp(0,-8.5),hp(-6,-6),hp(-8,0),hp(-6,4),hp(-3,1),hp(-1,-4),hp(5,-4)],cl(C.hair));
 if(C.hb||c.hb){const hb=C.hb||c.hb;seg(hp(7,-4.5),hp(-7,-4.5),2.2,cl(hb));seg(hp(-7,-4),hp(-12,-1+sw*1.5),1.6,cl(hb))}
 if((c.malgai&&o.cer)||c.hat){poly([hp(8,-4),hp(-8,-4),hp(-5,-9),hp(0,-17),hp(5,-9)],cl(c.hatc||'#1d4fb0'));seg(hp(-8,-4),hp(8,-4),2.4,cl('#ffd23f'));dot(hp(0,-17),2,cl('#c1121f'))}
 if(c.helm&&!(o.vst>=1)){poly([hp(8,-2),hp(7,-8),hp(0,-10.5),hp(-7,-7),hp(-8.5,2),hp(-4,7),hp(5,7)],cl('#8a94a8'));seg(hp(2,-2),hp(8,-2),1.4,cl('#5fd3ff'));seg(hp(0,-10.5),hp(-6,-14-sw),2,cl('#5fd3ff'))}
 if(c.helm&&o.vst>=1)poly([hp(6,-3),hp(2,-15-sw*2),hp(-1,-8),hp(-4,-13+sw),hp(-6,-3)],cl('#5fd3ff'));
 if(c.masks){const mc=['#d62828','#ffd23f','#3a86ff'][o.msk|0];poly([hp(9.5,-9),hp(-5,-10.5),hp(-6,6),hp(1,11),hp(9.5,7)],cl(mc));seg(hp(-5,-10.5),hp(-9,-15),2.4,cl('#3a8a3a'));dot(hp(4,-3),1.8,cl('#1a1a1a'));dot(hp(8.5,-3),1.4,cl('#1a1a1a'));
  if((o.msk|0)===0){seg(hp(2,-6),hp(6,-5),1.2,cl('#1a1a1a'));seg(hp(3,5),hp(9,5),1.4,cl('#1a1a1a'))}else if(o.msk===1){seg(hp(2,3),hp(5,6),1.4,cl('#1a1a1a'));seg(hp(5,6),hp(9,3),1.4,cl('#1a1a1a'))}else{seg(hp(3,6),hp(9,5),1.4,cl('#1a1a1a'));dot(hp(5,1),1.3,cl('#bfe6ff'))}}
 if(c.icecrown){for(const[a,b,h]of[[-7,-3,9],[-3,1,13],[1,5,10],[5,8,7]])poly([hp(a,-6),hp((a+b)/2,-6-h),hp(b,-6)],cl('#e8f8ff'));for(const[a,b]of[[1,4],[4,7]])poly([hp(a,5),hp((a+b)/2,11),hp(b,5)],cl('#bfe6ff'));
  for(const k of[0,1])poly([[sh[0]-6+k*3,sh[1]-1],[sh[0]-3+k*3,sh[1]-10-k*3],[sh[0]+k*3,sh[1]-1]],cl('#e8f8ff'))}
 if(c.bolth){const zz=sd=>{const p=[hp(sd*4,-6),hp(sd*7,-11),hp(sd*4,-12),hp(sd*8,-19)];for(let k=0;k<3;k++)seg(p[k],p[k+1],2,cl('#ffe14a'))};zz(1);zz(-1);
  ctx.fillStyle=o.fl?'#ffffff':'rgba(120,130,170,.85)';for(const[a,b,r]of[[-6,-4,5],[-2,-6,5],[-9,1,4]]){ctx.beginPath();ctx.arc(sh[0]+a*dir,sh[1]+b,r,0,7);ctx.fill()}}
 if(c.gearhead){ctx.fillStyle=cl('#8a6414');for(let k=0;k<8;k++){const q=k*Math.PI/4,cx=hd[0]+Math.cos(q)*7.6,cy=hd[1]+Math.sin(q)*7.6;ctx.fillRect(cx-1.6,cy-1.6,3.2,3.2)}dot(hd,7,cl('#c9a227'));dot([hd[0]+3.2*dir,hd[1]-1],3.4,cl('#3a2a1a'));dot([hd[0]+3.2*dir,hd[1]-1],2.2,cl('#ffd23f'));
  seg(hp(-3,-6),hp(-4,-12),2.6,cl('#5a3a1a'));if(!o.fl){ctx.fillStyle='rgba(230,230,230,.5)';ctx.beginPath();ctx.arc(hd[0]-5*dir+Math.sin((o.t||0)*.1)*1.5,hd[1]-15,2.4,0,7);ctx.fill()}}
 if(c.clock){const q=mix(h0,nk,.62);dot(q,5,cl('#f4e8c8'));seg(q,[q[0],q[1]-4],1,cl('#3a2a1a'));seg(q,[q[0]+3*dir,q[1]+1],1,cl('#3a2a1a'))}
 if(c.beard)poly([hp(6,1),hp(7,5),hp(3,9),hp(-3,8),hp(-4,3),hp(1,3)],cl(C.hair));
 seg(sh,ef,5,cl(armc));seg(ef,hf,4.5,cl('skin'));
 if(c.vide&&!(o.vst>=2)){dot(sh,6.2,cl('#8a94a8'));dot(h0,5,cl('#6a7488'))}
 if(C.armband)seg(mix(sh,ef,.45),mix(sh,ef,.6),6.6,cl(C.armband));
 if(C.band)seg(limb(ef,P.fa[1],6,dir),limb(ef,P.fa[1],8,dir),5.5,cl(C.band));dot(hf,fr,cl(C.fist));
 if(c.fan){const a=Math.atan2(hf[1]-ef[1],hf[0]-ef[0]);ctx.fillStyle=cl('#2a1a2e');ctx.beginPath();ctx.moveTo(hf[0],hf[1]);ctx.arc(hf[0],hf[1],13,a-.85,a+.85);ctx.closePath();ctx.fill();ctx.fillStyle=cl('#d23c6e');ctx.beginPath();ctx.moveTo(hf[0],hf[1]);ctx.arc(hf[0],hf[1],11.5,a-.75,a+.75);ctx.closePath();ctx.fill();ctx.fillStyle=cl('#f4f1e8');ctx.beginPath();ctx.arc(hf[0],hf[1],11.5,a-.75,a+.75);ctx.arc(hf[0],hf[1],8,a+.75,a-.75,true);ctx.closePath();ctx.fill()}
 if(o.club){const cb=(e,h)=>{const dx=h[0]-e[0],dy=h[1]-e[1],l=Math.hypot(dx,dy)||1;seg([h[0]-dx/l*3,h[1]-dy/l*3],[h[0]+dx/l*15,h[1]+dy/l*15],5.5,cl('#7a4a22'));dot([h[0]+dx/l*15,h[1]+dy/l*15],4,cl('#5a3416'))};if(o.club===1||o.club===true||o.club==='club'){cb(eb,hb);cb(ef,hf)}else{const dx=hf[0]-ef[0],dy=hf[1]-ef[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy,py=ux,H=hf,at=(u,v)=>[H[0]+ux*u+px*v,H[1]+uy*u+py*v];
  if(o.club==='cane'){seg(at(-6,0),at(28,0),2.6,cl('#1d1d24'));dot(at(28,0),1.8,cl('#f0f0f0'));dot(at(-6,0),2.2,cl('#c9a227'))}
  else if(o.club==='fan'){poly([H,at(14,9),at(17,0),at(14,-9)],cl('#bfe6ff'));seg(H,at(16,0),1,cl('#4a7aa8'))}
  else if(o.club==='bow'){seg(at(0,15),at(5,0),2.4,cl('#6b3f1d'));seg(at(5,0),at(0,-15),2.4,cl('#6b3f1d'));seg(at(0,15),at(0,-15),.8,cl('#eeeeee'))}
  else if(o.club==='sword'){seg(at(-7,0),at(2,0),3,cl('#3a2a20'));seg(at(2,-6),at(2,6),2.4,cl('#5a4a40'));poly([at(3,-3.4),at(46,-1.4),at(53,0),at(46,1.4),at(3,3.4)],cl('#1a1418'));seg(at(6,0),at(44,0),1.2,cl(c.crack||'#ff7a1a'))}
  else if(o.club==='hammer'){seg(at(-8,0),at(22,0),2.6,cl('#5a4030'));poly([at(17,-9),at(30,-9),at(30,9),at(17,9)],cl('#8a8a96'));seg(at(17,0),at(30,0),2,cl('#ffd23f'))}
  else if(o.club==='rapier'){seg(at(-4,0),at(2,0),2.4,cl('#c9a227'));seg(at(2,-5),at(2,5),1.6,cl('#c9a227'));seg(at(2,0),at(40,0),1.1,cl('#e8eef8'))}
  else if(o.club==='spear'){seg(at(-14,0),at(30,0),2.4,cl('#9fc8e8'));poly([at(28,-3.6),at(48,0),at(28,3.6)],cl('#e8f8ff'))}
  else if(o.club==='naginata'){seg(at(-16,0),at(30,0),2.2,cl('#5a3a1a'));poly([at(28,-2.4),at(44,-6),at(50,-11),at(46,-2),at(28,2.4)],cl('#dfe6f0'));seg(at(27,-2.6),at(27,2.6),2.4,cl('#ffd23f'))}
  else if(o.club==='blade'){seg(at(-4,0),at(3,0),2.6,cl('#8a5a1a'));poly([at(3,-2.6),at(30,-4),at(36,-1),at(3,2.6)],cl('#ffd23f'))}
  else if(o.club==='shieldR'){dot(at(3,0),9,cl('#c9a227'));dot(at(3,0),5.5,cl('#c0392b'));dot(at(3,0),2,cl('#ffd23f'))}
  else if(o.club==='kris'||o.club==='saber'){const two=(A)=>{if(o.club==='kris'){seg(A(-3,0),A(3,0),2.6,cl('#5a3a1a'));const zz=[A(3,0),A(8,-2),A(13,1.5),A(18,-1.5),A(23,1),A(28,0)];for(let k=0;k<zz.length-1;k++)seg(zz[k],zz[k+1],1.8,cl('#c0c8d0'))}else{seg(A(-3,0),A(3,0),2.6,cl('#5a3a1a'));poly([A(3,-2),A(16,-5),A(28,-1),A(30,3),A(16,0),A(3,2)],cl('#e8d6a0'))}};two(at);
   const bx=hb[0]-eb[0],by=hb[1]-eb[1],bl=Math.hypot(bx,by)||1,bu=bx/bl,bv=by/bl;two((u,v)=>[hb[0]+bu*u-bv*v,hb[1]+bv*u+bu*v])}
  else if(o.club==='card'){poly([at(0,3),at(9,3),at(9,-3),at(0,-3)],cl('#ffffff'));dot(at(5,0),1.3,cl('#e0245e'))}}}
 ctx.save();ctx.translate(x,y);if(o.rot){ctx.translate(0,-(o.rc||0));ctx.rotate(o.rot);ctx.translate(0,o.rc||0)}ctx.scale(c.sc,c.sc);ctx.lineCap='round';ctx.lineJoin='round';
 for(let pass=0;pass<2;pass++)for(const p of parts){
  if(p[0]===3){if(pass){ctx.save();ctx.beginPath();ctx.moveTo(p[1][0],p[1][1]);ctx.lineTo(p[2][0],p[2][1]);ctx.lineTo(p[3][0]+4*dir,p[3][1]);ctx.lineTo(p[4][0]-4*dir,p[4][1]);ctx.closePath();ctx.clip();ctx.fillStyle=o.fl?'#fff':'rgba(179,32,42,.85)';for(let k=-14;k<14;k+=5){ctx.fillRect(k,p[1][1]-2,1.6,24)}ctx.fillRect(-14,p[1][1]+4,28,1.6);ctx.fillRect(-14,p[1][1]+10,28,1.6);ctx.restore()}continue}
  const col=pass?p[p.length-1]:'#120a18';
  if(p[0]===0){ctx.strokeStyle=col;ctx.lineWidth=p[3]+(pass?0:2.6);ctx.beginPath();ctx.moveTo(p[1][0],p[1][1]);ctx.lineTo(p[2][0],p[2][1]);ctx.stroke()}
  else if(p[0]===1){ctx.fillStyle=col;ctx.beginPath();ctx.arc(p[1][0],p[1][1],p[2]+(pass?0:1.3),0,7);ctx.fill()}
  else{ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=pass?0.01:2.6;ctx.beginPath();p[1].forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();if(!pass)ctx.stroke();ctx.fill()}
 }
 if(c.hair==='mask'){ctx.fillStyle='#fff';ctx.fillRect(hd[0]+1.5*dir-(dir<0?3.5:0),hd[1]-3,3.5,2.6);ctx.strokeStyle=cl(C.belt);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(hp(5,-5)[0],hp(5,-5)[1]);ctx.quadraticCurveTo(hp(0,-10)[0],hp(0,-10)[1],hp(-6,-4)[0],hp(-6,-4)[1]);ctx.stroke()}
 if(c.mongkol){const a=hp(6,-4.4),b=hp(-6.4,-4.4);ctx.lineCap='round';ctx.strokeStyle=cl('#f4f1e8');ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.strokeStyle=cl('#d62828');ctx.lineWidth=1;ctx.stroke()}
 ctx.fillStyle=c.eye&&!o.fl?c.eye:'#120a18';ctx.fillRect(hd[0]+3.2*dir-(dir<0?1.6:0),hd[1]-2.2,1.6,2.2);
 if(c.hair==='bun'){ctx.fillStyle=cl('#e0b040');ctx.fillRect(hd[0]+(dir>0?-7:4),hd[1]-4.5,3,1.5)}
 if(c.robe&&o.cer){ctx.fillStyle=cl('#e0b040');for(let k=0;k<3;k++)ctx.fillRect(h0[0]-(10+k*4)*dir-1,h0[1]+6+k*2,2,2)}
 ctx.restore();
}

/* ---------- stages ---------- */
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const BG=[];
function paint(i){
 const c=document.createElement('canvas');c.width=SW;c.height=H;const x=c.getContext('2d'),R=rng(i*977+13);x.translate(SX,0);const RX=()=>R()*SW-SX;
 const lg=(y0,y1,cs)=>{const q=x.createLinearGradient(0,y0,0,y1);cs.forEach((s,k)=>q.addColorStop(k/(cs.length-1),s));return q};
 const rect=(col,a,b,w,h)=>{x.fillStyle=col;if(a===0&&w===W){a=-SX;w=SW}x.fillRect(a,b,w,h)},circ=(col,a,b,r)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 const poly=(col,pts)=>{x.fillStyle=col;x.beginPath();pts.forEach((p,k)=>{const px=p[0]===0?-SX:p[0]===W?W+SX:p[0];k?x.lineTo(px,p[1]):x.moveTo(px,p[1])});x.fill()};
 const floor=(a,b,line)=>{let k=0;for(let y=FL,h=3;y<H;y+=h,h+=1.3,k++)rect(k%2?a:b,0,y,W,h+1);x.strokeStyle=line;x.lineWidth=1;for(let k=-16;k<=16;k++){x.beginPath();x.moveTo(240+k*22,FL);x.lineTo(240+k*48,H);x.stroke()}};
 if(i===0){
  x.fillStyle=lg(0,160,['#251a4a','#6e3466','#e0664a','#ffc46b']);x.fillRect(-SX,0,SW,160);
  circ('#ffe7a8',340,132,26);circ('rgba(255,231,168,.25)',340,132,40);
  for(let k=0;k<7;k++)rect('rgba(255,214,180,.3)',RX(),16+R()*90,40+R()*90,3);
  for(let k=-SX;k<W+SX;k+=10){const h=5+R()*16;rect('#3a2752',k,150-h,10,h)}
  poly('#3a2752',[[150,150],[160,118],[166,118],[176,150]]);poly('#3a2752',[[146,124],[180,124],[163,112]]);poly('#3a2752',[[150,136],[176,136],[163,126]]);
  rect('#1d2b5a',0,150,W,54);
  for(let y=151;y<FL;y+=3)rect('rgba(255,200,120,'+(.55-(y-150)/110).toFixed(2)+')',320+R()*10,y,14+R()*30,1);
  rect('#170f28',40,46,8,104);rect('#170f28',8,46,116,6);poly('#170f28',[[40,46],[48,46],[44,30]]);rect('#170f28',104,52,1,44);rect('#170f28',99,96,11,7);
  poly('#2a1830',[[332,152],[480,152],[480,200],[352,200]]);rect('#3b2140',384,118,96,34);rect('#3b2140',424,90,56,28);
  for(let k=0;k<7;k++)rect('#ffcf6b',392+k*12,128,6,5);for(let k=0;k<4;k++)rect('#ffcf6b',432+k*12,100,6,5);rect('#d94f4f',446,74,10,16);
  floor('#7a5236','#6a4530','rgba(40,22,12,.45)');rect('#3a2416',0,FL-2,W,4);
  for(const bx of[70,410]){rect('#2b1a10',bx-7,FL-10,14,12);rect('#4a3020',bx-9,FL-13,18,4)}
 }else if(i===1){
  x.fillStyle=lg(0,170,['#05071a','#141244','#3b2350']);x.fillRect(-SX,0,SW,170);
  for(let k=0;k<50;k++)rect('rgba(255,255,255,'+(.3+R()*.6).toFixed(2)+')',RX(),R()*90,1,1);
  for(let k=-10-SX;k<W+SX;){const w=30+R()*40,h=60+R()*80;rect('#100d26',k,170-h,w,h);for(let a=k+4;a<k+w-5;a+=7)for(let b=178-h;b<160;b+=9)if(R()<.45)rect(R()<.8?'#ffd27a':'#6be3ff',a,b,3,4);k+=w+2}
  rect('#ff3fa4',60,70,48,12);rect('rgba(255,63,164,.25)',54,64,60,24);rect('#38e8ff',330,58,12,46);rect('rgba(56,232,255,.25)',324,52,24,58);
  for(let s=-1;s<5;s++){const sx=10+s*122;rect('#2a1a2e',sx,150,100,54);for(let k=0;k<10;k++)poly(k%2?'#f2f0e6':'#d7263d',[[sx+k*10,140],[sx+k*10+10,140],[sx+k*10+10,156],[sx+k*10+5,160],[sx+k*10,156]]);rect('#ffb347',sx+8,170,84,4);for(let k=0;k<5;k++)circ(['#ff7b54','#ffd23f','#7bd389','#f25f5c','#9b5de5'][k],sx+18+k*16,166,4)}
  floor('#3c3656','#353050','rgba(15,12,30,.5)');rect('#211c38',0,FL-2,W,3);
 }else if(i===2){
  x.fillStyle=lg(0,200,['#0b0612','#1d0f24','#2a1430']);x.fillRect(-SX,0,SW,200);
  for(let r=0;r<5;r++)rect(r%2?'#1a0d20':'#22112a',0,60+r*28,W,28);
  for(let k=-1;k<7;k++){const bx=20+k*80;rect(['#1fae63','#ffd23f','#e63946'][(k+3)%3],bx,10,44,30);rect('#0b0612',bx+4,14,36,4)}
  rect('#3d2a1a',0,186,W,18);rect('#1fae63',0,184,W,3);
  floor('#d9c9a3','#cdbc93','rgba(120,90,60,.25)');rect('#1fae63',0,FL-1,W,3);
  x.fillStyle='rgba(31,174,99,.5)';x.beginPath();x.ellipse(240,238,130,20,0,0,7);x.fill();x.fillStyle='#d9c9a3';x.beginPath();x.ellipse(240,238,122,17,0,0,7);x.fill();
 }else if(i===3){
  x.fillStyle=lg(0,170,['#4a2d6b','#d0607a','#ffb36b','#ffe0a0']);x.fillRect(-SX,0,SW,170);
  circ('rgba(255,240,200,.35)',110,138,48);circ('#fff1c4',110,138,32);
  poly('#d9895a',[[0,150],[90,128],[200,148],[300,124],[420,146],[480,138],[480,180],[0,180]]);
  poly('#c4704a',[[0,170],[120,150],[240,168],[380,148],[480,166],[480,204],[0,204]]);
  for(const ax of[250,320,390]){rect('#9a5636',ax,96,14,90);rect('#b4663f',ax+2,96,10,90)}
  rect('#9a5636',244,84,174,14);x.fillStyle='#c4704a';for(const ax of[264,334]){x.beginPath();x.arc(ax+28,128,28,Math.PI,0);x.fill();x.fillRect(ax,128,56,58)}
  for(const ax of[264,334]){x.fillStyle=lg(100,186,['#ffd28f','#e0a070']);x.beginPath();x.arc(ax+28,128,26,Math.PI,0);x.fill();x.fillRect(ax+2,128,52,58)}
  for(let k=0;k<11;k++)poly(k%2?'#0f7c80':'#e0b040',[[248+k*15.5,98],[255+k*15.5,92],[262+k*15.5,98],[255+k*15.5,104]]);
  const palm=(px,py)=>{rect('#4a2b1a',px,py,4,60);for(let a=0;a<5;a++){x.strokeStyle='#2f5a2a';x.lineWidth=4;x.beginPath();x.moveTo(px+2,py);x.quadraticCurveTo(px+2+Math.cos(a*1.3)*16,py-10,px+2+Math.cos(a*1.3)*26,py+8);x.stroke()}};
  palm(40,130);palm(180,140);
  floor('#e3b577','#d9a96a','rgba(150,100,50,.35)');rect('#b47a43',0,FL-2,W,3);
 }else if(i===4){
  x.fillStyle=lg(0,160,['#4fb8e0','#a8e3f0','#fff1c4']);x.fillRect(-SX,0,SW,160);
  for(let k=0;k<5;k++)rect('rgba(255,255,255,.6)',RX(),14+R()*50,50+R()*60,5);
  for(const[cx,h,cc]of[[60,70,'#d9a441'],[100,94,'#e8b84f'],[140,70,'#d9a441']]){poly(cc,[[cx-16,150],[cx+16,150],[cx+8,150-h*.55],[cx+3,150-h*.85],[cx,150-h],[cx-3,150-h*.85],[cx-8,150-h*.55]]);for(let k=1;k<5;k++)rect('rgba(120,70,20,.5)',cx-14+k*2,150-h*k*.16,28-k*4,1.5)}
  for(let k=0;k<14;k++)circ(['#2f7d3a','#3a8f45','#276b31'][k%3],170+k*10+R()*6,148-R()*10,10+R()*6);
  for(let k=0;k<3;k++){const hx=300+k*62;rect('#8b5a2b',hx,112,52,32);rect('#6b4220',hx,112,52,3);for(let s=0;s<4;s++)rect('#4a2e15',hx+4+s*15,144,3,20);poly('#c0392b',[[hx-6,114],[hx+26,86],[hx+58,114]]);poly('#e2672a',[[hx+2,112],[hx+26,92],[hx+50,112]]);rect('#e8c060',hx+24,80,3,10);rect('#3a2414',hx+20,124,12,20)}
  rect('#2f8f83',0,150,W,54);for(let y=152;y<FL;y+=4)rect('rgba(200,255,240,.25)',RX(),y,20+R()*40,1);
  for(let k=-72;k<W+SX;k+=36)rect('#e8d9a8',k,FL-4,36,2);
  floor('#9a6a3e','#8a5c34','rgba(60,35,15,.35)');rect('#5a3a1e',0,FL-2,W,3);
 }else if(i===5){
  x.fillStyle=lg(0,170,['#5d6c7c','#a1aebb','#d5dde1']);x.fillRect(-SX,0,SW,170);
  poly('#5e7f62',[[0,140],[80,112],[170,130],[260,104],[360,126],[480,108],[480,180],[0,180]]);
  const cx=310;rect('#6b6f73',cx,70,110,48);for(let k=0;k<11;k++)rect('#6b6f73',cx+k*10,64,6,6);
  for(const tx of[cx-14,cx+106]){rect('#5d6165',tx,52,22,66);for(let k=0;k<4;k++)rect('#5d6165',tx+k*6,46,4,6)}
  rect('#5d6165',cx+44,36,22,40);for(let k=0;k<4;k++)rect('#5d6165',cx+44+k*6,30,4,6);rect('#333',cx+52,10,1,22);
  for(let k=0;k<6;k++)rect('#2a2c30',cx+8+k*17,84,5,9);rect('#2a2c30',cx+48,54,6,10);
  poly('#45694a',[[0,170],[100,146],[220,164],[330,140],[480,160],[480,204],[0,204]]);
  for(let k=0;k<90;k++)rect(R()<.5?'#8e5ea2':'#a874b8',RX(),150+R()*52,2,2);
  rect('#566a7a',0,186,W,18);for(let y=188;y<FL;y+=4)rect('rgba(220,235,245,.25)',RX(),y,30,1);
  floor('#86877f','#7a7b74','rgba(40,40,40,.35)');rect('#55564f',0,FL-2,W,3);
 }else if(i===6){
  x.fillStyle=lg(0,170,['#2f6fc9','#7fb8ec','#e4f2fa']);x.fillRect(-SX,0,SW,170);
  poly('#8d9cc0',[[0,122],[50,96],[110,112],[190,82],[270,106],[350,88],[430,108],[480,98],[480,150],[0,150]]);
  poly('#b9c4dc',[[150,96],[190,82],[214,94]]);poly('#b9c4dc',[[326,98],[350,88],[372,98]]);
  poly('#86b553',[[0,140],[120,128],[240,138],[360,124],[480,134],[480,204],[0,204]]);
  poly('#73a246',[[0,160],[140,150],[300,162],[420,150],[480,156],[480,204],[0,204]]);
  const ger=(gx,gy,k)=>{rect('#f4f1e8',gx-14*k,gy-12*k,28*k,12*k);poly('#f4f1e8',[[gx-17*k,gy-12*k],[gx,gy-22*k],[gx+17*k,gy-12*k]]);rect('#9aa7b5',gx-14*k,gy-8*k,28*k,1.5*k);rect('#d9a020',gx-3*k,gy-9*k,6*k,9*k);rect('#c1121f',gx-1*k,gy-23*k,2*k,2*k)};
  for(const[gx,gy,k]of[[-50,150,.9],[90,147,.6],[118,148,.55],[310,152,1],[352,150,.8],[530,152,.9]])ger(gx,gy,k);
  const horse=(hx,hy,d)=>{rect('#3b2616',hx-7,hy-9,14,6);rect('#3b2616',hx-6,hy-3,2,5);rect('#3b2616',hx+4,hy-3,2,5);poly('#3b2616',[[hx+6*d,hy-9],[hx+11*d,hy-15],[hx+14*d,hy-13],[hx+9*d,hy-7]]);rect('#3b2616',hx-8*d-(d<0?0:2),hy-9,2,6)};
  horse(190,156,1);horse(208,158,-1);horse(450,160,1);horse(-30,158,1);
  for(let k=0;k<60;k++)rect(R()<.5?'#5f8f38':'#9ccb62',RX(),150+R()*52,2,1);
  for(let k=0;k<12;k++)rect(['#ffd23f','#f4f1e8','#c79bd8'][k%3],RX(),168+R()*34,2,2);
  floor('#9bbf5a','#8fb350','rgba(60,90,30,.3)');rect('#6a8f3a',0,FL-2,W,3);
 }else if(i===16){
  x.fillStyle=lg(0,160,['#3d2c6b','#c95b7a','#ff9a5a','#ffd38a']);x.fillRect(-SX,0,SW,160);
  circ('rgba(255,220,150,.35)',250,138,44);circ('#ffe3a0',250,138,28);
  poly('#4a3a6a',[[0,150],[60,120],[110,138],[0,150]]);poly('#3a2e58',[[380,150],[430,104],[480,128],[480,150]]);
  rect('#2a6f9a',0,148,W,40);for(let y=150;y<186;y+=4)rect('rgba(255,210,150,'+(.5-(y-150)/80).toFixed(2)+')',200+R()*40,y,30+R()*50,1);
  for(let k=0;k<6;k++)rect('rgba(255,255,255,.55)',RX(),160+R()*24,24+R()*30,2);
  const palm=(px,py,hh)=>{x.strokeStyle='#2a1a2a';x.lineWidth=4;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+8,py-hh/2,px+4,py-hh);x.stroke();for(let a=0;a<6;a++){x.lineWidth=3;x.beginPath();x.moveTo(px+4,py-hh);x.quadraticCurveTo(px+4+Math.cos(a*1.05)*18,py-hh-12,px+4+Math.cos(a*1.05)*30,py-hh+6+Math.abs(Math.sin(a))*4);x.stroke()}};
  palm(40,190,90);palm(440,190,80);
  for(const[bx,c1]of[[110,'#e76f51'],[128,'#2a9d8f'],[352,'#f6d04d']]){x.fillStyle=c1;x.beginPath();x.ellipse(bx,168,4,20,0,0,7);x.fill()}
  floor('#e9c98f','#dfbd80','rgba(150,110,60,.3)');rect('#c9a46a',0,FL-2,W,3);
 }else if(i===17){
  x.fillStyle=lg(0,170,['#0b1330','#1d2f5a','#3a4f7a']);x.fillRect(-SX,0,SW,170);
  for(let k=0;k<40;k++)rect('rgba(255,255,255,'+(.3+R()*.5).toFixed(2)+')',RX(),R()*70,1,1);circ('#f4f1d0',80,40,14);circ('#0b1330',86,36,12);
  for(let hx=-SX;hx<W+SX;){const w=40+R()*30,h=60+R()*50;rect('#16213e',hx,150-h,w,h);poly('#121a33',[[hx-2,150-h],[hx+w+2,150-h],[hx+w-6,140-h],[hx+6,140-h]]);for(let a=hx+5;a<hx+w-6;a+=10)for(let b=156-h;b<140;b+=14)if(R()<.5)rect('#ffd27a',a,b,4,6);hx+=w+3}
  rect('#1a2a48',0,150,W,40);
  x.fillStyle='#2a3352';for(let k=0;k<3;k++){const ax=60+k*150;x.beginPath();x.arc(ax,176,44,Math.PI,0);x.lineTo(ax+44,186);x.lineTo(ax+60,186);x.arc(ax+0,176,60,0,Math.PI,true);x.fill()}
  rect('#2a3352',0,128,W,8);for(let y=152;y<FL;y+=4)rect('rgba(255,220,140,.25)',RX(),y,20,1);
  for(const lx of[30,250,450]){rect('#111',lx,120,3,66);circ('rgba(255,220,140,.3)',lx+1,118,12);circ('#ffe7a8',lx+1,118,5)}
  floor('#5a5f72','#505566','rgba(20,20,35,.45)');rect('#3a3f52',0,FL-2,W,3);
 }else if(i===18){
  x.fillStyle=lg(0,170,['#6a2c3a','#d0603a','#ffb050','#ffe0a0']);x.fillRect(-SX,0,SW,170);
  circ('rgba(255,230,160,.4)',240,120,54);circ('#fff0b0',240,120,34);
  poly('#8a4a2a',[[0,160],[120,146],[260,158],[400,144],[480,152],[480,190],[0,190]]);
  const bao=(bx,s)=>{rect('#3a2214',bx-6*s,150-50*s,12*s,50*s);for(let a=-2;a<=2;a++){x.strokeStyle='#3a2214';x.lineWidth=3*s;x.beginPath();x.moveTo(bx,150-48*s);x.lineTo(bx+a*12*s,150-66*s);x.stroke();circ('#4a5a2a',bx+a*12*s,150-68*s,6*s)}};
  bao(70,1.1);bao(400,.9);bao(-30,.8);
  for(let k=0;k<5;k++){const dx=150+k*40;rect('#7a3a1a',dx,168,18,18);rect('#e9c46a',dx,168,18,3);rect('#e9c46a',dx,182,18,2)}
  for(let k=0;k<30;k++)rect(['#e76f51','#2a9d8f','#e9c46a'][k%3],RX(),186+R()*8,2,2);
  floor('#c9965a','#bb8a50','rgba(100,60,30,.35)');rect('#8a5a30',0,FL-2,W,3);
 }else if(i===19){
  x.fillStyle=lg(0,170,['#7fa8a0','#bfd8c8','#eef2dc']);x.fillRect(-SX,0,SW,170);
  for(let k=0;k<6;k++)rect('rgba(255,255,255,.5)',RX(),18+R()*50,50+R()*60,5);
  const tow=(tx,s)=>{for(let k=0;k<6;k++){const w=(40-k*5)*s,h=12*s;rect(k%2?'#b06a3a':'#c27a44',tx-w/2,150-60*s-k*h+12*s*0,w,h)}poly('#9a5a30',[[tx-8*s,150-60*s-60*s],[tx,150-60*s-80*s],[tx+8*s,150-60*s-60*s]]);rect('#c27a44',tx-22*s,150-60*s,44*s,60*s);rect('#3a2214',tx-6*s,150-26*s,12*s,26*s)};
  tow(330,1);tow(420,.7);tow(60,.8);
  for(let k=0;k<16;k++)circ(['#2f7d3a','#3a8f45','#4fa055'][k%3],130+k*12+R()*6,150-R()*14,10+R()*8);
  rect('#5a8a6a',0,150,W,40);for(let k=0;k<10;k++)circ('rgba(255,255,255,.25)',RX(),160+R()*26,2+R()*3);
  for(let k=0;k<8;k++){x.fillStyle=k%2?'#f4a261':'#e76f51';x.beginPath();x.arc(RX(),184,4,0,7);x.fill()}
  floor('#9a8a6a','#8e7e60','rgba(60,50,30,.35)');rect('#6a5a40',0,FL-2,W,3);
 }else if(i===20){
  x.fillStyle=lg(0,170,['#050a1e','#0e1f3e','#1f3f5e']);x.fillRect(-SX,0,SW,170);
  for(let k=0;k<50;k++)rect('rgba(255,255,255,'+(.3+R()*.6).toFixed(2)+')',RX(),R()*110,1,1);
  for(let b=0;b<3;b++){x.strokeStyle=['rgba(80,255,170,.35)','rgba(120,200,255,.25)','rgba(200,120,255,.2)'][b];x.lineWidth=10-b*2;x.beginPath();for(let k=-SX;k<=W+SX;k+=12){const yy=40+b*14+Math.sin(k*.02+b)*14;k===-SX?x.moveTo(k,yy):x.lineTo(k,yy)}x.stroke()}
  poly('#d8e4ee',[[0,150],[70,96],[120,126],[190,84],[250,130],[330,90],[400,122],[480,100],[480,150]]);
  poly('#a8bccd',[[70,96],[90,118],[60,124]]);poly('#a8bccd',[[190,84],[214,118],[176,122]]);poly('#a8bccd',[[330,90],[352,120],[318,122]]);
  rect('#2a4a6a',0,150,W,40);for(let k=0;k<6;k++){const ix=RX();poly('#eaf4fa',[[ix,186],[ix+10,170],[ix+26,168],[ix+34,186]])}
  floor('#bcd4e2','#b0c8d8','rgba(60,90,120,.35)');rect('#8aa8c0',0,FL-2,W,3);
 }else if(i===21){
  x.fillStyle=lg(0,170,['#e8a070','#f6c890','#fff0c0']);x.fillRect(-SX,0,SW,170);
  poly('#6a5a6a',[[260,150],[330,50],[346,48],[420,150]]);poly('#4a3a4a',[[326,56],[338,40],[350,56]]);
  for(let k=0;k<3;k++){x.fillStyle='rgba(200,190,200,'+(.5-k*.12)+')';x.beginPath();x.ellipse(340+k*14,36-k*12,10+k*6,6+k*3,0,0,7);x.fill()}
  for(let r=0;r<6;r++){const y=120+r*12;x.fillStyle=r%2?'#6aa84f':'#7cbb5a';x.beginPath();x.moveTo(-SX,y+6);for(let k=-SX;k<=W+SX;k+=20)x.lineTo(k,y+Math.sin(k*.03+r)*4);x.lineTo(W+SX,y+14);x.lineTo(-SX,y+14);x.fill();rect('rgba(160,220,255,.35)',0,y+10,W,2)}
  for(const hx of[40,150]){rect('#7a4a2a',hx,140,30,22);poly('#4a2a1a',[[hx-8,142],[hx+15,120],[hx+38,142]])}
  floor('#8a6a4a','#7e6040','rgba(50,30,15,.35)');rect('#5a3a20',0,FL-2,W,3);
 }else if(i===22){
  x.fillStyle=lg(0,170,['#1a1040','#4a2a6a','#c0607a']);x.fillRect(-SX,0,SW,170);
  for(let k=0;k<30;k++)rect('rgba(255,255,255,.6)',RX(),R()*70,1,1);
  for(let hx=-SX;hx<W+SX;){const w=36+R()*24,h=40+R()*40;rect('#2a1a3a',hx,150-h,w,h);poly('#3a2246',[[hx-6,150-h],[hx+w/2,138-h],[hx+w+6,150-h]]);for(let a=hx+6;a<hx+w-6;a+=12)if(R()<.6)rect('#ffb050',a,160-h,5,7);hx+=w+4}
  rect('#1a2a5a',0,150,W,40);
  for(let k=0;k<14;k++){const lx=RX(),ly=154+R()*30;circ('rgba(255,160,80,.3)',lx,ly,6);rect(['#ff5a5a','#ffb050','#ffe080'][k%3],lx-3,ly-3,6,5)}
  for(const bx of[90,360]){poly('#3a2216',[[bx-30,176],[bx+30,176],[bx+22,184],[bx-22,184]]);rect('#5a3a26',bx-2,150,3,26);poly('#e9d8b0',[[bx+1,152],[bx+18,170],[bx+1,170]])}
  for(let k=0;k<9;k++){const lx=20+k*55;rect('#3a2a2a',lx,0,1,26+(k%3)*8);circ(['#e63946','#ffb050'][k%2],lx,30+(k%3)*8,6)}
  floor('#7a6a5a','#6e5e50','rgba(30,20,20,.4)');rect('#4a3a30',0,FL-2,W,3);
 }else if(i===23){
  x.fillStyle=lg(0,200,['#0f3a4a','#145a6a','#1f6f7f']);x.fillRect(-SX,0,SW,200);
  for(let r=0;r<4;r++)for(let k=-SX;k<W+SX;k+=16){const y=20+r*16;rect((k/16+r)%2?'#2a8a9a':'#e0b040',k,y,14,14);rect('#0f3a4a',k+5,y+5,4,4)}
  for(let k=0;k<5;k++){const ax=20+k*100;x.fillStyle='#0b2a36';x.beginPath();x.arc(ax+30,120,28,Math.PI,0);x.fillRect(ax+2,120,56,66);x.fill();x.fillStyle='#e0b040';x.fillRect(ax+28,96,4,6)}
  rect('#6a3a1a',0,180,W,8);for(let k=0;k<8;k++){const cx2=30+k*60;rect('#8a5a2a',cx2,150,6,30);circ('#8a5a2a',cx2+3,148,6)}
  floor('#b08a5a','#a47e50','rgba(60,40,20,.35)');rect('#7a5a30',0,FL-2,W,3);
  x.strokeStyle='rgba(224,176,64,.5)';x.lineWidth=2;x.beginPath();x.ellipse(240,238,140,20,0,0,7);x.stroke();
 }else if(i===7){
  x.fillStyle=lg(0,120,['#2f8ad8','#7ec4ee','#c6ebf8']);x.fillRect(-SX,0,SW,130);
  rect('#2c6fb5',196,40,88,146);rect('#f2efe4',200,44,80,142);for(const tx of[196,262]){rect('#f2efe4',tx,18,22,40);poly('#2c6fb5',[[tx-2,20],[tx+11,6],[tx+24,20]]);rect('#3a2a1a',tx+8,30,6,10)}
  rect('#3a2a1a',236,4,2,14);rect('#3a2a1a',232,8,10,2);rect('#6b3a1c',228,140,24,46);poly('#f2efe4',[[220,44],[240,30],[260,44]]);rect('#2c6fb5',232,70,16,20);
  const cols=['#f2a7b8','#f6d04d','#59b6e0','#7bd389','#f08a4b','#c9a0dc','#f7e3b0','#ef6f6c'];let ci=0;
  for(let hx=-SX;hx<W+SX;){const w=46+Math.floor(R()*20),h=96+Math.floor(R()*44);if(hx+w>196&&hx<284){hx=284;continue}
   const col=cols[ci++%cols.length];rect(col,hx,186-h,w,h);rect('#f7f0d8',hx-1,186-h,w+2,5);rect('rgba(0,0,0,.12)',hx+w-3,186-h,3,h);
   for(let fl=0;fl<3;fl++){const wy=186-h+14+fl*30;if(wy>160)break;for(let k=0;k<2;k++){const wx=hx+8+k*(w-26);rect('#f7f0d8',wx-1,wy-1,12,18);rect(fl===0?'#2b4a6b':'#3d7a5a',wx,wy,10,16)}if(fl===1)rect('#3a2a1a',hx+4,wy+16,w-8,2)}
   rect('#6b3a1c',hx+w/2-6,164,12,22);rect('#f7f0d8',hx+w/2-7,163,14,2);hx+=w+1}
  rect('#d8cfc0',0,186,W,18);for(let k=-72;k<W+SX;k+=24)rect('rgba(120,100,80,.35)',k,186,1,18);
  floor('#a89a86','#9c8e7a','rgba(60,50,40,.35)');rect('#7a6e5e',0,FL-2,W,3);
 }
 return c;
}
const roda=(()=>{const R=rng(77),a=[];for(let k=0;k<16;k++)a.push({x:-SX+16+k*(SW-32)/15+R()*10,c:['#f7f7f7','#f7f7f7','#ffd23f','#1fae63','#59b6e0'][Math.floor(R()*5)],sk:['#8a5a3c','#c98a5e','#5a3a26','#e0b090'][Math.floor(R()*4)],p:R()*6});return a})();
const crowd=[0,1,2].map(i=>{const R=rng(i*31+5),a=[];const n=i===2?90:14;for(let k=0;k<n;k++)a.push({x:R()*SW-SX,y:i===2?70+Math.floor(R()*4)*28+8:FL-2,c:['#e85d75','#4cc9f0','#ffd23f','#90be6d','#f9844a','#b5179e'][Math.floor(R()*6)],p:R()*6});return a});
let hype=0;
function paintBoss(){const c=document.createElement('canvas');c.width=SW;c.height=H;const x=c.getContext('2d');x.translate(SX,0);const R=rng(4242);
 const q=x.createLinearGradient(0,0,0,FL);q.addColorStop(0,'#08030f');q.addColorStop(.6,'#2a0b2e');q.addColorStop(1,'#5a1430');x.fillStyle=q;x.fillRect(-SX,0,SW,FL);
 for(let k=0;k<40;k++){x.fillStyle='rgba(255,220,240,'+(.2+R()*.5).toFixed(2)+')';x.fillRect(R()*SW-SX,R()*80,1,1)}
 x.fillStyle='rgba(255,70,60,.18)';x.beginPath();x.arc(360,58,46,0,7);x.fill();x.fillStyle='#e8423a';x.beginPath();x.arc(360,58,26,0,7);x.fill();x.fillStyle='rgba(120,10,20,.45)';x.beginPath();x.arc(352,52,8,0,7);x.arc(368,66,5,0,7);x.fill();
 const ridge=(col,base,amp,step)=>{x.fillStyle=col;x.beginPath();x.moveTo(-SX,FL);for(let k=-SX;k<=W+SX;k+=step)x.lineTo(k,base-R()*amp);x.lineTo(W+SX,FL);x.fill()};
 ridge('#240a26',120,50,30);ridge('#16061a',150,30,18);
 x.fillStyle='#0e0410';x.fillRect(140,FL-74,200,8);x.beginPath();x.moveTo(120,FL-74);x.lineTo(240,FL-104);x.lineTo(360,FL-74);x.fill();x.fillRect(160,FL-66,160,66);
 x.fillStyle='#2a0610';for(let k=0;k<5;k++)x.fillRect(172+k*30,FL-60,14,40);
 x.fillStyle='#5a1020';x.fillRect(92,FL-96,8,96);x.fillRect(380,FL-96,8,96);x.fillRect(80,FL-100,320,8);x.fillRect(88,FL-84,304,5);x.fillStyle='#3a0a14';x.fillRect(250,FL-100,40,8);
 for(const lx of[60,420]){x.fillStyle='#1a0a12';x.fillRect(lx-2,FL-40,4,40);x.fillStyle='rgba(255,140,60,.25)';x.beginPath();x.arc(lx,FL-46,14,0,7);x.fill();x.fillStyle='#ff9a3c';x.fillRect(lx-5,FL-52,10,12)}
 let k=0;for(let y=FL,h=3;y<H;y+=h,h+=1.3,k++){x.fillStyle=k%2?'#3b3442':'#332d3a';x.fillRect(-SX,y,SW,h+1)}
 x.strokeStyle='rgba(10,5,15,.5)';x.lineWidth=1;for(let k=-16;k<=16;k++){x.beginPath();x.moveTo(240+k*22,FL);x.lineTo(240+k*48,H);x.stroke()}
 x.fillStyle='rgba(160,60,230,.10)';x.fillRect(-SX,FL-2,SW,6);return c}
function paintSky(){const c=document.createElement('canvas');c.width=SW;c.height=H;const x=c.getContext('2d');x.translate(SX,0);const R=rng(777);
 const q=x.createLinearGradient(0,0,0,FL);q.addColorStop(0,'#2a6fd6');q.addColorStop(.7,'#8cc4f0');q.addColorStop(1,'#f3dcae');x.fillStyle=q;x.fillRect(-SX,0,SW,FL);
 x.fillStyle='rgba(255,250,220,.9)';x.beginPath();x.arc(90,44,16,0,7);x.fill();
 for(let k=0;k<6;k++){const cx=R()*SW-SX,cy=20+R()*50;x.fillStyle='rgba(255,255,255,.85)';for(let j=0;j<4;j++){x.beginPath();x.arc(cx+j*12,cy+(j%2)*3,10+R()*5,0,7);x.fill()}}
 const ridge=(col,base,amp,step)=>{x.fillStyle=col;x.beginPath();x.moveTo(-SX,FL);for(let k=-SX;k<=W+SX;k+=step)x.lineTo(k,base-R()*amp);x.lineTo(W+SX,FL);x.fill()};
 ridge('#7f8fb0',130,60,36);ridge('#6b5a4a',158,40,22);
 x.fillStyle='#4a3a2c';x.beginPath();x.moveTo(300,FL);x.lineTo(330,FL-96);x.lineTo(372,FL-120);x.lineTo(420,FL-90);x.lineTo(450,FL);x.fill();x.fillStyle='#5c4a38';x.fillRect(360,FL-120,22,6);
 for(const tx of[40,440]){x.fillStyle='#5a3a1a';x.fillRect(tx-2,FL-34,4,34);x.fillStyle='#f4f1e8';x.beginPath();x.arc(tx,FL-40,11,0,7);x.fill();x.fillStyle='#c1121f';x.beginPath();x.arc(tx,FL-40,7,0,7);x.fill();x.fillStyle='#f4f1e8';x.beginPath();x.arc(tx,FL-40,3,0,7);x.fill()}
 x.fillStyle='#2e6b3a';x.fillRect(0,FL-6,4,6);
 let k=0;for(let y=FL,h=3;y<H;y+=h,h+=1.3,k++){x.fillStyle=k%2?'#7a9a4a':'#6c8c40';x.fillRect(-SX,y,SW,h+1)}
 x.strokeStyle='rgba(40,60,20,.35)';x.lineWidth=1;for(let k=-16;k<=16;k++){x.beginPath();x.moveTo(240+k*22,FL);x.lineTo(240+k*48,H);x.stroke()}
 return c}
function paintWind(){const c=document.createElement('canvas');c.width=SW;c.height=H;const x=c.getContext('2d');x.translate(SX,0);const R=rng(1010);
 const q=x.createLinearGradient(0,0,0,FL);q.addColorStop(0,'#5aa8d8');q.addColorStop(.75,'#cfe8f0');q.addColorStop(1,'#f6e6ea');x.fillStyle=q;x.fillRect(-SX,0,SW,FL);
 const ridge=(col,base,amp,step)=>{x.fillStyle=col;x.beginPath();x.moveTo(-SX,FL);for(let k=-SX;k<=W+SX;k+=step)x.lineTo(k,base-R()*amp);x.lineTo(W+SX,FL);x.fill()};
 ridge('#9fbcd0',120,50,30);ridge('#7c9fb2',150,40,24);
 for(let k=0;k<5;k++){const cx=R()*SW-SX,cy=60+R()*70;x.fillStyle='rgba(255,255,255,.7)';x.fillRect(cx,cy,60+R()*80,6);x.fillRect(cx+14,cy-5,40,5)}
 const px=240,py=FL-6;x.fillStyle='#7a2a2a';for(const cx of[px-70,px-25,px+25,px+70])x.fillRect(cx-4,py-80,8,80);
 x.fillStyle='#2f6f5f';x.fillRect(px-92,py-88,184,10);x.fillStyle='#d23c6e';x.fillRect(px-86,py-80,172,4);
 x.fillStyle='#3a3a44';x.beginPath();x.moveTo(px-120,py-86);x.quadraticCurveTo(px-60,py-100,px,py-128);x.quadraticCurveTo(px+60,py-100,px+120,py-86);x.lineTo(px+104,py-92);x.quadraticCurveTo(px,py-112,px-104,py-92);x.fill();
 x.fillStyle='#4a4a56';x.fillRect(px-100,py-98,200,8);
 for(const tx of[30,450]){x.fillStyle='#4a3020';x.fillRect(tx-3,FL-60,6,60);x.fillStyle='#f2b8c8';for(let j=0;j<7;j++){x.beginPath();x.arc(tx+(R()-.5)*40,FL-60-R()*26,9+R()*6,0,7);x.fill()}}
 let k=0;for(let y=FL,h=3;y<H;y+=h,h+=1.3,k++){x.fillStyle=k%2?'#b89a78':'#a88a68';x.fillRect(-SX,y,SW,h+1)}
 x.strokeStyle='rgba(60,40,30,.3)';x.lineWidth=1;for(let k=-16;k<=16;k++){x.beginPath();x.moveTo(240+k*22,FL);x.lineTo(240+k*48,H);x.stroke()}
 return c}
function paintB(i){const c=document.createElement('canvas');c.width=SW;c.height=H;const x=c.getContext('2d');x.translate(SX,0);const R=rng(100+i);
 const sky=(a,b,d)=>{const q=x.createLinearGradient(0,0,0,FL);q.addColorStop(0,a);q.addColorStop(.7,b);q.addColorStop(1,d);x.fillStyle=q;x.fillRect(-SX,0,SW,FL)};
 const ridge=(col,base,amp,step)=>{x.fillStyle=col;x.beginPath();x.moveTo(-SX,FL);for(let k=-SX;k<=W+SX;k+=step)x.lineTo(k,base-R()*amp);x.lineTo(W+SX,FL);x.fill()};
 const floor=(a,b,ln)=>{let k=0;for(let y=FL,h=3;y<H;y+=h,h+=1.3,k++){x.fillStyle=k%2?a:b;x.fillRect(-SX,y,SW,h+1)}x.strokeStyle=ln;x.lineWidth=1;for(let k=-16;k<=16;k++){x.beginPath();x.moveTo(240+k*22,FL);x.lineTo(240+k*48,H);x.stroke()}};
 if(i===11){sky('#0c0c14','#1c1c28','#2a2030');x.strokeStyle='rgba(150,150,170,.3)';x.lineWidth=1;for(let k=-SX-60;k<W+SX;k+=14){x.beginPath();x.moveTo(k,40);x.lineTo(k+70,FL-40);x.stroke();x.beginPath();x.moveTo(k+70,40);x.lineTo(k,FL-40);x.stroke()}
  x.fillStyle='#3a3a44';x.fillRect(-SX,36,SW,6);x.fillRect(-SX,FL-42,SW,4);x.fillStyle='#101018';for(let k=-SX;k<W+SX;k+=13){const h=28+R()*10;x.beginPath();x.arc(k,FL-h,6,0,7);x.fill();x.fillRect(k-6,FL-h,12,h)}
  x.strokeStyle='#8a8a96';x.lineWidth=1.5;for(const cx of[70,190,290,410])for(let y=0;y<34;y+=6)x.strokeRect(cx-2,y,4,5);
  x.fillStyle='#c1121f';x.fillRect(-SX,FL-4,SW,4);floor('#4a1a1a','#3a1414','rgba(0,0,0,.35)')}
 if(i===12){sky('#d8602a','#f2a850','#f6d08a');x.fillStyle='rgba(255,240,200,.95)';x.beginPath();x.arc(360,70,22,0,7);x.fill();ridge('#d08a48',140,24,48);ridge('#c07a3a',160,18,36);
  for(const [px,h] of[[40,90],[80,60],[150,110],[330,70],[430,100]]){x.fillStyle='#b88a5a';x.fillRect(px,FL-h,18,h);x.fillStyle='#9a6e42';x.fillRect(px+13,FL-h,5,h);x.fillStyle='#c9a06a';x.fillRect(px-4,FL-h-6,26,6)}
  x.fillStyle='#b88a5a';x.fillRect(150,FL-116,200,8);floor('#e0b878','#d4a868','rgba(120,80,40,.3)')}
 if(i===13){sky('#070b22','#141c48','#2a2a50');x.fillStyle='#fff';for(let k=0;k<50;k++)x.fillRect(R()*SW-SX,R()*110,1,1);
  const spire=(cx,w,h)=>{x.fillStyle='#b8860b';x.beginPath();x.moveTo(cx-w,FL);x.lineTo(cx-w*.6,FL-h*.5);x.lineTo(cx,FL-h);x.lineTo(cx+w*.6,FL-h*.5);x.lineTo(cx+w,FL);x.fill();x.fillStyle='#e0b030';x.beginPath();x.moveTo(cx,FL-h);x.lineTo(cx+w*.6,FL-h*.5);x.lineTo(cx+w,FL);x.lineTo(cx,FL);x.fill();for(let k=1;k<5;k++){x.fillStyle='rgba(90,50,0,.5)';x.fillRect(cx-w*(1-k*.16),FL-h*k*.16,w*2*(1-k*.16),2)}};
  spire(60,30,120);spire(240,48,170);spire(420,30,120);x.fillStyle='#7a1020';x.fillRect(150,FL-46,180,46);x.fillStyle='#d4a017';x.fillRect(146,FL-52,188,6);for(let k=0;k<5;k++)x.fillRect(160+k*36,FL-46,4,46);
  floor('#8a6a20','#7a5c18','rgba(40,20,0,.35)')}
 if(i===14){sky('#5f6f76','#8e9ca0','#aab6b6');ridge('#76868c',120,40,40);
  x.fillStyle='#3e4a50';x.fillRect(280,FL-150,120,110);for(const [tx,th] of[[270,180],[392,170],[330,200]]){x.fillRect(tx,FL-th,26,th-40);for(let k=0;k<3;k++)x.fillRect(tx+k*10,FL-th-6,6,6)}x.fillStyle='#ffd27a';x.fillRect(340,FL-140,6,10);x.fillRect(300,FL-110,6,10);
  x.fillStyle='#4f6874';x.fillRect(-SX,FL-40,SW,40);x.fillStyle='rgba(255,255,255,.25)';for(let k=0;k<12;k++)x.fillRect(R()*SW-SX,FL-36+R()*30,20+R()*30,1);
  floor('#6a6e66','#5e625a','rgba(0,0,0,.25)')}
 if(i===15){sky('#140828','#34145a','#5a2070');x.strokeStyle='#c9a0ff';x.lineWidth=2;x.beginPath();x.arc(90,90,62,0,7);x.stroke();for(let k=0;k<12;k++){const a=k*.5236;x.beginPath();x.moveTo(90,90);x.lineTo(90+Math.cos(a)*62,90+Math.sin(a)*62);x.stroke();x.fillStyle=['#ffd23f','#ff7ad9','#5fd3ff'][k%3];x.fillRect(86+Math.cos(a)*62,86+Math.sin(a)*62,8,8)}
  x.fillStyle='#2a1a3a';x.fillRect(84,90,12,FL-90);
  for(let k=0;k<8;k++){x.fillStyle=k%2?'#d23c6e':'#f4f1e8';x.beginPath();x.moveTo(300+k*20,FL);x.lineTo(380,FL-140);x.lineTo(320+k*20,FL);x.fill()}x.fillStyle='#ffd23f';x.fillRect(377,FL-150,6,12);
  for(let k=-SX;k<W+SX;k+=16){const y=30+Math.sin((k+SX)/80)*14;x.fillStyle=['#ffd23f','#ff7ad9','#5fd3ff','#7dff7d'][((k+SX)/16|0)%4];x.fillRect(k,y,4,4)}
  floor('#3a2a4a','#2e2040','rgba(255,255,255,.08)')}
 if(i===24){sky('#1a0604','#4a1208','#8a2a10');x.fillStyle='#0e0606';x.beginPath();x.moveTo(120,FL-20);x.lineTo(215,58);x.lineTo(265,58);x.lineTo(360,FL-20);x.fill();x.fillStyle='rgba(255,140,40,.85)';x.fillRect(217,52,46,7);
  for(let k=0;k<3;k++){x.fillStyle='rgba(255,'+(90+k*40)+',30,.8)';x.beginPath();x.moveTo(228+k*8,60);x.lineTo(222+k*10-R()*20,FL-30);x.lineTo(232+k*10,FL-30);x.fill()}
  ridge('#120808',150,40,30);ridge('#1e0e0c',172,24,24);
  x.fillStyle='rgba(255,90,20,.55)';x.fillRect(-SX,FL-8,SW,8);x.fillStyle='rgba(255,200,80,.8)';for(let k=0;k<22;k++)x.fillRect(R()*SW-SX,FL-7+R()*5,6+R()*14,1);
  floor('#2a1a18','#22140f','rgba(255,110,30,.25)')}
 if(i===25){sky('#0a0c18','#1c2440','#2e3a5a');x.fillStyle='rgba(60,70,100,.9)';for(let k=0;k<14;k++){x.beginPath();x.ellipse(R()*SW-SX,20+R()*50,40+R()*50,14+R()*10,0,0,7);x.fill()}
  x.strokeStyle='rgba(255,240,150,.8)';x.lineWidth=2;x.beginPath();x.moveTo(60,10);x.lineTo(74,50);x.lineTo(62,56);x.lineTo(80,110);x.stroke();
  x.fillStyle='#14161e';x.fillRect(300,FL-120,150,120);x.fillStyle='#1c1e28';x.beginPath();x.moveTo(290,FL-120);x.lineTo(375,FL-170);x.lineTo(460,FL-120);x.fill();x.fillStyle='rgba(255,150,40,.85)';x.fillRect(340,FL-60,40,34);x.fillStyle='rgba(255,220,120,.9)';x.fillRect(350,FL-50,20,16);
  x.fillStyle='#2a2c36';x.fillRect(120,FL-30,60,12);x.fillRect(135,FL-18,30,18);x.fillRect(110,FL-34,24,6);
  floor('#3a3e4a','#323642','rgba(255,230,120,.15)')}
 if(i===26){sky('#05070f','#141a30','#24304a');x.fillStyle='#0c1020';x.fillRect(150,FL-170,180,170);x.beginPath();x.moveTo(140,FL-170);x.lineTo(240,FL-230);x.lineTo(340,FL-170);x.fill();
  x.fillStyle='#1c2a4a';x.beginPath();x.arc(240,FL-120,34,0,7);x.fill();x.strokeStyle='#5fd3ff';x.lineWidth=1.5;for(let k=0;k<8;k++){const q=k*Math.PI/4;x.beginPath();x.moveTo(240,FL-120);x.lineTo(240+Math.cos(q)*34,FL-120+Math.sin(q)*34);x.stroke()}
  for(const px of[60,110,370,420]){x.fillStyle='#161c30';x.fillRect(px-10,FL-130,20,130);x.fillStyle='#5fd3ff';x.fillRect(px-1,FL-150,3,8);x.fillStyle='rgba(95,211,255,.25)';x.beginPath();x.arc(px,FL-148,9,0,7);x.fill()}
  floor('#2a2e3e','#232736','rgba(95,211,255,.12)')}
 if(i===27){sky('#e8a040','#f4c870','#f8e0a8');for(let k=0;k<7;k++){const px=-40+k*90;x.fillStyle='#c08a2a';x.fillRect(px,FL-160,22,160);x.fillStyle='#e0b040';x.fillRect(px-4,FL-168,30,8);x.fillRect(px-4,FL-10,30,10);x.fillStyle='#8a5a1a';x.fillRect(px+8,FL-150,6,140)}
  x.fillStyle='#a86a1a';x.fillRect(-SX,FL-176,SW,10);x.fillStyle='#ff9aa8';for(let k=0;k<6;k++){const px=30+k*80;x.beginPath();x.ellipse(px,FL-4,10,4,0,0,7);x.fill()}
  floor('#d8b070','#c8a060','rgba(120,70,20,.3)')}
 if(i===28){sky('#a8d8f0','#d8f0ff','#f0faff');x.fillStyle='#bfe6ff';x.beginPath();x.moveTo(-SX,FL);for(let k=-SX;k<=W+SX;k+=30)x.lineTo(k,FL-60-((k*7919)%50));x.lineTo(W+SX,FL);x.fill();
  x.fillStyle='#8ac0e0';x.beginPath();x.moveTo(190,FL);x.lineTo(200,FL-110);x.lineTo(280,FL-110);x.lineTo(290,FL);x.fill();x.fillStyle='#e8f8ff';x.fillRect(190,FL-118,100,10);x.beginPath();x.moveTo(200,FL-118);x.lineTo(210,FL-150);x.lineTo(222,FL-118);x.lineTo(240,FL-160);x.lineTo(258,FL-118);x.lineTo(270,FL-150);x.lineTo(280,FL-118);x.fill();
  x.fillStyle='rgba(255,255,255,.8)';for(let k=0;k<12;k++){const px=R()*SW-SX;x.beginPath();x.moveTo(px,0);x.lineTo(px+4,20+R()*20);x.lineTo(px+8,0);x.fill()}
  floor('#d0ecfa','#c0e2f4','rgba(120,180,220,.35)')}
 if(i===29){sky('#0a1a0a','#1a3a1a','#2a4a2a');for(let k=0;k<9;k++){const px=R()*SW-SX;x.fillStyle='#0c1a0c';x.fillRect(px,0,16+R()*10,FL);x.fillStyle='#1a3a1a';x.beginPath();x.ellipse(px+10,20+R()*40,50,26,0,0,7);x.fill()}
  for(const [px,cc] of[[70,'#d62828'],[240,'#ffd23f'],[410,'#3a86ff']]){x.fillStyle='#3a2a1a';x.fillRect(px-2,FL-120,4,40);x.fillStyle=cc;x.beginPath();x.ellipse(px,FL-130,12,15,0,0,7);x.fill();x.fillStyle='#1a1a1a';x.fillRect(px-6,FL-134,4,4);x.fillRect(px+2,FL-134,4,4)}
  x.strokeStyle='#2a6a2a';x.lineWidth=3;for(let k=0;k<6;k++){const px=R()*SW-SX;x.beginPath();x.moveTo(px,0);x.quadraticCurveTo(px+30,60,px-10,120);x.stroke()}
  floor('#3a2e1a','#322814','rgba(90,160,60,.2)')}
 if(i===30){sky('#3a7a9a','#7ab8d0','#bfe0ea');x.fillStyle='#2a4a3a';x.beginPath();x.moveTo(-SX,FL);x.lineTo(-SX,40);x.lineTo(160,30);x.lineTo(200,FL);x.fill();x.beginPath();x.moveTo(W+SX,FL);x.lineTo(W+SX,50);x.lineTo(310,40);x.lineTo(280,FL);x.fill();
  x.fillStyle='#e8f8ff';x.fillRect(200,30,80,FL-30);x.fillStyle='rgba(120,200,240,.7)';for(let k=0;k<10;k++)x.fillRect(204+k*8,30,3,FL-30);
  x.fillStyle='#3a8ab0';x.fillRect(-SX,FL-18,SW,18);x.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<16;k++)x.fillRect(R()*SW-SX,FL-16+R()*12,10+R()*20,1);
  floor('#5a7a6a','#4e6e5e','rgba(255,255,255,.15)')}
 if(i===31){sky('#1a1208','#3a2a12','#5a4220');for(const [cx,cy,r] of[[80,80,50],[230,60,70],[400,100,44]]){x.fillStyle='#6a4a1a';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle='#8a6a2a';for(let k=0;k<12;k++){const q=k*Math.PI/6;x.fillRect(cx+Math.cos(q)*r-5,cy+Math.sin(q)*r-5,10,10)}x.fillStyle='#3a2a12';x.beginPath();x.arc(cx,cy,r*.35,0,7);x.fill()}
  x.fillStyle='#f4e8c8';x.beginPath();x.arc(240,FL-60,26,0,7);x.fill();x.strokeStyle='#3a2a12';x.lineWidth=2;x.beginPath();x.moveTo(240,FL-60);x.lineTo(240,FL-80);x.moveTo(240,FL-60);x.lineTo(254,FL-56);x.stroke();
  floor('#4a3a20','#42321a','rgba(255,210,90,.2)')}
 return c}
function stageFx(i,t){
 if(i===26){for(let k=0;k<4;k++){const px=[60,110,370,420][k],a=.2+.15*Math.sin(t*.1+k);g.fillStyle='rgba(95,211,255,'+a.toFixed(2)+')';g.beginPath();g.arc(px,FL-148,12,0,7);g.fill()}}
 if(i===28){g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<18;k++){const px=((k*53+t*(.4+k%3*.2))%(W+2*SX))-SX,py=(t*(.8+k%4*.2)+k*37)%GY;g.fillRect(px,py,2,2)}}
 if(i===29){for(let k=0;k<8;k++){if((t+k*17)%50<25){g.fillStyle='rgba(200,255,120,.8)';g.fillRect((k*61+t*.2)%W,GY-30-((k*37)%110),2,2)}}}
 if(i===30){g.fillStyle='rgba(220,245,255,.5)';for(let k=0;k<10;k++){g.fillRect(204+k*8,((t*4+k*23)%(FL-30))+30,3,10)}}
 if(i===31){g.strokeStyle='rgba(255,210,90,.25)';g.lineWidth=2;for(const [cx,cy,r] of[[80,80,50],[230,60,70],[400,100,44]]){const q=t*.01*(r>50?-1:1);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(q)*r,cy+Math.sin(q)*r);g.stroke()}}
 if(i===24){g.fillStyle='rgba(255,150,50,.85)';for(let k=0;k<14;k++){const px=((k*67+Math.sin(t*.02+k)*20)%(W+2*SX)+W+2*SX)%(W+2*SX)-SX,py=GY-((t*(.6+k%3*.3)+k*41)%GY);g.fillRect(px,py,2,2)}}
 if(i===25){const c=t%240;if(c<6&&c%3<2){g.fillStyle='rgba(230,240,255,.16)';g.fillRect(-SX,0,W+2*SX,GY)}}
 if(i===11){const cx=240+Math.sin(t*.012)*170;g.fillStyle='rgba(255,250,220,.09)';g.beginPath();g.moveTo(cx-8,0);g.lineTo(cx+8,0);g.lineTo(cx+60,GY);g.lineTo(cx-60,GY);g.fill()}
 if(i===12){g.fillStyle='rgba(240,200,140,.6)';for(let k=0;k<16;k++){const px=((t*(3+k%3)+k*67)%(W+2*SX))-SX,py=GY-10-((k*41)%120);g.fillRect(px,py,6,1)}}
 if(i===13){for(let k=0;k<10;k++){if((t+k*13)%60<30){g.fillStyle='rgba(255,230,120,.9)';g.fillRect(((k*53+t*.3)%W),GY-40-((k*29+Math.sin(t*.03+k)*20)%100),2,2)}}}
 if(i===14){g.fillStyle='rgba(230,240,245,.12)';for(let k=0;k<4;k++){const px=((t*(.4+k*.15)+k*180)%(W+300))-150;g.beginPath();g.ellipse(px,GY-20-k*26,140,14,0,0,7);g.fill()}}
 if(i===15){for(let k=0;k<12;k++){g.fillStyle=['#ffd23f','#ff7ad9','#5fd3ff'][k%3];const px=(k*43+t*.6)%W,py=(t*(1+k%3*.4)+k*37)%GY;g.fillRect(px,py,3,3)}}
 if(i===10){g.fillStyle='rgba(250,190,210,.9)';for(let k=0;k<14;k++){const px=((t*(1.4+k%3*.4)+k*71)%(W+2*SX))-SX,py=(k*29+Math.sin(t*.04+k)*14+t*.3*(k%2))%(GY-10);g.fillRect(px,py,3,2)}}
 if(i===9){for(let k=0;k<2;k++){const ex=((t*(.6+k*.3)+k*260)%(W+120))-60,ey=40+k*30+Math.sin(t*.05+k)*6,w=Math.sin(t*.2+k)*4;g.fillStyle='#2a1a10';g.beginPath();g.moveTo(ex-10,ey-w);g.lineTo(ex,ey+2);g.lineTo(ex+10,ey-w);g.lineTo(ex,ey-1);g.fill()}}
 if(i===8){if(t%260<5){g.fillStyle='rgba(200,150,255,'+(t%260<2?.22:.1)+')';g.fillRect(-SX,0,SW,H)}for(let k=0;k<12;k++){const y=FL-((t*.35+k*37)%(FL+20)),x=(k*83+Math.sin(t*.02+k)*14)%W;g.fillStyle='rgba(190,110,255,'+(.25+(k%3)*.12)+')';g.fillRect(x,y,2,2)}}
 if(i===0){g.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<14;k++){const y=156+(k*7)%44,x=((k*67+t*.3*(1+k%3))%(W+40))-20;g.fillRect(x,y,8+k%4*3,1)}}
 if(i===1){for(let s=0;s<2;s++){const y0=34+s*18;for(let k=0;k<9;k++){const x=20+k*55+s*26,y=y0+Math.sin(k*.7)*6+Math.sin(t*.04+k)*2;g.fillStyle='rgba(255,120,60,.25)';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.fillStyle='#e8322e';g.fillRect(x-4,y-5,8,10);g.fillStyle='#ffd23f';g.fillRect(x-4,y-6,8,2);g.fillRect(x-4,y+4,8,2)}}}
 if(i===0||i===2){for(const p of crowd[i]){const b=Math.max(0,Math.sin(t*(.08+hype*.02)+p.p))*(1+hype*.5);const y=p.y-b*2;if(i===0){g.fillStyle='#1a1028';g.fillRect(p.x-4,y-16,8,14);g.fillStyle=p.c;g.fillRect(p.x-3,y-15,6,8);g.fillStyle='#e9b48a';g.fillRect(p.x-2.5,y-21,5,5)}else{g.fillStyle=p.c;g.fillRect(p.x-4,y-2,8,10);g.fillStyle='#c89070';g.fillRect(p.x-2.5,y-7,5,5)}}}
 if(i===2){g.fillStyle='rgba(255,250,210,.07)';for(let k=0;k<2;k++){const sx=120+k*240+Math.sin(t*.01+k*2)*60;g.beginPath();g.moveTo(sx-6,0);g.lineTo(sx+6,0);g.lineTo(sx+60,H);g.lineTo(sx-60,H);g.fill()}}
 if(i===3){g.fillStyle='rgba(255,230,180,.5)';for(let k=0;k<20;k++){const x=(k*53+t*(.6+k%4*.3))%W,y=150+(k*17)%110+Math.sin(t*.05+k)*3;g.fillRect(x,y,1.5,1)}}
 if(i===4){for(let k=0;k<3;k++){const bx=((k*190+t*(.25+k*.1))%(W+120))-60,by=176+k*8+Math.sin(t*.05+k)*1;g.fillStyle='#5b3a1e';g.beginPath();g.moveTo(bx-30,by);g.lineTo(bx+30,by);g.lineTo(bx+24,by+6);g.lineTo(bx-24,by+6);g.fill();
  for(let j=0;j<5;j++){g.fillStyle=['#ff7b54','#ffd23f','#7bd389','#f25f5c','#9b5de5'][(j+k)%5];g.fillRect(bx-20+j*7,by-3,5,3)}g.fillStyle='#2456d6';g.fillRect(bx+12,by-10,6,8);g.fillStyle='#e9d8a6';g.beginPath();g.moveTo(bx+8,by-10);g.lineTo(bx+22,by-10);g.lineTo(bx+15,by-16);g.fill()}}
 if(i===5){g.fillStyle='rgba(235,240,245,.5)';for(let k=0;k<4;k++){const x=((k*140+t*.15)%(W+120))-80;g.fillRect(x,18+k*14,90,6);g.fillRect(x+16,13+k*14,50,5)}
  const fx=362,fy=10;for(let k=0;k<5;k++){g.fillStyle=k%2?'#fff':'#1d4fb0';g.fillRect(fx+k*3,fy+Math.sin(t*.15+k*.8)*1.5,3,8)}}
 if(i===6){g.fillStyle='rgba(255,255,255,.75)';for(let k=0;k<5;k++){const x=((k*170+t*.12)%(SW+120))-SX-80;g.fillRect(x,22+k*11,70,6);g.fillRect(x+12,17+k*11,40,5)}
  const ex=240+Math.cos(t*.012)*170,ey=46+Math.sin(t*.024)*14,fl=Math.sin(t*.2)*3;g.fillStyle='#2a1c12';g.beginPath();g.moveTo(ex-11,ey-fl);g.lineTo(ex,ey+2);g.lineTo(ex+11,ey-fl);g.lineTo(ex,ey-1);g.fill()}
 if(i===7){for(let k=-SX;k<W+SX;k+=14){const y=8+Math.sin((k+SX)*.02)*6+Math.sin(t*.06+k*.1)*1.5;g.fillStyle=['#e63946','#ffd23f','#1fae63','#3a86ff','#f08a4b'][((k+SX)/14|0)%5];g.beginPath();g.moveTo(k,y);g.lineTo(k+10,y);g.lineTo(k+5,y+8);g.fill()}
  for(const p of roda){const cl=Math.sin(t*.25+p.p)>0,y=FL-2;g.fillStyle=p.c;g.fillRect(p.x-4,y-16,8,14);g.fillStyle=p.sk;g.fillRect(p.x-2.5,y-21,5,5);g.fillRect(p.x+(cl?-1:-5),y-14,2,2);g.fillRect(p.x+(cl?0:4),y-14,2,2)}
  const bx=roda[3].x+10;g.strokeStyle='#5a3a1e';g.lineWidth=1.2;g.beginPath();g.moveTo(bx,FL-4);g.lineTo(bx+2,FL-40);g.stroke();g.strokeStyle='#ddd';g.lineWidth=.6;g.beginPath();g.moveTo(bx+.5,FL-6);g.quadraticCurveTo(bx-6,FL-22,bx+2,FL-40);g.stroke();g.fillStyle='#c08a55';g.beginPath();g.arc(bx-2,FL-12,3,0,7);g.fill()}
}

/* ---------- audio ---------- */
let CP=null,schedT=0,AC=null,NB=null,OUT=null,BGG=null,BGM=null,want=null,nextT=0,step=0,drone=[],duck=1;
function au(){try{let made=0;if(!AC){if(!CFG.se&&!CFG.bgm)return;made=1;AC=new(window.AudioContext||window.webkitAudioContext)();CP=AC.createDynamicsCompressor();CP.connect(AC.destination);OUT=AC.createGain();BGG=AC.createGain();NB=null;if(!schedT)schedT=setInterval(sched,25)}
 loadSounds();applyVol();if(want&&!BGM)startSong(want);if(made)titleCall()}catch(e){}}
/* "off" must really be silent: iOS can ignore plain .value changes, so clear the schedule, stop the sources and sleep the device */
function setGain(n,v){const t=AC.currentTime;n.gain.cancelScheduledValues(t);n.gain.setValueAtTime(v,t)}
function applyVol(){if(!AC)return;setGain(OUT,CFG.se);setGain(BGG,CFG.bgm*duck);if(!CFG.bgm)stopSong();
 /* an "off" path is unplugged from the speaker, not only turned down */
 for(const[n,on]of[[OUT,CFG.se],[BGG,CFG.bgm]]){try{n.disconnect()}catch(e){}if(on)n.connect(CP)}
 /* both off: shut the audio engine down completely (au() makes a new one when a sound is turned back on) */
 if(!CFG.se&&!CFG.bgm){stopSong();const a=AC;AC=null;OUT=BGG=CP=NB=null;try{a.close()}catch(e){}return}
 if(AC.state!=='running'&&!document.hidden)AC.resume()}
function nbuf(){if(!NB){NB=AC.createBuffer(1,AC.sampleRate|0,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return NB}
function osc(ty,f,t,d,v,dest,o){o=o||{};const s=AC.createOscillator(),n=AC.createGain(),a=o.a||.004;s.type=ty;
 s.frequency.setValueAtTime(o.bend?f*Math.pow(2,o.bend/12):f,t);if(o.bend)s.frequency.exponentialRampToValueAtTime(f,t+(o.bt||.04));if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);if(o.det)s.detune.value=o.det;
 n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(v,t+a);if(o.sus)n.gain.setValueAtTime(v*.8,t+Math.max(a+.01,d-.04));n.gain.exponentialRampToValueAtTime(.0001,t+d);
 let node=s;if(o.lp){const b=AC.createBiquadFilter();b.type=o.ft||'lowpass';b.frequency.value=o.lp;if(o.q)b.Q.value=o.q;s.connect(b);node=b}
 node.connect(n).connect(dest);s.start(t);s.stop(t+d+.05)}
function noise(t,d,v,f,type,q,dest){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),n=AC.createGain();s.buffer=nbuf();b.type=type||'bandpass';b.frequency.value=f;b.Q.value=q||1;n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(n).connect(dest);s.start(t,Math.random()*.3);s.stop(t+d)}
const tn=(f1,f2,d,ty,v,dl)=>osc(ty,f1,AC.currentTime+(dl||0),d,v,OUT,{to:f2,a:.002});
const nz=(d,v,f,q,ty,dl)=>noise(AC.currentTime+(dl||0),d,v,f,ty,q,OUT);
/* sound effects: retro, weight-coded */
const SFX={
 hit:()=>{nz(.1,.6,1100,.8);tn(260,70,.1,'square',.14)},
 mid:()=>{nz(.14,.7,750,.8);tn(200,55,.14,'square',.17)},
 big:()=>{nz(.26,.9,550,.6);tn(150,35,.26,'square',.22);tn(90,30,.3,'sine',.3)},
 block:()=>{tn(1300,800,.05,'square',.07);nz(.05,.3,3200,2)},
 swing:()=>nz(.08,.22,2600,1.4),
 jump:()=>tn(300,520,.08,'triangle',.08),
 land:()=>{nz(.15,.5,200,1);tn(90,40,.15,'sine',.2)},
 super:()=>{tn(100,1200,.6,'sawtooth',.12);tn(150,1800,.6,'square',.05);nz(.6,.25,4000,1,'highpass')},
 ko:()=>{tn(500,40,1,'square',.18);nz(.7,.6,400,.5);tn(60,30,1,'sine',.35)},
 round:()=>{tn(392,392,.08,'square',.08);tn(523,523,.14,'square',.08,.09)},
 go:()=>{tn(440,880,.15,'square',.1);tn(660,1320,.22,'square',.06,.05);nz(.3,.25,5000,1,'highpass',.05)},
 sel:()=>tn(660,990,.06,'square',.07),
 ok:()=>{tn(523,523,.06,'square',.08);tn(784,784,.12,'square',.08,.07)},
 back:()=>tn(520,300,.09,'square',.07),
 warn:()=>tn(880,880,.06,'square',.06),
 parry:()=>{tn(1500,2400,.12,'square',.09);tn(2000,3000,.14,'triangle',.08,.03)},
 stance:()=>tn(900,1300,.08,'triangle',.07),
 beat:()=>{tn(1180,1100,.07,'triangle',.05);tn(590,560,.05,'sine',.04)},
 step:()=>{tn(880,880,.05,'square',.05);tn(1320,1320,.08,'square',.05,.05)},
 orb:()=>{tn(280,1100,.22,'sawtooth',.07);nz(.25,.25,2200,3)},
 orbX:()=>{tn(180,1400,.4,'sawtooth',.1);tn(90,700,.4,'square',.06);nz(.4,.35,1600,2)},
 log:()=>{tn(150,90,.22,'square',.12);nz(.2,.35,500,1)},
 wave:()=>{tn(80,40,.5,'sawtooth',.18);nz(.5,.6,250,.6)},
 dash:()=>{nz(.28,.4,1100,.7);tn(200,140,.2,'square',.05)},
 leap:()=>{tn(250,620,.15,'triangle',.1);nz(.12,.2,2500,1)},
 rise:()=>{tn(220,1500,.22,'square',.08);nz(.2,.2,3000,1)},
 grab:()=>tn(170,120,.07,'square',.12),
 slam:()=>{nz(.35,.9,180,.6);tn(120,35,.35,'square',.24);tn(70,30,.4,'sine',.35)},
 sway:()=>nz(.12,.25,3500,2),
 armor:()=>{tn(1800,1700,.16,'square',.07);tn(2700,2600,.14,'square',.05)},
 gb:()=>{nz(.22,.7,900,.6);tn(420,90,.28,'sawtooth',.13)},
 roar:()=>{tn(110,90,1,'sawtooth',.15);tn(165,140,1,'sawtooth',.08);tn(220,200,1,'square',.05);nz(1,.4,300,.4)}
};
/* recorded sounds: Kenney (kenney.nl), CC0 - see CREDITS.md. Synth sounds remain the fallback while loading. */
const SMP={hit:[['hit0','hit1','hit2'],.55,1],mid:[['big0','big1'],.65,1.08],big:[['big2','big0'],.85,.86],block:[['block0','block1'],.45,1],
 slam:[['slam0'],.9,.9],land:[['land0'],.5,1],gb:[['gb0'],.7,1],parry:[['parry0'],.55,1.1],armor:[['armor0'],.5,1],ko:[['ko0'],.7,1]};
const CALLS=['title','round_1','round_2','round_3','round_4','round_5','final_round','fight','time','you_win','you_lose','flawless_victory','prepare_yourself'];
const BUF={};let loading=0;
/* announcer calling each fighter's name (sounds/n_*.wav) */
const nmKey=c=>'n_'+c.n.toLowerCase().replace(/ /g,'_');
function loadSounds(){if(loading||!AC)return;loading=1;const v=document.querySelector('script[src*="game.js"]').src.split('v=')[1]||'';
 for(const n of [...new Set(Object.values(SMP).flatMap(x=>x[0])),...CALLS.map(n=>'v_'+n),...CH.filter(c=>!c.nov).map(nmKey)])
  fetch('sounds/'+n+'.wav?v='+v).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>{if(!AC)throw 0;AC.decodeAudioData(a,b=>{BUF[n]=b;if(n==='v_title'&&titleW)titleCall()},()=>{loading=0})}).catch(()=>{loading=0})}
/* the announcer calls the game's title on the title screen: at the first tap (sound can only start after one) and on coming back to it */
let titleW=0,titleT=-1e9;
function titleCall(){if(mode!=='title'||!AC||!CFG.se)return;if(!BUF.v_title){titleW=1;return}titleW=0;const n=performance.now();if(n-titleT<20000)return;titleT=n;try{play('v_title',.95,1)}catch(e){}}
function play(n,vol,rate){const b=BUF[n];if(!b||!AC)return false;const sc=AC.createBufferSource(),gn=AC.createGain();sc.buffer=b;sc.playbackRate.value=rate||1;gn.gain.value=vol;sc.connect(gn).connect(OUT);sc.start();return sc}
const quiet=()=>!AC||!CFG.se||(M&&M.demo&&mode!=='fight');
function fxOk(k){if(PRED&&(k[0]==='m'||k[0]==='v'||k==='perfect'||k==='sko'||k==='sround'||k==='sgo'||k==='swarn'))return false;if(!MUTE){if(FXK)FXK.add(k);return true}if(!FXK||FXK.has(k))return false;FXK.add(k);return true}
function sfx(k){if(!fxOk('s'+k)||quiet())return;try{const m=SMP[k];if(m){const[names,vol,rate]=m;
  if(play(names[Math.floor(Math.random()*names.length)],vol,rate*(.95+Math.random()*.1))){if(k==='big'||k==='slam')tn(90,32,.28,'sine',.28);return}}
 SFX[k]()}catch(e){}}
/* announcer */
function say(n){if(!fxOk('v'+n)||quiet()||(M&&M.demo))return false;try{return play('v_'+n,.9,n.includes('round')?1.25:1)}catch(e){return false}}
const ui=(k)=>{au();sfx(k||'sel')};
/* music: tiny step sequencer */
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=t=>{const m=/^([A-G])([#b]?)(\d)$/.exec(t);return(+m[3]+1)*12+NN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const hz=n=>440*Math.pow(2,(n-69)/12);
const parse=s=>s.trim().split(/\s+/).map(t=>t==='-'?-1:t==='.'?-2:midi(t));
const INS={
 sq:(f,t,d)=>osc('square',f,t,d,.055,BGG,{sus:1,lp:3500}),
 pl:(f,t,d)=>{osc('square',f,t,Math.min(d,.4),.085,BGG,{bend:.5,bt:.03,lp:2400});osc('triangle',f*2,t,.1,.03,BGG)},
 br:(f,t,d)=>{osc('sawtooth',f,t,d,.045,BGG,{sus:1,det:-8,lp:2200,a:.02});osc('sawtooth',f,t,d,.045,BGG,{sus:1,det:8,lp:2200,a:.02})},
 oud:(f,t,d)=>{osc('triangle',f,t,Math.min(d,.55),.12,BGG,{bend:-1,bt:.05});osc('square',f,t,.14,.03,BGG,{lp:1600})},
 xy:(f,t)=>{osc('sine',f,t,.22,.12,BGG);osc('sine',f*4,t,.05,.03,BGG)},
 pipe:(f,t,d)=>{osc('sawtooth',f,t,d,.05,BGG,{sus:1,lp:1500,ft:'bandpass',q:1.3,a:.01});osc('square',f,t,d,.018,BGG,{sus:1,lp:2000});osc('square',f*1.5,t,.035,.02,BGG,{lp:2400})},
 bass:(f,t,d)=>osc('triangle',f,t,Math.min(d,.45),.16,BGG,{sus:1}),
 bow:(f,t,d)=>{osc('sawtooth',f,t,d,.05,BGG,{sus:1,lp:1300,a:.06,bend:-.3,bt:.08});osc('sawtooth',f*1.004,t,d,.03,BGG,{sus:1,lp:1100,a:.08})},
 ber:(f,t,d)=>{osc('triangle',f,t,Math.min(d,.35),.12,BGG,{bend:1.2,bt:.06});osc('square',f*2,t,.05,.025,BGG,{lp:1800})}
};
const DR={k:t=>osc('sine',150,t,.13,.42,BGG,{to:40}),s:t=>noise(t,.11,.2,1800,'bandpass',.8,BGG),h:t=>noise(t,.03,.06,7000,'highpass',1,BGG),o:t=>noise(t,.14,.06,6000,'highpass',1,BGG),
 t:t=>osc('sine',210,t,.2,.32,BGG,{to:90}),c:t=>{osc('square',2350,t,.1,.022,BGG);osc('square',3170,t,.08,.018,BGG)},d:t=>osc('sine',95,t,.24,.42,BGG,{to:55}),e:t=>noise(t,.05,.17,3200,'bandpass',2,BGG)};
const BP={oct:[0,'.',0,'.',12,'.',0,'.',0,'.',0,'.',12,'.',0,'.'],oom:[0,'-','.','.',7,'-','.','.',0,'-','.','.',7,'-','.','.'],funk:[0,'.','.',12,'.','.',0,'.',10,'.',0,'.',12,'.',7,'.'],pulse:[0,'-',0,'-',0,'-',0,'-',0,'-',0,'-',0,'-',0,'-'],dum:[0,'-','.','.','.','.',0,'.',0,'-','.','.','.','.','.','.']};
const SONGS={
 title:{bpm:140,li:'sq',bass:'oct',roots:['C3','Ab2','Bb2','G2'],dr:['k...s..kk.k.s...','h.h.h.h.h.h.h.hh'],lead:[
  'C5 - - - G4 - C5 - Eb5 - - D5 C5 - Bb4 -','C5 - - - - - G4 - Ab4 - Bb4 - C5 - D5 -','Eb5 - - - D5 - C5 - Bb4 - - - G4 - Bb4 -','C5 - - - - - - - G5 - F5 - Eb5 - D5 -']},
 select:{bpm:124,li:'sq',bass:'pulse',roots:['C3','Ab2','Bb2','G2'],dr:['k.......k.......','....h.......h...'],lead:[
  'C5 . Eb5 . G5 . Eb5 . C5 . Eb5 . G5 . Bb5 .','Ab4 . C5 . Eb5 . C5 . Ab4 . C5 . Eb5 . G5 .','Bb4 . D5 . F5 . D5 . Bb4 . D5 . F5 . Ab5 .','G4 . B4 . D5 . G5 . F5 . D5 . B4 . G4 .']},
 st0:{bpm:150,li:'pl',bass:'oct',roots:['E2','A2','D2','E2'],dr:['k...t.k.k...t.tt','..h...h...h...h.'],lead:[
  'E5 - F5 - A5 - - - B5 A5 F5 - E5 - - -','A4 - B4 - C5 - B4 A4 F4 - - - E4 - - -','E5 - F5 - A5 - B5 - C6 - B5 A5 F5 - A5 -','B5 - - - A5 F5 E5 - F5 - E5 - D5 - E5 -']},
 st1:{bpm:118,li:'sq',bass:'funk',roots:['A2','F2','D2','E2'],dr:['k...s..kk.k.s...','hhhhhhhhhhhhhhhh'],lead:[
  'A4 - C5 - D5 - E5 - . . G5 - E5 - D5 -','C5 - A4 - - - . . G4 - A4 - C5 - . .','A4 - C5 - D5 - E5 - . . A5 - G5 E5 D5 -','E5 - - - D5 - C5 - D5 - - - . . . .']},
 st2:{bpm:168,li:'br',bass:'oom',roots:['C3','G2','G2','C3'],dr:['k...k...k...k...','..s...s...s...s.'],lead:[
  'G4 - C5 - E5 - G5 - - - E5 - G5 - - -','F5 - - - D5 - B4 - G4 - - - - - - -','G4 - B4 - D5 - F5 - - - D5 - F5 - - -','E5 - - - C5 - G4 - C5 - - - . . . .'],harm:[
  'E4 - G4 - C5 - E5 - - - C5 - E5 - - -','D5 - - - B4 - G4 - D4 - - - - - - -','D4 - G4 - B4 - D5 - - - B4 - D5 - - -','C5 - - - G4 - E4 - G4 - - - . . . .'],hi:'br'},
 st3:{bpm:112,li:'oud',bass:'dum',roots:['D2','D2','C2','D2'],dr:['d..e..d.d..e.e..','....h.......h...'],lead:[
  'D5 - Eb5 - F#5 - - - G5 F#5 Eb5 - D5 - - -','A4 - Bb4 - A4 - G4 - F#4 - G4 - A4 - - -','D5 - Eb5 - F#5 - G5 - A5 - Bb5 - A5 G5 F#5 -','G5 - F#5 - Eb5 - - - D5 - - - . . . .']},
 st4:{bpm:132,li:'xy',bass:'oct',roots:['C3','G2','A2','C3'],dr:['c...c...c...c...','k..t..k.t.k..t..'],lead:[
  'E5 G5 A5 G5 E5 D5 C5 D5 E5 - G5 - A5 - - -','C6 A5 G5 A5 G5 E5 D5 E5 G5 - - - E5 - - -','A5 G5 E5 G5 A5 C6 D6 C6 A5 - G5 - E5 - D5 -','C5 D5 E5 G5 E5 D5 C5 - A4 - C5 - - - . .']},
 st5:{bpm:104,li:'pipe',drone:['A2','A3'],dr:['k.......k.......','s.s.sss.s.s.s.ss'],lead:[
  'A4 - C#5 E5 - - E5 - F#5 E5 - - C#5 - A4 -','B4 - D5 F#5 - - F#5 - G5 F#5 - - D5 - B4 -','A4 - C#5 E5 - - A5 - G5 - E5 - C#5 - E5 -','D5 - B4 - G4 - B4 - A4 - - - - - . .']},
 st6:{bpm:132,li:'bow',drone:['A2','E3'],dr:['k..k.k..k..k.k..','..h...h...h...hh'],lead:[
  'A4 - - - C5 D5 E5 - G5 - E5 D5 E5 - - -','D5 - C5 A4 C5 - D5 - E5 - - - D5 C5 A4 -','E5 - G5 A5 G5 - E5 - D5 E5 G5 - E5 - D5 -','C5 - D5 C5 A4 - G4 - A4 - - - - - . .']},
 st7:{bpm:124,li:'ber',bass:'funk',roots:['G2','D2','G2','D2'],dr:['k..t..k.t.k.t...','h.hhh.hhh.hhh.hh','c...c.c.c...c.c.'],lead:[
  'G4 - B4 - D5 - - B4 C5 - B4 - A4 - G4 -','A4 - C5 - E5 - - C5 D5 - C5 - B4 - A4 -','G4 - B4 - D5 - G5 - F5 - D5 - C5 - B4 -','A4 - B4 - G4 - - - . . G4 A4 B4 - . .']},
 st8:{bpm:146,li:'sq',bass:'oct',roots:['D2','D2','Bb1','A1'],dr:['k.k.s..kk.k.s.k.','h.h.h.h.h.h.h.hh'],lead:[
  'D5 - - D5 F5 - D5 - Ab5 - G5 - F5 - D5 -','C5 - D5 - - - A4 - Bb4 - C5 - D5 - - -','D5 - F5 - A5 - - Bb5 A5 - G5 - F5 - E5 -','D5 - - - C#5 - - - D5 - - - . . . .'],harm:[
  'A4 - - A4 D5 - A4 - F5 - E5 - D5 - A4 -','A4 - Bb4 - - - F4 - G4 - A4 - Bb4 - - -','A4 - D5 - F5 - - G5 F5 - E5 - D5 - C#5 -','A4 - - - A4 - - - A4 - - - . . . .'],hi:'br'},
 st9:{bpm:138,li:'pl',bass:'oct',roots:['E2','E2','D2','B1'],dr:['k..k..k.k..k..k.','..s...s...s...s.'],lead:[
  'E5 - G5 - A5 - B5 - D6 - B5 - A5 - G5 -','E5 - - - D5 - E5 - G5 - - - - - . .','A5 - B5 - D6 - E6 - D6 - B5 - A5 - G5 -','B5 - A5 - G5 - E5 - E5 - - - . . . .']},
 st10:{bpm:128,li:'pipe',bass:'oct',roots:['A1','A1','F1','G1'],dr:['k...k.k.k...k...','....s.......s...'],lead:[
  'A5 - - C6 D6 - E6 - D6 - C6 - A5 - - -','G5 - A5 - C6 - D6 - E6 - - - . . . .','E6 - G6 - E6 - D6 - C6 - D6 - A5 - - -','C6 - A5 - G5 - E5 - A5 - - - . . . .']},
 st11:{bpm:150,li:'br',bass:'oct',roots:['D2','D2','A1','A1'],dr:['k..k..k.k..k..k.','....s.......s..s'],lead:[
  'D5 - F5 - A5 - - - G5 - F5 - E5 - D5 -','C5 - D5 - E5 - F5 - E5 - - - . . . .','D5 - F5 - A5 - D6 - C6 - A5 - G5 - F5 -','E5 - - - A4 - C5 - D5 - - - . . . .']},
 st12:{bpm:128,li:'oud',bass:'oct',roots:['E2','E2','F2','E2'],dr:['k..k....k.k.....','....s.......s...'],lead:[
  'E5 - F5 - G5 - A5 - G5 - F5 - E5 - - -','B4 - C5 - D5 - E5 - F5 - E5 - . . . .','A5 - G5 - F5 - E5 - F5 - G5 - A5 - - -','G5 - F5 - E5 - D5 - E5 - - - . . . .']},
 st13:{bpm:124,li:'xy',bass:'oct',roots:['C2','C2','A1','G1'],dr:['k...k...k...k...','..s...s...s...s.'],lead:[
  'C6 - D6 - E6 - G6 - E6 - D6 - C6 - - -','A5 - C6 - D6 - E6 - D6 - - - . . . .','G6 - E6 - D6 - C6 - D6 - E6 - G6 - - -','E6 - D6 - C6 - A5 - C6 - - - . . . .']},
 st14:{bpm:112,li:'bow',bass:'oct',roots:['A1','A1','G1','E1'],dr:['k.......k.k.....','....s.......s...'],lead:[
  'A4 - - - C5 - E5 - D5 - - - C5 - B4 -','A4 - - - G4 - A4 - B4 - - - . . . .','E5 - - - D5 - C5 - D5 - E5 - G5 - - -','E5 - D5 - C5 - B4 - A4 - - - . . . .']},
 st15:{bpm:156,li:'sq',bass:'oct',roots:['G2','G2','C2','D2'],dr:['k..k..k.k..k..k.','....s..s....s.s.'],lead:[
  'G5 - B5 - D6 - B5 - C6 - A5 - B5 - G5 -','A5 - - - D5 - - - G5 - - - . . . .','D6 - E6 - D6 - B5 - C6 - B5 - A5 - G5 -','A5 - B5 - A5 - E5 - G5 - - - . . . .']},
 st24:{bpm:104,li:'sq',bass:'oct',roots:['D2','D2','Bb1','C2'],dr:['k..k..k.k.k.....','....s.......s..s'],lead:[
  'D5 - - - F5 - E5 - D5 - - - A4 - - -','Bb4 - - - C5 - D5 - E5 - F5 - E5 - - -','D5 - F5 - A5 - - - G5 - F5 - E5 - D5 -','C5 - D5 - E5 - C5 - D5 - - - . . . .']},
 st25:{bpm:148,li:'sq',bass:'pulse',roots:['E2','E2','C2','D2'],dr:['k.k.s.k.k.k.s.kk','h.h.h.h.h.h.h.h.'],lead:[
  'E5 - G5 - B5 - G5 - E5 - D5 - E5 - - -','G5 - A5 - B5 - D6 - B5 - - - . . . .','C6 - B5 - A5 - G5 - A5 - B5 - G5 - E5 -','D5 - E5 - G5 - E5 - E5 - - - . . . .']},
 st26:{bpm:96,li:'bow',bass:'oct',roots:['E2','C2','D2','B1'],dr:['k.......k.......','........s.......'],lead:[
  'E5 - - - G5 - F5 - E5 - - - B4 - - -','C5 - - - D5 - E5 - D5 - - - . . . .','E5 - G5 - B5 - - - A5 - G5 - F5 - E5 -','D5 - - - B4 - - - E5 - - - . . . .']},
 st27:{bpm:128,li:'xy',bass:'oom',roots:['D2','D2','A1','C2'],dr:['d..e..d.d.e.d...','h.h.h.h.h.h.h.h.'],lead:[
  'D5 - F5 G5 A5 - G5 F5 E5 - D5 - F5 - - -','A5 - G5 F5 G5 - A5 - D6 - C6 - A5 - - -','F5 G5 A5 - C6 - A5 G5 F5 - E5 - D5 - - -','E5 - F5 - G5 - E5 - D5 - - - . . . .']},
 st28:{bpm:100,li:'sq',bass:'oct',roots:['A1','F1','G1','E1'],dr:['k.....k.k.......','....s.......s...'],lead:[
  'A4 - - - E5 - - - D5 - C5 - B4 - - -','C5 - - - A4 - - - B4 - - - . . . .','E5 - - - A5 - - - G5 - F5 - E5 - - -','D5 - C5 - B4 - G4 - A4 - - - . . . .']},
 st29:{bpm:132,li:'xy',bass:'dum',roots:['G2','G2','F2','G2'],dr:['d.e.d..ed.e.d.e.','h..h..h.h..h..h.'],lead:[
  'G5 - Bb5 - C6 - Bb5 G5 F5 - G5 - - - . .','D5 - F5 - G5 - F5 D5 C5 - D5 - - - . .','G5 - C6 - Bb5 - G5 - F5 - D5 - F5 - G5 -','Bb5 - G5 - F5 - D5 - G5 - - - . . . .']},
 st30:{bpm:118,li:'xy',bass:'oom',roots:['F2','C2','D2','Bb1'],dr:['k...s...k.k.s...','h.h.h.h.h.h.h.h.'],lead:[
  'F5 - G5 - A5 - C6 - A5 - G5 - F5 - - -','D5 - F5 - G5 - A5 - G5 - - - . . . .','C6 - D6 - C6 - A5 - G5 - F5 - G5 - A5 -','F5 - D5 - C5 - D5 - F5 - - - . . . .']},
 st31:{bpm:140,li:'sq',bass:'pulse',roots:['C2','C2','G1','Ab1'],dr:['k.k.k.k.k.k.k.k.','..h...h...h...h.'],lead:[
  'C5 G5 C5 G5 Eb5 G5 Eb5 G5 D5 G5 D5 G5 C5 - - -','Ab4 Eb5 Ab4 Eb5 C5 Eb5 C5 Eb5 G4 D5 G4 D5 B4 - - -','C6 - B5 - G5 - Eb5 - D5 - C5 - D5 - Eb5 -','F5 - Eb5 - D5 - B4 - C5 - - - . . . .']},
 st16:{bpm:120,li:'xy',bass:'oom',roots:['F2','Bb2','C3','F2'],dr:['k..s..k.k..s....','h.h.h.h.h.h.h.h.'],lead:[
  'A4 - C5 - F5 - - - E5 - C5 - A4 - - -','Bb4 - D5 - F5 - - - G5 - F5 - D5 - - -','C5 - E5 - G5 - - - A5 - G5 - E5 - C5 -','F5 - - - E5 - C5 - F5 - - - . . . .']},
 st17:{bpm:136,li:'pl',bass:'pulse',roots:['D2','G2','A2','D2'],dr:['k...s...k.k.s...','h.hhh.hhh.hhh.hh'],lead:[
  'D5 - F5 - A5 - - - G5 F5 E5 - D5 - - -','G4 - Bb4 - D5 - - - C5 Bb4 A4 - G4 - - -','A4 - C#5 - E5 - G5 - F5 - E5 - D5 - C#5 -','D5 - - - A4 - - - D5 - - - . . . .']},
 st18:{bpm:126,li:'br',bass:'funk',roots:['E2','E2','A2','B2'],dr:['k..t..k.t.k..t..','c.c..c.c.c..c.c.'],lead:[
  'E5 - G5 - A5 - - - B5 - A5 - G5 - E5 -','E5 - D5 - B4 - - - D5 - E5 - - - . .','A4 - C5 - E5 - - - G5 - E5 - C5 - A4 -','B4 - D5 - F#5 - - - E5 - - - . . . .']},
 st19:{bpm:116,li:'oud',drone:['D2','A2'],dr:['d..e..d.d.e.e...','....h.......h...'],lead:[
  'D5 - Eb5 - F#5 - G5 - A5 - - - G5 F#5 Eb5 -','D5 - - - C5 - Bb4 - A4 - - - G4 - A4 -','Bb4 - A4 - G4 - F#4 - G4 - A4 - Bb4 - C5 -','D5 - - - - - . . A4 - - - D5 - . .']},
 st20:{bpm:108,li:'bow',drone:['E2','B2'],dr:['k.......k.k.....','....s.......s...'],lead:[
  'E5 - - - G5 - F#5 - E5 - - - B4 - - -','C5 - - - D5 - E5 - D5 - - - A4 - - -','E5 - G5 - B5 - - - A5 - G5 - F#5 - - -','E5 - - - - - . . B4 - - - E5 - . .']},
 st21:{bpm:122,li:'xy',bass:'oct',roots:['C3','C3','Bb2','G2'],dr:['c..c..c.c..c..c.','k...t...k...t...'],lead:[
  'C5 D5 E5 G5 - - E5 D5 C5 - - - G4 - - -','C5 D5 E5 G5 - - A5 G5 E5 - - - - - - -','D5 - C5 - Bb4 - - - C5 - D5 - - - . .','G4 - C5 - D5 - E5 - C5 - - - . . . .']},
 st22:{bpm:130,li:'pipe',bass:'oct',roots:['A2','F2','G2','A2'],dr:['k..k..k.k..k..k.','..h...h...h...h.'],lead:[
  'A4 - C5 - D5 - E5 - G5 - E5 - D5 - C5 -','D5 - - - C5 - A4 - G4 - A4 - - - - -','A4 - C5 - D5 - E5 - G5 - A5 - G5 - E5 -','D5 - E5 - C5 - - - A4 - - - . . . .']},
 st23:{bpm:112,li:'oud',bass:'dum',roots:['C2','C2','Bb1','C2'],dr:['d..e..d.d..e.e..','h...h...h...h...'],lead:[
  'C5 - Db5 - E5 - F5 - G5 - - - F5 E5 Db5 -','C5 - - - Bb4 - Ab4 - G4 - - - Ab4 - Bb4 -','C5 - Db5 - E5 - F5 - G5 - Ab5 - G5 F5 E5 -','F5 - E5 - Db5 - - - C5 - - - . . . .']},
 win:{bpm:150,li:'sq',once:1,lead:['G4 C5 E5 G5 - - E5 G5 - - - - - - - - . . . .'],harm:['E4 G4 C5 E5 - - C5 E5 - - - - - - - - . . . .'],hi:'sq'},
 lose:{bpm:96,li:'sq',once:1,lead:['C5 - B4 - Bb4 - A4 - - - Ab4 - - - G4 - - - - - - - . . . .']},
 champ:{bpm:132,li:'br',once:1,dr:['k...k...k...k.kk'],lead:['C5 - C5 C5 G5 - - - E5 - G5 - C6 - - -','A5 - - - B5 - - - C6 - - - - - - -','. . . .'],harm:['G4 - G4 G4 E5 - - - C5 - E5 - G5 - - -','F5 - - - G5 - - - E5 - - - - - - -','. . . .'],hi:'br'}
};
for(const k in SONGS)SONGS[k].name=k;
function sched(){if(!AC||!BGM||AC.state!=='running')return;const S=BGM,sd=60/S.bpm/4;
 if(nextT<AC.currentTime-.2)nextT=AC.currentTime+.02;
 while(nextT<AC.currentTime+.12){
  if(S.once&&step>=S.L.length){BGM=null;want=null;return}
  const play=(arr,ins)=>{if(!arr)return;const n=arr[step%arr.length];if(n>=0){let h=1;while(h<arr.length&&arr[(step+h)%arr.length]===-1)h++;INS[ins](hz(n),nextT,h*sd*.95)}};
  play(S.L,S.li);play(S.B,'bass');play(S.H,S.hi);
  if(S.dr)for(const p of S.dr){const ch=p[step%p.length];if(DR[ch])DR[ch](nextT)}
  nextT+=sd;step++}}
function stopSong(){BGM=null;if(!AC)return;for(const[o,gn]of drone){try{setGain(gn,0);o.stop();gn.disconnect()}catch(e){}}drone=[]}
function startSong(name){stopSong();const S=SONGS[name];if(!S||!CFG.bgm)return;
 if(!S.L){S.L=parse(S.lead.join(' '));if(S.roots)S.B=S.roots.flatMap(r=>BP[S.bass].map(x=>x==='-'?-1:x==='.'?-2:midi(r)+x));if(S.harm)S.H=parse(S.harm.join(' '))}
 BGM=S;step=0;nextT=AC.currentTime+.06;
 if(S.drone)for(const n of S.drone){const o=AC.createOscillator(),gn=AC.createGain(),b=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz(midi(n));b.type='lowpass';b.frequency.value=900;gn.gain.setValueAtTime(.0001,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.022,AC.currentTime+.5);o.connect(b).connect(gn).connect(BGG);o.start();drone.push([o,gn])}}
function music(name){want=name;if(!AC)return;if(BGM&&BGM.name===name)return;try{startSong(name)}catch(e){}}
function setDuck(v){duck=v;if(BGG)setGain(BGG,CFG.bgm*duck)}

/* ---------- game state ---------- */
let MUTE=false,PRED=false,FXK=null,freeMode=false,freeP=0,mode='title',M=null,PR=[],ZN=[],TP=[],FX=[],stop=0,shake=0,freeze=0,frz=null,fc=0,pick=0,ladder=[],li=0,msgS='',msgT=0,cfgBack='title';
/* colour variations (drawing only): index 0 = original */
const ALT=[
 [{gi:'#1c1c24',gi2:'#3a3a48',pants:'#1c1c24',belt:'#c1121f'},{gi:'#2456d6',gi2:'#163a9a',pants:'#2456d6',belt:'#f3f0e6'},{gi:'#b3202c',gi2:'#7a1020',pants:'#b3202c',belt:'#111111'}],
 [{gi:'#18181c',gi2:'#f7f7f7',pants:'#18181c',belt:'#f7f7f7'},{gi:'#ffd6e5',gi2:'#d23c6e',pants:'#ffd6e5',belt:'#d23c6e'},{gi:'#dff1ff',gi2:'#2a6fb0',pants:'#dff1ff',belt:'#2a6fb0'}],
 [{hair:'#d62828',pants:'#d62828',belt:'#f7f7f7',band:'#f7f7f7'},{hair:'#7b2cbf',pants:'#7b2cbf',belt:'#ffd23f',band:'#ffd23f'},{hair:'#26262e',pants:'#26262e',belt:'#c0c0c8',band:'#c0c0c8'}],
 [{gi:'#5a2a82',gi2:'#e0b040',pants:'#d8c8f0',fist:'#2456d6',feet:'#2456d6'},{gi:'#1a1a1a',gi2:'#e8452c',pants:'#3a3a3a',fist:'#e8452c',feet:'#e8452c'},{gi:'#f4f1e8',gi2:'#2a6fb0',pants:'#2a6fb0',fist:'#f4f1e8',feet:'#2a6fb0'}],
 [{pants:'#d62828',armband:'#2456d6'},{pants:'#1a1a1a',armband:'#ffd23f',belt:'#ffd23f'},{pants:'#1fae63',armband:'#ffffff'}],
 [{kilt:'#b3202c'},{kilt:'#1d3f8a',shin:'#dfe6f0'},{kilt:'#2a2a2a',gi:'#3a3a40',belt:'#111111'}],
 [{gi:'#b3202c',belt:'#ffd23f'},{gi:'#1f7a4a',belt:'#c1121f'},{gi:'#5a2a82',belt:'#e0b040'}],
 [{pants:'#2a6fb0',belt:'#ffd23f'},{pants:'#c1121f',belt:'#1fae63'},{pants:'#1a1a1a',belt:'#ffd23f'}],
 [{gi:'#e9e4da',gi2:'#231a2e',pants:'#e9e4da',belt:'#231a2e'}],
 [{gi:'#1f3a7a',pants:'#2a2a3a'}],
 [{gi:'#2a2040',gi2:'#d23c6e',pants:'#d23c6e',feet:'#2a2040'}],
 [{pants:'#7a1020',belt:'#ffd23f',band:'#ffd23f'}],
 [{gi:'#2a2a3a',gi2:'#c0c0c8',pants:'#2a2a3a',belt:'#e0b040'}],
 [{gi:'#4a4a58',gi2:'#e0b040',pants:'#1a1a1a',feet:'#4a4a58'}],
 [{gi:'#2a5a4a',shin:'#2a5a4a',fist:'#2a5a4a',kilt:'#1d3f8a'}],
 [{gi:'#7a1020',gi2:'#f4f1e8',pants:'#7a1020',belt:'#f4f1e8',feet:'#f4f1e8'}],
 [{gi:'#e76f51',pants:'#7a2a1a',hb:'#2a9d8f'},{gi:'#1a1a2a',pants:'#3a3a5a',belt:'#ffffff'},{gi:'#f4f1e8',pants:'#2a6fb0',belt:'#2a6fb0'}],
 [{gi:'#f4f1e8',gi2:'#1d3557',pants:'#f4f1e8',belt:'#1d3557'},{gi:'#2a2a2a',gi2:'#ffd23f',pants:'#2a2a2a',belt:'#ffd23f'},{gi:'#7a1f4a',gi2:'#f4f1e8',pants:'#7a1f4a',belt:'#f4f1e8'}],
 [{pants:'#c1121f',belt:'#c1121f'},{pants:'#1fae63',belt:'#1fae63'},{pants:'#2a2a2a',belt:'#2a2a2a',band:'#e9c46a',fist:'#e9c46a'}],
 [{pants:'#2a9d8f',gi2:'#264653',belt:'#264653'},{pants:'#f4f1e8',gi2:'#c1121f',belt:'#c1121f'},{pants:'#5a2a82',gi2:'#e0b040',belt:'#e0b040'}],
 [{gi:'#b3202c',gi2:'#f4f1e8',pants:'#3a1a1a'},{gi:'#2a6f4a',gi2:'#e9c46a',pants:'#1a3a2a'},{gi:'#f4f1e8',gi2:'#457b9d',pants:'#457b9d'}],
 [{gi:'#7a1020',gi2:'#e0b040',pants:'#7a1020',hb:'#f4f1e8'},{gi:'#1f5a8a',gi2:'#f4f1e8',pants:'#1f5a8a'},{gi:'#f4f1e8',gi2:'#2b2d42',pants:'#2b2d42',belt:'#2b2d42'}],
 [{gi:'#c1121f',pants:'#c1121f',belt:'#ffd23f'},{gi:'#f4f1e8',pants:'#f4f1e8',belt:'#1f6fb2'},{gi:'#1a1a1a',pants:'#1a1a1a',belt:'#e63946'}],
 [{pants:'#7a1020',thigh:'#7a1020',belt:'#7a1020'},{pants:'#2a2a3a',thigh:'#2a2a3a',belt:'#2a2a3a'},{pants:'#e0b040',thigh:'#e0b040',belt:'#2a6f4a'}]];
ALT.push([{gi:'#2a3038',skin:'#3a424c',gi2:'#5fd3ff',belt:'#5fd3ff',pants:'#2a3038'}],[{gi:'#4a2a5a',skin:'#5a4a6a',pants:'#2a1a3a',hair:'#f4e0ff'}],[{gi:'#3a3a40',pants:'#2a2a30',gi2:'#ff5a5a',fist:'#3a3a40'}],[{gi:'#1f6a4a',skin:'#8a5ad0',pants:'#f4f1e8'}],[{gi:'#4a1f6a',skin:'#a8c8f0',pants:'#2a1240'}],[{gi:'#5a2a2a',pants:'#2a1a1a',armband:'#c9a227'}],[{gi:'#7a1020',pants:'#3a0a10',gi2:'#ffd23f'}],[{gi:'#2a2a30',skin:'#9aa4b0',fist:'#9aa4b0',gi2:'#c0c8d0',belt:'#c0c8d0',pants:'#1a1a20'}]);
const cvN=ci=>1+(ALT[ci]?ALT[ci].length:0),CVC={};
function cOf(ci,v){if(!v||!ALT[ci]||!ALT[ci][v-1])return CH[ci];const k=ci+':'+v;return CVC[k]||(CVC[k]=Object.assign({},CH[ci],{col:Object.assign({},CH[ci].col,ALT[ci][v-1])}))}
const swatch=(ci,v)=>{const C=cOf(ci,v).col,m=C.gi&&C.gi!=='skin'?C.gi:C.pants;return m==='skin'?C.skin:m};
function myCv(ci){try{const o=JSON.parse(localStorage.getItem('senpu.cv')||'{}');const v=o[ci]|0;return v<cvN(ci)?v:0}catch(e){return 0}}
function setCv(ci,v){try{const o=JSON.parse(localStorage.getItem('senpu.cv')||'{}');o[ci]=v;localStorage.setItem('senpu.cv',JSON.stringify(o))}catch(e){}}
const fixCv=(c1,c2,a,b)=>[a,c1===c2&&a===b?(b+1)%cvN(c2):b];
/* fair boss: in free versus, online and training a boss has less HP and power and a shorter clone, so it is closer to the regular fighters. The arcade boss fight keeps the full boss */
const FAIRC={};
/* boss stats outside the arcade boss fight: HP×hm (max hp), power×pm (max pc), shadows/clones ×gpw, Morag's mist ×mistX instead of ×1.5, fog healing fogH a frame */
const FAIRT={hp:115,hm:.75,pc:.98,pm:.82,gpw:.6,mistX:1.15,fogH:.03};
/* per-boss extra trim, from CPU-vs-CPU win rates against the regulars */
const FAIRB={GENSAI:{gpw:.2,pm:.64,hs:24,hp:105},MORAG:{pm:.74,mistX:1,mistD:.55},YAK:{pm:.72,hp:108},HANEUL:{pm:.78},VOLKA:{pm:.7,hp:108,lvD:.07},AMADOU:{pm:.68,hp:106},'LE VIDE':{pm:.7},VIRANA:{pm:.7},'RATU GELAP':{pm:.6,hp:100,tearH:.02},'THUY LONG':{pm:.82},ZAMAN:{pm:.6,hp:100}};
function fairC(ci){const c=CH[ci];if(!c.boss)return c;if(!FAIRC[ci]){const T=Object.assign({},FAIRT,FAIRB[c.n]||{}),mv={};for(const k in c.mv){mv[k]=Object.assign({},c.mv[k]);if(mv[k].ty==='clone')mv[k].dur=150;if(mv[k].echo2)mv[k].echo2=150;if(T.hs&&mv[k].hs)mv[k].hs=T.hs;if(mv[k].ty==='mist'&&T.mistD)mv[k].dur=Math.round(mv[k].dur*T.mistD)}FAIRC[ci]=Object.assign({},c,{hp:Math.min(T.hp,Math.round(c.hp*T.hm)),pow:Math.round(Math.min(T.pc,c.pow*T.pm)*100)/100,mv,fair:1,gpw:T.gpw,mistX:T.mistX,fogH:T.fogH,lvD:T.lvD,tearH:T.tearH})}return FAIRC[ci]}
const cOfM=ci=>(freeMode||(M&&(M.net||M.train)))?fairC(ci):CH[ci];
const mkF=(ci,x,dir)=>({c:cOfM(ci),ci,x,y:GY,vx:0,vy:0,dir,hp:cOfM(ci).hp,tr:1,st:'idle',t:0,atk:null,at:0,hd:0,aa:0,stun:0,gauge:0,guard:false,flash:0,inv:0,land:0,cr:0,blk:0,ai:null,m:null,mk:'',hist:[],armor:0,thr:0,bonus:1});
function newMatch(c1,c2,demo){const L=[[.3,.36,.42,.48,.55],[.42,.52,.62,.72,.82],[.7,.77,.84,.9,.95]];M={c1,c2,demo,cv:fixCv(c1,c2,demo?0:myCv(c1),0),round:1,wins:[0,0],stage:c2,adv:demo?1:CFG.adv?1:0,need:demo?2:CFG.rounds,lvl:demo?.55:Math.min(.97,L[CFG.cpu][freeMode?2:Math.min(4,Math.round(li*4/Math.max(1,ladder.length-1)))]+(CH[c2].boss&&!freeMode?.05:0))};resetRound()}
function resetRound(){const g1=M.A?M.A.gauge:0,g2=M.B?M.B.gauge:0;M.A=mkF(M.c1,150,1);M.B=mkF(M.c2,330,-1);M.A.gauge=g1;M.B.gauge=g2;if(M.cv){M.A.cv=M.cv[0];M.B.cv=M.cv[1]}M.A.player=!M.demo;M.B.player=!!M.net;if(M.im){M.A.imode=M.im[0];M.B.imode=M.im[1]}PR=[];ZN=[];TP=[];FX=[];M.ph='intro';M.pt=0;freeze=stop=0;frz=null;M.time=M.demo?60:M.tm!==undefined?M.tm:(CFG.time||Infinity);M.tick=0;M.slow=0;M.won=0}
function msg(s,t){if(!fxOk('m'+s))return;msgS=s;msgT=t}
function addCheer(f,v){if(f.roar>0)return;f.cheer=Math.min(100,(f.cheer||0)+v);if(f.cheer>=100){f.cheer=0;f.roar=600;sfx('roar');spark(f.x,f.y-80*f.c.sc,'#ffd23f',18);if(!M.demo)msg('大歓声！',40)}}
function throwSlam(f,o,m,pw){if(m===GRAB&&M&&M.tut&&f===M.A)M.tut.c.grab=1;if(f.c.cheer)addCheer(f,30);f.thr=2;const D=m===GRAB?f.thD|0:0,dm=m.dmg*pw*(D===3?.75:1);combo(f,o,dm);o.hp=Math.max(0,o.hp-dm);
 if(m===GRAB&&o.hp>0){const cx=v=>Math.max(XL(),Math.min(XR(),v));f.cst=.8;f.slt=f.t;f.comboT=80;
  if(D===3){o.x=cx(f.x+f.dir*12*f.c.sc);knock(o,f.dir,-6.2,.18);o.jug=1;if(M&&M.tut&&f===M.A)M.tut.c.upg=1;if(!M.demo)msg('上投げ！',26)}
  else if(D===2){o.x=cx(f.x-f.dir*30*f.c.sc);knock(o,-f.dir,-4.6,3.4);f.slt=f.t+6}
  else{o.x=cx(f.x+f.dir*30*f.c.sc);knock(o,f.dir,-4.6,3.4);f.slt=f.t+6}}
 else knock(o,f.dir,-5.5,3);gain(f,m.dmg);spark(o.x,o.y-40,'#ffb347',14);sfx('slam');stop=8;shake=7;hype=1}
/* dash: tap forward twice quickly; backstep: tap back twice */
function dashIn(f,I){const fw=f.dir>0?I.r:I.l,bk=f.dir>0?I.l:I.r,free=['idle','walk'].includes(f.st)&&f.y>=GY&&!I.u&&!I.d;
 if(fw&&!f.pf){if(free&&f.lfF&&f.n-f.lfF<=22){f.st='dash';f.t=0;f.lfF=0;sfx('dash')}else f.lfF=f.n}
 if(bk&&!f.pb){if(free&&f.lfB&&f.n-f.lfB<=22){f.st='bstep';f.t=0;f.vy=-2.2;f.lfB=0;sfx('swing')}else f.lfB=f.n}
 f.pf=fw;f.pb=bk}
function combo(a,d,dmg){const cont=(d.st==='stun'&&!d.blk)||(d.st==='down'&&d.jug>0);a.combo=cont?(a.combo||1)+1:1;a.cdmg=(cont?a.cdmg||0:0)+dmg;a.comboT=a.combo>=2||(M&&M.train)?80:0}
const gain=(f,v)=>{if(!(f.st==='sp'&&f.mk==='x'))f.gauge=Math.min(100,f.gauge+v)};
const isCr=d=>d.st==='crouch'||(d.st==='atk'&&NA(d,d.atk).cr)||(d.st==='stun'&&d.cr);
function box(f,rg,b){if(f.hot>0)rg*=1.4;const s=f.c.sc,x1=f.x+f.dir*4*s,x2=f.x+f.dir*(8+rg)*s;return[Math.min(x1,x2),Math.max(x1,x2),f.y+b[0]*s,f.y+b[1]*s]}
function hurt(d){const s=d.c.sc,top=(d.st==='jump'||(d.st==='sp'&&d.y<GY))?62:(isCr(d)?50:72);return[d.x-12*s,d.x+12*s,d.y-top*s,d.y]}
const ov=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
function spark(x,y,c,n){if(!fxOk('p'+c))return;for(let k=0;k<n;k++){const a=Math.random()*6.28,v=1+Math.random()*3;FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:10+Math.random()*8,c,s:2})}FX.push({x,y,ring:1,l:7,c})}
function dust(x){if(!fxOk('d'))return;for(let k=0;k<6;k++)FX.push({x:x+(Math.random()-.5)*20,y:GY-2,vx:(Math.random()-.5)*1.5,vy:-Math.random(),l:16,c:'rgba(220,200,170,.8)',s:3})}
function knock(d,sg,vy,vx){d.st='down';d.t=0;d.vy=vy||-3.6;d.vx=sg*(vx||2.2);d.y=Math.min(d.y,GY-1);d.land=0;d.atk=null;d.flash=6}
function hit(a,d,bx,dmg,h,kb,o){
 o=o||{};if(d.inv>0||(d.st==='down'&&!(d.jug>0&&d.y<GY-2))||d.st==='ko')return 0;if(a.mist>0)dmg*=a.c.mistX||1.5;if(a.fest>0)dmg*=1.3;if(d.pdg>0&&(o.proj||h==='high')){if(!(d.pds>0)){d.pds=10;spark(d.x,d.y-56*d.c.sc,'#9be3b0',6);sfx('sway')}return 0}if(a.roar>0)dmg*=1.25;if(a.hot>0)dmg*=1.15;if(a.c.masks&&a.msk===0)dmg*=1.25;if(d.c.vide)dmg*=1+.15*vst(d);if(d.c.six&&d.stc===1)dmg*=.8;
 const hb=hurt(d);if(!ov(bx,hb))return 0;
 if(h==='low'&&d.st==='atk'&&NA(d,d.atk).lowInv&&d.t<NA(d,d.atk).s+NA(d,d.atk).a+2)return 0;
 const sg=o.sg||(Math.sign(d.x-a.x)||a.dir),cr=isCr(d),gr=d.y>=GY;
 if(d.c.weave&&!(d.wcd>0)&&gr&&['idle','walk'].includes(d.st)&&!o.ub&&(h==='high'||h==='air'||(o.proj&&h!=='low'))){d.wcd=100;d.wv=16;d.wbon=50;d.inv=14;d.x=Math.max(XL(),Math.min(XR(),d.x+sg*6));spark(d.x,d.y-56*d.c.sc,'#ffe08a',7);sfx('sway');return 0}
 if(d.c.ginga&&h==='low'&&gr&&(d.fest>0||(['idle','walk'].includes(d.st)&&(d.gt||0)%36>=18)))return 0;
 const px=sg>0?Math.max(bx[0],hb[0]):Math.min(bx[1],hb[1]),py=(Math.max(bx[2],hb[2])+Math.min(bx[3],hb[3]))/2;
 if(d.st==='sp'&&d.m.ty==='counter'&&d.t>=d.m.st&&d.t<d.m.st+d.m.dur){
  spark(px,py,'#ffffff',12);sfx('parry');stop=10;d.t=d.m.st+d.m.dur;d.cth=1;
  if(!o.proj&&a!==d){let ks=-sg;if(d.m.mirror){d.x=Math.max(XL(),Math.min(XR(),a.x+(Math.sign(a.x-d.x)||1)*30*d.c.sc));d.dir=a.x>=d.x?1:-1;d.mist=90;ks=Math.sign(a.x-d.x)||1;sfx('wave')}combo(d,a,d.m.dmg*d.c.pow*d.bonus);a.hp=Math.max(0,a.hp-d.m.dmg*d.c.pow*d.bonus);knock(a,ks,-3,2.4);gain(d,10);shake=5}
  return 1}
 if(d.st==='sp'&&d.armor&&d.t>=d.m.st){d.armor=0;d.hp=Math.max(1,d.hp-dmg*.5);d.flash=6;spark(px,py,'#ffd23f',8);sfx('armor');stop=4;return 2}
 const can=d.guard&&gr&&!o.ub&&(['idle','walk','crouch'].includes(d.st)||(d.st==='stun'&&d.blk));
 const ok=can&&!(h==='low'&&!cr)&&!(h==='air'&&cr);
 if(ok&&M&&M.tut&&d===M.A)M.tut.c.blk=(M.tut.c.blk||0)+1;
 if(ok&&d.curse&&d.curse.o===a){d.curse=null;spark(d.x,d.y-90*d.c.sc,'#7dff7d',8)}
 if(ok&&a.c.lava)addHeat(a,6);
 /* Amadou: a guard while holding 2+ charges is a shock (stun and a little damage) */
 if(ok&&a.c.thunder){if((d.elc||0)>=2){d.elc=0;d.elcT=0;d.st='stun';d.stun=34;d.blk=0;d.cr=0;d.t=0;d.atk=null;d.vx=sg*1.5;const sd=6*a.c.pow;combo(a,d,sd);d.hp=Math.max(1,d.hp-sd);d.flash=8;spark(d.x,d.y-50*d.c.sc,'#fff07a',16);sfx('gb');stop=8;shake=5;if(!M.demo)msg('SHOCK!',36);return 2}d.elc=(d.elc||0)+1;d.elcT=300}
 if(ok){d.st='stun';d.stun=o.gb?28:(o.bs||11);d.blk=1;d.cr=cr;d.t=0;d.vx=sg*kb*.9;if(o.chip)d.hp=Math.max(1,d.hp-o.chip);spark(px,py,o.gb?'#ffd23f':'#8fd3ff',o.gb?12:6);sfx(o.gb?'gb':'block');stop=o.gb?7:3;gain(a,dmg*.5);gain(d,dmg*.6);if(o.gb&&!M.demo)msg('GUARD BREAK',40);return 1}
 if(a.curse&&a.curse.o===d){a.curse=null;spark(a.x,a.y-90*a.c.sc,'#7dff7d',8)}
 if(d.c.heavy&&gr&&dmg<9&&!o.kd&&!o.gb&&['idle','walk','crouch','atk'].includes(d.st)){combo(a,d,dmg);d.hp=Math.max(0,d.hp-dmg);d.flash=6;spark(px,py,'#ffd23f',6);sfx('armor');stop=3;gain(a,dmg);if(d.hp<=0)knock(d,sg);return 2}
 if(d.gbd===2){dmg*=.6;if(M&&M.tut&&a===M.A)M.tut.c.gbn=1}
 {const n=(d.st==='stun'&&!d.blk)||(d.st==='down'&&d.jug>0)?(a.combo||1)+1:1;
  /* combo scaling: from the 3rd hit −12% per hit; a combo started with a light punch is ×0.85 throughout; the floor is 30% for normals, 40% for SP moves, 60% for SP MAX moves (so ending a combo with a big move pays off) */
  if(n===1)a.cst=(a.st==='atk'&&(a.atk==='P'||a.atk==='cP'))||(a.st==='jump'&&a.atk==='jP')?.85:1;
  const big=a.st==='sp'&&(a.mk==='x'||a.mk==='ax'),fl=big?.6:(a.st==='sp'||o.proj)?.4:.3;
  let sc=n>=3?Math.max(fl,1-.12*(n-2)):1;if(n>=2)sc*=a.cst||1;sc=Math.max(Math.min(sc,1),n>=2&&big?.6:0);dmg*=sc;a.csc=sc;
  if(n>=3&&M&&M.tut&&a===M.A)M.tut.c.cmb=1}
 if(a.wbon>0){dmg*=2;a.wbon=0;spark(px,py,'#ffe08a',16);if(!M.demo)msg('COUNTER!',30)}
 combo(a,d,dmg);if(M&&M.tut&&a===M.A)M.tut.c.hit=(M.tut.c.hit||0)+1;
 d.hp=Math.max(0,d.hp-dmg);gain(a,dmg*1.6);gain(d,dmg*.9);d.flash=6;d.t=0;d.atk=null;d.blk=0;
 d.clone=0;d.mist=0;d.sink=0;if(d.c.echo&&(d.shd>0||d.echo2>0)){d.shd=0;d.echo2=0;d.shc=0;spark(d.x,d.y-50*d.c.sc,'#6a3aa0',10)}if(a.c.thunder){d.elc=Math.min(3,(d.elc||0)+1);d.elcT=300}if(a.c.lava)addHeat(a,14);if(a.c.cheer)addCheer(a,dmg*(a.st==='sp'?3.2:2.2));
 if(d.hp>0&&o.zl&&gr){knock(d,sg,-8.6,.25);d.jug=1;spark(d.x,d.y-20,'#ffd23f',10);sfx('leap');if(!M.demo)msg('LAUNCH!',24)}
 else if(d.hp>0&&o.launch&&gr){knock(d,sg,-7.6,.9);d.jug=1;spark(d.x,d.y-20,'#8fe3ff',10);sfx('leap');if(!M.demo)msg('LAUNCH!',24)}
 else if(o.spike&&!d.gbd&&d.hp>0&&d.jug>0&&!gr&&d.st==='down'){d.jug++;d.gbd=1;knock(d,sg,6.5,.5);spark(px,py,'#ffffff',12);if(a.y<GY)a.vy=Math.min(a.vy,-2.6);if(M&&M.tut&&a===M.A)M.tut.c.air=1}
 else if(d.hp>0&&d.jug>0&&!gr&&d.st==='down'){d.jug++;if(M&&M.tut&&a===M.A)M.tut.c.air=1;if(d.jug<=5&&!o.kd)knock(d,sg,-3.9,1.3);else{knock(d,sg,-3.2,2.8);d.jug=0}if(a.y<GY&&!o.proj)a.vy=Math.min(a.vy,-2.4)}
 else if(o.kd||!gr||d.hp<=0){knock(d,sg,o.wb?-4:0,o.wb?5.5:0);if(o.wb)d.wb=1}
 else{d.st='stun';d.stun=o.hs||15;d.cr=cr;d.vx=sg*kb*(a.st==='atk'?.55:1)}
 if(a.c.icy&&d.hp>0){d.fz3=(d.fz3||0)+1;d.fzT=240;if(d.fz3>=3){d.fz3=0;d.fzT=0;if(d.st==='stun'){d.stun=Math.max(d.stun,48);d.frozen=48;spark(d.x,d.y-40*d.c.sc,'#e8f8ff',14);if(!M.demo)msg('FREEZE!',30)}}}
 if(o.cu&&d.hp>0)d.curse={t:o.cu,T:o.cu,o:a,d:o.cud||12};
 spark(px,py,dmg>9?'#ffb347':'#fff3a0',dmg>9?14:9);sfx(dmg>9?'big':dmg>=7?'mid':'hit');stop=dmg>9?8:5;shake=dmg>9?6:3;hype=1;
 return 2;
}
/* boss traits (v1.41.0): Le Vide's armor stage from HP, walk speed multiplier, slowing circle */
const vst=f=>{const r=f.hp/f.c.hp;return r<.34?2:r<.67?1:0};
const spdM=f=>f.c.vide?1+.15*vst(f):f.c.six?[1.2,.8,1][f.stc|0]:f.c.masks&&f.msk===1?1.45:1;
const TCR=42;
const tSlow=(d,F)=>!!(F.c.clock&&F.tcT>0&&F.tcT<240&&Math.abs(d.x-F.tcX)<TCR&&!['ko','down'].includes(d.st)&&(F.tcS>0||M.pt%2));
/* homing shots (Le Vide's armor pieces, Ratu Gelap's masks): wait -gap frames, then chase */
function homeShot(f,k,kind,dmg,r,spd,gap,kd){const s=f.c.sc;PR.push({x:Math.max(XL()-30,Math.min(XR()+30,f.x-f.dir*(10+k*16)*s)),y:f.y-(30+(k*29)%64)*s,vx:0,vy:0,gv:0,o:f,d:dmg,r,s:0,h:'mid',kind,col:'255,255,255',t:-k*gap,mh:0,hn:0,cd:0,home:spd,life:150+k*gap,kd,hs:18,k})}
function videStep(f,o){const v=vst(f);if(v>(f.vs0|0)){f.vs0=v;for(let k=0;k<2;k++)homeShot(f,k,'piece',6*f.c.pow,8,4,12,0);spark(f.x,f.y-60*f.c.sc,'#9fe8ff',12);sfx('armor')}}
function maskStep(f,o){f.mkT=(f.mkT||0)+1;if(f.mkT%300===0){f.msk=((f.msk|0)+1)%3;spark(f.x,f.y-80*f.c.sc,['#ff5a5a','#ffd23f','#5fa8ff'][f.msk],10)}if(f.msk===2&&f.hp>0)f.hp=Math.min(f.c.hp,f.hp+(f.c.tearH||.05))}
function iceStep(d){if(d.y<GY||!['idle','walk','crouch'].includes(d.st)){d.slv=0;return}d.slv=(d.slv||0)*.94+(d.st==='walk'?d.vx:0)*.06;if(d.st!=='walk'&&Math.abs(d.slv)>.05)d.x=Math.max(XL(),Math.min(XR(),d.x+d.slv))}
function spawnDragon(f,low,sd,lead,dmg){PR.push({x:sd>0?XL()-60-lead:XR()+60+lead,y:low?GY-12:GY-66,vx:sd*5.5,vy:0,gv:0,o:f,d:dmg,r:low?12:11,s:1,h:'mid',kind:'dragon',col:'90,200,255',t:0,mh:0,hn:0,cd:0,ub:1,kd:1,low:low?1:0})}
function dragonStep(f,o){f.drC=(f.drC||0)+1;if(f.drC%480===300){const k=f.drC/480|0;spawnDragon(f,k%2===0,k%4<2?1:-1,0,9*f.c.pow);sfx('wave')}}
function clockStep(f,o){f.tcC=(f.tcC||0)+1;if(f.tcC%540===300&&!(f.tcT>0)){f.tcX=Math.max(XL()+20,Math.min(XR()-20,o.x));f.tcT=300;f.tcS=0}
 if(f.tcT>0){f.tcT--;if(f.tcT<240&&f.tcS>0)f.tcS--}
 if(f.tcC%120===0){f.rw2X=f.rw1X;f.rw2H=f.rw1H;f.rw1X=f.x;f.rw1H=f.hp}}
/* Volka's heat: hits fill it; at 100 he burns for 6 seconds (reach ×1.4 in box, damage ×1.15) */
function addHeat(f,v){if(f.hot>0)return;f.heat=(f.heat||0)+v;if(f.heat>=100){f.heat=0;f.hot=360;spark(f.x,f.y-60*f.c.sc,'#ff7a1a',18);sfx('roar');if(!M.demo)msg('HEAT MAX',36)}}
/* Volka's lava floor: every 7 seconds a mark appears under the opponent; 1 second later it burns anyone but Volka standing there for 4 seconds (never KOs) */
const LVW=30;
function lavaStep(f,o){f.lvC=(f.lvC||0)+1;if(f.lvC%420===150&&!(f.lvT>0)){f.lvX=Math.max(XL()+20,Math.min(XR()-20,o.x));f.lvT=300}
 if(f.lvT>0){f.lvT--;if(f.lvT<240&&o.y>=GY&&Math.abs(o.x-f.lvX)<LVW&&o.inv<=0&&!['down','ko'].includes(o.st)&&o.hp>1){o.hp=Math.max(1,o.hp-(f.c.lvD||.11));if(f.lvT%12===0){o.flash=2;spark(o.x,GY-6,'#ff7a1a',3)}}}}
/* echo shadow (Gensai): replays the owner's attacks D frames later with weaker hits */
const recOf=f=>({x:f.x,y:f.y,dir:f.dir,st:f.st,t:f.t,atk:f.atk,at:f.at,m:f.m,mk:f.mk,aid:f.st+':'+(f.st==='jump'?f.n-f.at:f.n-f.t)});
function ghostAct(f,o,key,S,pw,col){const G=f[key]||(f[key]={c:f.c,gauge:0,hp:1,bonus:1,combo:0,dir:1,x:0,y:0});G.x=S.x;G.y=S.y;G.dir=S.dir;
 if(G.aid!==S.aid){G.aid=S.aid;G.hd=0}
 const sc=f.c.sc,op={proj:1};
 if(S.st==='atk'&&S.atk){const A=NA(G,S.atk);if(S.t>=A.s&&S.t<A.s+A.a&&!G.hd&&hit(G,o,box(G,A.rg,A.band||BAND[A.h]),A.d*pw,A.h,A.kb,{kd:A.kd,proj:1}))G.hd=1}
 else if(S.st==='jump'&&S.atk){const A=AK(G,S.atk);if(!A.shot&&S.at>=A.s&&S.at<A.s+A.a&&!G.hd&&hit(G,o,box(G,A.rg,A.band||BAND.air),A.d*pw,A.h||'air',A.kb,op))G.hd=1}
 else if(S.st==='sp'&&S.m){const m=S.m,t=S.t;
  if(m.ty==='proj'&&t===m.st){PR.push({x:S.x+S.dir*24*sc,y:m.ground?GY-7:S.y-46*sc,vx:S.dir*m.spd,vy:0,gv:0,o:f,d:m.dmg*pw,r:m.r,s:0,kd:m.kd,h:m.ground?'low':'mid',kind:m.kind||'orb',col:col||m.col||'95,211,255',t:0,mh:0,hn:0,cd:0,hs:m.hs});sfx('orb')}
  if(m.ty==='strike'&&t>=m.st&&t<m.st+m.act&&!G.hd&&hit(G,o,box(G,m.rg,m.band),m.dmg*pw,m.h||'mid',m.kb,{kd:m.kd,proj:1}))G.hd=1;
  if(m.ty==='warp'){const u=t-m.st,k=u-Math.floor(u/m.cyc)*m.cyc;if(u>=0&&k===0)G.hd=0;if(u>=0&&k>=6&&k<10&&!G.hd&&hit(G,o,box(G,m.rg,BAND.mid),m.dmg*pw,'mid',2,{chip:1,proj:1}))G.hd=1}}}
function echoStep(f,o){
 if(f.clone>0&&f.cl&&M.ph==='fight'&&f.hp>0){f.cl.forEach((off,k)=>{const x=Math.max(XL(),Math.min(XR(),f.x+off)),S=recOf(f);S.x=x;S.dir=o.x>=x?1:-1;ghostAct(f,o,k?'CG1':'CG0',S,f.c.pow*.5*(f.c.gpw||1))})}
 const D=f.c.echo;if(!D)return;f.rec=f.rec||[];
 f.rec.push(recOf(f));if(f.rec.length>D+1)f.rec.shift();
 /* the shadow is not always there: it wakes when his HP falls to half (6 s, back 10 s after it fades), and with the MAX move; a clean hit on him dispels it */
 if(M.ph==='fight'&&f.hp>0){if(f.hp<=f.c.hp*.5){if(!f.shA){f.shA=1;f.shd=360;f.shc=0;sfx('rise');spark(f.x,f.y-50*f.c.sc,'#b06aff',16);if(!M.demo)msg('影の覚醒！',50)}else if(!(f.shd>0)){f.shc=(f.shc||0)+1;if(f.shc>=600){f.shc=0;f.shd=360;sfx('rise');spark(f.x,f.y-50*f.c.sc,'#b06aff',12)}}}if(f.shd>0)f.shd--}
 const n=f.rec.length,on=f.shd>0||f.echo2>0,S=on&&n>D?f.rec[n-1-D]:null,S2=f.echo2>0&&n>20?f.rec[n-1-20]:null;f.gh=S;f.gh2=S2;
 if(M.ph!=='fight'||f.hp<=0)return;
 if(S)ghostAct(f,o,'G',S,f.c.pow*.85*(f.c.gpw||1),'110,50,160');
 if(S2)ghostAct(f,o,'G2',S2,f.c.pow*.6*(f.c.gpw||1),'110,50,160')}
/* command input */
function numOf(f,I){const fw=f.dir>0?I.r:I.l,bk=f.dir>0?I.l:I.r;return(I.d?0:I.u?6:3)+(bk?1:fw?3:2)}
function resolveMv(f,I){
 const full=f.gauge>=100,fw=f.dir>0?I.r:I.l;
 const bk=f.dir>0?I.l:I.r;
 /* SP MAX move: back (away from the opponent)＋SP when the gauge is MAX, so plain SP always stays the normal move */
 if((f.imode||CFG.input)==='btn'||!f.player){if(fw)return'f';if(I.d)return'd';return full&&bk?'x':'s'}
 const h=f.hist,cur=numOf(f,I);
 const seen=(seq,win)=>{let k=seq.length-1;for(let i=h.length-1;i>=0&&k>=0;i--){if(fc-h[i].t>win)break;if(seq[k].includes(h[i].n))k--}return k<0};
 if(full&&[6,3,9].includes(cur)&&seen([[2],[3,6],[2],[3,6]],48))return'x';
 if(cur===3&&seen([[6],[2],[3]],18))return'f';
 if([6,3,9].includes(cur)&&seen([[2],[3,6]],20))return's';
 if([4,1,7].includes(cur)&&seen([[2],[1,4]],20))return'd';
 if(full&&cur===4)return'x';
 return null;
}
function startSp(f,mv){const m=mv==='g'?GRAB:(f.c.stn&&f.c.stn[f.stc|0]&&f.c.stn[f.stc|0][mv])||f.c.mv[mv];if(M&&M.tut&&f===M.A)M.tut.c['sp'+mv]=1;f.st='sp';f.t=0;f.hd=0;f.vx=0;f.m=m;f.mk=mv;f.cth=0;f.thD=0;f.thAI=null;f.ext=f.extD=f.ch3=0;f.fl=0;f.tri=0;f.kn=0;f.kfin=0;f.big=0;onBeat(f);f.armor=m.armor?1:0;f.thr=0;f.bonus=f.player&&(f.imode||CFG.input)==='cmd'?1.1:1;
 if(f.c.focus){f.fl=mv==='s'?Math.min(3,f.chgL||0):0;f.chgL=0;f.bonus*=1+.35*f.fl;if(f.fl)spark(f.x+f.dir*16,f.y-60*f.c.sc,'#8fe3ff',4+f.fl*3)}
 if(f.c.cheer){if(f.roar>0&&m.ty!=='throw')f.armor=1;if(mv==='f'&&(f.dir>0?f.x-XL():XR()-f.x)<56){f.tri=1;f.bonus*=1.3;dust(f.x-f.dir*10)}}
 if(f.c.logs&&mv==='s'&&f.log&&Math.abs(f.log.x-f.x)<44){f.big=1;f.log=null}
 if(m.kind==='hawk')PR=PR.filter(p=>!(p.o===f&&p.kind==='hawk'));
 if(mv==='x'||mv==='ax'){f.gauge=0;freeze=40;frz=f;sfx(m.ty==='screen'?'roar':'super')}else{const se={dash:'dash',drop:'leap',rise:'rise',counter:'stance',sway:'sway',throw:'grab'}[m.ty];if(se)sfx(se)}}
/* combo cancels: called while a landed normal is still on screen */
function cancel(f,o,I){const lt=f.atk==='P'||f.atk==='cP',cmb=o.st==='stun'&&!o.blk;
 if(f.atk==='K'&&I.k&&!I.s&&!I.d){I.used=1;f.atk='fK';f.t=0;f.hd=0;f.ht=-1;f.vx=f.dir*Math.min(4,Math.max(0,Math.abs(o.x-f.x)-30)*.25);if(cmb)o.stun=Math.max(o.stun,AT.fK.s+8);return true}
 if(I.s){const mv=I.mv||resolveMv(f,I);if(!mv||(mv==='x'&&f.gauge<100))return false;I.used=1;f.dir=o.x>=f.x?1:-1;f.chgL=0;startSp(f,mv);if(cmb)o.stun=Math.max(o.stun,(f.m.st||0)+8);spark(f.x+f.dir*14,f.y-50*f.c.sc,'#ffffff',4);return true}
 if(lt&&(I.k||(I.p&&(f.chn||0)<(f.c.pch||1)))){I.used=1;f.chn=(f.chn||0)+1;f.atk=(I.d?'c':'')+(I.k?'K':'P');f.t=0;f.hd=0;f.ht=-1;f.vx=f.dir*Math.min(4,Math.max(0,Math.abs(o.x-f.x)-30)*.25);if(cmb)o.stun=Math.max(o.stun,NA(f,f.atk).s+6);return true}
 return false}
function onBeat(f){}
const NOSC=['summon','stance','tclock','rewind','icewall','throw','clinch','counter','buff','mist','clone','curse','trap','screen'];
function airAtk(f,k){const A=AK(f,k);f.atk=k;f.at=0;f.hd=0;f.aa=1;if(A.vy!=null)f.vy=A.vy;if(A.vx!=null)f.vx=f.dir*A.vx;sfx('swing')}
function act(f,o,I){
 f.dir=o.x>=f.x?1:-1;f.asp=0;
 const fw=f.dir>0?I.r:I.l,bk=f.dir>0?I.l:I.r;f.guard=!!bk;
 if(I.s){I.used=1;const mv=I.mv||resolveMv(f,I);if(mv==='s'&&f.c.focus&&f.y>=GY){f.st='chg';f.t=0;f.vx=0;f.chgH=f.player?0:Math.round(10+Math.random()*80);return}if(mv&&(mv!=='x'||f.gauge>=100)){startSp(f,mv);return}}
 if(I.p&&I.k){I.used=1;f.dir=o.x>=f.x?1:-1;startSp(f,'g');return}
 if(I.p||I.k){I.used=1;f.atk=(I.d?'c':'')+(I.p?'P':'K');f.st='atk';f.t=0;f.hd=0;f.ht=-1;f.chn=0;onBeat(f);return}
 if(I.u){f.st='jump';f.vy=-6.4;f.vx=(fw?2.3:bk?-2.3:0)*f.dir;f.atk=null;f.aa=0;f.ac=0;f.ahit=0;f.t=0;sfx('jump');return}
 if(I.d){f.st='crouch';f.vx=0;return}
 if(fw||bk){f.st='walk';f.vx=(fw?1:-.7)*f.c.spd*(f.fest>0?1.35:1)*spdM(f)*f.dir}else{f.st='idle';f.vx=0}
}
function spUpd(f,o){
 const m=f.m,t=f.t,s=f.c.sc,pw=f.c.pow*f.bonus;
 switch(m.ty){
  case'proj':f.vx=0;if(t===m.st){PR.push({x:f.x+f.dir*24*s,y:m.ground?GY-7:f.y-(m.kind==='log'?70:46)*s,vx:f.dir*m.spd,vy:m.vy||0,gv:m.gv||0,o:f,d:m.dmg*pw,r:m.r,s:m.big,kd:m.kd,h:m.ground?'low':'mid',kind:m.kind||'orb',col:m.col||'95,211,255',t:0,mh:m.mh||0,hn:0,cd:0,hs:m.hs,cu:m.cu,cud:m.cud&&m.cud*pw});{const P0=PR[PR.length-1];if(f.fl){P0.r+=f.fl*3;if(f.fl>=3){P0.gb=1;P0.s=1}}if(f.big){P0.d*=1.5;P0.vx*=1.35;P0.vy*=.6;P0.r+=4;P0.s=1;P0.kd=1}if(m.kind==='hawk'){P0.y=f.y-80*s;P0.vy=-1.5;P0.life=170;P0.h='air'}}if(m.spread){const P0=PR[PR.length-1];for(const vy of[-1.3,1.1])PR.push(Object.assign({},P0,{vy,gv:.0001}));P0.gv=0}if(m.echo2){f.echo2=m.echo2;if(f.c.echo)f.shd=Math.max(f.shd||0,m.echo2)}if(m.ground){shake=4;dust(f.x+f.dir*20)}sfx(m.kind==='log'?'log':m.kind==='wave'?'wave':m.big?'orbX':'orb')}if(t>=m.st+m.rec)f.st='idle';break;
  case'strike':if(t<m.st)f.vx=(m.lunge||0)*f.dir;else f.vx*=.6;if(t===m.st)sfx('swing');if(t>=m.st&&t<m.st+m.act&&!f.hd&&hit(f,o,box(f,m.rg,m.band),m.dmg*pw,m.h||'mid',m.kb,{kd:m.kd||f.fl>=3,gb:m.gb,chip:1,wb:m.wb||f.fl>=3,cu:m.cu,cud:m.cud&&m.cud*pw}))f.hd=1;if(t>=m.st+m.act+m.rec)f.st='idle';break;
  case'dash':{const D=m.dur+(f.extD||0);if(m.hang&&t===m.st&&f.y<GY)f.vy=-2.6;if(t<m.st)f.vx=-(m.back||0)*f.dir;else if(t<m.st+D&&!(m.single&&f.hd&&!m.pass)){f.vx=f.dir*m.spd;if(m.pass)f.pass=3;if(m.iv&&(t-m.st)%m.iv===0){f.hd=0;sfx('swing')}if(!f.hd){const last=t>=m.st+D-(m.iv||D);if(hit(f,o,box(f,m.rg,m.band||BAND.mid),m.dmg*pw,'mid',m.kb||2.4,{kd:m.kd==='last'?last:m.kd,chip:1,gb:m.gb,hs:m.iv?m.iv+8:15})){f.hd=1;if(m.single&&!m.pass)f.vx=-f.dir}}}else{f.vx*=.6;if(t>=m.st+D+m.rec)f.st='idle'}break}
  case'rise':if(t<3){f.vx=0;f.inv=Math.max(f.inv,8)}else if(t===3){f.vy=m.vy;f.vx=f.dir*1.6;dust(f.x)}
   if(t>=3&&t<22&&!f.hd&&hit(f,o,box(f,18,BAND.up),m.dmg*pw,'mid',2,{kd:1,chip:1}))f.hd=1;
   if(t>6&&f.y>=GY){f.st='rec';f.stun=16;f.vx=0}break;
  case'drop':if(t<m.st)f.vx=0;else if(t===m.st){f.ovd=f.dir;f.vy=m.vy*(f.tri?1.25:1);f.vx=f.dir*m.vx*(f.tri?1.5:1);if(f.tri){sfx('jump');spark(f.x-f.dir*12,f.y-30,'#ffffff',6)}}
   if(m.over&&t>m.st&&f.y<GY){f.pass=3;if(f.vy>0&&Math.sign(o.x-f.x)===-f.dir&&Math.abs(o.x-f.x)>4)f.dir=-f.dir}
   if(t>m.st&&!f.hd&&(!m.over||(f.vy>0&&f.dir!==f.ovd))&&hit(f,o,box(f,m.rg||22,m.band||BAND.air),m.dmg*pw,m.h||'air',3,{kd:m.chain?(f.ch3||0)>=m.chain:m.kd,chip:1,hs:m.chain?30:0}))f.hd=1;
   if(t>m.st+2&&f.y>=GY){f.st='rec';f.stun=m.rec||12;f.vx=0;dust(f.x);if(m.rot)shake=4}break;
  case'rain':f.vx=0;if(t===m.st){for(let k=0;k<m.cnt;k++){const x=Math.max(XL(),Math.min(XR(),o.x+(k-(m.cnt-1)/2)*m.gap));ZN.push({x,t:-k*(m.step||0),delay:m.delay,w:m.w,d:m.dmg*pw,kd:m.kd,o:f,hd:0,trk:m.trk,kind:m.zk})}if(m.pool){f.lvX=Math.max(XL()+20,Math.min(XR()-20,o.x));f.lvT=240+m.delay}if(m.heat){f.heat=0;f.hot=360}if(m.elc&&o.hp>0){o.elc=3;o.elcT=300}sfx('rise')}if(t>=m.st+m.rec)f.st='idle';break;
  case'wind':f.vx=0;if(t===m.st){sfx('wave');if(m.blade)PR.push({x:f.x+f.dir*24*s,y:f.y-40*s,vx:f.dir*6,vy:0,gv:0,o:f,d:m.blade*pw,r:7,s:0,h:'mid',kind:'blade',col:'200,240,255',t:0,mh:0,hn:0,cd:0})}
   if(t>=m.st&&t<m.st+m.dur){const dx=o.x-f.x;if((Math.sign(dx)||f.dir)===f.dir&&Math.abs(dx)<m.rg&&o.inv<=0&&!['down','ko','held'].includes(o.st)){let v=m.push*(o.guard&&o.y>=GY?.55:1);if(v<0&&Math.abs(dx)<44)v=0;const nx=o.x+f.dir*v,cx=Math.max(XL(),Math.min(XR(),nx));o.x=cx;
    if(v>0&&cx!==nx&&(f.wc=(f.wc||0)+1)%10===0){const dm=2.5*pw;combo(f,o,dm);o.hp=Math.max(0,o.hp-dm);o.flash=4;spark(o.x,o.y-40,'#bfe9ff',5);sfx('hit');if(o.hp<=0)knock(o,f.dir)}
    if(m.fin&&!f.hd&&Math.abs(o.x-f.x)<70*s&&hit(f,o,box(f,46,BAND.mid),m.fin*pw,'mid',3,{kd:1}))f.hd=1}
   if(m.snow&&(t-m.st)%14===7&&Math.abs(o.x-f.x)<m.rg&&o.inv<=0)hit(f,o,[o.x-10,o.x+10,0,GY+2],m.snow*pw,'mid',.4,{proj:1,hs:16,chip:1})}
   if(t>=m.st+m.dur+m.rec)f.st='idle';break;
  case'reflect':f.vx=0;if(t===m.st)sfx('sway');if(m.dmg&&t>=m.st+2&&t<m.st+6&&!f.hd&&hit(f,o,box(f,44,BAND.mid),m.dmg*pw,'mid',4,{}))f.hd=1;if(t>=m.st&&t<m.st+m.dur){for(const p of PR)if(p.o===o&&Math.abs(p.x-f.x)<m.rg&&Math.sign(p.vx)===-f.dir){p.o=f;p.vx=-p.vx*1.2;p.d*=1.2;p.col='150,220,255';spark(p.x,p.y,'#bfe9ff',8);sfx('parry')}const dx=o.x-f.x;if(Math.abs(dx)<60&&o.inv<=0&&!['down','ko','held'].includes(o.st))o.x=Math.max(XL(),Math.min(XR(),o.x+Math.sign(dx||f.dir)*1.4))}if(t>=m.st+m.dur+m.rec)f.st='idle';break;
  case'chain':{f.vx=0;if(t>=m.st&&t<m.st+m.ext&&!f.hd){f.ch=Math.min(m.rg,(t-m.st+1)*16);const tip=f.x+f.dir*f.ch*s;const r=hit(f,o,[Math.min(tip,tip-f.dir*18),Math.max(tip,tip-f.dir*18),f.y-62*s,f.y-20*s],m.dmg*pw,'mid',0,{chip:1,hs:40,proj:1});if(r){f.hd=r;if(r===2)f.thr=3;else f.ch=0}if(t===m.st)sfx('swing')}
   if(f.thr===3){const tg=Math.max(XL(),Math.min(XR(),f.x+f.dir*36*s)),dd=tg-o.x;o.x+=Math.max(-11,Math.min(11,dd));o.vx=0;f.ch=Math.abs(o.x-f.x)/s;if(Math.abs(dd)<=11){f.thr=0;f.ch=0;if(m.fin&&o.st==='stun')hit(f,o,box(f,30,BAND.body),m.fin*pw,'mid',4,{kd:1,wb:m.wb})}}
   else if(t>=m.st+m.ext)f.ch=0;
   if(t>=m.st+m.ext+m.rec&&f.thr!==3)f.st='idle';break}
  case'blink':f.vx=0;if(t<m.st)f.inv=Math.max(f.inv,2);
   else if(t===m.st){const sd=o.x>=f.x?1:-1;let nx=o.x+sd*30*s;if(nx<XL()||nx>XR())nx=o.x-sd*30*s;f.x=Math.max(XL(),Math.min(XR(),nx));f.dir=o.x>=f.x?1:-1;f.pass=6;spark(f.x,f.y-50*s,'#ffe08a',12);sfx('sway')}
   else if(t<m.st+m.hits*m.iv){const k=Math.floor((t-m.st)/m.iv),last=k===m.hits-1;f.dir=o.x>=f.x?1:-1;if((t-m.st)%m.iv===0)f.hd=0;if(!f.hd&&(t-m.st)%m.iv>=2&&hit(f,o,box(f,m.rg,BAND.up),m.dmg*pw*(last?1.6:1),'mid',last?3:1.2,{kd:last,hs:m.iv+10,chip:1}))f.hd=1}
   else if(t>=m.st+m.hits*m.iv+m.rec)f.st='idle';break;
  case'gstep':if(t<m.st){f.vx=0;f.gk=0}
   else if(!(f.gk>0)){f.pdg=2;f.vx=f.dir*m.spd;if((t-m.st)%8===0)dust(f.x-f.dir*8);if(Math.abs(o.x-f.x)<(m.rg+12)*s||t>=m.st+m.dur){f.gk=t;f.vx=f.dir*1.4;sfx('swing')}}
   else{const k=t-f.gk;f.vx*=.75;if(k>=3&&k<9&&!f.hd&&hit(f,o,box(f,m.rg,BAND.mid),m.dmg*pw,'mid',3.2,{kd:1,chip:1}))f.hd=1;if(k>=9+m.rec){f.st='idle';f.gk=0}}break;
  case'buff':f.vx=0;if(t===m.st){f.fest=m.dur;spark(f.x,f.y-60*s,'#ffd23f',16);sfx('roar')}if(t>=m.st+m.rec)f.st='idle';break;
  case'clinch':f.vx=0;if(t===m.st){const dx=Math.abs(o.x-f.x);if(dx<(m.rg+22)*s&&o.y>=GY&&o.inv<=0&&!['down','ko','held'].includes(o.st)){f.thr=1;o.st='held';o.t=0;o.tech=0;o.atk=null;o.vx=0;sfx('grab')}else sfx('swing')}
   if(f.thr===1){if(o.st!=='held'){f.thr=0}else{o.t=0;o.x=Math.max(XL(),Math.min(XR(),f.x+f.dir*24*s));
    if(m.auto&&!(f.kcd>0)&&f.kn<4&&t>m.st+4){f.kn++;f.kcd=9;const dm=m.dmg*pw;combo(f,o,dm);o.hp=Math.max(1,o.hp-dm);o.flash=5;spark(o.x,o.y-46,'#fff3a0',8);sfx('mid');stop=3}
    if(o.tech&&f.kn<2&&!m.auto){f.thr=0;o.st='rec';o.stun=10;o.vx=-f.dir*3.2;f.st='rec';f.stun=12;f.vx=-f.dir*2.4;spark((f.x+o.x)/2,f.y-44,'#ffffff',12);sfx('parry');stop=6;break}
    if(f.kfin||(f.kn>=4&&!(m.auto&&f.kcd>2))||t>=m.st+80){const dm=m.fin*pw;combo(f,o,dm);o.hp=Math.max(0,o.hp-dm);knock(o,f.dir,-4.5,3.2);gain(f,dm);spark(o.x,o.y-50,'#ffb347',12);sfx('slam');stop=6;shake=6;f.thr=2;f.t2=t}}}
   if(f.thr===2&&t>=f.t2+m.rec)f.st='idle';if(!f.thr&&t>=m.st+22)f.st='idle';break;
  case'swap':f.vx=0;if(t===m.st){const R=f.rec&&f.c.echo&&f.rec.length>f.c.echo?f.rec[f.rec.length-1-f.c.echo]:f.gh;if(R){spark(f.x,f.y-40,'#a070ff',10);f.x=Math.max(XL(),Math.min(XR(),R.x));f.dir=o.x>=f.x?1:-1;f.inv=Math.max(f.inv,14);sfx('dash')}}if(t>=m.st+5&&t<m.st+9&&!f.hd&&hit(f,o,box(f,40,BAND.mid),m.dmg*pw,'mid',3,{kd:1,chip:1}))f.hd=1;if(t>=m.st+9+m.rec)f.st='idle';break;
  case'backshot':if(t===1){f.vy=-4.4;f.vx=-2.6*f.dir;sfx('jump')}if(t===m.st){PR.push({x:f.x+f.dir*20*s,y:f.y-40*s,vx:f.dir*m.spd,vy:0,gv:0,o:f,d:m.dmg*pw,r:m.r,s:0,h:'mid',kind:'arrow',col:'255,255,255',t:0,mh:0,hn:0,cd:0});sfx('orb')}if(t>2&&f.y>=GY){f.st='rec';f.stun=6;f.vx=0}else if(t>80)f.st='idle';break;
  case'pillar':f.vx=0;if(t===m.st){const my=TP.filter(z=>z.o===f);if(my.length){for(const z of my){ZN.push({x:z.x,t:0,delay:12,w:z.w+8,d:m.dmg*pw,kd:1,o:f,hd:0,kind:'sand'});z.dead=1}TP=TP.filter(z=>!z.dead)}else ZN.push({x:o.x,t:0,delay:28,w:22,d:m.dmg*pw,kd:1,o:f,hd:0,kind:'sand'});sfx('wave')}if(t>=m.st+m.rec)f.st='idle';break;
  case'sandwarp':f.vx=0;if(t<m.st)f.inv=Math.max(f.inv,2);if(t===m.st){const my=TP.filter(z=>z.o===f);const tx=my.length?my[my.length-1].x:o.x+(Math.sign(o.x-f.x)||1)*30*s;f.x=Math.max(XL(),Math.min(XR(),tx));f.dir=o.x>=f.x?1:-1;dust(f.x);sfx('rise')}if(t>=m.st+1&&t<m.st+8&&!f.hd&&hit(f,o,box(f,20,BAND.up),m.dmg*pw,'mid',2,{kd:1,chip:1}))f.hd=1;if(t>=m.st+8+m.rec)f.st='idle';break;
  case'quake':f.vx=0;if(t===m.st){shake=10;sfx('big');dust(f.x-40);dust(f.x+40);if(o.curse&&o.curse.o===f&&o.y>=GY)o.curse.t=0;hit(f,o,[f.x-m.rg,f.x+m.rg,GY-14,GY+2],m.dmg*pw,'low',1.5,{ub:1,hs:28,proj:1})}if(t>=m.st+m.rec)f.st='idle';break;
  case'trap':f.vx=0;if(t===m.st){for(let k=0;k<m.cnt;k++){const x=Math.max(XL(),Math.min(XR(),o.x+(k-(m.cnt-1)/2)*m.gap));TP.push({x,w:m.w,o:f,t:0,arm:m.arm,life:m.life,hold:m.hold,d:m.dmg*pw,big:m.cnt>1})}const mine=TP.filter(z=>z.o===f&&!z.big);while(mine.length>3)mine.shift().dead=1;TP=TP.filter(z=>!z.dead);sfx('wave')}if(t>=m.st+m.rec)f.st='idle';break;
  case'volley':f.vx=0;if(t===m.st){for(let k=0;k<m.cnt;k++)homeShot(f,k,m.pk,m.dmg*pw,m.r,m.spd,m.gap,k===m.cnt-1?1:0);sfx('roar')}if(t>=m.st+m.rec)f.st='idle';break;
  case'stance':f.vx=0;if(t===m.st){f.stc=((f.stc|0)+1)%3;spark(f.x,f.y-60*s,['#ff7a7a','#ffd23f','#9fe8ff'][f.stc],12);sfx('stance')}if(t>=m.st+m.rec)f.st='idle';break;
  case'icewall':f.vx=0;if(t===m.st){f.log={x:Math.max(XL()+10,Math.min(XR()-10,f.x+f.dir*46*s)),t:300,hp:3};spark(f.log.x,GY-30,'#e8f8ff',10);sfx('block')}if(t>=m.st+m.rec)f.st='idle';break;
  case'summon':f.vx=0;if(t===m.st){if(!PR.some(p=>p.o===f&&p.kind==='dragon')){spawnDragon(f,!(f.drN&1),f.dir,0,m.dmg*pw);f.drN=(f.drN|0)+1;sfx('wave')}}if(t>=m.st+m.rec)f.st='idle';break;
  case'dragons':f.vx=0;if(t===m.st){for(let k=0;k<3;k++)spawnDragon(f,k!==1,k===1?-f.dir:f.dir,k*150,m.dmg*pw);sfx('wave')}if(t>=m.st+m.rec)f.st='idle';break;
  case'tclock':f.vx=0;if(t===m.st){f.tcX=Math.max(XL()+20,Math.min(XR()-20,o.x));f.tcT=262;f.tcS=m.stop;sfx('stance')}if(t>=m.st+m.rec)f.st='idle';break;
  case'rewind':f.vx=0;if(t===m.st){spark(f.x,f.y-50*s,'#ffd23f',12);if(f.rw2X!=null)f.x=Math.max(XL(),Math.min(XR(),f.rw2X));f.dir=o.x>=f.x?1:-1;f.hp=Math.min(f.c.hp,f.hp+f.c.hp*m.heal+Math.min(f.c.hp*.12,Math.max(0,(f.rw2H||0)-f.hp)*.4));f.inv=Math.max(f.inv,12);for(let k=0;k<3;k++)FX.push({x:f.x,y:f.y-50,ring:2,l:20+k*6,c:'#ffd23f'});sfx('wave')}
   if(t>=m.st&&t<m.st+6&&!f.hd&&hit(f,o,[f.x-70*s,f.x+70*s,f.y-90*s,f.y+2],m.dmg*pw,'mid',3,{kd:1,chip:2}))f.hd=1;if(t>=m.st+m.rec)f.st='idle';break;
  case'curse':f.vx=0;if(t===m.st){o.curse={t:m.fuse,T:m.fuse,o:f,d:m.dmg*pw};shake=6;sfx('roar')}if(t>=m.st+m.rec)f.st='idle';break;
  case'mist':f.vx=0;if(t===m.st){f.mist=m.dur;if(m.fog)f.fog=m.dur;sfx('wave');if(m.dmg)for(let k=-1;k<=1;k+=2)PR.push({x:f.x+k*16,y:f.y-30*s,vx:k*m.spd,vy:0,gv:0,o:f,d:m.dmg*pw,r:m.r,s:0,kd:m.kd,h:'mid',kind:'orb',col:'180,220,235',t:0,mh:0,hn:0,cd:0})}if(t>=m.st+m.rec)f.st='idle';break;
  case'clone':f.vx=0;if(t===m.st){const C=f.x,P=[C-72,C,C+72].map(x=>Math.max(XL(),Math.min(XR(),x))),k=(f.n+o.n)%3;f.x=P[k];f.cl=P.filter((_,j)=>j!==k).map(x=>x-f.x);f.clone=m.dur;sfx('rise')}if(t>=m.st+m.rec)f.st='idle';break;
  case'warp':{f.vx=0;const u=t-m.st,c=Math.floor(u/m.cyc),k=u-c*m.cyc;if(u<0)f.inv=Math.max(f.inv,2);else if(c<m.cnt){if(k===0){const sd=Math.sign(o.x-f.x)||f.dir;f.x=Math.max(XL(),Math.min(XR(),o.x+sd*32*s));f.dir=o.x>=f.x?1:-1;f.hd=0;sfx('dash')}if(k<4)f.inv=Math.max(f.inv,2);if(k>=6&&k<10&&!f.hd&&hit(f,o,box(f,m.rg,BAND.mid),m.dmg*pw,'mid',2,{kd:m.kd&&c===m.cnt-1,chip:1,hs:m.cyc+6}))f.hd=1}else if(u>=m.cnt*m.cyc+m.rec)f.st='idle';break}
  case'counter':f.vx=0;if(t>=m.st+m.dur+m.rec)f.st='idle';break;
  case'sway':f.vx=t<14?-1.3*f.dir:t<20?2.2*f.dir:f.vx*.6;if(t>=2&&t<14)f.inv=Math.max(f.inv,2);if(t>=16&&t<20&&!f.hd&&hit(f,o,box(f,28,BAND.mid),m.dmg*pw,'mid',3,{}))f.hd=1;if(t>=34)f.st='idle';break;
  case'throw':f.vx=0;if(t===m.st){const dx=Math.abs(o.x-f.x);if(dx<(((m===GRAB&&f.c.grg)||m.rg)+22)*s*(o.mark>0?1.6:1)&&o.y>=GY&&o.inv<=0&&!['down','ko','held'].includes(o.st)&&!(m.ns&&o.st==='stun')){f.thr=1;o.st='held';o.t=0;o.tech=0;o.atk=null;o.vx=0;sfx('block');if(!M.adv&&m!==GRAB)throwSlam(f,o,m,pw)}else sfx('swing')}
   if(f.thr===1&&o.st==='held'){if(o.tech){f.thr=0;o.st='rec';o.stun=10;o.vx=-f.dir*3.2;f.st='rec';f.stun=12;f.vx=f.dir*-2.4;spark((f.x+o.x)/2,f.y-44,'#ffffff',12);sfx('parry');stop=6;if(M&&M.tut&&o===M.A)M.tut.c.tech=1;if(!M.demo&&!M.net)msg('投げ抜け！',40);break}if(t>=m.st+12)throwSlam(f,o,m,pw)}
   if(m===GRAB&&f.thr===2&&t>=f.slt+8){f.st='idle';f.thr=0;break}
   if(t>=m.st+(f.thr?34:m.rec))f.st='idle';break;
  case'screen':f.vx=0;if(t===m.st){shake=12;for(let k=0;k<4;k++)FX.push({x:f.x,y:f.y-50,ring:2,l:20+k*6,c:'#ffd23f'});if(o.y>=GY-4)hit(f,o,[-SX,W+SX,0,H],m.dmg*pw,'mid',4,{kd:1,chip:6})}if(t>=m.st+m.rec)f.st='idle';break;
 }
}
function upd(f,o,I){
 f.t++;f.n=(f.n||0)+1;if(f.flash>0)f.flash--;if(f.inv>0)f.inv--;
 if(f.jug&&f.st!=='down')f.jug=0;if(f.gbd&&f.st!=='down')f.gbd=0;if(f.kcd>0)f.kcd--;if(f.fest>0)f.fest--;if(f.mark>0)f.mark--;if(f.roar>0)f.roar--;if(f.hot>0)f.hot--;else if(f.heat>0)f.heat=Math.max(0,f.heat-.03);if(f.elcT>0&&--f.elcT===0)f.elc=0;if(f.fzT>0&&--f.fzT===0)f.fz3=0;if(f.frozen>0)f.frozen--;if(f.cheer)f.cheer=Math.max(0,f.cheer-.04);
 if(f.log&&--f.log.t<=0)f.log=null;
 if(f.wcd>0)f.wcd--;if(f.wv>0)f.wv--;if(f.wbon>0)f.wbon--;if(f.beatT>0)f.beatT--;if(f.c.ginga)f.gt=(f.gt||0)+1;if(f.pdg>0)f.pdg--;if(f.pds>0)f.pds--;
 if(f.mist>0){f.mist--;if(f.st==='walk'&&f.y>=GY)f.x=Math.max(XL(),Math.min(XR(),f.x+f.vx*.4))}if(f.fog>0){f.fog--;if(f.hp>0)f.hp=Math.min(f.c.hp,f.hp+(f.c.fogH||.06))}if(f.echo2>0)f.echo2--;if(f.pass>0)f.pass--;if(f.sink>0&&f.hp>1)f.hp-=.1;if(f.clone>0)f.clone--;if(f.sink>0){f.sink--;f.vx=0}
 if(M.adv)dashIn(f,I);
 const n=numOf(f,I);if(!f.hist.length||f.hist[f.hist.length-1].n!==n){f.hist.push({n,t:fc});if(f.hist.length>16)f.hist.shift()}
 const s=f.st;
 if(s==='sp'&&f.m===GRAB&&f.thr===1){const fw=f.dir>0?I.r:I.l,bk=f.dir>0?I.l:I.r;if(I.u)f.thD=3;else if(bk)f.thD=2;else if(fw)f.thD=1}
 if(s==='idle'||s==='walk'||s==='crouch')act(f,o,I);
 else{const bk=f.dir>0?I.l:I.r;f.guard=s==='held'?false:!!bk}
 if(s==='jump'&&f.c.air&&I.s&&!f.asp&&f.y<GY-8){I.used=1;f.asp=1;const full=f.gauge>=100,bt=(f.imode||CFG.input)==='btn'||!f.player;startSp(f,I.d?'ad':full&&(I.mv==='x'||(bt?(f.dir>0?I.l:I.r):resolveMv(f,I)==='x'))?'ax':'as');return}
 if(s==='sp'&&f.m.ty==='clinch'&&f.thr===1){if((I.p||I.k)&&!(f.kcd>0)&&f.kn<4){f.kn++;f.kcd=8;I.used=1;const dm=f.m.dmg*f.c.pow*f.bonus;combo(f,o,dm);o.hp=Math.max(1,o.hp-dm);o.flash=5;gain(f,dm*1.5);spark(o.x,o.y-46,'#fff3a0',8);sfx('mid');stop=3}if(I.s){f.kfin=1;I.used=1}}
 if(s==='sp'&&(f.hd||(f.m.ty==='proj'&&f.t>f.m.st))&&I.s&&f.gauge>=100&&f.y>=GY&&['s','f','d'].includes(f.mk)&&!NOSC.includes(f.m.ty)&&f.t>=f.m.st&&(I.mv==='x'||resolveMv(f,I)==='x')){I.used=1;f.dir=o.x>=f.x?1:-1;startSp(f,'x');if(o.st==='stun'&&!o.blk)o.stun=Math.max(o.stun,(f.m.st||0)+10);if(o.st==='down'&&o.y<GY&&!o.jug)o.jug=1;if(M&&M.tut&&f===M.A)M.tut.c.spc=1;if(!M.demo)msg('SP CANCEL!',30);return}
 if(s==='sp'&&I.s&&f.m.ext&&(f.ext||0)<f.m.ext&&f.t<f.m.st+f.m.dur+(f.extD||0)){f.ext=(f.ext||0)+1;f.extD=(f.extD||0)+10;I.used=1}
 if(s==='sp'&&I.s&&f.m.chain&&f.hd&&(f.ch3||0)<f.m.chain&&f.t>f.m.st&&f.y<GY){f.ch3=(f.ch3||0)+1;f.hd=0;f.dir=o.x>=f.x?1:-1;f.vy=-4.6;f.vx=f.dir*2.2;I.used=1;sfx('leap')}
 if(s==='jump'){
  const ak=k=>(I.d?'d':'j')+k;
  if(!f.atk&&!f.aa&&(I.p||I.k)){airAtk(f,ak(I.p?'P':'K'));I.used=1}
  else if(f.atk&&f.hd&&o.jug>0&&(f.ac||0)<3&&f.at>=AK(f,f.atk).s+2&&(I.p||I.k)){airAtk(f,ak(I.k?'K':'P'));f.ac=(f.ac||0)+1;I.used=1}
  if(f.atk){const A=AK(f,f.atk),sc=f.c.sc,b=A.band||BAND.air;f.at++;
   if(A.stall&&f.at<A.s){f.vy=-.32;f.vx*=.8}if(A.lunge&&f.at===A.s){f.vx=f.dir*A.lunge;f.vy=Math.max(f.vy,1.5)}
   if(A.iv&&f.at>A.s&&(f.at-A.s)%A.iv===0&&f.at<A.s+A.a)f.hd=0;
   if(A.shot){if(f.at===A.s){PR.push({x:f.x+f.dir*16*sc,y:f.y-34*sc,vx:f.dir*4.6,vy:3.4,gv:.0001,o:f,d:A.d*f.c.pow,r:6,s:0,h:'mid',kind:'arrow',col:'255,255,255',t:0,mh:0,hn:0,cd:0});sfx('orb')}}
   else if(f.at>=A.s&&f.at<A.s+A.a&&!f.hd){const r=hit(f,o,A.both?[f.x-A.rg*sc,f.x+A.rg*sc,f.y+b[0]*sc,f.y+b[1]*sc]:box(f,A.rg,b),A.d*f.c.pow,A.h||'air',A.kb,{kd:A.kd,spike:A.spike});if(r){f.hd=1;if(r===2){f.ahit=1;if(M&&M.tut&&f===M.A&&f.atk[0]==='d')M.tut.c.jx=1}}}}
 }else if(s==='atk'&&f.atk==='fK'&&f.hd&&o.jug>0&&I.u&&f.t>=AT.fK.s+2){f.st='jump';f.vy=-7;f.vx=f.dir*1.8;f.atk=null;f.aa=0;f.ac=0;f.ahit=0;f.t=0;I.used=1;sfx('jump')}
 else if(s==='atk'&&f.t<=2&&!f.hd&&((f.atk==='P'&&I.k)||(f.atk==='K'&&I.p))){I.used=1;f.atk=null;startSp(f,'g')}
 else if(s==='atk'&&f.hd&&(I.p||I.k||I.s)&&cancel(f,o,I)){}
 else if(s==='atk'){const A=NA(f,f.atk);f.vx*=.6;if(A.lunge&&f.t>=A.s-2&&f.t<A.s+A.a)f.vx=f.dir*A.lunge;if(f.t===A.s)sfx('swing');if(f.t>=A.s&&f.t<A.s+A.a&&(!f.hd||(A.h2&&f.ht<A.s+A.h2&&f.t>=A.s+A.h2))&&hit(f,o,box(f,A.rg,A.band||BAND[A.h]),A.d*f.c.pow,A.h,A.kb,{kd:A.kd,launch:A.launch,hs:A.hs,bs:A.bs})){f.hd=1;f.ht=f.t}if(f.t>=A.s+A.a+A.r){f.st=A.cr?'crouch':'idle';f.atk=null}}
 else if(s==='sp'){spUpd(f,o);if(f.st==='idle'&&f.y<GY){f.st='jump';f.atk=null;f.aa=1;f.asp=1;f.ahit=0}}
 else if(s==='chg'){f.vx=0;f.dir=o.x>=f.x?1:-1;const lv=f.t<20?0:f.t<45?1:f.t<75?2:3,held=f.player?I.sh:f.t<f.chgH;
  if(f.t===20||f.t===45||f.t===75){sfx('stance');spark(f.x+f.dir*16,f.y-60*f.c.sc,'#8fe3ff',4+lv*2)}
  if(!held||f.t>=120){f.chgL=lv;startSp(f,'s')}}
 else if(s==='stun'){f.vx*=.82;if(--f.stun<=0){f.st=f.cr?'crouch':'idle';f.blk=0}}
 else if(s==='rec'){f.vx*=.7;if(--f.stun<=0)f.st='idle'}
 else if(s==='dash'){f.vx=f.dir*f.c.spd*(f.t<12?3.1:1.4);if(f.t%5===1)dust(f.x-f.dir*8);if(f.t>=4&&(I.p||I.k||I.s)){f.st='idle';act(f,o,I)}else if(f.t>=16){f.st='idle';f.vx=0}}
 else if(s==='bstep'){f.vx=-f.dir*(f.t<10?3.4:1);if(f.t<9)f.inv=Math.max(f.inv,2);if(f.t>=16){f.st='rec';f.stun=5;f.vx=0}}
 else if(s==='held'){f.vx=0;if(M.adv&&(I.p||I.k))f.tech=1;if(f.t>20){f.st='idle'}}
 else if(s==='down'&&f.gbd===1&&f.y>=GY){f.gbd=2;f.vy=-5.4;f.vx*=.4;f.t=0;f.land=0;shake=Math.max(shake,6);sfx('big');dust(f.x);spark(f.x,GY-10,'#ffffff',10);if(!M.demo)msg('BOUNCE!',24)}
 else if(s==='down'){if(f.wb&&f.y<GY&&((f.x<=XL()+.5&&f.vx<0)||(f.x>=XR()-.5&&f.vx>0))){f.wb=0;f.vx=-f.vx*.6;f.vy=-3.4;f.hp=Math.max(0,f.hp-4);shake=6;sfx('big');spark(f.x,f.y-30,'#ffffff',10)}if(f.y>=GY){f.wb=0;f.jug=0;f.vx*=.8;if(!f.land){f.land=1;sfx('land');shake=Math.max(shake,4);dust(f.x)}if(f.hp>0&&f.t>52){f.st='idle';f.inv=24}}}
 else f.vx*=.8;
 f.x+=f.vx;
 if(f.y<GY||f.vy<0){f.vy+=.32;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;if(f.st==='jump'){const A=f.atk&&AK(f,f.atk),sc=f.c.sc;f.st='rec';f.stun=f.ahit?1:(A&&A.lr)||4;
   if(f.ahit&&o.st==='stun'&&!o.blk)o.stun=Math.max(o.stun,12);
   if(A&&A.quake){shake=Math.max(shake,7);dust(f.x-30);dust(f.x+30);sfx('big');if(!f.hd&&o.y>=GY)hit(f,o,[f.x-A.quake*sc,f.x+A.quake*sc,GY-14,GY+2],A.qd*f.c.pow,'low',1.5,{kd:1,proj:1})}
   f.atk=null;f.ahit=0;f.vx=0;dust(f.x)}}}
 f.x=Math.max(XL(),Math.min(XR(),f.x));
}
function push(a,b){
 if(a.pass>0||b.pass>0||a.mist>0||b.mist>0)return;
 if(['down','ko'].includes(a.st)||['down','ko'].includes(b.st)||Math.abs(a.y-b.y)>46)return;
 const m=12*(a.c.sc+b.c.sc),d=b.x-a.x;
 if(Math.abs(d)<m){const sg=d>0?1:d<0?-1:a.dir,o=(m-Math.abs(d))/2;a.x-=o*sg;b.x+=o*sg;
  const lo=XL(),hi=XR();for(const f of[a,b])f.x=Math.max(lo,Math.min(hi,f.x));
  if(Math.abs(b.x-a.x)<m-.5){if(a.x<=lo||a.x>=hi)b.x=a.x+sg*m;else a.x=b.x-sg*m}}
}
/* ---------- CPU ---------- */
function ai(f,o,lv){
 const S=f.ai||(f.ai={t:0,h:{},ak:0}),I={l:0,r:0,u:0,d:0,p:0,k:0,s:0};
 const dx=o.x-f.x,ds=Math.abs(dx),tw=dx>0?'r':'l',aw=dx>0?'l':'r',R=Math.random();
 if(f.st==='held'){if(R<lv*.14)I.p=1;return I}
 if(f.st==='sp'&&f.m===GRAB&&f.thr===1){if(f.thAI==null){const back=f.dir>0?f.x-XL():XR()-f.x;f.thAI=Math.random()<.35+lv*.3?3:back<70?2:1}const fk=f.dir>0?'r':'l',bk=f.dir>0?'l':'r';if(f.thAI===3)I.u=1;else I[f.thAI===2?bk:fk]=1;return I}
 if(o.jug>0&&o.st==='down'&&o.y<GY-6&&['idle','walk'].includes(f.st)&&f.y>=GY&&ds<90&&R<.3+lv*.5){if(R<.5){I.s=1;I.mv=['s','f','d'].find(k=>['strike','dash','rise'].includes(f.c.mv[k].ty))||'s'}else I.k=1;return I}
 if(f.st==='atk'&&f.atk==='fK'&&f.hd&&o.jug>0&&R<.3+lv*.6){I.u=1;I[tw]=1;return I}
 if(f.st==='sp'&&(f.hd||(f.m.ty==='proj'&&f.t>f.m.st+6))&&f.gauge>=100&&f.y>=GY&&['s','f','d'].includes(f.mk)&&R<lv*.35){I.s=1;I.mv='x';return I}
 if(f.st==='jump'&&o.jug>0&&ds<70&&R<.5){I[R<.25?'p':'k']=1;if((f.ac||0)>=1&&Math.random()<.45){I.d=1;I.p=1;I.k=0}return I}
 if(f.st==='atk'&&f.atk==='K'&&f.hd&&o.st==='stun'&&!o.blk&&f.y>=GY&&R<lv*.3){I.k=1;return I}
 if(f.st==='atk'&&f.hd&&o.st==='stun'&&!o.blk&&f.y>=GY&&R<lv*.7){if((f.atk==='P'||f.atk==='cP')&&R<lv*.45){I.k=1;if(f.atk==='cP')I.d=1}else{const ks=['s','f','d'].filter(k=>!['throw','counter','clinch'].includes(f.c.mv[k].ty));I.s=1;I.mv=f.gauge>=100&&R<.25?'x':ks[Math.floor(Math.random()*ks.length)]}return I}
 if(f.st==='sp'&&f.m.ty==='clinch'&&f.thr===1){if(R<.25)I.k=1;return I}
 if(o.mist>0&&R<.4)return I;
 {const dg=PR.find(p=>p.kind==='dragon'&&p.o===o&&Math.abs(p.x-f.x)<110&&Math.sign(f.x-p.x)===Math.sign(p.vx));if(dg&&f.y>=GY&&['idle','walk','crouch'].includes(f.st)&&R<.35+lv*.55){if(dg.low)I.u=1;else I.d=1;return I}}
 if(o.c.clock&&o.tcT>0&&o.tcT<250&&f.y>=GY&&Math.abs(f.x-o.tcX)<TCR+8&&['idle','walk','crouch'].includes(f.st)&&R<.3+lv*.5){I[f.x<o.tcX?'l':'r']=1;return I}
 if(o.c.lava&&o.lvT>0&&o.lvT<250&&f.y>=GY&&Math.abs(f.x-o.lvX)<LVW+8&&['idle','walk','crouch'].includes(f.st)&&R<.3+lv*.5){I[f.x<o.lvX?'l':'r']=1;if(R<.3)I.u=1;return I}
 if(f.mist>0&&f.st!=='sp'&&f.y>=GY){if(ds>60&&ds<150&&['idle','walk'].includes(f.st)&&R<.03+lv*.03){f.dir=dx>0?1:-1;startSp(f,'f');return I}if(ds>34){I[tw]=1;return I}if(['idle','walk','crouch'].includes(f.st)&&R<.25+lv*.2){f.dir=dx>0?1:-1;if(R<.1)I.d=1;I[R<.5?'k':'p']=1}return I}
 if(M.adv&&!M.net&&['idle','walk'].includes(f.st)&&f.y>=GY){if(ds>150&&R<.012+lv*.01){f.dir=dx>0?1:-1;f.st='dash';f.t=0;sfx('dash');return I}if(ds<70&&(o.st==='atk'||o.st==='sp')&&R<lv*.04){f.dir=dx>0?1:-1;f.st='bstep';f.t=0;f.vy=-2.2;sfx('swing');return I}}
 if(f.c.air&&f.st==='jump'&&!f.asp&&ds<100&&f.vy>-3&&R<.12){I.s=1;if(R<.05)I.d=1;return I}
 if(f.st==='jump'&&S.ak&&ds<60&&f.vy>-2){S.ak=0;I.k=1;if(Math.random()<.35)I.d=1;return I}

 if(S.t>0){S.t--;return Object.assign(I,S.h)}
 S.h={};S.t=Math.round(3+(1-lv)*16+Math.random()*8);
 const tap=(k,x)=>{I[k]=1;if(x)Object.assign(I,x)};
 const by=r=>{const a=['s','f','d'].filter(k=>f.c.mv[k].role===r);return a[Math.floor(Math.random()*a.length)]};
 const sp=k=>{if(k){I.s=1;I.mv=k;return 1}return 0};
 const oAtk=o.st==='atk'||o.st==='sp'||(o.st==='jump'&&o.atk);
 const pr=PR.find(p=>p.o===o&&Math.sign(p.vx)===Math.sign(f.x-p.x)&&Math.abs(p.x-f.x)<150);
 const X=f.c.mv.x;
 if(f.gauge>=100&&R<.5&&(X.role==='far'||ds<(X.role==='close'?52:90)))sp('x');
 else if(pr&&f.c.mv.d.ty==='gstep'&&Math.abs(pr.x-f.x)<130&&Math.random()<lv*.8)sp('d');
 else if(pr&&f.c.mv.d.ty==='reflect'&&Math.abs(pr.x-f.x)<110&&Math.random()<lv)sp('d');
 else if(pr&&Math.random()<lv){if(pr.h==='low'||Math.random()<.45){S.h={u:1,[tw]:1};S.t=3;S.ak=1}else{S.h={[aw]:1};S.t=20}}
 else if(o.st==='jump'&&ds<90&&Math.random()<lv*.7){if(!sp(by('aa'))){S.h={[aw]:1};S.t=14}}
 else if(oAtk&&ds<80&&Math.random()<lv*.85){S.h={[aw]:1,d:o.atk==='cK'?1:0};S.t=14}
 else if(ds>140){if(R<.3&&sp(by('far'))){}else if(R<.42){S.h={u:1,[tw]:1};S.t=3;S.ak=1}else S.h={[tw]:1}}
 else if(ds>48){if(R<.45)S.h={[tw]:1};else if(R<.58){S.h={u:1,[tw]:1};S.t=3;S.ak=1}else if(R<.68)S.h={[aw]:1};else if(R<.86)sp(by('mid')||by('far'))}
 else if(ds<42&&o.y>=GY&&['idle','walk','crouch'].includes(o.st)&&(o.guard||R<.3)&&Math.random()<lv*.4)tap('p',{k:1});
 else{if(R<.26)tap('p');else if(R<.46)tap('k');else if(R<.58)tap('k',{d:1});else if(R<.68)tap('p',{d:1});else if(R<.8)sp(by('close')||by('mid'));else if(R<.92)S.h={[aw]:1,d:Math.random()<.4?1:0};else{S.h={[aw]:1};S.t=10}}
 return Object.assign(I,S.h);
}
/* ---------- input ---------- */
const KB={l:0,r:0,u:0,d:0},ST={l:0,r:0,u:0,d:0},PQ={p:0,k:0,s:0,x:0},EDGE={p:0,k:0,s:0,x:0},HOLD={s:0};
function pin(){const I={l:KB.l||ST.l,r:KB.r||ST.r,u:KB.u||ST.u,d:KB.d||ST.d,p:PQ.p>0,k:PQ.k>0,s:PQ.s>0,sh:HOLD.s};if(PQ.x>0){I.s=true;I.mv='x';I.sh=0}for(const k in PQ)if(PQ[k]>0)PQ[k]--;return I}
function press(k){au();if(k==='g'){press('p');press('k');return}if(mode==='fight')PQ[k]=BUFN;if(mode==='net')EDGE[k]=1}
const BUFN=12;let HUDCUT=0;
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'},KB2={KeyJ:'p',KeyZ:'p',KeyK:'k',KeyX:'k',KeyL:'s',KeyC:'s',KeyV:'x',Semicolon:'x',KeyB:'g',KeyH:'g'};
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(KM[e.code]){KB[KM[e.code]]=1;e.preventDefault()}if(KB2[e.code]&&!e.repeat){press(KB2[e.code]);if(KB2[e.code]==='s')HOLD.s=1}if(e.code==='Escape'&&(mode==='fight'||mode==='pause'))togglePause();if((e.code==='Enter'||e.code==='Space')&&mode==='title')$('go').click()});
addEventListener('keyup',e=>{if(KM[e.code])KB[KM[e.code]]=0;if(KB2[e.code]==='s')HOLD.s=0});
addEventListener('blur',()=>{HOLD.s=0});
const pad=$('pad'),sz=$('sz'),stick=$('stick'),knob=$('knob');let sid=null,sx=0,sy=0;
function restStick(){const r=sz.getBoundingClientRect(),p8=CFG.stk==='pad8',m=p8?Math.max(96,Math.round(stick.offsetWidth*.6+30)):96;stick.style.left=(CFG.layout==='l'?r.width-m:m)+'px';stick.style.top=(r.height-(p8?m:86))+'px';knob.style.transform='';stick.classList.toggle('p8',CFG.stk==='pad8');for(const a of AR)a.classList.remove('on')}
/* 8-direction pad: eight arrows around a fixed ring; the ball snaps to one of 8 directions and that arrow lights */
const AR=[0,1,2,3,4,5,6,7].map(i=>{const a=document.createElement('i');a.className='ar';a.style.setProperty('--a',(i*45)+'deg');stick.appendChild(a);return a});
function pad8Move(dx,dy){const dd=Math.hypot(dx,dy);for(const a of AR)a.classList.remove('on');
 if(dd<16){ST.l=ST.r=ST.u=ST.d=0;knob.style.transform='';return}
 const s=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8,vx=[1,1,0,-1,-1,-1,0,1][s],vy=[0,1,1,1,0,-1,-1,-1][s],q=vx&&vy?.7071:1,R=stick.offsetWidth*.3;
 ST.r=vx>0?1:0;ST.l=vx<0?1:0;ST.d=vy>0?1:0;ST.u=vy<0?1:0;knob.style.transform=`translate(${vx*q*R}px,${vy*q*R}px)`;AR[s].classList.add('on')}
function stickAt(cx,cy){const r=sz.getBoundingClientRect();stick.style.left=(cx-r.left)+'px';stick.style.top=(cy-r.top)+'px'}
/* stick: 'free' = appears where the thumb lands and follows it; 'fix' = stays in its place, direction is measured from its center */
sz.addEventListener('pointerdown',e=>{e.preventDefault();au();sid=e.pointerId;pk=0;off=0;eng=0;try{sz.setPointerCapture(sid)}catch(_){}
 if(CFG.stk!=='free'){const r=stick.getBoundingClientRect();sx=r.left+r.width/2;sy=r.top+r.height/2;stickMove(e)}else{sx=e.clientX;sy=e.clientY;stickAt(sx,sy)}});
sz.addEventListener('pointermove',e=>{if(e.pointerId===sid)stickMove(e)});
function stickMove(e){let dx=e.clientX-sx,dy=e.clientY-sy;const d=Math.hypot(dx,dy);
 if(CFG.stk==='pad8'){pad8Move(dx,dy);return}
 if(d>44&&CFG.stk==='free'){sx+=dx*(1-44/d)*.6;sy+=dy*(1-44/d)*.6;stickAt(sx,sy);dx=e.clientX-sx;dy=e.clientY-sy}
 const dd=Math.hypot(dx,dy),k=Math.min(1,40/(dd||1));knob.style.transform=`translate(${dx*k}px,${dy*k}px)`;
 if(dd<14){pk=0;off=0;eng=0;ST.l=ST.r=ST.u=ST.d=0;return}
 const ax=dd;const now=performance.now();if(!eng)eng=now;if(off){if(ax>low+12){off=0;pk=ax;eng=now}else low=Math.min(low,ax)}else{pk=Math.max(pk,ax);if(pk>24&&ax<pk*.6&&now-eng<170){off=1;low=ax}}
 ST.r=!off&&dx>dd*.38?1:0;ST.l=!off&&dx<-dd*.38?1:0;ST.u=dy<-dd*.45?1:0;ST.d=dy>dd*.4?1:0;
 if(CFG.stk==='fix'){const vx=(ST.r?1:ST.l?-1:0),vy=(ST.d?1:ST.u?-1:0),q=vx&&vy?.7071:1;if(vx||vy)knob.style.transform=`translate(${vx*q*40}px,${vy*q*40}px)`}}
let pk=0,low=0,off=0,eng=0;
const sEnd=e=>{if(e.pointerId!==sid)return;sid=null;ST.l=ST.r=ST.u=ST.d=0;restStick()};
sz.addEventListener('pointerup',sEnd);sz.addEventListener('pointercancel',sEnd);
for(const b of document.querySelectorAll('.b')){
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('dn');press(b.dataset.k);if(b.dataset.k==='s')HOLD.s=1});
 for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>{b.classList.remove('dn');if(b.dataset.k==='s')HOLD.s=0});
}
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
function applyPad(){pad.style.setProperty('--bs',CFG.bsize);pad.classList.toggle('lh',CFG.layout==='l');restStick()}

/* ---------- loop ---------- */
function fightStep(){
 if(freeze>0){freeze--;return}
 if(stop>0){stop--;return}
 if(M.slow>0){M.slow--;if(M.slow%(M.slR||3))return}
 M.pt++;hype*=.97;
 const A=M.A,B=M.B,live=M.ph==='fight';
 const I1=live?(M.net?M.nI[0]:M.demo?ai(A,B,M.lvl):pin()):{},I2=live?(M.net?M.nI[1]:M.train?dummyI(B,A):ai(B,A,M.lvl)):{};
 if(M.train&&live)logIn(I1);
 if(!live&&!M.demo&&!M.net)pin();
 if(!tSlow(A,B))upd(A,B,I1);if(!tSlow(B,A))upd(B,A,I2);
 echoStep(A,B);echoStep(B,A);
 if(live)for(const F of[A,B]){const O=F===A?B:A;if(F.c.lava)lavaStep(F,O);if(F.c.vide)videStep(F,O);if(F.c.masks)maskStep(F,O);if(F.c.clock)clockStep(F,O);if(F.c.icy)iceStep(O)}
 if(I1.used&&!M.net)PQ.p=PQ.k=PQ.s=PQ.x=0;
 for(const p of PR){if(p.kind==='hawk'){const d=p.o===A?B:A;if(p.t<16)p.vy=-1.2;else if(p.hn<p.mh){p.vx=Math.max(-5,Math.min(5,p.vx+Math.max(-.4,Math.min(.4,(d.x-p.x)*.03))));p.vy=Math.max(-3,Math.min(3.4,(d.y-52-p.y)*.06))}else{p.vy=-2.5}p.y+=p.vy;if(--p.life<=0||p.y<-40)p.dead=1}
  p.x+=p.vx;p.t++;if(p.gv){p.vy+=p.gv;p.y+=p.vy;if(p.y>GY-6){p.dead=1;dust(p.x);sfx('land');if(p.kind==='log'&&p.o.c.logs&&!p.hn){p.o.log={x:Math.max(XL()+10,Math.min(XR()-10,p.x)),t:600,hp:2}}}}
  const d=p.o===A?B:A;if(p.cd>0)p.cd--;
  if(p.home){if(p.t<0){p.vx=0;p.vy=0;p.cd=2}else{const ty=d.y-46*d.c.sc;p.vx+=Math.max(-.5,Math.min(.5,(Math.sign(d.x-p.x)*p.home-p.vx)*.2));p.vy=Math.max(-3,Math.min(3,(ty-p.y)*.08))}p.y+=p.vy;if(--p.life<=0)p.dead=1}
  if(d.c.six&&(d.stc|0)===1&&p.o!==d&&!p.rf&&!p.ub&&Math.abs(p.x-d.x)<28&&['idle','walk','crouch'].includes(d.st)){p.o=d;p.vx=-p.vx||(d.dir*4);p.rf=1;p.home=0;spark(p.x,p.y,'#ffd23f',8);sfx('parry')}
  if(p.kind==='hammer'){if(p.t===36){p.vx=-p.vx;p.cd=0}if(p.t>40&&Math.abs(p.x-p.o.x)<18)p.dead=1}
  if((p.kind==='tornado'||p.kind==='whirl')&&!p.dead&&Math.abs(d.x-p.x)<70&&d.inv<=0&&!['down','ko','held'].includes(d.st))d.x=Math.max(XL(),Math.min(XR(),d.x+Math.sign(p.x-d.x)*.8));
  if(!p.dead&&!(p.cd>0)&&hit(p.o,d,[p.x-p.r,p.x+p.r,p.y-p.r,p.y+p.r],p.d,p.h,p.mh?.6:2.5,{kd:p.mh?(p.kd&&p.hn===p.mh-1):p.kd,chip:p.s?3:1,bs:14,hs:p.hs||(p.mh?14:15),cu:p.cu,cud:p.cud,gb:p.gb,ub:p.ub,sg:Math.sign(p.vx),proj:1})){if(p.kind==='dragon'){p.cd=9999}else{if(p.kind==='hawk')d.mark=120;if(p.kind==='log')p.hn=1;if(p.mh&&++p.hn<p.mh)p.cd=p.kind==='hawk'?20:10;else if(p.kind==='hawk')p.cd=9999;else p.dead=1}}if(p.kind==='dragon'?(p.vx>0?p.x>XR()+90:p.x<XL()-90):(p.kind!=='hawk'&&(p.x<XL()-48||p.x>XR()+48)))p.dead=1;
  for(const F of[A,B])if(F.log&&p.o!==F&&!p.dead&&Math.abs(p.x-F.log.x)<p.r+8&&p.y>GY-58){p.dead=1;spark(F.log.x,GY-12,'#c9a06a',8);sfx('block');if(--F.log.hp<=0){F.log=null;dust(p.x)}}}
 for(const F of[A,B])if(F.log){const d=F===A?B:A,L=F.log.x;if(d.y>GY-22&&Math.abs(d.x-L)<18&&!['down','ko'].includes(d.st)){const sd=Math.sign(d.x-L)||-F.dir;d.x=Math.max(XL(),Math.min(XR(),L+sd*18))}}
 {
 }
 for(const p of PR)for(const q of PR)if(p!==q&&p.o!==q.o&&!p.dead&&!q.dead&&Math.abs(p.x-q.x)<p.r+q.r&&Math.abs(p.y-q.y)<p.r+q.r){if(p.s&&!q.s)q.dead=1;else if(q.s&&!p.s)p.dead=1;else p.dead=q.dead=1;spark((p.x+q.x)/2,p.y,'#bfe9ff',10)}
 PR=PR.filter(p=>!p.dead);
 for(const z of ZN){z.t++;const d=z.o===A?B:A;if(z.trk&&z.t>=0&&z.t<z.delay-16)z.x+=Math.max(-1.8,Math.min(1.8,d.x-z.x));if(z.t===z.delay)sfx('swing');if(z.t>=z.delay&&z.t<z.delay+8&&!z.hd&&hit(z.o,d,[z.x-z.w,z.x+z.w,0,GY+2],z.d,'mid',1.5,{kd:z.kd,chip:1,sg:Math.sign(d.x-z.x)||1,proj:1,zl:z.kind==='sand'||z.kind==='lava'||z.kind==='root'}))z.hd=1;if(z.t>z.delay+14)z.dead=1}
 ZN=ZN.filter(z=>!z.dead);
 for(const z of TP){z.t++;const d=z.o===A?B:A;if(live&&z.t>z.arm&&!z.dead&&d.y>=GY&&Math.abs(d.x-z.x)<z.w&&d.inv<=0&&!(d.sink>0)&&!['down','ko','held'].includes(d.st)){z.dead=1;d.st='stun';d.stun=z.hold;d.blk=0;d.cr=0;d.vx=0;d.t=0;d.atk=null;d.sink=z.hold;d.flash=6;combo(z.o,d,z.d);d.hp=Math.max(0,d.hp-z.d);if(d.hp<=0)knock(d,1);sfx('land');dust(d.x)}if(z.t>z.life)z.dead=1}
 TP=TP.filter(z=>!z.dead);
 for(const f of[A,B])if(f.curse&&live){if(f.curse.t>0)f.curse.t--;else if(f.st!=='held'){const C=f.curse;f.curse=null;combo(C.o,f,C.d);f.hp=Math.max(0,f.hp-C.d);knock(f,Math.sign(f.x-C.o.x)||1,-4,2.6);spark(f.x,f.y-50,'#7dff7d',18);sfx('big');shake=8;stop=6}}
 push(A,B);
 if(M.ph==='intro'){if(M.pt===2){msg('ROUND '+M.round,68);const last=M.need>1&&M.wins[0]===M.need-1&&M.wins[1]===M.need-1;if(!say(last?'final_round':'round_'+Math.min(5,M.round)))sfx('round')}if(M.pt===70){msg('FIGHT!',40);if(!say('fight'))sfx('go')}if(M.pt>=92)M.ph='fight'}
 else if(M.ph==='fight'&&M.train)trainTick(A,B);
 else if(M.ph==='fight'){
  if(++M.tick>=60){M.tick=0;M.time--;if(M.time<=5&&M.time>0)sfx('warn')}
  if(A.hp<=0||B.hp<=0){const wq=A.hp>0?0:B.hp>0?1:-1,fin=wq>=0&&M.wins[wq]+1>=M.need;M.ph='ko';M.pt=0;M.slow=fin?160:54;M.slR=fin?4:3;msg(fin?'FINAL K.O.':'K.O.',fin?150:110);sfx('ko');shake=8;
   if(fin){const L=wq===0?B:A;M.fT=fc;M.fX=L.x;M.fY=GY-12;spark(L.x,L.y-40,'#ffffff',20)}}
  else if(M.time<=0){M.ph='ko';M.pt=0;msg('TIME',90);say('time')}
 }else if(M.ph==='ko'){
  const w=winner();
  if(M.pt>=80&&!M.won){const F=w===0?A:w===1?B:null;if(!F)M.won=1;else if(F.y>=GY&&['idle','walk','crouch','rec','stun','atk','sp'].includes(F.st)){F.st='win';F.t=0;F.vx=0;M.won=1;
   const me=M.me||0;msg(M.demo?(w?'P2':'P1')+' WINS':(w===me?'YOU WIN':'YOU LOSE'),90);if(!M.demo){say(w===me?'you_win':'you_lose')}if(w===me&&F.hp===F.c.hp&&!M.demo&&fxOk('perfect'))setTimeout(()=>{msg('PERFECT!',60);say('flawless_victory')},1300)}}
  if(M.pt>=190&&!PRED){if(w>=0)M.wins[w]++;if(M.wins[0]>=M.need||M.wins[1]>=M.need||M.round>=M.need*2+1)endMatch(M.wins[0]>M.wins[1]?0:1);else{M.round++;resetRound()}}
 }
 for(const f of[A,B]){if(f.comboT>0)f.comboT--}
 if(!MUTE){for(const p of FX){p.l--;if(!p.ring){p.x+=p.vx;p.y+=p.vy;p.vy+=.15}}
 FX=FX.filter(p=>p.l>0)}
}
function winner(){const a=M.A.hp/M.A.c.hp,b=M.B.hp/M.B.c.hp;return a>b?0:b>a?1:-1}
function resBtns(bt){const rb=$('resB');rb.innerHTML='';for(const[t,fn,gh]of bt){const b=document.createElement('button');b.className='btn'+(gh?' ghost':'');b.textContent=t;b.onclick=()=>{ui();fn()};rb.appendChild(b)}}
function endMatch(w){
 if(M.net){netEnd(w);return}
 if(M.demo){demo();return}
 mode='result';pad.classList.remove('on');$('res').classList.remove('ending');$('resP').hidden=true;
 const bt=[],op=CH[ladder[li]];setDuck(1);
 if(freeMode){music(w===0?'win':'lose');$('resQ').textContent=w===0?CH[pick].jp+'「'+CH[pick].q+'」':op.jp+'「'+op.q+'」';$('resT').textContent=w===0?'YOU WIN':'YOU LOSE';$('resS').textContent='フリー対戦';bt.push(['もう一度',startVs],['キャラを選び直す',()=>openPractice('free')],['タイトルへ',toTitle,1])}
 else if(w===0){$('resQ').textContent=CH[pick].jp+'「'+CH[pick].q+'」';li++;
  if(op.boss){music('champ');showEnding(ladder[li-1]);return}
  if(li>=ladder.length){music('champ');$('resT').textContent='CHAMPION';$('resS').textContent=CH[pick].jp+'、全員抜き達成！ 旋風の頂点に立った。'+(CH[pick].boss?'':'（このキャラのボスとエンディングは準備中です）');bt.push(['タイトルへ',toTitle])}
  else if(CH[ladder[li]].boss){music('win');$('resT').textContent='YOU WIN';$('resS').textContent=MID[pick]||'……突然、空が暗くなった。最後の相手が現れる！';bt.push(['最終決戦へ',startVs],['タイトルへ',toTitle,1])}
  else{music('win');$('resT').textContent='YOU WIN';$('resS').textContent='次の相手：'+CH[ladder[li]].jp+'（'+CH[ladder[li]].from+'・'+CH[ladder[li]].sty+'）';bt.push(['次の対戦へ',startVs],['タイトルへ',toTitle,1])}}
 else{music('lose');$('resQ').textContent=op.jp+'「'+op.q+'」';$('resT').textContent='YOU LOSE';$('resS').textContent='もう一度挑む？';bt.push(['コンティニュー',startVs],['タイトルへ',toTitle,1])}
 resBtns(bt);show('res');
}
const CODE_ALL='SENPUALL',CODE_LOCK='LOCKBOSS';
const normCode=t=>String(t||'').normalize('NFKC').toUpperCase().replace(/[\s・.\-_]/g,'');
function useCode(t){const c=normCode(t);if(!c)return'';
 const bosses=CH.map((k,i)=>i).filter(i=>CH[i].boss);
 if(c===CODE_ALL){for(const b of bosses)if(!UNL.includes(b))UNL.push(b);saveUnl();return'全員そろった！ ボス'+bosses.length+'人が使えるようになりました'}
 if(c===CODE_LOCK){UNL=[];saveUnl();return'ボスをまた「未解放」にもどしました'}
 const b=bosses.find(i=>normCode(CH[i].n)===c||normCode(CH[i].jp)===c);
 if(b===undefined)return'コードがちがいます';
 if(UNL.includes(b))return CH[b].jp+'はもう使えます';
 UNL.push(b);saveUnl();return CH[b].jp+'が使えるようになりました！'}
{let tc=0,tt=0;const vl=$('ver').parentNode;vl.addEventListener('click',()=>{if(mode!=='title')return;const n=performance.now();tc=n-tt<700?tc+1:1;tt=n;if(tc>=7){tc=0;const m=useCode(CODE_ALL);ui();const v=$('ver'),o=v.textContent;v.textContent='★ '+m;setTimeout(()=>v.textContent=o,3500)}})}
function saveUnl(){try{localStorage.setItem('senpu.unlock',JSON.stringify(UNL))}catch(e){}refreshLocks()}
function unlockBoss(b){if(!UNL.includes(b)){UNL.push(b);try{localStorage.setItem('senpu.unlock',JSON.stringify(UNL))}catch(e){}}refreshLocks()}
function storyPics(a,b){const P=$('resP');P.hidden=a==null;if(a==null)return;portrait($('resPA'),a,CH[a].win||CH[a].intro,0,BGC[a],myCv(a));const B=$('resPB');B.hidden=b==null;if(b!=null)portrait(B,b,CH[b].intro,1,BGC[b],0)}
function showStory(pages,title,a,b,then){let k=0;mode='result';pad.classList.remove('on');$('res').classList.add('ending');
 const page=()=>{$('resQ').textContent='';storyPics(a,b);$('resT').textContent=title;$('resS').textContent=pages[k];const last=k>=pages.length-1;resBtns(last?[['戦いへ',()=>{storyPics(null);then()}]]:[['つづき',()=>{k++;page()}],['とばす',()=>{storyPics(null);then()},1]]);show('res')};
 page()}
function showEnding(b){const pages=ENDS[pick]||[];const fresh=!UNL.includes(b);unlockBoss(b);let k=0;$('res').classList.add('ending');
 const page=()=>{$('resQ').textContent='';storyPics(pick,k<pages.length?b:null);
  if(k<pages.length){$('resT').textContent='ENDING';$('resS').textContent=pages[k];resBtns([['つづき',()=>{k++;page()}]])}
  else{$('resT').textContent='CLEAR!';$('resS').textContent=(fresh?'ボス「'+CH[b].jp+'」が使えるようになった！':'ボス「'+CH[b].jp+'」はすでに使えます。')+'\n「れんしゅう」の中のフリー対戦と、通信対戦で選べます。';resBtns([['タイトルへ',()=>{storyPics(null);toTitle()}]])}
  show('res')};
 page()}
function demo(){const k=Math.floor(Math.random()*NREG),a=REGS[k],b=REGS[(k+1+Math.floor(Math.random()*(NREG-1)))%NREG];newMatch(a,b,true)}

/* ---------- render ---------- */
function txt(s,x,y,sz,col,al,font){g.font=sz+'px '+(font||'"Press Start 2P",monospace');g.textAlign=al||'center';g.textBaseline='top';g.lineJoin='round';g.lineWidth=Math.max(3,sz/3);g.strokeStyle='#120a18';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)}
function poseOf(f){
 const s=f.st,c=f.c,ip=PO[c.idle];
 if(f.wv>0&&(s==='idle'||s==='walk'))return lerpP(ip,PO.crouch,Math.min(1,f.wv/6));
 if(M.ph==='intro'&&M.pt<72&&s==='idle')return lerpP(ip,PO[c.intro],Math.min(1,Math.max(0,(60-M.pt)/10)));
 if(s==='atk'){const A=NA(f,f.atk),t=f.t,k=t<A.s?t/A.s:t<A.s+A.a?1:Math.max(0,1-(t-A.s-A.a)/A.r);return lerpP(A.cr?PO.crouch:ip,PO[A.po],k)}
 if(s==='jump'){const A=f.atk&&AK(f,f.atk);return A?lerpP(PO.jump,PO[A.po],Math.min(1,f.at/A.s)):PO.jump}
 if(s==='crouch')return f.guard?PO.cblock:PO.crouch;
 if(s==='chg')return lerpP(ip,PO.charge,Math.min(1,f.t/8));
 if(s==='walk'){const w=Math.sin(fc*.22*(f.vx*f.dir>0?1:-1));return{ln:ip.ln,ba:ip.ba,fa:ip.fa,bl:[-.15-.4*w,-.3-.3*Math.max(0,w)],fl:[.25+.4*w,-.05-.3*Math.max(0,-w)]}}
 if(s==='stun')return f.blk?(f.cr?PO.cblock:PO.block):PO.hit;
 if(s==='rec')return PO.land;
 if(s==='dash')return{ln:(PO[c.idle].ln||0)+.25,ba:ip.ba,fa:ip.fa,bl:[-.55,-.2],fl:[.55,-.35]};
 if(s==='bstep')return PO.jump;
 if(s==='held')return PO.hit;
 if(s==='down')return PO.hit;
 if(s==='win')return lerpP(ip,PO[c.win],Math.min(1,f.t/10));
 if(s==='sp'){const m=f.m,t=f.t;switch(m.ty){
  case'proj':return t<m.st?lerpP(ip,PO[m.wind||'charge'],t/m.st):PO[m.pose||'ball'];
  case'strike':{if(m.wpose&&t<m.st)return lerpP(ip,PO[m.wpose],Math.min(1,t/Math.max(1,m.st-2)));const k=t<m.st?t/m.st:t<m.st+m.act?1:Math.max(0,1-(t-m.st-m.act)/m.rec);return lerpP(ip,PO[m.pose],k)}
  case'dash':return t<m.st?PO[m.spose||'crouch']:t<m.st+m.dur?m.pseq?PO[m.pseq[Math.floor((t-m.st)/(m.pst||5))%m.pseq.length]]:(m.pose2&&Math.floor(t/Math.max(3,(m.iv||6)/2))%2?PO[m.pose2]:PO[m.pose]):ip;
  case'rise':return t<3?PO.crouch:PO[m.pose||'rise'];
  case'drop':return t<m.st?PO[m.spose||'crouch']:(f.vy>0&&m.pose2?PO[m.pose2]:PO[m.pose]);
  case'counter':{const cp=m.cp?PO[m.cp2&&Math.floor(t/6)%2?m.cp2:m.cp]:PO.parry;return t<m.st+m.dur?cp:f.cth&&m.cr?(t<m.st+m.dur+8?PO[m.cr]:lerpP(PO[m.cr],ip,(t-m.st-m.dur-8)/Math.max(1,m.rec-8))):lerpP(cp,ip,(t-m.st-m.dur)/m.rec)}
  case'sway':return t<16?PO[m.sp1||'sway']:t<26?PO[m.sp2||'punch']:ip;
  case'throw':return f.thr===2?PO[m.lp||'lift']:PO[m.gp||'grab'];
  case'screen':return t<m.st?lerpP(ip,PO[m.wind||'crossed'],t/m.st):PO[m.pose||'roar'];
  case'chain':return t<m.st?lerpP(ip,PO.charge,t/m.st):(f.ch>0||f.thr===3)?PO.punch:ip;
  case'blink':return t<m.st?PO[m.spose||'crouch']:((t-m.st)%m.iv<m.iv/2?PO[m.bp1||'punch']:PO[m.bp2||'rise']);
  case'gstep':return t<m.st?PO.crouch:f.gk>0?(t-f.gk<9?PO[m.gkp||'meia']:ip):(Math.floor(t/7)%2?PO[m.g2||'sway']:PO[m.g1]||ip);
  case'buff':return m.pseq?(t<m.st+m.rec?PO[m.pseq[Math.floor(t/(m.pst||5))%m.pseq.length]]:ip):lerpP(ip,PO[f.c.win]||ip,Math.min(1,t/6));
  case'clinch':return f.thr===1?((f.kcd||0)>3?PO[m.ck||'knee']:PO[m.cg||'grab']):f.thr===2?PO.elbow:PO[m.cg||'grab'];
  case'swap':return t<m.st?PO.crouch:t<m.st+9?PO.punch:ip;
  case'backshot':return t<m.st?PO.jump:PO.punch;
  case'pillar':return t<m.st?lerpP(ip,PO.stompup,t/m.st):t<m.st+m.rec?PO.stomp:ip;
  case'sandwarp':return t<m.st?PO.crouch:t<m.st+8?PO.rise:ip;
  case'quake':return t<m.st?lerpP(ip,PO.stompup,t/m.st):t<m.st+m.rec?PO.stomp:ip;
  case'trap':return t<m.st?lerpP(ip,PO.stompup,t/m.st):t<m.st+m.rec?PO.stomp:ip;
  case'curse':return t<m.st?lerpP(ip,PO.crossed,t/m.st):PO.roar;
  case'mist':return t<m.st+m.rec?PO[m.pose||'crossed']:ip;
  case'clone':return t<m.st?lerpP(ip,PO.charge,t/m.st):PO.win;
  case'warp':{const u=t-m.st,k=u%m.cyc;return u<0?PO.crouch:u<m.cnt*m.cyc?(k<6?PO.crouch:Math.floor(u/m.cyc)%2?PO.kick:PO.punch):ip}
  case'wind':return t<m.st?lerpP(ip,PO.charge,t/m.st):t<m.st+m.dur?PO[m.pose]:ip;
  case'reflect':return t<m.st+m.dur?PO.parry:ip;
  case'rain':return t<m.st?lerpP(ip,PO[m.pose||'logup'],t/m.st):t<m.st+m.rec?PO[m.pose||'logup']:ip}}
 return ip;
}
/* SP move effects (drawing only) */
function spFx(f,m,y,_){const t=f.t,a=t-m.st,d=f.dir,sc=f.c.sc,on=a>=0&&a<(m.dur||m.act||14)+4;g.save();
 if(m.fx==='water'){if(m.ty==='dash'&&on){g.fillStyle='rgba(90,200,255,.75)';g.beginPath();g.moveTo(f.x-d*34,GY);g.quadraticCurveTo(f.x-d*30,GY-26,f.x+d*6,GY-30);g.quadraticCurveTo(f.x+d*24,GY-30,f.x+d*20,GY-16);g.quadraticCurveTo(f.x+d*14,GY-22,f.x+d*4,GY-14);g.quadraticCurveTo(f.x+d*20,GY-6,f.x+d*28,GY);g.closePath();g.fill();g.fillStyle='rgba(240,250,255,.9)';for(let k=0;k<5;k++)g.fillRect(f.x-d*(10+k*7)+((fc+k*3)%4),GY-24-((k*5+fc)%8),2,2)}
  else if(t<(m.st||0)+10){g.strokeStyle='rgba(120,210,255,.8)';g.lineWidth=2;for(let k=0;k<3;k++){const r=4+((t*1.5+k*6)%14);g.beginPath();g.arc(f.x+d*18*sc,y-38*sc,r,0,7);g.stroke()}}}
 if(m.fx==='snow'&&t<m.st+12){g.fillStyle='rgba(235,248,255,.9)';for(let k=0;k<10;k++){const p=((t*2+k*7)%26);g.fillRect(f.x+d*(14+p*1.6)*sc,y-(58-((k*13)%14)+Math.sin(k+t*.3)*3)*sc,2,2)}}
 if(m.fx==='claw'&&on){g.strokeStyle='rgba(255,230,160,'+(a<6?.9:.45)+')';g.lineWidth=2;for(let k=0;k<3;k++){g.beginPath();g.moveTo(f.x+d*16*sc,y-(62-k*8)*sc);g.lineTo(f.x+d*44*sc,y-(40-k*8)*sc);g.stroke()}}
 if(m.fx==='dust'&&on){g.fillStyle='rgba(200,170,120,.45)';for(let k=0;k<8;k++){const r=18+((t*2+k*9)%26);g.beginPath();g.ellipse(f.x+Math.cos(k*.8+t*.2)*r,GY-2-(k%3)*3,5,2,0,0,7);g.fill()}}
 if(m.fx==='petal'&&on){for(let k=0;k<8;k++){g.fillStyle=k%2?'#ffb3c8':'#ffe0ea';const an=k*.785+t*.25;g.fillRect(f.x+Math.cos(an)*30*sc,y-34*sc+Math.sin(an)*20*sc,3,2)}}
 if(m.fx==='aurora'&&f.thr===2){for(let k=0;k<3;k++){g.fillStyle=['rgba(80,255,170,.3)','rgba(120,200,255,.25)','rgba(200,120,255,.22)'][k];g.fillRect(f.x-50,y-110+k*10+Math.sin(fc*.1+k)*3,100,7)}}
 if(m.fx==='stars'&&on){g.fillStyle='#ffe680';for(let k=0;k<4;k++){const an=k*1.57+t*.3;g.fillRect(f.x+d*20+Math.cos(an)*14,y-44+Math.sin(an)*14,2,2)}}
 if(m.fx==='ki'){const hx=f.x+d*24*sc,hy=y-46*sc,cl='rgba('+(m.col||'95,211,255')+',';if(t<m.st){g.fillStyle=cl+'.85)';for(let k=0;k<8;k++){const an=k*.785+t*.2,r=(1-t/m.st)*(m.big?40:28)+3;g.fillRect(hx+Math.cos(an)*r,hy+Math.sin(an)*r,2,2)}}else if(a<8){g.strokeStyle=cl+(1-a/8).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.arc(hx,hy,6+a*(m.big?3:2)+(f.fl||0)*2,0,7);g.stroke()}}
 if(m.fx==='crack'&&a>=0&&a<m.act+8){g.fillStyle='#b9a58a';for(let k=0;k<6;k++)g.fillRect(f.x+d*(36+a*(1+k%3)*.8)*sc,y-(50-k*3+(k%2?-1:1)*a*.7)*sc,3,3)}
 if(m.fx==='flow'&&t>=m.st&&t<m.st+m.dur){g.strokeStyle='rgba(120,210,255,.75)';g.lineWidth=2;g.beginPath();g.arc(f.x+d*10*sc,y-44*sc,22*sc,t*.35,t*.35+2.4);g.stroke();g.beginPath();g.arc(f.x+d*10*sc,y-44*sc,16*sc,-t*.3,-t*.3+1.8);g.stroke()}
 if(m.fx==='wind'&&t>=m.st&&t<m.st+(m.dur||16)){g.strokeStyle='rgba(235,245,255,.6)';g.lineWidth=1.5;for(let k=0;k<3;k++){g.beginPath();g.ellipse(f.x,y-(16+k*20)*sc,(24+k*4)*sc,5,0,t*.4+k,t*.4+k+3.4);g.stroke()}}
 if(m.fx==='confetti'&&(f.thr===2||(m.ty==='buff'&&t<m.st+m.rec+10))){const C=['#ffd23f','#ff5d8f','#5fd3ff','#7dff7d'];for(let k=0;k<12;k++){g.fillStyle=C[k%4];g.fillRect(f.x+((k*37+t*(k%2?1:-1)*1.5)%120)-60,y-120+((k*29+t*2)%90),3,2)}}
 if(m.fx==='sun'&&t>=3&&t<22){g.strokeStyle='rgba(255,210,90,'+(t<12?.85:.4)+')';g.lineWidth=2;const cx=f.x+d*10*sc,cy=y-70*sc;for(let k=0;k<8;k++){const an=k*.785+t*.05;g.beginPath();g.moveTo(cx+Math.cos(an)*8,cy+Math.sin(an)*8);g.lineTo(cx+Math.cos(an)*20,cy+Math.sin(an)*20);g.stroke()}}
 if(m.fx==='flash'&&t>=m.st&&t<m.st+m.dur+(f.extD||0)&&(t-m.st)%3<2){g.strokeStyle='rgba(255,240,200,.8)';g.lineWidth=1.5;for(let k=0;k<3;k++){g.beginPath();g.moveTo(f.x+d*20*sc,y-(48+k*4)*sc);g.lineTo(f.x+d*44*sc,y-(48+k*4)*sc);g.stroke()}}
 if(m.fx==='mirage'&&(m.ty==='sway'?t<26:t<m.st+m.iv*(m.hits||1)+4)){g.strokeStyle='rgba(255,200,120,.5)';g.lineWidth=1.5;for(let k=0;k<3;k++){g.beginPath();for(let j=0;j<=8;j++){const yy=y-(8+j*9)*sc,xx=f.x-d*(14+k*7)+Math.sin(j*.9+t*.5+k)*3;j?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()}}
 if(m.fx==='naga'&&f.thr>=1){g.strokeStyle='rgba(90,220,140,.7)';g.lineWidth=3;g.beginPath();for(let j=0;j<=20;j++){const an=j*.5+t*.25,xx=f.x+d*16+Math.cos(an)*26,yy=y-12-j*3.6;j?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()}
 if(m.fx==='notes'&&t>=m.st-10&&t<m.st+m.rec){g.strokeStyle='#4a2a14';g.lineWidth=2;for(let k=0;k<3;k++){g.beginPath();g.moveTo(f.x-d*(4-k*3)*sc,y-62*sc);g.lineTo(f.x-d*(12-k*2)*sc,y-(86+k*5)*sc);g.stroke()}if(t>=m.st){g.fillStyle='rgba(255,240,180,.9)';for(let k=0;k<5;k++){const u=(t-m.st+k*9)%30,xx=f.x+d*(18+u*2.2+k*6),yy=y-(70+u*.9)+Math.sin(u*.4+k)*5;g.beginPath();g.ellipse(xx,yy,3,2.2,-.4,0,7);g.fill();g.fillRect(xx+2,yy-9,1.2,9)}g.strokeStyle='rgba(255,220,140,.5)';g.lineWidth=2;for(let k=0;k<2;k++){g.beginPath();g.arc(f.x,y-50,(t-m.st)*4%120+k*30,0,7);g.stroke()}}}
 if(m.fx==='wolf'&&t>=m.st&&t<m.st+m.dur+(f.cth?14:0)){const al=(.25+.15*Math.sin(t*.4)).toFixed(2);g.fillStyle='rgba(90,150,255,'+al+')';g.beginPath();g.moveTo(f.x-20*sc,y);g.quadraticCurveTo(f.x-26*sc,y-60*sc,f.x-12*sc,y-92*sc);g.lineTo(f.x-6*sc,y-78*sc);g.lineTo(f.x+6*sc,y-78*sc);g.lineTo(f.x+12*sc,y-92*sc);g.quadraticCurveTo(f.x+26*sc,y-60*sc,f.x+20*sc,y);g.closePath();g.fill()}
 g.restore()}
/* normal-attack effects (drawing only) */
function nFx(f,A,y){const t=f.t,a=t-A.s,d=f.dir,sc=f.c.sc,tip=f.x+d*(8+A.rg)*sc,b=A.band||BAND[A.h],my=y+(b[0]+b[1])/2*sc;if(a<-1||a>=A.a+(A.fx==='dove'?18:5))return;g.save();
 switch(A.fx){
 case'arrow':{const k=Math.min(1,(a+1)/3),x0=f.x+d*18*sc,x1=x0+(tip-x0)*k;g.strokeStyle='#6b3f1d';g.lineWidth=2;g.beginPath();g.moveTo(x1-d*16,my);g.lineTo(x1,my);g.stroke();g.fillStyle='#dddddd';g.beginPath();g.moveTo(x1+d*4,my);g.lineTo(x1-d,my-3);g.lineTo(x1-d,my+3);g.fill();g.fillStyle='#e9e4da';g.fillRect(x1-d*16-1,my-2,3,4);break}
 case'wind':case'fan':{g.strokeStyle='rgba(225,245,255,.8)';g.lineWidth=1.5;const n=A.fx==='wind'?5:3;for(let k=0;k<n;k++){const x0=f.x+d*(20+((a*9+k*13)%Math.max(10,A.rg-10)))*sc,yy=my-10+k*5;g.beginPath();g.moveTo(x0,yy);g.lineTo(x0+d*14,yy-1);g.stroke()}break}
 case'splash':{g.fillStyle='rgba(120,200,255,.85)';for(let k=0;k<7;k++){const p=(k/6)*A.rg*Math.min(1,(a+2)/4);g.beginPath();g.arc(f.x+d*(18+p)*sc,my-Math.sin(k*1.3+a)*4-(k%2)*3,2,0,7);g.fill()}break}
 case'sand':{g.fillStyle='rgba(214,180,120,.85)';for(let k=0;k<9;k++){const p=(a*5+k*7)%(A.rg+10);g.fillRect(f.x+d*(16+p)*sc,my-6+((k*5)%12),2,2)}break}
 case'sandhand':{const k=Math.min(1,(a+2)/4),hx=tip-d*6;g.fillStyle='rgba(200,160,100,.5)';g.beginPath();g.ellipse(hx,GY,12,3,0,0,7);g.fill();g.fillStyle='#c9a06a';g.beginPath();g.moveTo(hx-8,GY);g.lineTo(hx-4,GY-14*k);g.lineTo(hx-1,GY-19*k);g.lineTo(hx+2,GY-15*k);g.lineTo(hx+5,GY-18*k);g.lineTo(hx+8,GY);g.closePath();g.fill();break}
 case'shadow':{g.fillStyle='rgba(70,20,110,.45)';g.beginPath();g.ellipse(f.x+d*A.rg*.6*sc,my,A.rg*.45*sc,7,0,0,7);g.fill();break}
 case'shadowL':{const k=Math.min(1,(a+2)/4);g.fillStyle='rgba(60,15,100,.6)';g.beginPath();g.ellipse(f.x+d*(8+A.rg*k/2)*sc,GY-1,A.rg*k/2*sc+4,4,0,0,7);g.fill();break}
 case'whip':{const hx=f.x+d*10*sc;g.strokeStyle='#2a2a30';g.lineWidth=3;g.beginPath();g.moveTo(hx,y-44*sc);g.quadraticCurveTo((hx+tip)/2,my-14,tip,my);g.stroke();g.strokeStyle='#c0c0c8';g.lineWidth=1.5;g.stroke();break}
 case'dove':{const u=a+2,bx=f.x+d*(14+u*1.5)*sc,by=y-(60+u*3)*sc;g.fillStyle='#ffffff';g.beginPath();g.moveTo(bx,by);g.lineTo(bx-d*6,by-5+(u%4<2?0:4));g.lineTo(bx-d*3,by+1);g.lineTo(bx-d*8,by+2);g.closePath();g.fill();break}
 case'quake':{g.fillStyle='rgba(200,170,120,.55)';for(let k=0;k<6;k++){g.beginPath();g.ellipse(f.x+d*(10+k*5)*sc,GY-1-(k%2)*2,5,2,0,0,7);g.fill()}break}}
 g.restore()}
/* training: show where the player's attack reaches (colored by hit level) and the reach of P/K/↓P/↓K while standing */
const RCOL={high:'255,90,90',mid:'255,210,63',mid2:'255,210,63',low:'80,195,255',air:'200,140,255'};
function reachFx(f,o){g.save();const hb=hurt(o);g.strokeStyle='rgba(255,255,255,.5)';g.setLineDash([3,3]);g.lineWidth=1;g.strokeRect(hb[0],hb[2],hb[1]-hb[0],hb[3]-hb[2]);g.setLineDash([]);
 let A=null,t=0;if(f.st==='atk'&&f.atk){A=NA(f,f.atk);t=f.t}else if(f.st==='jump'&&f.atk){A=AK(f,f.atk);t=f.at}else if(f.st==='sp'&&f.m&&f.m.ty==='strike'){const m=f.m;A={s:m.st,a:m.act,rg:m.rg,band:m.band,h:m.h||'mid'};t=f.t}
 if(A&&A.rg&&!A.shot){if(t<A.s+A.a){const h=A.h||'air',bx=box(f,A.rg,A.band||BAND[h]||BAND.air),c=RCOL[h]||RCOL.air,on=t>=A.s;g.fillStyle='rgba('+c+','+(on?.4:.12)+')';g.fillRect(bx[0],bx[2],bx[1]-bx[0],bx[3]-bx[2]);g.strokeStyle='rgba('+c+',.95)';if(!on)g.setLineDash([3,2]);g.lineWidth=1.5;g.strokeRect(bx[0],bx[2],bx[1]-bx[0],bx[3]-bx[2]);g.setLineDash([])}}
 else if(['idle','walk','crouch'].includes(f.st)&&f.y>=GY){const sc=f.c.sc,L=[['P','P'],['K','K'],['cP','↓P'],['cK','↓K']].map(([k,lb])=>{const B=NA(f,k),bd=B.band||BAND[B.h];return{lb,x:f.x+f.dir*(8+B.rg)*sc,y:f.y+(bd[0]+bd[1])/2*sc,t:f.y+bd[0]*sc,b:f.y+bd[1]*sc,c:RCOL[B.h]||RCOL.mid}}).sort((p,q)=>p.y-q.y);
  g.font='bold 9px sans-serif';g.textAlign='center';let py=-99;for(const p of L){const ly=Math.max(p.y,py+11);py=ly;g.strokeStyle='rgba('+p.c+',.75)';g.lineWidth=1.5;g.setLineDash([4,3]);g.beginPath();g.moveTo(f.x+f.dir*10*sc,p.y);g.lineTo(p.x,p.y);g.stroke();g.setLineDash([]);g.lineWidth=2;g.beginPath();g.moveTo(p.x,Math.min(p.t,p.y-4));g.lineTo(p.x,Math.max(p.b,p.y+4));g.stroke();
   const lx=p.x+f.dir*11;g.fillStyle='rgba(0,0,0,.65)';g.fillRect(lx-10,ly-6,20,12);g.fillStyle='rgba('+p.c+',1)';g.textAlign='center';g.textBaseline='middle';g.fillText(p.lb,lx,ly+.5)}}
 g.restore()}
function drawFighter(f){
 if(f.clone>0&&f.cl&&!f._g){const o=f===M.A?M.B:M.A;for(const off of f.cl){const cx=Math.max(XL(),Math.min(XR(),f.x+off));drawFighter(Object.assign({},f,{x:cx,dir:o.x>=cx?1:-1,_g:1,curse:null,sink:0}))}}
 if(f.c.echo&&!f._g&&M.ph!=='intro')for(const[gh,al]of[[f.gh,.4],[f.gh2,.26]])if(gh){const G=Object.assign({},f,gh,{_g:1,flash:0,n:f.n,clone:0,curse:null});g.save();g.globalAlpha=al;drawFighter(G);g.restore()}
 let dir=f.dir,rot=0,y=f.y;const m=f.m;
 if(f.st==='sp'&&m.spin&&f.t>=m.st&&f.t<m.st+m.dur)dir=Math.floor(f.t/4)%2?-f.dir:f.dir;
 if(f.st==='sp'&&m.rot&&f.y<GY)rot=f.dir*1.3;
 let rc=0,club=0;if(f.st==='sp'){const t=f.t,a=t-m.st;club=m.club&&t<m.st+(m.rec||0)+(m.dur||0)+6;
  if(m.vrot&&a>=0&&a<(m.dur||20)){rot=f.dir*a*m.vrot;rc=34*f.c.sc}
  if(m.flip&&t>=3&&t<3+Math.PI*2/m.flip){rot=-f.dir*(t-3)*m.flip;rc=34*f.c.sc}
  if(m.lift&&a>=0&&a<(m.dur||20))y-=m.lift*Math.sin(Math.PI*a/(m.dur||20));
  if(m.ty==='throw'&&m.gy&&f.thr===1)y-=m.gy;if(m.ty==='throw'&&m.lr2&&f.thr===2)rot=-f.dir*m.lr2;}
 if(f.st==='atk'&&f.atk){const A=NA(f,f.atk);if(A.prop)club=A.prop;if(A.lift){const T=A.s+A.a+A.r;if(f.t<T)y-=A.lift*Math.sin(Math.PI*f.t/T)}}
 if(f.c.six&&f.st==='sp')club=['blade','shieldR','bow'][f.stc|0];
 if(f.c.wpn==='hammer'&&PR.some(p=>p.o===f&&p.kind==='hammer'))club='none';
 if(f.st==='down'){rot=-f.dir*Math.min(1.45,f.t*.11);y-=Math.min(5,f.t*.4)}
 if(f.st==='idle'&&f.c.bob)y-=Math.round((Math.sin(fc*.12+f.ci)+1)*f.c.bob*.5);
 const sc=f.c.sc,hgt=Math.max(0,GY-f.y);
 if(!(f.mist>0)){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(f.x,GY+1,Math.max(6,(f.st==='down'&&f.land?30:17)*sc-hgt*.08),3,0,0,7);g.fill()}
 if(f.c.aura&&!(f.mist>0)){const a=.16+.08*Math.sin(fc*.15);g.fillStyle='rgba('+f.c.aura+','+a.toFixed(2)+')';g.beginPath();g.ellipse(f.x,f.y-34*sc,22*sc,42*sc,0,0,7);g.fill()}
 if((f.st==='sp'&&f.mk==='x')||(freeze&&frz===f)){g.fillStyle=`rgba(255,${fc%4<2?200:120},60,.35)`;g.beginPath();g.ellipse(f.x,f.y-36*sc,26*sc,44*sc,0,0,7);g.fill()}
 if(f.st==='sp'){const t=f.t;
  if(m.spin&&t>=m.st){g.strokeStyle='rgba(220,190,255,.6)';g.lineWidth=2;g.beginPath();g.ellipse(f.x,f.y-34,30,7,0,0,7);g.stroke()}
  if(m.ty==='dash'&&m.single&&t>=m.st&&!f.hd){g.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<5;k++)g.fillRect(f.x-f.dir*(30+k*9)-(f.dir<0?0:14),f.y-60+k*11,14,1.5)}
  if(f.armor&&t>=m.st){g.strokeStyle='rgba(255,210,63,.7)';g.lineWidth=2;g.beginPath();g.ellipse(f.x,f.y-40*sc,22*sc,42*sc,0,0,7);g.stroke()}
  if(m.ty==='rise'&&t>=3&&t<22){g.fillStyle='rgba(255,160,40,.5)';g.beginPath();g.ellipse(f.x+f.dir*8,f.y-50,10,26,0,0,7);g.fill()}
  if(m.whip&&t>=m.st-2&&t<m.st+m.act){const hx=f.x+f.dir*10*sc,hy=f.y-12*sc,ex=f.x+f.dir*(m.rg+8)*sc;g.strokeStyle='#2a2a30';g.lineWidth=3;g.beginPath();g.moveTo(hx,f.y-40*sc);g.quadraticCurveTo((hx+ex)/2,hy-10,ex,hy);g.stroke();g.strokeStyle='#c0c0c8';g.lineWidth=1.5;g.stroke()}
  if(m.ty==='chain'&&f.ch>0&&m.vine){const hx=f.x+f.dir*12*sc,hy=f.y-46*sc,ex=f.x+f.dir*f.ch*sc;g.strokeStyle='#2a5a1a';g.lineWidth=4;g.beginPath();g.moveTo(hx,hy);for(let x0=hx;Math.abs(x0-ex)>4;x0+=f.dir*6)g.lineTo(x0,hy+Math.sin(x0*.3)*2);g.lineTo(ex,hy);g.stroke();g.fillStyle='#5aaa3a';for(let x0=hx;Math.abs(x0-ex)>10;x0+=f.dir*14){g.beginPath();g.ellipse(x0,hy-3,3,1.6,.5,0,7);g.fill()}}
  else if(m.ty==='chain'&&f.ch>0){const hx=f.x+f.dir*12*sc,hy=f.y-46*sc,ex=f.x+f.dir*f.ch*sc;g.strokeStyle='#2a2a30';g.lineWidth=4;g.beginPath();g.moveTo(hx,hy);g.lineTo(ex,hy);g.stroke();g.strokeStyle='#c0c0c8';g.lineWidth=1.5;for(let x0=hx;Math.abs(x0-ex)>6;x0+=f.dir*8)g.strokeRect(Math.min(x0,x0+f.dir*6),hy-2,6,4);g.fillStyle='#e0e0e8';g.beginPath();g.arc(ex,hy,4,0,7);g.fill()}
  if(m.ty==='wind'&&t>=m.st&&t<m.st+m.dur){g.strokeStyle='rgba(220,240,255,.75)';g.lineWidth=1.5;for(let k=0;k<9;k++){const ph=((fc*(m.push>0?7:-7)+k*53)%m.rg+m.rg)%m.rg,x0=f.x+f.dir*(20+ph),yy=f.y-12-((k*37)%64);g.beginPath();g.moveTo(x0,yy);g.lineTo(x0+f.dir*(m.push>0?22:-22),yy-2);g.stroke()}}
  if(m.ty==='reflect'&&t>=m.st&&t<m.st+m.dur){g.strokeStyle='rgba(170,230,255,.8)';g.lineWidth=2;g.beginPath();g.arc(f.x+f.dir*18,f.y-40,26,f.dir>0?-1.3+t*.3:1.8+t*.3,(f.dir>0?-1.3:1.8)+t*.3+3.6);g.stroke()}
  if(m.ty==='counter'&&t>=m.st&&t<m.st+m.dur){g.strokeStyle='rgba(255,255,255,'+(fc%6<3?.8:.4)+')';g.lineWidth=2;g.beginPath();g.arc(f.x+f.dir*14,f.y-46,12,0,7);g.stroke()}
  if(m.kind==='log'&&t<m.st){g.save();g.translate(f.x,f.y-84*sc);g.fillStyle='#7a4b24';g.fillRect(-22,-4,44,8);g.fillStyle='#c08a55';g.fillRect(20,-4,3,8);g.restore()}}
 if(f.inv>0&&f.st!=='sp'&&fc%4<2)g.globalAlpha=.55;
 if(f.st==='sp'&&m.ty==='sandwarp'&&f.t<m.st)g.globalAlpha=.12;
 if(f.st==='sp'&&m.ty==='warp'){const u=f.t-m.st;if(u<0||(u%m.cyc<4&&u<m.cnt*m.cyc))g.globalAlpha=.15}
 if(f.mist>0&&!f._g){const me=!M.demo&&(M.me===1?f===M.B:f===M.A);g.globalAlpha=me?.32:0;if(me&&f.y>=GY&&(Math.abs(f.vx)>.3||f.st!=='idle')){g.save();g.globalAlpha=1;g.strokeStyle='rgba(210,235,255,.85)';g.lineWidth=1.5;for(let k=0;k<2;k++){const r=((fc+k*10)%20)/20;g.beginPath();g.ellipse(f.x,GY+1,6+r*16,1.5+r*3,0,0,7);g.stroke()}g.restore()}}
 if(f.sink>0)y+=9;
 const ga=g.globalAlpha;if(f.st==='sp'&&m&&m.ty==='blink'&&f.t<m.st)g.globalAlpha=ga*Math.max(.1,1-f.t/m.st);if(f.pdg>0&&fc%6<3)g.globalAlpha=ga*.55;
 if(f.st==='sp'&&m.fx)spFx(f,m,y,0);if(f.st==='atk'&&f.atk&&NA(f,f.atk).fx)nFx(f,NA(f,f.atk),y);drawF(g,f.x,y,f.cv?cOf(f.ci,f.cv):f.c,dir,poseOf(f),{rot,rc,club,wsp:f.st==='sp',vst:f.c.vide?vst(f):0,msk:f.msk|0,fl:f.flash>0&&f.flash%2,t:fc,cer:f.st==='win'||(M.ph==='intro'&&M.pt<72)});g.globalAlpha=ga;
 g.globalAlpha=1;
 if(f.sink>0){g.fillStyle='#c9a06a';g.beginPath();g.ellipse(f.x,GY-1,20,6,0,0,7);g.fill();g.fillStyle='#a8804a';g.fillRect(f.x-14,GY-2,28,2)}
 if(f.curse&&!f._g){const C=f.curse,cx=f.x,cy=f.y-94*f.c.sc,k=Math.max(0,C.t)/C.T;g.strokeStyle='rgba(125,255,125,.9)';g.lineWidth=2;g.beginPath();g.arc(cx,cy,8,0,7);g.stroke();g.strokeStyle=fc%10<5||k>.4?'#7dff7d':'#ff4040';g.lineWidth=3;g.beginPath();g.arc(cx,cy,12,-1.57,-1.57+6.283*k);g.stroke();g.fillStyle='#7dff7d';g.fillRect(cx-1,cy-5,2,10);g.fillRect(cx-5,cy-1,10,2)}
}
function drawLava(f){const x=f.lvX;if(f.lvT>=240){const k=Math.min(1,(300-f.lvT)/12);g.fillStyle=fc%10<5?'rgba(255,90,20,.6)':'rgba(120,30,10,.65)';g.beginPath();g.ellipse(x,GY+2,LVW*k,4,0,0,7);g.fill();g.fillStyle='rgba(255,170,60,.9)';for(let i=0;i<3;i++)g.fillRect(x-12+i*12,GY-2-((fc+i*5)%8),2,2);return}
 const e=Math.min(1,f.lvT/20);g.fillStyle='rgba(255,80,10,'+(.85*e).toFixed(2)+')';g.beginPath();g.ellipse(x,GY+2,LVW,6,0,0,7);g.fill();g.fillStyle='rgba(255,210,70,'+(.9*e).toFixed(2)+')';g.beginPath();g.ellipse(x,GY+2,LVW*.55,3,0,0,7);g.fill();
 for(let i=0;i<4;i++){const ph=(fc*.7+i*13)%16;g.fillStyle='rgba(255,140,40,'+(e*(1-ph/16)).toFixed(2)+')';g.beginPath();g.arc(x-18+i*12,GY-ph,2,0,7);g.fill()}}
function drawClock(f){const x=f.tcX,on=f.tcT<240,a=on?.85:(fc%10<5?.7:.3),st=f.tcS>0&&on;g.strokeStyle='rgba(255,210,90,'+a+')';g.lineWidth=2;g.beginPath();g.ellipse(x,GY+2,TCR,7,0,0,7);g.stroke();
 if(on){g.fillStyle=st?'rgba(255,240,180,.35)':'rgba(255,210,90,.18)';g.fill();for(let k=0;k<12;k++){const q=k*Math.PI/6;g.fillStyle='rgba(255,210,90,.9)';g.fillRect(x+Math.cos(q)*TCR*.85-1,GY+2+Math.sin(q)*6-1,2,2)}const q=(st?0:fc*.05);g.strokeStyle='#ffd23f';g.beginPath();g.moveTo(x,GY+2);g.lineTo(x+Math.cos(q)*TCR*.7,GY+2+Math.sin(q)*5);g.stroke();
  if(st){g.fillStyle='rgba(255,240,180,.12)';g.fillRect(x-TCR,0,TCR*2,GY)}}}
function drawTrap(z){const on=z.t>z.arm,a=z.t*.15;g.fillStyle=on?'rgba(150,105,50,.9)':'rgba(201,160,106,.45)';g.beginPath();g.ellipse(z.x,GY+2,z.w,5,0,0,7);g.fill();if(on){g.strokeStyle='rgba(240,210,150,.9)';g.lineWidth=1;for(let k=0;k<3;k++){g.beginPath();g.ellipse(z.x,GY+2,z.w*(.3+k*.25),1.5+k,0,a+k,a+k+3.5);g.stroke()}}}
function cerFx(f){const c=f.c,s=c.sc,x=f.x,y=f.y,k=c.n,d=f.dir;
 if(f.log&&c.icewall){const L=f.log.x,T=GY-62;g.fillStyle='rgba(200,240,255,.85)';g.beginPath();g.moveTo(L-12,GY);g.lineTo(L-9,T+8);g.lineTo(L-2,T);g.lineTo(L+6,T+6);g.lineTo(L+12,GY);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.fillRect(L-5,T+12,3,40);if(f.log.hp<3){g.strokeStyle='#6aa8d8';g.lineWidth=1.5;g.beginPath();g.moveTo(L-6,T+20);g.lineTo(L+2,T+30);g.lineTo(L-2,T+42);g.stroke()}}
 else if(f.log){const L=f.log.x,T=GY-50;g.fillStyle='#7a4f2a';g.fillRect(L-8,T,16,50);g.fillStyle='#a8743a';g.fillRect(L-8,T,4,50);g.fillStyle='#5a3a1a';g.fillRect(L+5,T,3,50);g.fillStyle='#d9b27a';g.beginPath();g.ellipse(L,T,8,3,0,0,7);g.fill();g.strokeStyle='#8a6a3a';g.lineWidth=1;g.beginPath();g.ellipse(L,T,4,1.5,0,0,7);g.stroke();g.fillStyle='rgba(120,90,60,.8)';g.fillRect(L-12,GY-3,24,3);if(f.log.hp<2){g.strokeStyle='#2a180a';g.lineWidth=2;g.beginPath();g.moveTo(L-3,T+8);g.lineTo(L+2,T+22);g.lineTo(L-2,T+34);g.stroke()}}
 if(M.ph==='fight'&&f.hp>0&&!(f.mist>0)){
  if(c.focus&&f.st==='chg'){const lv=f.t<20?0:f.t<45?1:f.t<75?2:3,r=(4+lv*3+Math.sin(fc*.4)*1.2)*s,cx=x+f.dir*16*s,cy=y-58*s;
   g.fillStyle='rgba(95,211,255,'+(.25+lv*.1)+')';g.beginPath();g.arc(cx,cy,r*1.8,0,7);g.fill();g.fillStyle=lv>=3?'#ffffff':'rgba(190,240,255,.95)';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();
   for(let i=0;i<lv;i++){const a=fc*.12+i*2.09;g.fillStyle='rgba(140,225,255,.9)';g.fillRect(cx+Math.cos(a)*r*2.2-2,cy+Math.sin(a)*r*2.2-2,4,4)}}
  if(c.cheer){const w=40,v=f.roar>0?f.roar/600:(f.cheer||0)/100,by=y-106*s;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(x-w/2-2,by-2,w+4,8);g.fillStyle='#3a2410';g.fillRect(x-w/2,by,w,4);g.fillStyle=f.roar>0?(fc%10<5?'#ffd23f':'#ff7a3d'):'#ffb000';g.fillRect(x-w/2,by,w*v,4);
   if(f.roar>0){g.fillStyle='rgba(255,200,40,'+(.18+.1*Math.sin(fc*.3)).toFixed(2)+')';g.beginPath();g.ellipse(x,y-46*s,30*s,54*s,0,0,7);g.fill()}}
  if(f.mark>0){g.fillStyle='#f4f1e8';g.beginPath();g.ellipse(x,y-98*s,3,7,.5,0,7);g.fill();g.strokeStyle='#5a3a1a';g.lineWidth=1;g.stroke()}
  if(f.fz3>0){for(let i=0;i<f.fz3;i++){const bx=x-(f.fz3-1)*5+i*10,by=y-112*s;g.strokeStyle='#e8f8ff';g.lineWidth=1.5;g.beginPath();for(let a=0;a<3;a++){const q=a*Math.PI/3;g.moveTo(bx-Math.cos(q)*5,by-Math.sin(q)*5);g.lineTo(bx+Math.cos(q)*5,by+Math.sin(q)*5)}g.stroke()}}
  if(f.frozen>0&&f.st==='stun'){g.fillStyle='rgba(190,235,255,.45)';g.fillRect(x-18*s,y-80*s,36*s,80*s);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.strokeRect(x-18*s,y-80*s,36*s,80*s)}
  if(f.elc>0){for(let i=0;i<f.elc;i++){const bx=x-(f.elc-1)*5+i*10,by=y-104*s;g.fillStyle=fc%8<4?'#fff07a':'#ffd23f';g.beginPath();g.moveTo(bx+2,by-7);g.lineTo(bx-3,by+1);g.lineTo(bx,by+1);g.lineTo(bx-2,by+7);g.lineTo(bx+3,by-1);g.lineTo(bx,by-1);g.closePath();g.fill()}}
  if(c.lava&&f.hot>0){g.fillStyle='rgba(255,110,30,'+(.18+.1*Math.sin(fc*.3)).toFixed(2)+')';g.beginPath();g.ellipse(x,y-46*s,34*s,56*s,0,0,7);g.fill()}}
 if(c.cheer&&f.roar>0&&M.ph==='fight'){for(let i=0;i<10;i++){g.fillStyle=['#ffd23f','#1fae63','#e8452c'][i%3];g.fillRect(x+((i*37)%90-45),y-120*s+((fc*1.5+i*23)%110),3,5)}}
 if(c.ginga&&M.ph==='fight'&&f.y>=GY&&!(f.mist>0)){const p=99;g.strokeStyle=(f.gt||0)%36>=18?'rgba(123,211,137,.6)':'rgba(123,211,137,.25)';g.lineWidth=2;g.beginPath();g.ellipse(x,GY+2,16,4,0,0,7);g.stroke();
  if(p<8){const a=(1-p/8*.6).toFixed(2);g.fillStyle='rgba(255,210,63,'+(a*.35).toFixed(2)+')';g.beginPath();g.ellipse(x,GY+2,16+p*2.5,4+p*.6,0,0,7);g.fill();g.strokeStyle='rgba(255,230,120,'+a+')';g.lineWidth=3;g.stroke()}
  if(f.fest>0){for(let i=0;i<5;i++){const p=((fc*1.2+i*29)%70)/70;g.fillStyle='rgba(255,'+(180+i*15)+',63,'+(1-p).toFixed(2)+')';const nx=x+Math.sin(i*1.7+fc*.05)*26*s,ny=y-30*s-p*80*s;g.fillRect(nx,ny,4,4);g.fillRect(nx+3,ny-8,1.5,9)}}

  if(f.fest>0){g.fillStyle='rgba(255,210,63,'+(.12+.08*Math.sin(fc*.5)).toFixed(2)+')';g.beginPath();g.ellipse(x,y-46*s,26*s,50*s,0,0,7);g.fill()}}
 const intro=M.ph==='intro'&&M.pt<92,win=f.st==='win';if(!intro&&!win)return;const t=intro?M.pt:f.t;g.save();
 const conf=(cols,n,top)=>{for(let i=0;i<n;i++){const cx=x+((i*53)%140-70)*s,cy=y-top+((t*1.6+i*37)%(top+10));g.fillStyle=cols[i%cols.length];g.save();g.translate(cx+Math.sin(t*.1+i)*4,cy);g.rotate(t*.1+i);g.fillRect(-2,-3,4,6);g.restore()}};
 if(k==='KAI')for(let i=0;i<12;i++){const p=((t*1.6+i*17)%60)/60;g.fillStyle='rgba(120,210,255,'+((1-p)*.75).toFixed(2)+')';g.fillRect(x+Math.sin(i*2.1+t*.08)*16*s-2,y-p*96*s,4,6)}
 if(k==='MEI'){if(intro){for(let i=0;i<3;i++)if((t+i*7)%14<5){g.strokeStyle='#fff6a0';g.lineWidth=2;g.beginPath();let bx=x+(i-1)*28*s,by=y-86*s;g.moveTo(bx,by);for(let j=0;j<4;j++){bx+=j%2?7:-7;by+=21*s;g.lineTo(bx,by)}g.stroke()}}
  else{const bx=x+d*24*s,by=y-100*s;if(t<9){g.fillStyle='#c8a26a';g.fillRect(bx-4,by-15,8,30);g.fillStyle='#8a6a3a';g.fillRect(bx-4,by-15,8,2);g.fillRect(bx-4,by+13,8,2)}else{const u=Math.min(46,t-9);for(const q of[-1,1]){g.save();g.translate(bx+d*u*1.3,by+q*(6+u*1.1)+u*u*.04);g.rotate(q*u*.09);g.fillStyle='#c8a26a';g.fillRect(-4,-7,8,14);g.restore()}if(u<8){g.fillStyle='#fff6a0';for(let i=0;i<6;i++)g.fillRect(bx+Math.cos(i)*u*3,by+Math.sin(i)*u*3,2,2)}}}}
 if(k==='BRUNO'){conf(['#ffd23f','#1fae63','#e8452c','#ffffff'],26,150);if(win){g.fillStyle='rgba(255,240,180,.12)';g.beginPath();g.moveTo(x-8,0);g.lineTo(x+8,0);g.lineTo(x+46*s,y);g.lineTo(x-46*s,y);g.fill()}}
 if(k==='ZARA'){for(let i=0;i<14;i++){const a=t*.12+i*.45,r=(24+(i%3)*9)*s;g.fillStyle='rgba(233,196,106,.75)';g.fillRect(x+Math.cos(a)*r,y-8-((t*1.3+i*9)%76)*s,2,2)}
  if(intro&&t>=72){const u=t-72,w=Math.sin(u*.5)*3;g.save();g.translate(x-d*(10+u*2.6),y-74*s-u*3.6+u*u*.13);g.rotate(-d*(.2+u*.06));g.scale(d,1);
   g.fillStyle=c.robe;g.beginPath();g.moveTo(-6,-22);g.quadraticCurveTo(0,-30,6,-22);g.lineTo(9,-16);g.lineTo(22,-8+w);g.lineTo(19,-2+w);g.lineTo(10,-8);g.lineTo(14,20+w);g.quadraticCurveTo(0,26-w,-14,20+w);g.lineTo(-10,-8);g.lineTo(-19,-2-w);g.lineTo(-22,-8-w);g.lineTo(-9,-16);g.closePath();g.fill();
   g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(-5,-21);g.quadraticCurveTo(0,-26,5,-21);g.lineTo(3,-15);g.lineTo(-3,-15);g.closePath();g.fill();
   g.strokeStyle='#e0b040';g.lineWidth=2;g.beginPath();g.moveTo(-14,20+w);g.quadraticCurveTo(0,26-w,14,20+w);g.stroke();g.beginPath();g.moveTo(0,-15);g.lineTo(0,22);g.stroke();g.restore()}
  if(win){g.save();g.translate(x,y-124*s);g.rotate(t*.03);g.globalAlpha=Math.min(1,t/12);for(const r of[0,.785]){g.save();g.rotate(r);g.strokeStyle='#e0b040';g.lineWidth=2;g.strokeRect(-9,-9,18,18);g.restore()}g.fillStyle='#0f7c80';g.fillRect(-3,-3,6,6);g.restore()}}
 if(k==='CHAI')for(let i=0;i<16;i++){const px=x+((i*47)%130-65)*s+Math.sin(t*.06+i)*8,py=y-130*s+((t*1.1+i*29)%140);g.fillStyle=i%3?'#fffbe8':'#ffd23f';g.beginPath();g.ellipse(px,py,3,1.6,t*.05+i,0,7);g.fill()}
 if(k==='DUNCAN'){const T=t%40;for(let i=0;i<7;i++){const vx=(i-3)*1.4,u=T;const py=y-4-(5*u-.18*u*u)*.8;if(py<y){g.fillStyle=i%2?'#8a7a66':'#6b5d4c';g.fillRect(x+vx*u*s-2,py,4,4)}}}
 if(k==='BATU'){const u=(t*4)%320-160,ex=x+u*d,ey=y-150*s+Math.sin(t*.12)*8,fl=Math.sin(t*.4)*6;g.strokeStyle='#3a2a1a';g.lineWidth=3;g.beginPath();g.moveTo(ex-18,ey-fl);g.lineTo(ex,ey+3);g.lineTo(ex+18,ey-fl);g.stroke();g.fillStyle='#f4f1e8';g.fillRect(ex-2,ey-1,4,4)}
 if(k==='TIAGO'){g.font='14px sans-serif';g.textAlign='center';for(let i=0;i<6;i++){const p=((t*1.2+i*22)%90)/90;g.fillStyle='rgba('+(i%2?'31,174,99':'255,210,63')+','+(1-p).toFixed(2)+')';g.fillText(i%3?'♪':'♫',x+Math.sin(i*1.7+p*6)*28*s,y-40*s-p*90*s)}if(win)conf(['#1fae63','#ffd23f','#2456d6'],22,150)}
 g.restore()}
function drawZone(z){if(z.t<0)return;
 if(z.kind==='lava'){if(z.t<z.delay){g.fillStyle=z.t%8<4?'rgba(255,90,20,.8)':'rgba(140,30,10,.8)';g.beginPath();g.ellipse(z.x,GY+2,z.w*(.5+z.t/z.delay*.5),4,0,0,7);g.fill();return}
  const h=Math.min(130,(z.t-z.delay)*24)*(z.t>z.delay+9?Math.max(0,1-(z.t-z.delay-9)/6):1);g.fillStyle='#ff5a14';g.fillRect(z.x-z.w*.7,GY-h,z.w*1.4,h);g.fillStyle='#ffc040';g.fillRect(z.x-z.w*.3,GY-h,z.w*.5,h);g.fillStyle='#ff8a2a';g.beginPath();g.ellipse(z.x,GY-h,z.w*.9,6,0,0,7);g.fill();return}
 if(z.kind==='bolt'){if(z.t<z.delay){const k=z.t/z.delay;g.strokeStyle=z.t%8<4?'rgba(255,240,120,.95)':'rgba(255,255,255,.8)';g.lineWidth=2;g.beginPath();g.ellipse(z.x,GY,z.w*(1.6-.6*k),4,0,0,7);g.stroke();g.fillStyle='rgba(255,240,120,'+(.1+.2*k).toFixed(2)+')';g.fillRect(z.x-z.w,0,z.w*2,GY);return}
  const u=z.t-z.delay;if(u>10)return;g.fillStyle='rgba(255,250,200,'+Math.max(0,.5-u*.05).toFixed(2)+')';g.fillRect(z.x-z.w*1.4,0,z.w*2.8,GY);const zz=()=>{g.beginPath();g.moveTo(z.x,0);for(let k=1;k<=8;k++)g.lineTo(z.x+(k===8?0:(k%2?1:-1)*z.w*.5*(1+((k*7+u)%3))/2),GY*k/8);g.stroke()};g.strokeStyle='#ffffff';g.lineWidth=5;zz();g.strokeStyle='#fff07a';g.lineWidth=2;zz();return}
 if(z.kind==='root'){if(z.t<z.delay){g.fillStyle=z.t%8<4?'rgba(90,60,20,.85)':'rgba(60,120,40,.8)';g.beginPath();g.ellipse(z.x,GY+2,z.w*(.5+z.t/z.delay*.5),3.5,0,0,7);g.fill();return}
  const u=z.t-z.delay,h=Math.min(70,u*16)*(u>9?Math.max(0,1-(u-9)/6):1);g.fillStyle='#5a3a1a';for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(z.x+k*8-4,GY);g.lineTo(z.x+k*6,GY-h*(k?0.8:1));g.lineTo(z.x+k*8+4,GY);g.fill()}g.fillStyle='#3a8a3a';g.fillRect(z.x-2,GY-h*.6,5,3);return}
 if(z.kind==='rock'&&z.t>=z.delay){const u=z.t-z.delay,y=Math.min(GY-8,-20+u*36);if(u>6){g.fillStyle='rgba(255,140,40,.6)';g.beginPath();g.ellipse(z.x,GY,z.w*1.4,5,0,0,7);g.fill()}g.fillStyle='#2a1a18';g.beginPath();g.arc(z.x,y,z.w*.7,0,7);g.fill();g.fillStyle='#ff7a1a';g.fillRect(z.x-4,y-2,8,2);g.fillRect(z.x+2,y+3,5,2);return}
 if(z.kind==='sand'){if(z.t<z.delay){g.fillStyle='rgba(150,105,50,.8)';g.beginPath();g.ellipse(z.x,GY+2,z.w*(.5+z.t/z.delay*.5),4,0,0,7);g.fill();g.fillStyle='rgba(240,210,150,.8)';for(let k=0;k<3;k++)g.fillRect(z.x-z.w+((z.t*3+k*17)%(2*z.w)),GY-4-(z.t+k*5)%10,2,2);return}
  const h=Math.min(120,(z.t-z.delay)*22)*(z.t>z.delay+9?Math.max(0,1-(z.t-z.delay-9)/6):1);g.fillStyle='#c9a06a';g.fillRect(z.x-z.w*.7,GY-h,z.w*1.4,h);g.fillStyle='#e8cf98';g.fillRect(z.x-z.w*.3,GY-h,z.w*.4,h);g.fillStyle='#a8804a';g.beginPath();g.ellipse(z.x,GY-h,z.w*.8,5,0,0,7);g.fill();return}
 if(z.t<z.delay){const k=z.t/z.delay,bl=z.t%8<4;g.strokeStyle=bl?'rgba(255,60,50,.95)':'rgba(255,200,60,.9)';g.lineWidth=2;g.beginPath();g.ellipse(z.x,GY,z.w*(1.6-.6*k),4,0,0,7);g.stroke();g.fillStyle='rgba(255,60,50,'+(.15+.25*k).toFixed(2)+')';g.fillRect(z.x-z.w,0,z.w*2,GY);g.fillStyle=g.strokeStyle;g.beginPath();g.moveTo(z.x-6,GY-30);g.lineTo(z.x+6,GY-30);g.lineTo(z.x,GY-20);g.fill();return}
 const u=z.t-z.delay;for(let k=0;k<6;k++){const x=z.x-z.w+k*(z.w*2/5),y=Math.min(GY,u*38-k*16);if(y<0)continue;g.strokeStyle='#120a18';g.lineWidth=3;g.beginPath();g.moveTo(x,y-18);g.lineTo(x,y);g.stroke();g.strokeStyle='#d9c08a';g.lineWidth=1.5;g.stroke();g.fillStyle='#e9e4da';g.fillRect(x-2,y-2,4,4)}}
function drawProj(p){
 if(p.kind==='piece'||p.kind==='mask'){if(p.t<0&&p.t%6<3)return;g.save();g.translate(p.x,p.y);g.rotate(p.t*.2);if(p.kind==='piece'){g.fillStyle='#8a94a8';g.beginPath();g.moveTo(-8,-6);g.lineTo(8,-6);g.lineTo(6,7);g.lineTo(-6,7);g.fill();g.fillStyle='#5fd3ff';g.fillRect(-5,-1,10,2)}else{g.fillStyle=['#d62828','#ffd23f','#3a86ff'][p.k%3];g.beginPath();g.ellipse(0,0,9,11,0,0,7);g.fill();g.fillStyle='#1a1a1a';g.fillRect(-5,-3,3,3);g.fillRect(2,-3,3,3);g.fillRect(-3,4,6,1.5)}g.restore();g.fillStyle='rgba(160,230,255,.5)';g.beginPath();g.arc(p.x-Math.sign(p.vx||1)*8,p.y,3,0,7);g.fill();return}
 if(p.kind==='icicle'){const d=Math.sign(p.vx);g.fillStyle='#e8f8ff';g.beginPath();g.moveTo(p.x+d*12,p.y);g.lineTo(p.x-d*8,p.y-4);g.lineTo(p.x-d*8,p.y+4);g.fill();g.fillStyle='#9fc8e8';g.fillRect(p.x-d*8-(d>0?4:0),p.y-1,4,2);return}
 if(p.kind==='gear'){g.save();g.translate(p.x,p.y);g.rotate(p.t*.25*Math.sign(p.vx));g.fillStyle='#b8860b';for(let k=0;k<8;k++){g.rotate(Math.PI/4);g.fillRect(-2,-p.r-3,4,5)}g.beginPath();g.arc(0,0,p.r,0,7);g.fill();g.fillStyle='#5a3a1a';g.beginPath();g.arc(0,0,p.r*.4,0,7);g.fill();g.restore();return}
 if(p.kind==='whirl'){for(let k=0;k<6;k++){const yy=p.y+8-k*7,w=6+k*3,ph=p.t*.5+k*.9;g.strokeStyle=k%2?'rgba(90,200,255,.85)':'rgba(220,245,255,.8)';g.lineWidth=2.5;g.beginPath();g.ellipse(p.x+Math.sin(ph)*3,yy,w,2.6,0,0,7);g.stroke()}return}
 if(p.kind==='dragon'){const d=Math.sign(p.vx);if(p.x<XL()-8||p.x>XR()+8){const ex=p.x<XL()?XL()+8:XR()-8;g.fillStyle=fc%8<4?'#5fd3ff':'#ffffff';g.beginPath();g.moveTo(ex+d*10,p.y);g.lineTo(ex-d*4,p.y-9);g.lineTo(ex-d*4,p.y+9);g.fill();if(p.x<XL()-40||p.x>XR()+40)return}
  for(let k=9;k>=0;k--){const bx=p.x-d*k*11,by=p.y+Math.sin(p.t*.3-k*.7)*5,r=p.r*(1-k*.06);g.fillStyle=k%2?'#2a8ab8':'#5fc8ff';g.beginPath();g.arc(bx,by,r,0,7);g.fill()}
  g.fillStyle='#e8f8ff';g.beginPath();g.moveTo(p.x+d*p.r*1.6,p.y);g.lineTo(p.x+d*2,p.y-p.r);g.lineTo(p.x+d*2,p.y+p.r*.6);g.fill();g.fillStyle='#ffd23f';g.fillRect(p.x+d*4-1,p.y-4,3,3);g.strokeStyle='#ffd23f';g.lineWidth=1.5;g.beginPath();g.moveTo(p.x,p.y-p.r);g.lineTo(p.x-d*10,p.y-p.r-8);g.stroke();return}
 if(p.kind==='lava'){for(let k=0;k<4;k++){const h=8+((p.t*2+k*5)%12);g.fillStyle=k%2?'rgba(255,200,60,.95)':'rgba(255,90,20,.95)';g.beginPath();g.moveTo(p.x-9+k*5,GY);g.lineTo(p.x-6.5+k*5,GY-h);g.lineTo(p.x-4+k*5,GY);g.fill()}return}
 if(p.kind==='hammer'){g.save();g.translate(p.x,p.y);g.rotate(p.t*.5);g.fillStyle='#5a4030';g.fillRect(-12,-2,18,4);g.fillStyle='#8a8a96';g.fillRect(4,-9,10,18);g.fillStyle='#ffd23f';g.fillRect(4,-1,10,2);g.restore();g.strokeStyle='rgba(255,240,120,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(p.x-8,p.y-7);g.lineTo(p.x-2,p.y);g.lineTo(p.x-9,p.y+6);g.stroke();return}
 if(p.kind==='hawk'){const d=Math.sign(p.vx)||1,fl=Math.sin(p.t*.5)*7;g.fillStyle='#5a3a1a';g.beginPath();g.moveTo(p.x-14,p.y-fl);g.lineTo(p.x+2*d,p.y-2);g.lineTo(p.x+14,p.y-fl);g.lineTo(p.x+2*d,p.y+4);g.closePath();g.fill();g.fillStyle='#f4f1e8';g.fillRect(p.x+d*4-2,p.y-4,5,4);g.fillStyle='#ffd23f';g.fillRect(p.x+d*8-1,p.y-3,3,2);return}
 if(p.kind==='shadow'){g.fillStyle='rgba(40,10,60,.85)';g.beginPath();g.ellipse(p.x,GY-2,16,4,0,0,7);g.fill();g.fillStyle='rgba(160,90,255,.8)';for(let k=0;k<3;k++){const h=6+((p.t+k*4)%10);g.fillRect(p.x-8+k*7,GY-2-h,2,h)}return}
 if(p.kind==='blade'){const d=Math.sign(p.vx);g.strokeStyle='rgba(230,250,255,.95)';g.lineWidth=3;g.beginPath();g.arc(p.x-d*6,p.y,12,d>0?-1.1:2.04,d>0?1.1:4.24);g.stroke();g.strokeStyle='rgba(150,220,255,.6)';g.lineWidth=1.5;g.beginPath();g.arc(p.x-d*12,p.y,10,d>0?-1:2.14,d>0?1:4.14);g.stroke();return}
 if(p.kind==='card'){g.save();g.translate(p.x,p.y);g.rotate(p.t*.4);g.fillStyle='#120a18';g.fillRect(-6,-8,12,16);g.fillStyle='#f4f1e8';g.fillRect(-5,-7,10,14);g.fillStyle='#d23c6e';g.fillRect(-2,-3,4,6);g.restore();return}
 if(p.kind==='tornado'){for(let k=0;k<7;k++){const yy=GY-4-k*10,w=8+k*3.4,ph=p.t*.5+k*.9;g.strokeStyle=k%2?'rgba(190,230,255,.85)':'rgba(255,255,255,.75)';g.lineWidth=2.5;g.beginPath();g.ellipse(p.x+Math.sin(ph)*3,yy,w,3,0,0,7);g.stroke()}g.fillStyle='rgba(210,60,110,.8)';for(let k=0;k<3;k++){const a=p.t*.3+k*2.1;g.fillRect(p.x+Math.cos(a)*18-2,GY-30-k*14,4,3)}return}
 if(p.kind==='arrow'){const d=Math.sign(p.vx);g.strokeStyle='#120a18';g.lineWidth=4;g.beginPath();g.moveTo(p.x-d*18,p.y);g.lineTo(p.x+d*6,p.y);g.stroke();g.strokeStyle='#d9c08a';g.lineWidth=2;g.stroke();g.fillStyle='#e9e4da';g.beginPath();g.moveTo(p.x+d*10,p.y);g.lineTo(p.x+d*2,p.y-4);g.lineTo(p.x+d*2,p.y+4);g.fill();g.fillStyle='#c1121f';g.fillRect(p.x-d*18-(d>0?0:4),p.y-3,4,6);return}
 if(p.kind==='log'){g.save();g.translate(p.x,p.y);g.rotate(p.t*.25*Math.sign(p.vx));g.fillStyle='#120a18';g.fillRect(-21,-6,42,12);g.fillStyle='#7a4b24';g.fillRect(-20,-5,40,10);g.fillStyle='#5c3618';g.fillRect(-20,-1,40,2);g.fillStyle='#c08a55';g.fillRect(17,-5,3,10);g.fillRect(-20,-5,3,10);g.restore();return}
 if(p.kind==='wave'){for(let k=0;k<4;k++){const h=8+((p.t+k*3)%8);g.fillStyle=k%2?'#c9a06a':'#ffd28f';g.beginPath();g.moveTo(p.x-p.vx*k*2-6,GY);g.lineTo(p.x-p.vx*k*2,GY-h);g.lineTo(p.x-p.vx*k*2+6,GY);g.fill()}return}
 const r=p.r,col=p.col;for(let k=3;k>0;k--){g.fillStyle=`rgba(${col},${.18*k/3})`;g.beginPath();g.arc(p.x-p.vx*k*2.5,p.y,r*(1-k*.12),0,7);g.fill()}
 g.fillStyle=`rgba(${col},.55)`;g.beginPath();g.arc(p.x,p.y,r+3+Math.sin(p.t*.6)*1.5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,r*.55,0,7);g.fill();
}
/* character system meter under the health bar: Bruno cheer, Tiago rhythm */
function sysHud(f,ox,side){const c=f.c;if(!c.cheer&&!(c.ginga&&f.fest>0)&&!c.lava&&!c.six&&!c.masks&&!c.dragon&&!c.echo)return;const w=68,bx=side>0?ox-w:ox,al=side>0?'right':'left',lx=side>0?ox-w-4:ox+w+4,la=side>0?'right':'left',y=27,F='"DotGothic16",sans-serif';
 g.fillStyle='#120a18';g.fillRect(bx-2,y-2,w+4,10);
 if(c.cheer){const roar=f.roar>0,v=roar?f.roar/600:(f.cheer||0)/100;g.fillStyle='#3a2410';g.fillRect(bx,y,w,6);
  g.fillStyle=roar?(fc%10<5?'#ffd23f':'#ff7a3d'):v>=.8&&fc%16<8?'#fff1a8':'#ffb000';const ww=w*v;g.fillRect(side>0?bx+w-ww:bx,y,ww,6);
  txt(roar?'大歓声！':'歓声',lx,y-2,9,roar?'#ffd23f':'#ffcf6b',la,F)}
 if(c.dragon){const lo=!(f.drN&1),cc=lo?'#5fd3ff':'#9fe8ff',on=PR.some(p=>p.o===f&&p.kind==='dragon');g.fillStyle=on?'#2a3a4a':cc;g.fillRect(bx,y,w,6);txt(on?'龍が出ている':(lo?'次は低い龍':'次は高い龍'),lx,y-2,9,cc,la,F)}
 if(c.echo){const on=f.shd>0,cc=on?'#c58cff':'#7a5a9a',v=on?f.shd/360:f.shA?(f.shc||0)/600:0;g.fillStyle='#1c1028';g.fillRect(bx,y,w,6);g.fillStyle=cc;const ww=w*Math.min(1,v);g.fillRect(side>0?bx+w-ww:bx,y,ww,6);txt(on?'影が出ている':f.shA?'影が戻るまで':'影は眠っている',lx,y-2,9,cc,la,F)}
 if(c.six){const k=f.stc|0,cc=['#ff7a7a','#ffd23f','#9fe8ff'][k];g.fillStyle=cc;g.fillRect(bx,y,w,6);txt(['剣の構え','盾の構え','弓の構え'][k],lx,y-2,9,cc,la,F)}
 if(c.masks){const k=f.msk|0,cc=['#ff5a5a','#ffd23f','#5fa8ff'][k],v=1-((f.mkT||0)%300)/300;g.fillStyle='#202020';g.fillRect(bx,y,w,6);g.fillStyle=cc;const ww=w*v;g.fillRect(side>0?bx+w-ww:bx,y,ww,6);txt(['怒りの仮面','笑いの仮面','涙の仮面'][k],lx,y-2,9,cc,la,F)}
 if(c.lava){const hot=f.hot>0,v=hot?f.hot/360:(f.heat||0)/100,lv=hot?3:Math.min(2,Math.floor((f.heat||0)/34));g.fillStyle='#3a1a10';g.fillRect(bx,y,w,6);g.fillStyle=hot?(fc%10<5?'#ffd23f':'#ff5a1a'):'#ff7a1a';const ww=w*v;g.fillRect(side>0?bx+w-ww:bx,y,ww,6);
  txt(hot?'熱 3段階！':'熱 '+lv+'段階',lx,y-2,9,hot?'#ffd23f':'#ffb070',la,F)}
 if(c.ginga){const v=(f.fest||0)/300;g.fillStyle='#14281c';g.fillRect(bx,y,w,6);g.fillStyle=fc%10<5?'#ffd23f':'#ff9f1c';g.fillRect(side>0?bx+w-w*v:bx,y,w*v,6);
  txt(f.fest>0?'ホーダの祭り！':'祭り',lx,y-2,9,f.fest>0?'#ffd23f':'#9be3b0',la,F)}}
function bar(f,x,side){
 const w=190-HUDCUT,r=f.hp/f.c.hp;if(side<0)x+=HUDCUT;f.tr=f.tr>r?Math.max(r,f.tr-.006):r;
 g.fillStyle='#120a18';g.fillRect(x-2,8,w+4,12);g.fillStyle='#5a1020';g.fillRect(x,10,w,8);
 const fx=(v,col)=>{g.fillStyle=col;const ww=w*v;g.fillRect(side>0?x+w-ww:x,10,ww,8)};
 fx(f.tr,'#ff6b6b');fx(r,r<.25&&fc%20<10?'#ff9f1c':'#ffd23f');g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,10,w,2);
 txt(f.c.n,side>0?x:x+w,24,8,'#fff',side>0?'left':'right');
 const gx=side>0?x:x+w-100;g.fillStyle='#120a18';g.fillRect(gx-2,252,104,9);g.fillStyle='#1b2450';g.fillRect(gx,254,100,5);
 g.fillStyle=f.gauge>=100?(fc%10<5?'#ffd23f':'#ff6b35'):'#3a86ff';g.fillRect(side>0?gx:gx+100-f.gauge,254,f.gauge,5);
 if(f.gauge>=100)txt('MAX',side>0?gx+106:gx-6,252,8,'#ffd23f',side>0?'left':'right');
 sysHud(f,side>0?x+w:x,side);
}
/* a stage picture must cover every pixel: a see-through gap would keep showing the fighters' earlier frames (trails) */
function solidBG(c){try{const x=c.getContext('2d'),w=c.width,h=c.height,d=x.getImageData(0,0,w,h).data,f=new ImageData(w,h),q=f.data;let gap=0;
 for(let X=0;X<w;X++){let r=-1;for(let Y=0;Y<h;Y++){const i=(Y*w+X)*4;if(d[i+3]>=250)r=i;else gap=1;if(r>=0){q[i]=d[r];q[i+1]=d[r+1];q[i+2]=d[r+2];q[i+3]=255}}
  let u=-1;for(let Y=h-1;Y>=0;Y--){const i=(Y*w+X)*4;if(d[i+3]>=250)u=i;if(q[i+3]===0&&u>=0){q[i]=d[u];q[i+1]=d[u+1];q[i+2]=d[u+2];q[i+3]=255}}}
 if(gap){const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(f,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='destination-over';x.drawImage(t,0,0);x.restore()}}catch(e){}return c}
function render(){
 const sk=shake>0?(Math.random()-.5)*shake:0;if(shake>0)shake-=.5;
 g.setTransform(1,0,0,1,OX,0);if(sk&&M&&BG[M.stage])g.drawImage(BG[M.stage],-SX,0);g.save();g.translate(Math.round(sk),Math.round(sk*.6));
 const fk=M&&M.fT!=null&&M.ph==='ko'?fc-M.fT:999,fe=fk<170?(fk<24?fk/24:fk>130?Math.max(0,(170-fk)/40):1):0;
 if(fe>0){const e=fe*fe*(3-2*fe),z=1+.3*e,cx=Math.max(60,Math.min(W-60,M.fX)),cy=M.fY;g.translate(cx,cy);g.scale(z,z);g.translate(-cx,-cy)}
 const st=M?M.stage:0;BG[st]=BG[st]||solidBG(!CH[st].boss?paint(st):st===8?paintBoss():st===9?paintSky():st===10?paintWind():paintB(st));g.drawImage(BG[st],-SX,0);stageFx(st,fc);
 if(M){
  if(freeze>0){g.fillStyle='rgba(10,0,20,.6)';g.fillRect(-OX-10,-10,VW+20,H+20)}
  const A=M.A,B=M.B,top=(B.st==='atk'||B.st==='sp')?B:A;
  for(const z of TP)drawTrap(z);
  drawFighter(top===A?B:A);drawFighter(top);if(M.train&&!M.tut&&RCH)reachFx(M.A,M.B);for(const f of[A,B])cerFx(f);
  for(const p of PR)drawProj(p);
  for(const F of[M.A,M.B]){if(F.lvT>0)drawLava(F);if(F.tcT>0)drawClock(F)}
  for(const z of ZN)drawZone(z);
  for(const f of[A,B])if(f.fog>0){g.fillStyle='rgba(205,215,225,'+Math.min(.5,f.fog/60*.5).toFixed(2)+')';g.fillRect(-SX,0,W+2*SX,H)}
  for(const p of FX){if(p.ring){g.strokeStyle=p.c;g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,p.ring===2?(40-p.l)*8:(8-p.l)*3,0,7);g.stroke()}else{g.fillStyle=p.c;g.fillRect(p.x,p.y,p.s,p.s)}}
 }
 g.restore();
 if(fe>0){if(fk<10){g.fillStyle='rgba(255,255,255,'+((1-fk/10)*.75).toFixed(2)+')';g.fillRect(-OX,0,VW,H)}
  const vg=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.6);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,0,20,'+(.6*fe).toFixed(2)+')');g.fillStyle=vg;g.fillRect(-OX,0,VW,H);
  if(fk<70){g.strokeStyle='rgba(255,255,255,'+(.5*(1-fk/70)).toFixed(2)+')';g.lineWidth=2;for(let i=0;i<18;i++){const a=i*.349+fk*.01,r1=W*.3+((i*37)%5)*10;g.beginPath();g.moveTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1*.6);g.lineTo(W/2+Math.cos(a)*W,H/2+Math.sin(a)*W*.6);g.stroke()}}}
 if(M&&(mode==='fight'||mode==='pause'||mode==='result'||mode==='title'||mode==='net'||mode==='netres')){
  const A=M.A,B=M.B;bar(A,20,-1);bar(B,W-210,1);
  g.fillStyle='#120a18';g.fillRect(222,4,36,26);txt(M.time===Infinity?'--':String(Math.max(0,M.time)).padStart(2,'0'),240,8,16,M.time<=10&&fc%30<15?'#ff6b6b':'#ffd23f');
  for(let k=0;k<M.wins[0];k++)txt('★',205-k*10,24,9,'#ffd23f','center','sans-serif');
  for(let k=0;k<M.wins[1];k++)txt('★',275+k*10,24,9,'#ffd23f','center','sans-serif');
  if(freeze>0&&frz){const y=H/2-14;g.fillStyle='rgba(230,57,70,.85)';g.fillRect(-OX,y-4,VW,32);txt('SP MAX技 '+frz.c.mv.x.n+'！',W/2,y,20,'#fff','center','"DotGothic16",sans-serif')}
  for(const[f,sd]of[[A,-1],[B,1]])if(f.comboT>0){const x=sd<0?22:W-22,al=sd<0?'left':'right',a=Math.min(1,f.comboT/20);g.globalAlpha=a;
   if(f.combo>=2)txt(f.combo+' HIT!',x,40,f.combo>=5?16:13,f.combo>=5?'#ff6b35':'#ffd23f',al);
   if(M.train)txt('ダメージ '+Math.round(f.cdmg)+(f.combo>=2?'（補正 '+Math.round((f.csc||1)*100)+'%）':''),x,f.combo>=2?60:40,12,'#fff',al,'"DotGothic16",sans-serif');g.globalAlpha=1}
  if(M.train&&!M.tut){const L=M.train.log;for(let k=0;k<L.length;k++){const e=L[L.length-1-k];txt(e.k,-OX+8,66+k*15,11,k?'#c9c2e6':'#fff','left','"DotGothic16",sans-serif')}
   txt('トレーニング',W/2,34,9,'#8fd3ff','center','"DotGothic16",sans-serif')}
  if(M.tut&&M.tut.st){const T=M.tut,st=T.st;g.fillStyle='rgba(18,10,24,.82)';g.fillRect(80,34,320,46);g.strokeStyle=T.okT?'#7bd389':'#ffd23f';g.lineWidth=2;g.strokeRect(80,34,320,46);
   txt('STEP '+(Math.min(T.i,T.n-1)+1)+'/'+T.n+'  '+st.h,240,38,10,T.okT?'#7bd389':'#ffd23f','center','"DotGothic16",sans-serif');
   st.t.forEach((l,k)=>txt(l,240,52+k*13,11,'#fff','center','"DotGothic16",sans-serif'))}
  if(mode==='net'&&NET.wait>20)txt(NET.wait>90?'再接続しています…（あと'+Math.max(0,Math.ceil((1800-NET.wait)/60))+'秒）':'通信待ち…',W/2,236,12,'#8fd3ff','center','"DotGothic16",sans-serif');
  if(mode==='net'&&NET.run){const lag=NET.T-NET.c,q=lag<=8?['通信 ◎','#7bd389']:lag<=18?['通信 ○','#ffd23f']:['通信 △','#ff6b6b'];txt(q[0]+(NET.nr&&NET.nr.direct?' 直結':' 中継'),W/2,50,8,q[1],'center','"DotGothic16",sans-serif')}
  if(mode==='net'&&NET.bad)txt('同期ずれを検出しました',W/2,40,10,'#ff6b6b','center','"DotGothic16",sans-serif');
  if(msgT>0&&mode!=='title'){msgT--;const big=msgS.length<8;txt(msgS,W/2,92,big?28:18,msgS==='K.O.'?'#ff4d4d':'#ffd23f')}
 }
}
let last=performance.now(),acc=0;
function frame(now){
 acc+=Math.min(100,now-last);last=now;
 while(acc>=1000/60){acc-=1000/60;if(mode==='net'){if(NET.run)netTick();continue}fc++;if(M&&(mode==='fight'||mode==='title'||mode==='select'||(mode==='cfg'&&cfgBack==='title')))fightStep()}
 if((mode==='fight'||mode==='net')&&M){const mx=(M.me?M.B:M.A).gauge>=100;$('bS').classList.toggle('max',mx);$('bX').classList.toggle('on',mx)}
 if(mode==='net'&&NET.run)netResolve();
 render();requestAnimationFrame(frame);
}

/* ---------- screens ---------- */
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);pad.classList.toggle('under',!!id);if(id==='sel'||id==='net')fitNm();if(id==='title'&&typeof titleCall==='function')titleCall();if((id==='title'||id==='net')&&typeof checkUpdate==='function')try{checkUpdate()}catch(e){}}
function portrait(cnv,ci,pose,flip,bg,cv){const x=cnv.getContext('2d'),w=cnv.width;x.clearRect(0,0,w,w);const q=x.createLinearGradient(0,0,0,w);q.addColorStop(0,bg||'#3d2f6b');q.addColorStop(1,'#120a18');x.fillStyle=q;x.fillRect(0,0,w,w);x.save();x.scale(w/84,w/84);drawF(x,42,80,cOf(ci,cv===undefined?myCv(ci):cv),flip?-1:1,PO[pose],{t:0,cer:1});x.restore()}
/* select screen art: face icon (head crop) and big picture of the chosen fighter */
const HDC=document.createElement('canvas').getContext('2d');
function artBg(x,w,h,ci){const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,BGC[ci]||'#3d2f6b');q.addColorStop(1,'#120a18');x.fillStyle=q;x.fillRect(0,0,w,h)}
function face(cnv,ci,cv){const x=cnv.getContext('2d'),w=cnv.width,h=cnv.height,c=cOf(ci,cv===undefined?myCv(ci):cv),P=PO[CH[ci].idle],o={t:0,cer:1,hdo:{x:0,y:-60}};
 drawF(HDC,0,0,c,1,P,o);x.clearRect(0,0,w,h);artBg(x,w,h,ci);const Z=w/26;x.save();x.translate(w/2,h*.46);x.scale(Z,Z);x.translate(-o.hdo.x,-o.hdo.y-3);drawF(x,0,0,c,1,P,{t:0,cer:1});x.restore()}
function bigArt(cnv,ci,flip,cv){const x=cnv.getContext('2d'),w=cnv.width,h=cnv.height,c=cOf(ci,cv===undefined?myCv(ci):cv),P=PO[CH[ci].intro]||PO[CH[ci].idle];x.clearRect(0,0,w,h);artBg(x,w,h,ci);
 x.save();x.globalAlpha=.1;x.fillStyle='#fff';for(let k=0;k<7;k++){const a=k*.9+.2,L=w*2;x.beginPath();x.moveTo(w/2,h*.3);x.lineTo(w/2+Math.cos(a)*L,h*.3+Math.sin(a)*L);x.lineTo(w/2+Math.cos(a+.22)*L,h*.3+Math.sin(a+.22)*L);x.fill()}x.restore();
 const o={t:0,cer:1,hdo:{x:0,y:-60}},dr=flip?-1:1;drawF(HDC,0,0,c,dr,P,o);const Z=h/(96*Math.max(1,CH[ci].sc));x.save();x.translate(w/2-o.hdo.x*Z*.5,h*.97);x.scale(Z,Z);drawF(x,0,0,c,dr,P,{t:0,cer:1});x.restore()}
/* the announcer calls the chosen fighter's name (recorded clips, see CREDITS.md) */
let NMSRC=null;
function callName(i){if(!CFG.call||!AC||!CFG.se)return;try{if(NMSRC)NMSRC.stop()}catch(e){}NMSRC=null;try{NMSRC=play(nmKey(CH[i]),.95,1)||null}catch(e){}}
const NOT={btn:{s:'SP',f:'→＋SP',d:'↓＋SP',x:'MAX時 ←＋SP（MAXボタン）',g:'P＋K（つかみボタン）'},cmd:{s:'↓↘→＋SP',f:'→↓↘＋SP',d:'↓↙←＋SP',x:'↓↘→↓↘→＋SP',g:'P＋K（つかみボタン）'}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let mvTab='mv';
function traitHTML(t){const i=t.indexOf('：'),head=i>0?t.slice(0,i):'',body=i>0?t.slice(i+1):t;
 return '<div class="trait">'+(head?'<b>'+esc(head)+'</b>':'')+'<ul>'+body.split(/[。／]/).map(x=>x.trim()).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>'}
/* combo recipes shown in the コンボ tab */
function cmbHTML(c,row0){const dK=c.ja&&c.ja.dK,row=(b,n,d)=>row0(b,n,d).replace('class="mvr"','class="mvr cbr"');
 return row('ジャンプから','ジャンプ攻撃を当てる → 着地 → P → K → SP','ジャンプ攻撃が当たれば着地してすぐ動ける')
  +row('浮かせて','K → K（浮かせ蹴り）→ ↑ → 空中P → 空中K → 空中↓＋P','叩き落としで床にはね返った相手に K か SP でもう一回')
  +row('つかみから','つかみ → ↑（上投げ）→ 落ちてくる相手に K → SP','つかんだあと →前投げ・←後ろ投げ・↑上投げ。追撃できるのは上投げ')
  +row('SPキャンセル','SP技が当たった瞬間に '+(CFG.input==='btn'?'MAXボタン':'←＋SP'),'ゲージMAXのとき、SP技からSP MAX技につながる')
  +(dK&&dK.cb?row(dK.n,dK.cb,''):'')}
function movesHTML(ci){const c=CH[ci],N=NOT[CFG.input],tab=mvTab==='tr'&&!c.trait?'mv':mvTab;
 const tabs='<div class="mtabs">'+[['mv','技'],['nm','通常技'],...(c.trait?[['tr','特徴']]:[]),['cb','コンボ']].map(([k,t])=>'<button class="mtab'+(tab===k?' on':'')+'" data-t="'+k+'">'+t+'</button>').join('')+'</div>';
 const dK=c.ja&&c.ja.dK||AT.dK,row=(b,n,d)=>`<div class="mvr"><b>${b}</b><span>${esc(n)}${d?'<small>'+esc(d)+'</small>':''}</span></div>`;
  const body=tab==='tr'?traitHTML(c.trait):tab==='cb'?cmbHTML(c,row):tab==='nm'?'<p class="rtl">速さ・リーチ・威力　◎高い　○ふつう　△低い</p>'+[['P','P'],['K','K'],['cP','↓＋P'],['cK','↓＋K']].map(([k,lb])=>{const A=NA({c},k),r=A.rt||'○○○';return row(lb,A.n||lb,'速さ'+r[0]+'　リーチ'+r[1]+'　威力'+r[2]+(A.ds?'。'+A.ds:''))}).join(''):['s','f','d','x'].map(k=>`<div class="mvr${k==='x'?' sx':''}"><b>${N[k].replace('（','<br>（')}</b><span>${k==='x'?'SP MAX技 ':''}${esc(c.mv[k].n)}<small>${esc(c.mv[k].ds)}</small></span></div>`).join('')+`<div class="mvr"><b>${N.g.replace('（','<br>（')}</b><span>${esc(GRAB.n)}<small>${esc(GRAB.ds)}。全員共通${c.grg?'（'+c.jp+'はつかみの届く距離が長い）':''}</small></span></div>`+row('空中 ↓＋P',AT.dP.n,AT.dP.ds+'。全員共通')+row('空中 ↓＋K',dK.n,dK.ds);
 return '<div class="mvs" data-ci="'+ci+'">'+tabs+'<div class="mvb">'+body+'</div></div>'}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.cvb');if(!b)return;e.stopPropagation();const v=+b.dataset.v;if(myCv(pick)===v)return;setCv(pick,v);ui();const k=[...cards.children].find(x=>+x.dataset.i===pick);if(k)face(k.querySelector('canvas'),pick);detail()});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.mtab');if(!t)return;e.stopPropagation();const box=t.closest('.mvs');if(!box||mvTab===t.dataset.t)return;mvTab=t.dataset.t;ui();box.outerHTML=movesHTML(+box.dataset.ci)});
const cards=$('cards');
CORD.forEach(i=>{const c=CH[i],b=document.createElement('button');b.className='card'+(i===0?' on':'');b.dataset.i=i;
 b.innerHTML=`<canvas width="72" height="72"></canvas><div class="nm"><i>${c.jp}</i></div>`;b.setAttribute('aria-label',c.jp);
 face(b.querySelector('canvas'),i);
 b.onclick=()=>{if(pick===i&&b.classList.contains('on')){ui();selGo();return}pick=i;ui();callName(i);for(const k of cards.children)k.classList.toggle('on',k===b);detail()};
 cards.appendChild(b)});
let selMvOn=0;
/* names under the face icons: squeeze long names sideways so they fit (font stays 12px) */
function fitNm0(){for(const n of document.querySelectorAll('#cards .nm,#nChars button span')){const t=n.firstElementChild;if(!t||!n.clientWidth)continue;t.style.transform='';const W=n.clientWidth,S=t.offsetWidth;if(W&&S>W){t.style.transformOrigin='0 50%';t.style.transform='scaleX('+Math.max(.4,W/S).toFixed(3)+')'}}}
function fitNm(){fitNm0();requestAnimationFrame(fitNm0)}
addEventListener('resize',fitNm);
function selPanel(sd,ci,lab,cvOk){const c=CH[ci],bar=(l,v)=>`<span>${l}</span><i><b style="width:${Math.round(v*100)}%"></b></i>`;$('sel'+sd).hidden=false;bigArt($('sel'+sd+'c'),ci,sd==='B');$('sel'+sd+'j').textContent=c.jp;$('sel'+sd+'j').classList.toggle('lg',c.jp.length>4);$('sel'+sd+'j').classList.toggle('xl',c.jp.length>6);$('sel'+sd+'e').textContent=c.n;$('sel'+sd+'l').textContent=lab;
 $('sel'+sd+'i').innerHTML=`<div class="sub">${c.from}・${c.sty}</div><div class="tg2">${c.tag}</div><div class="st">${bar('パワー',Math.min(1,c.pow/1.3))}${bar('スピード',Math.min(1,c.spd/2.05))}${bar('体力',Math.min(1,c.hp/125))}</div>${cvOk?'<div class="cvs"><span>カラー</span>'+Array.from({length:cvN(ci)},(_,v)=>'<button class="cvb'+(myCv(ci)===v?' on':'')+'" data-v="'+v+'" style="background:'+swatch(ci,v)+'" aria-label="カラー'+(v+1)+'"></button>').join('')+'</div>':''}`}
function detail(){const f2=selFor==='free2';$('sel').classList.toggle('duo',f2);selPanel('A',f2?freeP:pick,f2?'1P':'1P',!f2);if(f2)selPanel('B',pick,'CPU',false);else $('selB').hidden=true;
 $('det').innerHTML='<div class="tg">'+CH[pick].jp+'の技</div>'+movesHTML(pick);$('det').hidden=!selMvOn;cards.hidden=!!selMvOn;fitNm();$('selMv').textContent=selMvOn?'キャラ一覧':'技表'}
$('selMv').onclick=()=>{ui();selMvOn=selMvOn?0:1;detail()};
function go2(){freeMode=false;const o=CH.map((_,k)=>k).filter(k=>k!==pick&&!CH[k].boss);for(let k=o.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[o[k],o[j]]=[o[j],o[k]]}ladder=o.slice(0,7);const b=BOSS_OF(pick);if(b>=0)ladder.push(b);li=0;if(STORY[pick])showStory(STORY[pick],'STORY',pick,null,startVs);else startVs()}
const ctlT=()=>coarse?'左半分をなぞって移動（上でジャンプ・下でしゃがみ・相手と逆向きでガード）／P パンチ・K キック・SP 必殺技・つかみ（P＋K）＝ガードを崩す投げ／ゲージMAXで「MAX」ボタン（または←＋SP）＝SP MAX技／技が当たったらすぐ次を押すとコンボ（P→K→SP）／K→Kで浮かせて↑で追いかけ、空中でP・K':'矢印キー/WASD：移動・ジャンプ・しゃがみ（後ろでガード）／ Z・J：パンチ　X・K：キック　C・L：必殺技　V・;：SP MAX技（←＋必殺技でも可）　B・H：つかみ（Z＋Xの同時押しでも可）　Esc：ポーズ／技が当たったらすぐ次を押すとコンボ（P→K→SP）／K→Kで浮かせて↑で追いかけ、空中でP・K';
$('go').onclick=()=>{ui('ok');selFor=null;syncCards();$('selH').textContent='ファイターを選べ';$('selOk').textContent='このファイターで戦う';music('select');mode='select';detail();show('sel')};
$('selBack').onclick=()=>{ui('back');music('title');selFor=null;mode='title';show('title')};
$('selOk').onclick=()=>{ui('ok');selGo()};
let vsTimer=null,vsT2=null;
function startVs(){music('select');
 mode='vs';const o=ladder[li];newMatch(pick,o,false);M.ph='intro';M.pt=-1;
 const vc=fixCv(pick,o,myCv(pick),0);portrait($('vsA'),pick,CH[pick].intro,0,BGC[pick],vc[0]);portrait($('vsB'),o,CH[o].intro,1,BGC[o],vc[1]);
 $('vsAn').textContent=CH[pick].n;$('vsBn').textContent=CH[o].n;$('vsS').textContent='STAGE：'+STG[o];$('vsStep').textContent=freeMode?`フリー対戦 ・ ${CH[o].jp}（${CH[o].sty}）`:CH[o].boss?`最終決戦 ・ ${CH[o].jp}（${CH[o].tag}）`:`第${li+1}戦 / 全${ladder.length}戦 ・ ${CH[o].jp}（${CH[o].from}・${CH[o].sty}）`;
 const tk=talkOf(pick,o);$('vsT').innerHTML='';clearTimeout(vsT2);if(tk[0]){const a=document.createElement('div');a.textContent=tk[0];$('vsT').appendChild(a);vsT2=setTimeout(()=>{if(mode!=='vs')return;const b=document.createElement('div');b.className='b';b.textContent=tk[1];$('vsT').appendChild(b)},1200)}
 show('vs');say('prepare_yourself');clearTimeout(vsTimer);vsTimer=setTimeout(beginFight,tk[0]?4600:2300);
}
function beginFight(){if(mode!=='vs')return;mode='fight';show('');$('pz').style.display='';pad.classList.add('on');if(!coarse)for(const id of['sz','bP','bK','bS','bX','bG'])$(id).style.display='none';PQ.p=PQ.k=PQ.s=PQ.x=0;applyPad();setDuck(1);music('st'+M.stage)}
$('vs').onclick=()=>{clearTimeout(vsTimer);beginFight()};
function toTitle(){freeMode=false;music('title');setDuck(1);mode='title';pad.classList.remove('on');demo();show('title')}
function fillPmv(){$('pmv').innerHTML='<div class="tg" style="color:#ffd23f;margin-bottom:4px">'+CH[pick].jp+'の技</div>'+movesHTML(pick)}
function togglePause(){if(mode==='fight'){mode='pause';buildTrainUI();$('pmv').hidden=false;$('ctl2').hidden=!!(M&&M.train&&!M.tut);$('quit').textContent=M&&M.tut?'チュートリアルをやめる':M&&M.train?'練習をやめる':'タイトルへ';fillPmv();$('ctl2').textContent=ctlT()+(M&&M.adv?'／前に2回：ダッシュ・後ろに2回：バックステップ・つかまれた瞬間にPかK：投げ抜け':'');show('pause');setDuck(.3)}else if(mode==='pause'){mode='fight';show('');setDuck(1);last=performance.now()}}
$('pz').onclick=()=>{ui();togglePause()};$('resume').onclick=()=>{ui();togglePause()};$('quit').onclick=()=>{ui();toTitle()};
/* settings */
function buildCfg(){const L=$('cfgL');L.innerHTML='';{const p=document.createElement('p');p.className='hint';p.style.order=99;p.textContent='このゲームの版：v'+VER;setTimeout(()=>L.appendChild(p),0)}for(const[key,label,opts]of CFGS){const r=document.createElement('div');r.className='cr';const lb=document.createElement('span');lb.textContent=label;const sg=document.createElement('div');sg.className='seg';
 for(const[v,t]of opts){const b=document.createElement('button');b.textContent=t;b.className=CFG[key]===v?'on':'';b.onclick=()=>{CFG[key]=v;saveCfg();au();ui();buildCfg()};sg.appendChild(b)}r.append(lb,sg);L.appendChild(r)}
 {const r=document.createElement('div');r.className='cr code';const lb=document.createElement('span');lb.textContent='ひみつのコード';const w=document.createElement('div');w.className='codew';
  const inp=document.createElement('input');inp.type='text';inp.id='codeIn';inp.autocomplete='off';inp.autocapitalize='characters';inp.spellcheck=false;inp.maxLength=20;inp.placeholder='コードを入力';
  const b=document.createElement('button');b.textContent='決定';b.id='codeGo';const out=document.createElement('small');out.id='codeOut';
  const go=()=>{ui();out.textContent=useCode(inp.value);inp.value='';inp.blur()};b.onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()};
  w.append(inp,b,out);r.append(lb,w);L.appendChild(r)}
 const h=document.createElement('p');h.className='hint';h.textContent='コマンド入力：↓↘→＋SP／→↓↘＋SP／↓↙←＋SP、ゲージMAXで↓↘→↓↘→＋SP（←＋SPでも可）。ボタン＋方向：SP／→＋SP／↓＋SP、ゲージMAXで←（相手と逆）＋SP＝SP MAX技。どちらも画面の「MAX」ボタンでも出せます。iPhoneは消音スイッチ（マナーモード）がオンだと音が出ません。';L.appendChild(h)}
function openCfg(from){cfgBack=from;mode='cfg';buildCfg();show('cfg')}
$('toCfg').onclick=()=>{ui();openCfg('title')};
$('pCfg').onclick=()=>{ui();openCfg('pause')};
$('cfgOk').onclick=()=>{ui();applyPad();if(cfgBack==='pause'){mode='fight';togglePause()}else{mode='title';show('title')}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='fight')togglePause();if(AC)AC.suspend()}else applyVol()});
function fit(){VW=Math.max(W,Math.min(SW,Math.round(H*innerWidth/innerHeight/2)*2));OX=(VW-W)/2;if(cv.width!==VW)cv.width=VW;const s=Math.min(innerWidth/VW,innerHeight/H);
 /* keep the health bars clear of the pause button: on 16:9 phones and iPads it would cover the end of the right bar */
 {const p=getComputedStyle($("pz")),cw=Math.floor(VW*s),cl=(innerWidth-cw)/2,bl=innerWidth-(parseFloat(p.right)||8)-(parseFloat(p.width)||44)-6,end=cl+(OX+W-20)*s;HUDCUT=Math.max(0,Math.min(60,Math.ceil((end-bl)/s)))}cv.style.width=Math.floor(VW*s)+'px';cv.style.height=Math.floor(H*s)+'px';
 const cs=getComputedStyle(document.documentElement),gap=(innerWidth-VW*s)/2,ins=v=>Math.max(0,(parseFloat(cs.getPropertyValue(v))||0)-gap)/s;
 EL=Math.round(-OX+Math.max(18,ins('--sal')+14));ER=Math.round(W+OX-Math.max(18,ins('--sar')+14));restStick()}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));

/* ---------- online versus (lockstep over room presence) ---------- */
const NET={ranked:0,room:null,nr:null,role:null,code:'',ci:0,rdy:0,delay:3,opp:null,run:false,id:'',lastGo:'',sim:0,lf:0,d:8,loc:{},rem:{},buf:null,me:0,wait:0,tick:0,hash:{},kk:null,bad:false,oppPeer:null};

/* ---------- training & tutorial ---------- */
let RCH=(()=>{try{return localStorage.getItem('senpu.reach')!=='0'}catch(e){return true}})();
const DUMMY=[['stand','立つ'],['crouch','しゃがむ'],['jump','ジャンプ'],['guard','ガード'],['cguard','しゃがみガード'],['throw','投げてくる'],['cpu','CPU']];
const thrK=ci=>['s','f','d'].find(k=>CH[ci].mv[k].ty==='throw'),THROWER=()=>CH.findIndex((c,i)=>i!==pick&&thrK(i));
function dummyI(B,A){const T=M.train,back=A.x<B.x?'r':'l',fw=back==='r'?'l':'r',ds=Math.abs(A.x-B.x);
 switch(T.dummy){case'crouch':return{d:1};case'jump':return{u:1};case'guard':return{[back]:1};case'cguard':return{[back]:1,d:1};case'cpu':return ai(B,A,.6);
  case'throw':return ds>50?{[fw]:1}:(fc%70===0&&['idle','walk'].includes(B.st)?(startSp(B,thrK(M.c2)||'g'),{}):{});
  case'attack':return ds>40?{[fw]:1}:(fc%36===0?{k:1}:{});default:return{}}}
function logIn(I){const ar=I.u&&I.l?'↖':I.u&&I.r?'↗':I.d&&I.l?'↙':I.d&&I.r?'↘':I.u?'↑':I.d?'↓':I.l?'←':I.r?'→':'';
 const bt=(I.p?'P':'')+(I.k?'K':'')+(I.s?'SP':''),k=ar+(ar&&bt?'＋':'')+bt,L=M.train.log;if(!k){M.train.last='';return}if(k===M.train.last)return;M.train.last=k;L.push({k});if(L.length>10)L.shift()}
function trainTick(A,B){const T=M.train;
 for(const f of[A,B]){if(f.hp<=0)f.hp=1;f.calm=['idle','walk','crouch'].includes(f.st)?(f.calm||0)+1:0;if(f.calm>45&&f.hp<f.c.hp){f.hp=f.c.hp;f.tr=1}}
 if(T.gauge)A.gauge=100;if(M.tut)tutTick(A,B)}
function buildTut(){const N=NOT[CFG.input],mv=CH[pick].mv,tc=coarse,pc=tc?'':'（SPはCキー）';
 return[
  {h:'歩く',t:[tc?'画面の左半分を左右になぞって歩こう':'←→キーで歩こう','前にも後ろにも歩いてみよう'],ok:c=>c.fw&&c.bk},
  {h:'ジャンプとしゃがみ',t:[tc?'上になぞるとジャンプ、下でしゃがむ':'↑キーでジャンプ、↓キーでしゃがむ','両方やってみよう'],ok:c=>c.j&&c.cr},
  {h:'パンチとキック',t:[tc?'Pボタンでパンチ、Kボタンでキック':'Zキーでパンチ、Xキーでキック','相手に3回当てよう'],ok:c=>(c.hit||0)>=3},
  {h:'ガード',t:['相手と反対の方向に入れ続けるとガード','相手のキックを2回ふせごう'],d:'attack',ok:c=>(c.blk||0)>=2},
  {h:'つかみ',t:[tc?'相手に近づいて「つかみ」ボタン（PとKの同時押しでもOK）':'相手に近づいて B キー（ZとXの同時押しでもOK）','ガードしている相手も投げられる。つかんだら方向で投げ分け（→前・←後ろ・↑上）'],d:'guard',ok:c=>c.grab},
  {h:'上投げ',t:['つかんだらすぐ ↑ で上投げ','落ちてくる相手に K や P を当てよう'],d:'guard',ok:c=>c.upg},
  ...(CFG.adv?[{h:'ダッシュ',t:[tc?'前に2回すばやくはじく':'→キーをすばやく2回','後ろに2回でバックステップ（よける）'],ok:c=>c.dash&&c.bstep},
   {h:'投げ抜け',t:['つかまれた瞬間にPかKを押すと','投げをふりほどける。1回成功させよう'],d:'throw',ok:c=>c.tech}]:[]),
  {h:'必殺技 その1',t:[N.s+'：「'+mv.s.n+'」',pc||'出してみよう'],ok:c=>c.sps},
  {h:'必殺技 その2',t:[N.f+'：「'+mv.f.n+'」',pc||'出してみよう'],ok:c=>c.spf},
  {h:'必殺技 その3',t:[N.d+'：「'+mv.d.n+'」',pc||'出してみよう'],ok:c=>c.spd},
  {h:'コンボ',t:[tc?'P→K→SP と続けてすばやく押そう':'Z→X→C と続けてすばやく押そう','技が当たった瞬間に次の技が出る。3HITを決めよう'],ok:c=>c.cmb},
  {h:'空中コンボ',t:[tc?'K→K で相手を浮かせ、すぐスティックを上に入れてジャンプ':'X→X で相手を浮かせ、すぐ↑でジャンプ','空中でパンチやキックを当てよう（3回まで続けられる）'],ok:c=>c.air},
  {h:'空中技',t:[(tc?'ジャンプ中にスティック↓＋P か ↓＋K':'ジャンプ中に ↓＋Z か ↓＋X')+'（↓Kは「'+((CH[pick].ja&&CH[pick].ja.dK)||AT.dK).n+'」）','どちらかを相手に当てよう'],ok:c=>c.jx},
  {h:'バウンド',t:['空中コンボの最後に ↓＋P（叩き落とし）を当てると相手が床ではね返る',(tc?'はね返った相手に K か SP を当てよう':'はね返った相手に X か C を当てよう')],ok:c=>c.gbn},
  {h:'SP MAX技',t:['下のゲージがMAXのとき',N.x+'：「'+mv.x.n+'」'],full:1,ok:c=>c.spx},
  {h:'SPキャンセル',t:['SP技が当たった瞬間に '+(CFG.input==='btn'?(tc?'MAXボタン':'Vキー'):'←＋SP'),'SP技からSP MAX技につなげよう'],full:1,ok:c=>c.spc}
 ]}
function tutTick(A,B){const T=M.tut;if(T.i>=T.n){if(++T.endT===150)tutEnd();return}
 const st=T.st,c=T.c;M.train.dummy=st.d||'stand';if(st.full&&!st.ok(c))A.gauge=100;
 if(A.st==='walk'){if(A.vx*A.dir>0)c.fw=1;else if(A.vx*A.dir<0)c.bk=1}if(A.st==='dash')c.dash=1;if(A.st==='bstep')c.bstep=1;if(A.st==='jump')c.j=1;if(A.st==='crouch')c.cr=1;
 if(!T.okT&&st.ok(c)){T.okT=1;ui('ok');msg('OK!',40)}
 else if(T.okT&&++T.okT>60){T.i++;T.c={};T.okT=0;if(T.i<T.n)T.st=T.L[T.i];else{T.st={h:'クリア！',t:['チュートリアル完了！','トレーニングで自由に練習できます']};msg('CLEAR!',90);music('win')}}}
function tutEnd(){mode='result';pad.classList.remove('on');$('resT').textContent='CLEAR!';$('resQ').textContent='';$('resS').textContent='チュートリアル完了！ 次はトレーニングで練習しよう';
 const rb=$('resB');rb.innerHTML='';for(const[t,fn,gh]of[['トレーニングへ',()=>startPractice('train')],['タイトルへ',toTitle,1]]){const b=document.createElement('button');b.className='btn'+(gh?' ghost':'');b.textContent=t;b.onclick=()=>{ui();fn()};rb.appendChild(b)}show('res')}
function placeTrain(){const g1=M.A.gauge;M.A=mkF(M.c1,150,1);M.B=mkF(M.c2,330,-1);M.cv=fixCv(M.c1,M.c2,myCv(M.c1),0);M.A.cv=M.cv[0];M.B.cv=M.cv[1];M.A.player=true;M.A.gauge=g1;PR=[];ZN=[];TP=[];FX=[]}
function startPractice(kind){selFor=null;freeMode=false;let opp=kind==='tut'?(pick===0?1:0):(pick+1)%CH.length;if(kind==='tut'&&CFG.adv)opp=THROWER();
 newMatch(pick,opp,false);M.tm=Infinity;M.time=Infinity;M.need=99;M.ph='fight';M.pt=100;msg('',0);M.train={dummy:'stand',gauge:0,log:[],last:''};placeTrain();
 if(kind==='tut'){const L=buildTut();M.tut={L,n:L.length,i:0,st:L[0],c:{},okT:0,endT:0}}
 mode='fight';show('');$('pz').style.display='';pad.classList.add('on');if(!coarse)for(const id of['sz','bP','bK','bS','bX','bG'])$(id).style.display='none';PQ.p=PQ.k=PQ.s=PQ.x=0;applyPad();setDuck(1);music('st'+M.stage)}
function buildTrainUI(){const P=$('ptr');P.hidden=!(M&&M.train&&!M.tut);if(P.hidden)return;P.innerHTML='';
 const line=()=>{const r=document.createElement('div');r.className='tsr';P.appendChild(r);return r},lab=(r,t,el)=>{const l=document.createElement('label');const sp=document.createElement('span');sp.textContent=t;l.append(sp,el);r.appendChild(l)};
 const sel=(r,label,opts,cur,fn)=>{const e=document.createElement('select');e.setAttribute('aria-label',label);opts.forEach(([v,t],k)=>{const o=document.createElement('option');o.value=k;o.textContent=t;if(v===cur)o.selected=true;e.appendChild(o)});e.onchange=()=>{ui();fn(opts[+e.value][0]);buildTrainUI()};lab(r,label,e)};
 const seg=(r,label,opts,cur,fn)=>{const sg=document.createElement('div');sg.className='seg';for(const[v,t]of opts){const b=document.createElement('button');b.textContent=t;b.className=cur===v?'on':'';b.onclick=()=>{ui();fn(v);buildTrainUI()};sg.appendChild(b)}lab(r,label,sg)};
 const who=CORD.filter(i=>OPEN(i)).map(i=>[i,CH[i].jp]),r1=line(),r2=line();
 sel(r1,'自分',who,M.c1,v=>{pick=v;M.c1=v;placeTrain();fillPmv()});
 sel(r1,'相手',who,M.c2,v=>{M.c2=v;placeTrain()});
 sel(r1,'相手の動き',DUMMY,M.train.dummy,v=>{M.train.dummy=v});
 seg(r2,'リーチ表示',[[1,'オン'],[0,'オフ']],RCH?1:0,v=>{RCH=!!v;try{localStorage.setItem('senpu.reach',v?'1':'0')}catch(e){}});
 seg(r2,'ゲージ',[[0,'ふつう'],[1,'ずっとMAX']],M.train.gauge,v=>{M.train.gauge=v;if(!v)M.A.gauge=0});
 seg(r2,'',[['pos','位置をもどす']],'',()=>placeTrain())}
let selFor=null;
function openPractice(kind){selFor=kind;if(!OPEN(pick))pick=0;syncCards();music('select');mode='select';$('selH').textContent=kind==='free'?'フリー対戦：自分のファイターを選べ':kind==='tut'?'チュートリアルで使うファイターを選べ':'練習するファイターを選べ';$('selOk').textContent=kind==='free'?'このファイターに決定':'このファイターで練習';detail();show('sel')}
function selGo(){
 if(selFor==='free'){freeP=pick;selFor='free2';$('selH').textContent='対戦相手を選べ';$('selOk').textContent='この相手と戦う';detail();return}
 if(selFor==='free2'){const o=pick;pick=freeP;selFor=null;freeMode=true;ladder=[o];li=0;startVs();return}
 if(selFor)startPractice(selFor);else go2()}
function syncCards(){selMvOn=0;for(const k of cards.children)k.classList.toggle('on',+k.dataset.i===pick)}
function refreshLocks(){let n=0;for(const k of cards.children){const ok=OPEN(+k.dataset.i);k.hidden=!ok;if(ok)n++}const rw=n=>n>22?3:n>11?2:1;cards.style.gridTemplateColumns='repeat('+Math.min(8,Math.max(4,Math.ceil(n/Math.ceil(n/8))))+',minmax(0,1fr))';cards.classList.toggle('two',n>11);cards.classList.toggle('three',n>22);cards.classList.toggle('four',n>24);
 const nc=$('nChars');let m=0;for(const k of nc.children){const ok=OPEN(+k.dataset.i);k.hidden=!ok;if(ok)m++}nc.style.gridTemplateColumns='repeat('+Math.ceil(m/rw(m))+',minmax(0,1fr))';nc.classList.toggle('two',m>11);nc.classList.toggle('three',m>22)}
$('toPrac').onclick=()=>{ui('ok');mode='prac';show('prac')};
$('prTut').onclick=()=>{ui('ok');openPractice('tut')};
$('prTrain').onclick=()=>{ui('ok');openPractice('train')};
$('prFree').onclick=()=>{ui('ok');openPractice('free')};
$('prBack').onclick=()=>{ui('back');mode='title';show('title')};

/* online transport outside claude.ai.
   Every update goes over all links at once and the newest one wins:
   two public MQTT relays (works between any two networks) plus a direct WebRTC channel (faster, when it can connect). */
const PEER_SRC='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
/* public MQTT relays; the last one is on the normal https port 443, for networks that block 8084/8884 (school, office, some mobile lines). [url, user, password] — shiftr.io's public broker uses the published login public/public */
const RELAYS=[['wss://broker.emqx.io:8084/mqtt'],['wss://broker.hivemq.com:8884/mqtt'],['wss://public.cloud.shiftr.io/mqtt','public','public']];
let peerP=null;
function loadPeer(){if(!peerP)peerP=new Promise((res,rej)=>{if(window.Peer)return res(window.Peer);const sc=document.createElement('script');sc.src=PEER_SRC;sc.crossOrigin='anonymous';sc.onload=()=>window.Peer?res(window.Peer):rej({code:'load'});sc.onerror=()=>{peerP=null;rej({code:'load'})};document.head.appendChild(sc)});return peerP}
const TE=new TextEncoder(),TD=new TextDecoder();
function mqttPacket(head,body){const len=[];let n=body.length;do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;len.push(d)}while(n);return new Uint8Array([head,...len,...body])}
const mqttStr=t=>{const b=TE.encode(t);return[b.length>>8,b.length&255,...b]};
/* minimal MQTT 3.1.1 over WebSocket (QoS 0), reconnects by itself */
function relayLink(R,subs,pubTopic,onText,onUp){const[url,user,pw]=R;let ws=null,up=false,dead=false,buf=new Uint8Array(0),ping=0,retry=0;
 const raw=d=>{if(ws&&ws.readyState===1)ws.send(d)};
 const open=()=>{clearTimeout(retry);if(dead||(ws&&ws.readyState<2))return;buf=new Uint8Array(0);let w;try{w=new WebSocket(url,'mqtt')}catch(e){return}ws=w;w.binaryType='arraybuffer';
  w.onopen=()=>raw(mqttPacket(0x10,[...mqttStr('MQTT'),4,user?0xC2:2,0,30,...mqttStr('sf'+Math.random().toString(36).slice(2,12)),...(user?[...mqttStr(user),...mqttStr(pw)]:[])]));
  w.onmessage=e=>{if(ws!==w)return;const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
   for(;;){let i=1,m=1,len=0,d;do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*m;m*=128}while(d&128&&i<5);if(buf.length<i+len)return;
    const type=buf[0]>>4,body=buf.subarray(i,i+len);buf=buf.slice(i+len);
    if(type===2){raw(mqttPacket(0x82,[0,1,...subs.flatMap(t=>[...mqttStr(t),0])]));clearInterval(ping);ping=setInterval(()=>raw(new Uint8Array([0xc0,0])),15000)}
    else if(type===9){up=true;onUp()}
    else if(type===3){const tl=body[0]*256+body[1];onText(TD.decode(body.subarray(2+tl)))}}};
  w.onerror=()=>{};
  w.onclose=()=>{if(ws!==w)return;up=false;clearInterval(ping);if(!dead)retry=setTimeout(open,1000)}};
 open();
 return{send(t){if(up)raw(mqttPacket(0x30,[...mqttStr(pubTopic),...TE.encode(t)]))},wake:open,isUp:()=>up,
  close(){dead=true;up=false;clearInterval(ping);clearTimeout(retry);const w=ws;ws=null;if(w)setTimeout(()=>{try{w.close()}catch(e){}},300)}}}
const PEER={kind:'peer',join(name,role){return new Promise((res,rej)=>{
 const myId=Math.random().toString(36).slice(2,10),opp=role==='host'?'guest':'host',base='senpu-fighters/2/'+name+'/';
 let mine={},other=null,otherId=null,last=0,heard=0,seq=0,hs=[],settled=0,gone=false,taken=false,links=[],me=null,conn=null,beat=0,tm=0;
 const snap=()=>{const a=[{peer:'me',sameTab:true,isMe:true,presence:Object.assign({},mine)}];if(other)a.push({peer:otherId,sameTab:false,isMe:false,presence:other});return a};
 const fire=()=>{const ps=snap();for(const f of hs)try{f({peers:ps})}catch(e){}};
 const send=bye=>{if(gone)return;const msg=JSON.stringify({i:myId,r:role,n:++seq,s:mine,bye:bye?1:0});for(const l of links)l.send(msg);if(conn&&conn.open)try{conn.send(msg)}catch(e){}};
 const recv=t=>{if(gone)return;let m;try{m=JSON.parse(t)}catch(e){return}if(!m||typeof m!=='object'||m.i===myId||typeof m.s!=='object'||!m.s)return;
  if(m.r===role){if(role==='host'&&!settled&&!m.bye)taken=true;return}
  if(m.r!==opp)return;
  if(otherId&&m.i!==otherId)return;
  if(!otherId){if(m.bye)return;otherId=m.i;last=0}
  if(m.n<=last)return;last=m.n;heard=Date.now();
  if(m.bye){other=null;otherId=null;fire();return}
  const first=!other;other=m.s;fire();if(first){send();if(role!=='host')done(true)}};
 const wake=()=>{if(document.hidden||gone)return;heard=Date.now();for(const l of links)l.wake();if(me&&me.disconnected&&!me.destroyed)try{me.reconnect()}catch(e){}send()};
 const close=()=>{send(true);gone=true;hs=[];clearInterval(beat);clearTimeout(tm);document.removeEventListener('visibilitychange',wake);for(const l of links)l.close();try{conn&&conn.close()}catch(e){}try{me&&me.destroy()}catch(e){}};
 const api={get direct(){return!!(conn&&conn.open)},get relays(){return links.filter(l=>l.isUp()).length},presence(p){for(const k in p){if(p[k]===null)delete mine[k];else mine[k]=p[k]}send();fire();return Promise.resolve()},peers:snap,
  onPeers(f){hs.push(f);setTimeout(()=>f({peers:snap()}),0);return()=>{hs=hs.filter(x=>x!==f)}},
  leave(){close();return Promise.resolve()}};
 const done=(ok,code)=>{if(settled||gone)return;settled=1;clearTimeout(tm);if(ok)res(api);else{close();rej({code})}};
 const attach=c=>{if(conn&&conn.open){try{c.close()}catch(e){}return}conn=c;c.on('data',d=>{if(typeof d==='string')recv(d)});c.on('open',()=>send());c.on('close',()=>{if(conn===c)conn=null});c.on('error',()=>{})};
 const direct=()=>{loadPeer().then(Peer=>{if(gone)return;const hostId='senpu-fighters-v2-'+name,opts={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}};
  me=role==='host'?new Peer(hostId,opts):new Peer(opts);me.on('error',e=>{if(role==='host'&&e&&e.type==='unavailable-id'&&!links.some(l=>l.isUp()))done(false,'taken')});me.on('disconnected',()=>setTimeout(()=>{if(!gone&&me.disconnected&&!me.destroyed&&!document.hidden)try{me.reconnect()}catch(e){}},1000));
  me.on('open',()=>{if(role==='host'&&!waiting)done(true);if(role!=='host'&&!conn)attach(me.connect(hostId,{reliable:true}))});if(role==='host')me.on('connection',attach)}).catch(()=>{})};
 let waiting=0;
 const up=()=>{send();if(role==='host'&&!waiting){waiting=1;setTimeout(()=>{done(!taken,'taken')},1500)}};
 const subs=role==='host'?[base+'guest',base+'host']:[base+'host'];
 links=RELAYS.map(u=>relayLink(u,subs,base+role,recv,up));
 beat=setInterval(()=>{send();if(other&&Date.now()-heard>40000){other=null;otherId=null;fire()}},1000);
 document.addEventListener('visibilitychange',wake);
 direct();
 tm=setTimeout(()=>done(false,links.some(l=>l.isUp())?'notfound':'network'),20000)})}};
const NETERR={taken:'その合言葉は使用中です。',notfound:'部屋が見つかりません。合言葉と、相手がゲームの画面を開いたままかを確認してください。',timeout:'つながりませんでした。時間をおいて試してください。',load:'通信の準備に失敗しました。インターネット接続を確認してください。',browser:'このブラウザは通信対戦に対応していません。',network:'通信エラーが起きました。もう一度試してください。'};
let roomP=null;
function getRoom(){if(!roomP)roomP=(async()=>{try{if(window.claude&&typeof window.claude.use==='function')return await window.claude.use('room')}catch(e){}return null})();return roomP}
const encLocal=()=>{let l=KB.l||ST.l,r=KB.r||ST.r,u=KB.u||ST.u,d=KB.d||ST.d,s=EDGE.s,h=HOLD.s;if(EDGE.x&&M){const f=NET.me?M.B:M.A;s=1;h=0;u=d=0;l=f.dir>0?1:0;r=f.dir>0?0:1}const n=(d?0:u?6:3)+(l?1:r?3:2),b=(EDGE.p?1:0)|(EDGE.k?2:0)|(s?4:0)|(h?8:0);EDGE.p=EDGE.k=EDGE.s=EDGE.x=0;return(n-1)*16+b};
function dec(c,buf){const n=Math.floor(c/16)+1,b=c%16;if(b&1)buf.p=BUFN;if(b&2)buf.k=BUFN;if(b&4)buf.s=BUFN;return{l:n%3===1?1:0,r:n%3===0?1:0,u:n>=7?1:0,d:n<=3?1:0,p:buf.p>0,k:buf.k>0,s:buf.s>0,sh:b&8?1:0}}
const hashSt=()=>{let h=0;for(const f of[M.A,M.B])h=(h*31+Math.round(f.hp*10)*7+Math.round(f.x*10)*3+Math.round(f.y*10)+Math.round(f.gauge*10)*11+f.st.length*13+(f.curse?f.curse.t*17:0)+(f.t%997)*19)%1000000007;h=(h*31+PR.length*7+ZN.length*5+TP.length*3+stop+freeze*2)%1000000007;return h+M.round*13+M.wins[0]*5+M.wins[1]*3};
/* rollback: keep the confirmed state (both inputs known) and re-run predicted frames up to the shown frame */
const MAXR=30;
function cloneSt(S){const mp=new Map(),cf=f=>{if(!f)return f;const n={};for(const k in f){const v=f[k];n[k]=Array.isArray(v)?v.slice():(v&&typeof v==='object'&&k!=='c'&&k!=='m'&&k!=='gh')?Object.assign({},v):v}mp.set(f,n);return n};
 const m=Object.assign({},S.M);for(const k in m)if(Array.isArray(m[k]))m[k]=m[k].slice();m.A=cf(S.M.A);m.B=cf(S.M.B);
 const ro=o=>mp.get(o)||o,cp=L=>L.map(p=>Object.assign({},p,{o:ro(p.o)}));
 for(const f of[m.A,m.B])if(f.curse)f.curse.o=ro(f.curse.o);
 return{M:m,PR:cp(S.PR),ZN:cp(S.ZN),TP:cp(S.TP),stop:S.stop,freeze:S.freeze,frz:ro(S.frz),fc:S.fc,buf:S.buf.map(b=>Object.assign({},b))}}
const snapNet=()=>cloneSt({M,PR,ZN,TP,stop,freeze,frz,fc,buf:NET.buf});
function loadNet(S){const c=cloneSt(S);M=c.M;PR=c.PR;ZN=c.ZN;TP=c.TP;stop=c.stop;freeze=c.freeze;frz=c.frz;fc=c.fc;NET.buf=c.buf}
function stepNet(k,conf,rc){const N=NET,mu=k<=N.fxF,sh=shake,hy=hype;MUTE=mu;PRED=!conf;FXK=mu?(N.pl[k]||(N.pl[k]=new Set())):(N.pl[k]=new Set());delete N.pl[k-MAXR-60];
 const I=[0,1].map(i=>dec(N.me===i?N.loc[k]:rc,N.buf[i]));
 M.nI=I;fc++;fightStep();
 I.forEach((x,i)=>{const b=N.buf[i];if(x.used)b.p=b.k=b.s=0;else for(const q in b)if(b[q]>0)b[q]--});
 MUTE=PRED=false;FXK=null;if(mu){shake=sh;hype=hy}else N.fxF=k}
function netResolve(){const N=NET;if(!N.run)return;
 if(N.newRem||(N.rem[N.c]!==undefined&&N.c<N.T)){N.newRem=0;loadNet(N.S);
  while(N.c<N.T&&N.rem[N.c]!==undefined){const k=N.c;stepNet(k,true,N.rem[k]);N.c++;N.lastR=N.rem[k];delete N.loc[k-90];delete N.rem[k-90];
   if(N.c%120===0){N.hash[N.c]=hashSt();N.kk={m:N.id,f:N.c,h:N.hash[N.c]}}
   if(!N.run)return}
  N.S=snapNet();N.L=N.c;N.pr=N.lastR}
 while(N.L<N.T){const k=N.L;if(N.rem[k]!==undefined)N.pr=N.rem[k];stepNet(k,false,N.rem[k]!==undefined?N.rem[k]:N.pr&~7);N.L++}}
function netTick(){const N=NET;
 while(N.lf<=N.T+N.d){N.loc[N.lf]=encLocal();N.lf++}
 let go=N.T-N.c<MAXR;
 if(go&&N.slow>0&&N.tick%3===0){N.slow--;go=false}
 if(go){N.T++;N.wait=0}else N.wait++;
 if(N.run&&N.wait>480&&!N.c0&&!(N.opp&&N.opp.mid===N.id)){pad.classList.remove('on');backToLobby();setNetStat('相手と開始がそろいませんでした。もう一度「準備OK」を押してください。');return}
 if(N.run&&N.opp&&N.opp.mid===N.id)N.c0=1;
 if(N.run&&N.wait>1800)netAbort('通信が30秒以上途切れたため、中断しました');
 if(N.run&&(N.tick++)%2===0)sendInp()}
function sendInp(){const N=NET;if(!N.nr)return;const st=Math.max(0,Math.min(N.ack,N.lf-40));let a='';for(let f=st;f<Math.min(N.lf,st+64);f++)a+=String.fromCharCode(48+(N.loc[f]===undefined?64:N.loc[f]));
 const p={inp:{m:N.id,s:st,a,f:N.lf,r:N.rlf,c:N.c}};if(N.kk)p.k=N.kk;N.nr.presence(p).catch(()=>{})}
function setNetStat(t){$('nStat').textContent=t}
function others(){if(!NET.nr)return[];return NET.nr.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.v===1)}
function verMismatch(P){return String(P.ver||'')!==VER}
function onNet(){const N=NET,os=others();
 const want=N.role==='host'?'guest':'host',cand=os.filter(p=>p.presence.role===want).sort((a,b)=>a.peer<b.peer?-1:1);
 let o=(N.run&&cand.find(p=>p.presence.mid===N.id))||(N.run&&cand.find(p=>p.peer===N.oppPeer))||(N.run?null:cand[0]||null);
 if(N.role==='guest'&&os.filter(p=>p.presence.role==='guest').length&&!N.oppPeer&&!o){}
 if(N.run&&o&&o.presence.quit===N.id){netAbort('相手が対戦をやめました');return}
 if(N.run){N.lost=!o;if(!o){renderNetRoom();return}}
 else if(N.oppPeer&&(!o||o.peer!==N.oppPeer)){N.oppPeer=null;N.opp=null}
 if(!o){N.opp=null;renderNetRoom();return}
 N.oppPeer=o.peer;const P=o.presence,ci=P.ci|0;
 const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;N.opp={nm:cleanName(P.nm)||'名無し',ci:ci>=0&&ci<CH.length?ci:0,cv:Math.max(0,P.cv|0),rdy:P.rdy?1:0,lb:P.lb?1:0,mid:P.mid||null,bad:verMismatch(P),im:P.im==='cmd'?'cmd':'btn',lo:Math.min(18,Math.max(-SX+18,num(P.lo,18))),hi:Math.max(W-18,Math.min(W+SX-18,num(P.hi,W-18)))};
 if(!N.run&&verMismatch(P)){renderNetRoom();return}
 if(N.run&&P.inp&&P.inp.m===N.id){const st=Math.max(0,P.inp.s|0),a=String(P.inp.a||'');for(let i=0;i<a.length&&i<64;i++){const c=a.charCodeAt(i)-48;if(c>=0&&c<144&&N.rem[st+i]===undefined){N.rem[st+i]=c;N.newRem=1}}
  N.rlf=Math.max(N.rlf,st+Math.min(a.length,64));N.ack=Math.max(N.ack,P.inp.c|0);const fo=P.inp.f|0,ro=P.inp.r|0;if(fo>0&&!N.slow){const df=(N.lf-N.rlf)-(fo-ro);if(df>=4)N.slow=Math.min(6,Math.floor(df/2)-1)}}
 if(N.run&&P.k&&P.k.m===N.id&&N.hash[P.k.f]!==undefined&&N.hash[P.k.f]!==P.k.h)N.bad=true;
 if(N.role==='guest'&&!N.run&&mode==='net-lobby'&&N.rdy&&P.go&&typeof P.go==='object'&&P.go.id&&P.go.id!==N.lastGo&&(P.go.cB|0)===N.ci)startNet(P.go);
 if(N.role==='host'&&!N.run&&mode==='net-lobby'&&N.rdy&&N.opp.rdy&&N.opp.lb&&!N.opp.bad){const go={lo:Math.max(EL,N.opp.lo),hi:Math.min(ER,N.opp.hi),id:Math.random().toString(36).slice(2,9),r:N.ranked?2:CFG.rounds,t:N.ranked?60:CFG.time,x:N.ranked?1:CFG.adv?1:0,d:N.delay,cA:N.ci,cB:N.opp.ci,vA:myCv(N.ci),vB:N.opp.cv,imA:CFG.input,imB:N.opp.im};N.nr.presence({go}).catch(()=>{});startNet(go)}
 renderNetRoom()}
function renderNetRoom(){const N=NET;if(!N.nr)return;fitNm();
 $('nShow').textContent=N.ranked?'ランダム':N.code;$('nShare').hidden=N.role!=='host'||!!N.ranked;
 const op=$('nOpp');if(!N.opp){op.className='';op.textContent=(N.role==='host'?'相手を待っています…（合言葉を送ったら、この画面に戻ってください）':'部屋の相手を探しています…')+(N.nr.relays!==undefined?'　通信の道：'+N.nr.relays+'/'+RELAYS.length+(N.nr.direct?'・直結':''):'')}
 else if(N.opp.bad){op.className='';op.textContent='相手とゲームのバージョンが違います。2人とも再読み込みしてください。'}
 else{op.className='ok';op.textContent='相手が入りました：'+N.opp.nm+'（'+CH[N.opp.ci].jp+'）'+(N.ranked?'　あなたは'+streak()+'連勝中':'')+(N.opp.rdy?'（準備OK）':'（キャラ選択中）')}
 for(const b of $('nChars').children)b.classList.toggle('on',+b.dataset.i===N.ci);
 $('nReady').textContent=N.rdy?'準備OK を取り消す':'準備OK';$('nReady').className='btn'+(N.rdy?' ghost':'');
 $('nDelayRow').style.display=N.role==='host'?'':'none';
 for(const b of $('nDelayRow').querySelectorAll('button'))b.classList.toggle('on',+b.dataset.d===N.delay)}
function netPresence(){const N=NET;if(N.nr)N.nr.presence({v:1,ver:VER,nm:myName(),rk:N.ranked,mid:null,quit:null,role:N.role,ci:N.ci,cv:myCv(N.ci),im:CFG.input,lo:EL,hi:ER,rdy:N.rdy,lb:1,go:null,inp:null,k:null}).catch(()=>{})}
async function enterRoom(code,role,tries){const N=NET,room=(await getRoom())||PEER;
 setNetStat(role==='host'?'部屋を作っています…':'部屋をさがしています…（最大20秒）');$('nCreate').disabled=$('nJoin').disabled=true;
 try{if(N.nr){await N.nr.leave().catch(()=>{});N.nr=null}N.nr=await room.join('senpu-'+code,role)}
 catch(e){$('nCreate').disabled=$('nJoin').disabled=false;const c=e&&e.code;if(c==='taken'&&role==='host'&&(tries||0)<3)return enterRoom(String(1000+Math.floor(Math.random()*9000)),'host',(tries||0)+1);setNetStat(NETERR[c]||('部屋に入れませんでした（'+(c||'error')+'）。もう一度試してください。'));return}
 $('nCreate').disabled=$('nJoin').disabled=false;
 N.code=code;N.role=role;N.rdy=0;N.opp=null;N.oppPeer=null;N.ci=pick;
 N.nr.onPeers(()=>onNet(),e=>setNetStat('通信エラー：'+(e&&e.code||'')));clearInterval(N.rt);N.rt=setInterval(()=>{if(mode==='net-lobby'&&N.nr&&!N.opp)renderNetRoom()},2000);
 netPresence();$('nStart').hidden=true;$('nRank').hidden=true;$('nMe').hidden=true;$('nRoom').hidden=false;setNetStat(role==='host'?'合言葉を送ったら、この画面に戻って待ってください。':'部屋に入りました。');mode='net-lobby';renderNetRoom()}
function startNet(go){const N=NET;N.id=String(go.id).slice(0,12);N.lastGo=N.id;N.d=Math.min(10,Math.max(1,go.d|0||3));N.c=0;N.T=0;N.L=0;N.fxF=-1;N.pl={};N.lastR=64;N.pr=64;N.newRem=0;N.slow=0;N.rlf=0;N.ack=0;N.lf=N.d;N.loc={};N.rem={};N.wait=0;N.tick=0;N.hash={};N.kk=null;N.bad=false;
 for(let f=0;f<N.d;f++){N.loc[f]=64;N.rem[f]=64}
 N.buf=[{p:0,k:0,s:0},{p:0,k:0,s:0}];N.me=N.role==='host'?0:1;EDGE.p=EDGE.k=EDGE.s=0;
 const cA=Math.min(CH.length-1,Math.max(0,go.cA|0)),cB=Math.min(CH.length-1,Math.max(0,go.cB|0));
 li=0;newMatch(cA,cB,false);M.net=1;M.lo=Math.round(Math.min(18,Math.max(-SX+18,+go.lo||18)));M.hi=Math.round(Math.max(W-18,Math.min(W+SX-18,+go.hi||W-18)));M.me=N.me;M.need=Math.min(3,Math.max(1,go.r|0||2));M.adv=go.x===0?0:1;M.tm=(go.t|0)>0?Math.min(99,go.t|0):Infinity;M.im=[go.imA==='cmd'?'cmd':'btn',go.imB==='cmd'?'cmd':'btn'];resetRound();
 M.cv=fixCv(cA,cB,Math.min(cvN(cA)-1,Math.max(0,go.vA|0)),Math.min(cvN(cB)-1,Math.max(0,go.vB|0)));M.A.cv=M.cv[0];M.B.cv=M.cv[1];
 N.S=snapNet();pick=N.me?cB:cA;N.run=true;N.lost=false;N.nr.presence({mid:N.id,quit:null,lb:0,rdy:0}).catch(()=>{});N.rdy=0;N.c0=0;mode='net';show('');pad.classList.add('on');$('pz').style.display='none';if(!coarse)for(const id of['sz','bP','bK','bS','bX','bG'])$(id).style.display='none';applyPad();setDuck(1);music('st'+M.stage)}
function netResult(title,sub,again){mode='netres';NET.run=false;NET.rdy=0;NET.nr&&NET.nr.presence({rdy:0,lb:0,go:null}).catch(()=>{});pad.classList.remove('on');$('resT').textContent=title;$('resQ').textContent='';$('resS').textContent=sub;
 const rb=$('resB');rb.innerHTML='';const add=(t,fn,gh)=>{const b=document.createElement('button');b.className='btn'+(gh?' ghost':'');b.textContent=t;b.onclick=()=>{ui();fn()};rb.appendChild(b)};
 if(again){add('すぐ再戦',()=>{backToLobby();NET.rdy=1;NET.nr&&NET.nr.presence({rdy:1,lb:1,ci:NET.ci,cv:myCv(NET.ci),lo:EL,hi:ER,go:null}).catch(()=>{});renderNetRoom();onNet()});add('キャラを選び直す',backToLobby,1)}
 if(NET.ranked&&rankOn())add('ランキング',()=>openRank('res'),1);add('通信対戦をやめる',leaveNet,1);show('res')}
function netEnd(w){const me=NET.me,win=w===me;music(win?'win':'lose');const o=CH[NET.me?M.c1:M.c2];let sub=win?o.jp+'に勝利！':o.jp+'「'+o.q+'」';
 if(NET.ranked&&myName()){if(win){const n=streak()+1;LS('senpu.streak',n);if(n>bestStreak())LS('senpu.best',n);rankSend(n,pick);sub+='　'+n+'連勝中！'}else{const n=streak();LS('senpu.streak',0);sub+=n?'　連勝ストップ（'+n+'連勝）':''}}
 netResult(win?'YOU WIN':'YOU LOSE',sub,true)}
function netAbort(t){if(!NET.run)return;netResult('中断',t,!!NET.opp)}
function backToLobby(){const N=NET;N.rdy=0;N.run=false;netPresence();mode='net-lobby';$('pz').style.display='';show('net');music('select');renderNetRoom()}
async function leaveNet(){const N=NET;mmStop();if(N.run&&N.ranked)LS('senpu.streak',0);if(N.run&&N.nr){try{await N.nr.presence({quit:N.id})}catch(e){}await new Promise(r=>setTimeout(r,500))}N.ranked=0;N.run=false;if(N.nr){try{await N.nr.leave()}catch(e){}N.nr=null}N.role=null;$('pz').style.display='';toTitle()}
$('nShare').onclick=()=>{ui();const text='旋風ファイターズで対戦しよう！ 合言葉：'+NET.code+'\n'+location.origin+location.pathname+'?v='+VER,say=t=>{const b=$('nShare');b.textContent=t;setTimeout(()=>b.textContent='合言葉を送る',2000)};
 if(navigator.share)navigator.share({text}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>say('コピーしました')).catch(()=>say('コピーできません'));else say('コピーできません')};
/* ---- online win streak & ranking (Supabase REST; empty url/key = ranking off) ---- */
const RANK={url:'https://mevbztrhdlsmtuxhedep.supabase.co',key:'sb_publishable_MJbfIQ1eFQxaLY-P7Sh8Tw_ozjDLiec'};
const rankOn=()=>!!(RANK.url&&RANK.key);
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,String(v))}catch(e){return null}};
const myName=()=>(LS('senpu.name')||'').trim();
const cleanName=t=>String(t||'').replace(/[\u0000-\u001f<>&"'`]/g,'').trim().slice(0,10);
const streak=()=>Math.max(0,+LS('senpu.streak')||0),bestStreak=()=>Math.max(0,+LS('senpu.best')||0);
function showStreak(){$('nStreak').textContent=myName()?'連勝中：'+streak()+'　自己ベスト：'+bestStreak():''}
async function rankSend(n,ci){if(!rankOn()||!myName())return;try{await fetch(RANK.url+'/rest/v1/streaks',{method:'POST',headers:{apikey:RANK.key,Authorization:'Bearer '+RANK.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({name:myName(),streak:n,chars:CH[ci]?CH[ci].n:''})})}catch(e){}}
async function rankGet(){const r=await fetch(RANK.url+'/rest/v1/streaks?select=name,streak,chars,created_at&order=streak.desc,created_at.asc&limit=300',{headers:{apikey:RANK.key,Authorization:'Bearer '+RANK.key}});if(!r.ok)throw new Error(r.status);
 const a=await r.json(),seen=new Set(),out=[];for(const x of a){const n=cleanName(x.name);if(!n||seen.has(n))continue;seen.add(n);out.push({n,s:x.streak|0,c:String(x.chars||''),d:String(x.created_at||'').slice(0,10)});if(out.length>=20)break}return out}
function openRank(from){mode='rank';show('rank');const L=$('rankL');L.textContent='';const p=t=>{const e=document.createElement('p');e.className='hint';e.textContent=t;L.appendChild(e)};
 $('rankBack').onclick=()=>{ui('back');if(from==='res'){mode='netres';show('res')}else openNet()};
 if(!rankOn()){p('ランキングは準備中です。');return}p('読み込み中…');
 rankGet().then(list=>{L.textContent='';if(!list.length){p('まだ記録がありません。ランダムマッチで最初の記録を作ろう！');return}
  const t=document.createElement('table');t.className='rk';const me=myName();
  list.forEach((x,i)=>{const tr=document.createElement('tr');if(x.n===me)tr.className='me';for(const v of[(i+1)+'位',x.n,x.s+'連勝',x.c,x.d]){const td=document.createElement('td');td.textContent=v;tr.appendChild(td)}t.appendChild(tr)});
  L.appendChild(t);p('同じ名前の記録は、いちばん良いものだけを表示しています。ランダムマッチの勝利だけが記録されます。')}).catch(()=>{L.textContent='';p('ランキングを読み込めませんでした。通信状態を確認してください。')})}
/* random match: searchers announce themselves on a lobby topic and pair up when both choose each other */
const MM={on:false,links:[],id:'',seen:{},want:'',beat:0,send:()=>{}};
function mmStart(){if(MM.on)return;MM.on=true;MM.id=Math.random().toString(36).slice(2,10);MM.seen={};MM.want='';
 const topic='senpu-fighters/2/lobby/'+VER;MM.send=()=>{const m=JSON.stringify({i:MM.id,w:MM.want});for(const l of MM.links)l.send(m)};
 MM.links=RELAYS.map(u=>relayLink(u,[topic],topic,t=>{let m;try{m=JSON.parse(t)}catch(e){return}if(!m||typeof m.i!=='string'||m.i===MM.id||m.i.length>12)return;MM.seen[m.i]={w:String(m.w||''),at:Date.now()};mmPick()},()=>MM.send()));
 MM.beat=setInterval(()=>{const now=Date.now();for(const k in MM.seen)if(now-MM.seen[k].at>4000)delete MM.seen[k];mmPick();MM.send();if(MM.on)setNetStat('対戦相手をさがしています…（いま待っている人：'+(Object.keys(MM.seen).length)+'人）')},1000);
 $('nRandom').textContent='さがすのをやめる';$('nCreate').disabled=$('nJoin').disabled=true;setNetStat('対戦相手をさがしています…')}
function mmPick(){if(!MM.on)return;const ids=Object.keys(MM.seen).filter(k=>!MM.seen[k].w||MM.seen[k].w===MM.id).sort(),t=ids[0]||'';
 if(t!==MM.want){MM.want=t;MM.send()}
 if(t&&MM.seen[t].w===MM.id){const a=[MM.id,t].sort(),role=MM.id===a[0]?'host':'guest';mmStop(true);NET.ranked=1;enterRoom('r'+a[0]+a[1],role)}}
function mmStop(paired){if(!MM.on&&!MM.links.length)return;MM.on=false;clearInterval(MM.beat);const L=MM.links,snd=MM.send;MM.links=[];
 if(paired){let k=0;const iv=setInterval(()=>{snd();if(++k>=5){clearInterval(iv);for(const l of L)l.close()}},400);MM.send=()=>{for(const l of L)l.send(JSON.stringify({i:MM.id,w:MM.want}))}}else for(const l of L)l.close();
 $('nRandom').textContent='ランダムマッチ（連勝に挑戦）';$('nCreate').disabled=$('nJoin').disabled=false}
function openNet(){setTimeout(fitNm,0);mode='net-lobby';show('net');music('select');$('nStart').hidden=true;$('nRank').hidden=true;$('nMe').hidden=!!NET.nr;$('nRoom').hidden=!NET.nr;
 if(NET.nr){renderNetRoom();return}
 setNetStat('接続を確認しています…');$('nName').value=myName();showStreak();getRoom().then(r=>{if(mode!=='net-lobby')return;setNetStat(r?'部屋を作るか、相手から聞いた合言葉を入れてください。':'ランダムマッチで連勝に挑戦するか、友だちと合言葉で対戦できます。');$('nStart').hidden=false;$('nRank').hidden=!!r;$('nMe').hidden=!!r})}
CORD.forEach(i=>{const c=CH[i],b=document.createElement('button');b.dataset.i=i;b.innerHTML='<canvas width="72" height="72"></canvas><span><i>'+c.jp+'</i></span>';face(b.querySelector('canvas'),i);b.onclick=()=>{if(NET.rdy)return;ui();if(NET.ci!==i)callName(i);NET.ci=i;pick=i;NET.nr&&NET.nr.presence({ci:i,cv:myCv(i)}).catch(()=>{});renderNetRoom()};$('nChars').appendChild(b)});
[[2,'遅延 小'],[3,'遅延 中'],[5,'遅延 大']].forEach(([d,t])=>{const b=document.createElement('button');b.className='btn ghost';b.style.cssText='font-size:14px;min-height:40px;padding:4px 12px';b.dataset.d=d;b.textContent=t;b.onclick=()=>{ui();NET.delay=d;renderNetRoom()};$('nDelayRow').appendChild(b)});
$('toNet').onclick=()=>{ui('ok');openNet()};
$('nName').onchange=$('nName').onblur=()=>{const v=cleanName($('nName').value);$('nName').value=v;if(v!==myName()){LS('senpu.name',v);LS('senpu.streak',0)}showStreak()};
$('nName').addEventListener('keydown',e=>{if(e.key==='Enter')$('nName').blur()});
$('nRandom').onclick=()=>{ui('ok');if(MM.on){mmStop();setNetStat('さがすのをやめました。');return}const v=cleanName($('nName').value);if(!v){setNetStat('ランダムマッチの前に、あなたの名前を入れてください（ランキングに表示されます）。');$('nName').focus();return}$('nName').onchange();mmStart()};
$('nRankB').onclick=()=>{ui('ok');openRank('net')};
$('nCreate').onclick=()=>{ui('ok');mmStop();NET.ranked=0;enterRoom(String(1000+Math.floor(Math.random()*9000)),'host')};
$('nJoin').onclick=()=>{const v=$('nCode').value.replace(/[^0-9]/g,'');if(v.length!==4){setNetStat('合言葉は4桁の数字です。');return}ui('ok');mmStop();NET.ranked=0;enterRoom(v,'guest')};
$('nReady').onclick=()=>{ui();NET.rdy=NET.rdy?0:1;NET.nr&&NET.nr.presence({rdy:NET.rdy,lb:1,ci:NET.ci,cv:myCv(NET.ci),lo:EL,hi:ER,go:null}).catch(()=>{});renderNetRoom();onNet()};
$('nBack').onclick=()=>{ui('back');leaveNet()};$('nBack2').onclick=()=>$('nBack').click();
if(VER)$('ver').textContent='v'+VER;
function checkUpdate(){if(!VER||!/\.github\.io$/.test(location.hostname))return;
 fetch('index.html?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(h=>{const v=(/game\.js\?v=([0-9.]+)/.exec(h)||[])[1];
  if(!v||v===VER)return;const go=()=>location.replace(location.pathname+'?v='+v);
  if(mode==='title'&&!NET.nr&&!NET.run&&sessionStorage.getItem('senpu.up')!==v){sessionStorage.setItem('senpu.up',v);go();return}
  let b=document.getElementById('upd');if(!b){b=document.createElement('button');b.id='upd';b.className='btn';document.body.appendChild(b)}b.textContent='新しい版 v'+v+' があります（タップで更新）';b.onclick=go}).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
refreshLocks();
fit();applyPad();demo();music('title');requestAnimationFrame(frame);
try{checkUpdate()}catch(e){}$('nVer').textContent=VER?'v'+VER:'';
for(const ev of['pointerdown','touchend','keydown'])document.addEventListener(ev,()=>au(),true);
if(document.fonts)document.fonts.load('16px "Press Start 2P"').then(()=>document.fonts.load('16px "DotGothic16"')).then(()=>{for(const k of cards.children)face(k.querySelector('canvas'),+k.dataset.i);for(const k of $('nChars').children)face(k.querySelector('canvas'),+k.dataset.i)}).catch(()=>{});
}
