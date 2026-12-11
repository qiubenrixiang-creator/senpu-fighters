# 旋風ファイターズ — Claude向けメモ

iPhone横画面向けのオリジナル2D格闘ゲーム。静的サイト（ビルド不要・外部ライブラリなし。通信対戦のPeerJSのみ必要時に読み込み）。
GitHub Pages（`main` ブランチのルート）で公開。claude.ai のアーティファクトにも同じものを公開している
（slug d1bdb37e-8d28-4f6c-b74d-1757632b2336。index.html・style.css・game.js の3つを publish_files で公開）。
通信対戦は、claude.ai版では room 機能（`{room:{}}`）、それ以外（GitHub Pages）では game.js の `PEER`：公開MQTT中継2つ（broker.emqx.io / broker.hivemq.com）と PeerJS/WebRTC の直接接続に同じ内容を送り、先に届いた方を使う（PeerJSのTURNサーバーは名前解決できないため、離れた回線は中継が頼り）。どちらも同じ presence 形式のAPIで動く。

## ルール
- キャラ・ステージ・曲はオリジナルにする（既存ゲームの名前・キャラ・絵・曲を再現しない）。外部の音声素材は CC0 のものだけを使い、CREDITS.md に出典を記録する（`sounds/`。読み込み前は合成音で代用）。
- ユーザーは日本語を話す。画面の文字も報告も日本語で書く。
- 更新のたびに `node tools/bump.js X.Y.Z "内容"`（index.html の `?v=` と CHANGELOG を更新）→ commit → push。
- テスト用の一時コードは本物のコードと同じ行に書かない。公開前に `node tools/check.js` が通ること（v1.4.0 はテスト用の行と一緒にゲームループを消して動かなくなった）。
- 動作確認は `node tools/serve.js`（http://localhost:5173/）で、844x390 などスマホ横画面のサイズで行う。

## コードの地図（game.js、1つのブロックスコープのスクリプト）
`/* ---------- 名前 ---------- */` で区切っている：
settings（CFG、localStorage 'senpu.cfg' に保存）・moves & fighters（CH：見た目、技 mv{s,f,d,x}、声の高さ vp）・
drawing a fighter（骨格ポーズ PO）・stages（paint, stageFx）・audio（SFX, 録音音声 SMP/BUF/play・sfx, アナウンス say（キャラの掛け声はユーザーの希望で削除済み。電子音の声は付けない）, SONGS ステップシーケンサー, music()）・
game state（newMatch/resetRound, hit, startSp, combo）・command input・CPU（ai）・input（キーボード、仮想スティック、ボタン）・
loop（fightStep。通信対戦のため決定的に動かす＝ゲーム処理で Math.random を使わない）・render・screens・
training & tutorial（M.train：相手の動き・入力表示・体力自動回復、M.tut：buildTut の手順）・online versus（NET、presence によるロックステップ）。

## 予定・状況
- ファイターは8人（番号0〜7）＋最終ボス（CH の末尾、boss:1・of＝持ち主の番号。今はゲンサイ＝8番・カイのボス・残影 echoStep／テムル＝9番・バトゥのボス・矢の雨 ty:rain と ZN／ハヌル＝10番・メイのボス・風 ty:wind（押す/引く）、ty:reflect（飛び道具を跳ね返す）、多段の竜巻 proj kind:tornado mh）。ボスはそれぞれ既存キャラに無い攻撃の仕組みを持たせる（ユーザーの希望）。11＝エル・カデナ（ブルーノ・ty:chain、wb 壁バウンド）、12＝サハル（ザラ・ty:trap と TP、sink）、13＝ヤック（チャイ・cu 呪いの印 f.curse、ty:curse、heavy＝軽い攻撃でひるまない）、14＝モラグ（ダンカン・ty:mist、f.mist/f.fog）、15＝ミラージュ（チアゴ・ty:clone f.cl、ty:warp）。これで8人全員のボスがそろった。v1.17.0 で全ボスの技を強化・作り直し（ゲンサイ：影縫い ground+hs・影渡り ty:swap・超必で影2体 echo2／テムル：追尾する印 trk・疾風騎射 ty:backshot／ハヌル：風の刃 blade・壁削り・吸い風の追撃 fin／エル・カデナ：鎖鞭 whip／サハル：砂柱 ty:pillar・流砂渡り ty:sandwarp・沈む間の体力減少／ヤック：地鳴り踏み ty:quake ub＝ガード不可・印を即爆発／モラグ：霧の間は相手から完全に見えない（描画 alpha 0・波紋なし・押し合いなし）、速く動ける、攻撃1.5倍・霧しぶき/大波・霧走り pass＝すり抜け・水鏡 mirror・霧の湖で回復／ミラージュ：分身も攻撃 ghostAct・トランプ3枚 spread）。影と分身の攻撃は ghostAct が共通で処理。技の回数は cnt（n は技名なので使わない。v1.17.0 までは n が技名を上書きして「1」「4」と表示されていた）。ステージ番号＝相手の番号（8＝paintBoss、9＝paintSky、10＝paintWind、11〜15＝paintB）。キャラが12人以上のときは選択画面を2段（.two）にする。アーケードはボス以外の7人全員→自分のボス→エンディング（ENDS）→解放（localStorage senpu.unlock、OPEN/refreshLocks）。解放したボスは「れんしゅう」のフリー対戦（freeMode）と通信対戦で選べる。
- 通常キャラの固有システム（v1.18.0〜、技表の上に trait で説明）：メイ air＝空中必殺技（mv.as/ad/ax、f.asp で1ジャンプ1回）と鶴落とし chain（SPで2回まで追撃 f.ch3）／ザラ weave＝上段・空中・飛び道具を自動回避（f.wcd 100F、回避後 f.wbon の一撃2倍）と閃光ジャブ ext（SP連打で延長 f.extD）／チアゴ ginga＝f.gt%36<8 で攻撃開始すると beatT の間1.3倍、%36>=18 の間は下段が当たらない。登場・勝利の演出は cerFx（描画のみ・ゲーム処理に影響しない）。v1.19.0：カイ focus＝v1.21.0 から溜め撃ち：SP長押しで状態 chg（20/45/75F で1〜3段階、120Fで自動発射、離すと f.chgL→startSp で f.fl、蒼波弾だけ bonus×(1+.35×fl)、3段階で gb）。長押しは入力 sh（HOLD.s）で、通信対戦の入力コードは方向×16＋ボタン（p1 k2 s4 長押し8、何もなし＝64）／ブルーノ cheer＝当てると f.cheer、満タンで f.roar 600F（攻撃1.25倍・必殺技にアーマー）、壁を背にしたプランチャは f.tri 三角跳び／チャイ ty:clinch 首相撲（P・Kでひざ f.kn 4回まで、SPで肘 kfin）／ダンカン logs＝外れた丸太が f.log（立った杭、歩きと飛び道具をふさぐ hp2）、近くで丸太投げすると大丸太 f.big／バトゥ kind:hawk 鷹放ち（追尾・2回・立ちガード）、当たると d.mark で投げ間合い1.6倍。
- ひみつのコード（v1.16.0〜、useCode）：設定画面の入力欄。ボスの英語名かカタカナ名（例 GENSAI／ゲンサイ）でそのボスを解放、SENPUALL で全員解放、LOCKBOSS でボスを未解放にもどす。タイトル下の小さな文字の行を素早く7回タップでも全員解放。
- 通信対戦は巻き戻し（ロールバック）方式（v1.15.0〜）：確定状態 N.S（両者の入力がそろったフレーム N.c）を cloneSt で保存し、表示フレーム N.T まで相手の入力を予想（最後の方向・ボタンなし）して netResolve で毎画面再計算（最大 MAXR=30 フレーム）。再計算で同じフレームの効果音・演出を二重に出さないよう fxOk（フレームごとの記録 N.pl）で管理し、KO・ラウンド表示・アナウンスは確定フレームでだけ出す（PRED 中は不可）。試合終了も確定フレームのみ。入力は相手の受信済みフレーム N.ack から送り直す（中継で消えても止まらない）。新しい状態を増やしたら cloneSt で正しくコピー・参照の付け替えができるか確認すること。
- 連勝ランキング（v1.20.0〜、GitHub Pages版のみ）：ランダムマッチ MM（公開MQTTのロビー topic senpu-fighters/2/lobby/VER で互いに相手を選んだら部屋 r+ID+ID に入る）。名前 senpu.name・連勝 senpu.streak・自己ベスト senpu.best（localStorage）。ランダムマッチは NET.ranked=1・ルール固定（2本先取・60秒・ダッシュあり）、勝つと rankSend で Supabase の streaks 表（name, streak, chars, created_at）に送る。途中でやめると連勝リセット。RANK.url/key が空ならランキングは「準備中」。Supabase プロジェクト mevbztrhdlsmtuxhedep（無料・ap-southeast-1）、公開用キー senpu_game（publishable）。表 public.streaks は RLS で anon に select/insert のみ（更新・削除不可、name 1〜10字・streak 1〜999 の check）。結果画面に「すぐ再戦」。対戦中の上部に通信状態（◎○△・直結/中継）。
- 文字の見やすさ（v1.20.2〜）：画面の文字は12px以上・説明は明るい色。キャラ情報（#det・ポーズの #pmv）は「技／特徴」タブ（mvTab、movesHTML／traitHTML。trait は「見出し：本文」を。／で箇条書きに分ける）。入りきらないときは欄の中だけスクロール。
- コンボ（v1.22.0〜）：通常技が当たる／ガードされると（f.hd）cancel() で次の技に割り込める。P・cP→P（1回まで f.chn）／K・cK、地上の通常技→必殺技（カイの蒼波弾は溜めずに即発射）。当たっていれば相手ののけぞり o.stun を次の技の発生＋α まで延長。連続技中は押し戻し0.55倍・前に少し踏み込む。3HIT目から威力が1割ずつ下がる（最低5割）。CPUも当たったら続ける。チュートリアルに「コンボ」の手順（c.cmb）。
- v1.23.0：再接続＝通信が止まっても30秒（N.wait>1800）まで待ち「再接続しています（あとN秒）」。対戦中の presence に mid（試合ID）を載せ、相手の peer が変わっても mid が同じなら続行。自分でやめるときは quit:試合ID を送り相手はすぐ中断。PEER の無音タイムアウト40秒。カラー＝ALT（通常キャラ3色・ボス1色の差分、描画だけ。f.cv／M.cv、cOf、myCv は localStorage senpu.cv、同キャラ同色は fixCv で相手をずらす、通信対戦は go.vA/vB）。キャラ情報の欄に色ボタン .cvb。技の見直し＝ザラ超必 ty:blink 蜃気楼ブロー（背後に移動して3連アッパー）、チャイ超必 clinch auto（自動ひざ4発＋肘・投げ抜け不可）、チアゴ超必 ty:buff ホーダの祭り（f.fest 300F：攻撃1.3倍・下段無効・速く）、チアゴのアウ over（跳び越えて背後から、f.ovd）。ブルーノ歓声・チアゴのリズムは体力バーの下のゲージ sysHud でも表示。
- v1.25.0：チアゴのリズムでパワーを溜める仕組み（v1.24.0 のジンガ・ステップ）は難しかったので廃止。↓＋SP を「ハステイラ」から SP技「ジンガ・ステップ」ty:gstep に変更（前進中 f.pdg＝飛び道具 o.proj と上段をすり抜け、近づくか dur で回し蹴り f.gk、ガード可）。ジンガの特徴は下段かわし（gt%36>=18）だけ。祭り f.fest は攻撃1.3倍に戻し、sysHud は祭り中だけ表示。CPU は飛び道具が来たら使う。
- v1.26.0：空中コンボ＝K が当たったら K で浮かせ蹴り fK（AT.fK launch）。当たると d.jug=1 で高く浮く（down 状態でも d.jug>0 かつ空中なら当たる）。fK 命中後に↑でジャンプキャンセル、空中で P・K を2回まで続けられる（f.ac）。浮いた相手に当たるたび jug++、5回か kd 技で終わり、着地で jug=0。チュートリアル「空中コンボ」（c.air）。決着のKO＝M.slow 160・M.slR 4（1/4速）、M.fT/fX/fY で描画だけズーム・白フラッシュ・周辺を暗く・集中線、「FINAL K.O.」。掛け合い＝talkOf：自分のボス BTALK、ライバル TALK["a-b"]、それ以外は PRE。VS画面 #vsT（2行目は1.2秒後、VSは4.6秒）。ストーリー＝STORY（アーケード開始時 showStory）、ボス前 MID、エンディングと物語に絵 #resP（storyPics）。
- v1.27.0：中継に shiftr.io の公開ブローカー（wss 443番・ユーザー名/パスワード public/public）を追加（RELAYS は [url,user,pw]）。学校・会社・一部のモバイル回線は 8084/8884 番を通さないため。片道約0.3秒だが巻き戻しで約57fps。部屋の待ち画面に「通信の道：つながった中継数/全数・直結」（PEER api.relays）。スティック設定 CFG.stk（free＝さわった所に出る／fix＝位置を固定、中心からの向きで判定、stickMove）。
- v1.28.0：超必殺技を「SP MAX技」に改名（画面の表示はすべて SP MAX技）。ボタン＋方向では ゲージMAX時に ←（相手と逆）＋SP＝SP MAX技、方向なしSPはいつでも通常のSP技（resolveMv）。コマンド入力でも ←＋SP で出る。ゲージMAXの間だけ出る MAX ボタン #bX（PQ.x／EDGE.x、キーは V・;）。通信対戦では MAX ボタンを ←＋SP として送る（入力コードの形は変えていない）。
- 通信テストは zz-two.html（iframe 2つ）で、ブラウザ画面を表示したまま行う（隠れていると rAF が 5fps に落ちて遅く見える）。
- 予定：実機（遠距離）での通信対戦の体感確認。
- ダッシュ（dash）・バックステップ（bstep）・投げ抜け（held 状態＋throwSlam）は M.adv（設定 adv、通信対戦ではホストの go.x）でオン／オフ。
- 画面確認：iPhone SE 667x375〜Pro Max 932x430、iPad 1024x768〜1366x1024 で全画面のはみ出し・押せないボタンを確認してから公開する。メニュー表示中は #pad に .under を付けて仮想スティックが下のボタンをふさがないようにしている。
- 提案済みで未着手の機能：サバイバル、タイムアタック、振動、1台で2人対戦、カウンターヒット、受け身、コンボチャレンジ、リプレイ。
- v1.29.0：つかみ＝全員共通の投げ GRAB（P＋K同時押し、またはつかみボタン #bG data-k=g → press が p と k を同時に押す。キー B・H。通信対戦の入力コードは変えていない）。startSp(f,'g')、ty:throw・ns＝のけぞり／ガード硬直中の相手はつかめない。立ちP/Kの出始め2F以内にもう片方を押してもつかみになる。CPUはガードしている相手に近いとつかむ。チュートリアルに「つかみ」、練習の「投げてくる」は全キャラで使える。通信対戦の再戦バグ修正：試合が終わると presence の rdy:0・lb:0 にし、ホストは相手が lb:1（ロビーにいる）ときだけ開始（前は結果画面の相手の古い「準備OK」で1人だけ試合が始まり、30秒後にエラーになっていた）。開始後8秒たっても相手の mid が来なければロビーに戻る（N.c0）。
- v1.30.0（友人の意見を反映）：コンボ補正を強めた＝3HIT目から1HITごとに−12%、P・cP・jP始動のコンボは全体×0.85（a.cst）、下限は通常技30%・SP技40%・SP MAX技60%（締めの大技が活きる）。練習では「ダメージ（補正 N%）」を表示（a.csc）。ボスはアーケードのボス戦では元の強さ、フリー対戦・通信対戦・練習では fairC（HP×0.8で最大125・攻撃力×0.9で最大1.08・分身300→150F）。cOfM で選ぶ。メイの空中SPを弱めた（空中旋風脚 dmg4・着地スキ rec12、稲妻落とし dmg10・rec18）。スティック：下は約24°から入る（ST.d dy>dd*.4）、↓↙の回し込みでガードが外れないよう離し判定を中心からの距離で見る（ax=dd）、固定モードではつまみが8方向にカチッと止まる。
- v1.31.0：つかみから追撃＝GRAB が決まると相手を目の前（30px）に低く投げ上げ（knock -5.6/.35、o.jug=1）、投げた側は8F後に動ける（f.slt）。浮いた相手に K・P・SP・ジャンプ攻撃が入る（例：つかみ→K→SP、つかみ→ジャンプK→P で3HIT）。つかみ始動のコンボは全体×0.8（f.cst）。CPUも投げたあと追撃する。
- v1.32.0：スティックに「8方向パッド」CFG.stk='pad8'（既定。localStorage senpu.pad8 で一度だけ全員を切り替え、設定で戻せる）。位置固定のリングの周りに8つの矢印 .ar、45°ずつの区切りで判定（pad8Move）、玉がその方向に止まり矢印が光る。位置は大きさに合わせて restStick で画面内に収める。ボタンの先行入力を8F→12F（BUFN、ローカルの PQ と通信の dec の両方）：技の戻りやガード中に押したボタンが消えて「押せない」ように感じていたのを改善。
