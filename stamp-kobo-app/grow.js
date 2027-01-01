// 育てるキャラ、狙い、似た作品の確認、売れた記録の計算。画面は app.js が作る

// ---- 自分だけのキャラ ----
// 変えないもの: 体形、耳、目、まゆ、もよう、色、描いた線の癖。変えるもの: 服、背景、文字の飾り、場面、言葉、ポーズ
const FIXG = ['b', 'e', 'fold', 'f', 'eye', 'brow', 'k', 'c', 'pr'];
const growOf = (chars, id) => chars.find(c => c.id === id && c.fx);
const fixOf = (d, keepAcc, keepWear) => { const g = d.g || {}, o = {}; for (const k of FIXG) o[k] = g[k] ?? null; if (keepAcc) o.a = g.a; if (keepWear) { o.wear = g.wear || ''; o.w = g.w; } return o; };
// 案を作るときの指定。d.fx があると、その部分だけ固定になる
const castD = (c, o = {}) => ({ sp: c.id, st: c.st, v: c.v | 0, mood: c.mood || '', h: c.h, q: c.q || 0, fx: c.fx, ...(c.acc ? { acc: c.acc } : {}), ...(c.wear ? { acc: c.acc || '' } : {}), ...o });
// 語尾を付ける。「了解！」→「了解にゃ！」。長くなりすぎる言葉と、聞き返す言葉には付けない
const ENDS = ['にゃ', 'だよ', 'です', 'ぴょん', 'わん', 'なのだ', 'っす', 'だぜ', 'でし', 'もん'];
function speak(word, end, lim = 14) { const m = String(word || '').match(/^(.*?)([！!。…〜、]*)$/u); if (!end || !m || !m[1] || /[？?]$|笑$/.test(word)) return word; let b = m[1]; if (b.endsWith(end)) return word;
  if (['です', 'だよ', 'なのだ', 'だぜ', 'っす'].includes(end)) { if (/(です|ます|ました|ません|さい|でした|だよ|だね|よ|ね|な|ぜ|ぞ|だ|る|た|い|て|う|く|す|に|で|も|は|を|が|ー|う)$/.test(b)) return word; } else if (/[^ー][よね]$/.test(b) && [...b].length > 2) b = b.slice(0, -1);
  if (b.endsWith('です') && end !== 'です') b = b.slice(0, -2) || b; const w = b + end + m[2]; return [...w].length <= lim ? w : word; }
// 作品の数と言葉の数で育つ。1作(40個)でだいたい1つ上がる
function growth(c, sets) { const w = sets.filter(s => s.sp === c.id), words = new Set(), poses = new Set(), wears = new Set(), scenes = new Map(); let sold = 0; for (const s of w) { sold += +s.sold || 0; scenes.set(s.scene, (scenes.get(s.scene) || 0) + 1); if (s.cfg?.g?.wear) wears.add(s.cfg.g.wear); for (const x of s.items || []) { if (x.word) words.add(bareW(x.word)); poses.add(x.pose); } } const pt = w.length * 10 + words.size + Math.min(200, sold); return { works: w.length, words: words.size, poses: poses.size, wears, scenes, sold, pt, lv: 1 + Math.floor(pt / 40), next: 40 - pt % 40 }; }
// 次に作る場面。行事、売れた場面、まだやっていない場面から選ぶ
function nextScenes(c, sets, now = new Date()) { const G = growth(c, sets), S = salesOf(sets), ev = new Map(); for (const e of Auto.events(now)) if (e.day >= 45 && e.day <= 105 && !ev.has(e.sc)) ev.set(e.sc, e);
  return Object.keys(SCENES).filter(k => !['mute', 'eng'].includes(k)).map(k => { const n = G.scenes.get(k) || 0, e = ev.get(k), s = S.sc[k], pop = { d: 3, work: 2.4, friend: 2.2, thanks: 2, keigo: 1.8, lazy: 1.8, mama: 1.4, couple: 1.4 }[k] || 0; const why = e ? `${e.t}まであと${e.day}日。審査を待つと、ちょうどよい時期です。` : s?.n && s.w > .2 ? `前の作品で、この場面がよく売れています。` : pop && !n ? (k === 'd' ? 'まずはどこでも使えるふだんの言葉から。' : 'よく使われる場面で、まだ作っていません。') : n ? `${n}作あります。言葉を変えて続きを作れます。` : 'まだ作っていない場面です。'; return { k, why, p: (e ? 2.6 : 0) + (s ? s.w * 2 : 0) + pop + (k === 'd' && !G.works ? 3 : 0) - n * 3 }; }).sort((a, b) => b.p - a.p); }

// ---- 似た作品の確認 ----
// 同じ種類どうしで、言葉・ポーズ・見た目の重なりを数える
const sameLook = (a, b) => { const x = a.cfg || {}, y = b.cfg || {}, g = x.g || {}, h = y.g || {}; return (a.bs || a.sp) === (b.bs || b.sp) && a.st === b.st && (x.v | 0) === (y.v | 0) && (g.wear || '') === (h.wear || '') && (g.bg || '') === (h.bg || '') && (x.acc || '') === (y.acc || ''); };
function alikeSet(a, b) { const W = new Map((b.items || []).filter(x => x.word).map(x => [bareW(x.word), x])), PW = new Set((b.items || []).map(x => bareW(x.word) + '@' + x.pose)), hit = [], n = a.items.length; let pw = 0; a.items.forEach((x, i) => { const k = bareW(x.word); if (k && W.has(k)) hit.push(i); if (PW.has(k + '@' + x.pose)) pw++; }); const chara = (a.sp === b.sp || (a.bs || a.sp) === (b.bs || b.sp)) && !a.photos === !b.photos, look = chara && sameLook(a, b), w = hit.length / n, p = pw / n;
  const risk = p >= .8 || (chara && w >= .7) || (look && w >= .45) ? 2 : p >= .4 || (chara && w >= .5) || look || w >= .85 ? 1 : 0; return { s: b, hit, w, p, pw, chara, look, risk, score: w + p * 1.5 + (chara ? .5 : 0) + (look ? 1 : 0) }; }
const nearSets = (s, sets) => sets.filter(o => o.id !== s.id && o.items?.length && long(o.kind) === long(s.kind)).map(o => alikeSet(s, o)).sort((a, b) => b.risk - a.risk || b.score - a.score);
// 重なった言葉を、まだ使っていない言葉に入れ替える。keep は残す言葉(自分で入れたもの)
function swapWords(s, idx, past, keep = []) { const lg = long(s.kind), lim = lg ? 14 : 6, used = new Set(s.items.map(x => bareW(x.word))), old = new Set(past.filter(o => long(o.kind) === lg).flatMap(o => (o.items || []).map(x => bareW(x.word)))), K = new Set(keep.map(bareW)), pool = [], seen = new Set(), add = (w, p, z) => { const b = bareW(w); if (!b || [...w].length > lim || used.has(b) || seen.has(b)) return; seen.add(b); pool.push([(old.has(b) ? 0 : 10) + z + Math.random() * 2, w, p]); };
  for (const x of SCENES[s.scene]?.[2] || []) add(lg ? x.l : x.s, x.p, 3); for (const a of AIMS) if (a.scene === s.scene) for (const x of a.words) add(x.word, x.pose, 4); for (const y of Object.values(VARY)) for (const w of lg ? y.l : y.s) add(w, y.p[Math.floor(Math.random() * y.p.length)], 1); for (const [p, v] of Object.entries(POSES)) for (const w of v[lg ? 2 : 1].split('/')) add(w, p, 1);
  pool.sort((a, b) => b[0] - a[0]); const out = []; for (const i of idx) { if (K.has(bareW(s.items[i].word))) continue; const q = pool.shift(); if (!q) break; out.push([i, q[1], POSES[q[2]] ? q[2] : 'ok']); } return out; }
const putWord = (s, i, pose, word) => { const o = s.items[i]; return s.items[i] = { ...item(pose, s.kind, word), h: o.h, lay: o.lay, ph: o.ph, bi: o.bi, tl: o.tl, ...(pose === o.pose && o.cm ? { cm: o.cm } : {}), ...(o.h ? { color: o.color } : {}) }; };

// ---- 売れた記録から決める ----
// 数が少ないうちは平均に近づけて、1作の結果だけで決めないようにする。w は 0 がふつう、プラスは売れやすい
function salesOf(sets) { const S = sets.filter(s => !s.gift && (s.status === '販売中' || +s.sold > 0) && s.sold !== undefined && s.sold !== ''), n = S.length, mean = n ? S.reduce((a, s) => a + (+s.sold || 0), 0) / n : 0, out = { n, mean, all: S.reduce((a, s) => a + (+s.sold || 0), 0), sp: {}, sc: {}, st: {}, kind: {}, bad: {} };
  for (const s of sets) if (s.status === '却下') { const k = s.bs || s.sp; out.bad[k] = (out.bad[k] || 0) + 1; }
  for (const s of S) for (const [t, k] of [['sp', SPECIES[s.sp] ? s.sp : s.sp], ['sc', s.scene], ['st', s.st], ['kind', s.kind]]) { if (!k) continue; const o = out[t][k] ||= { n: 0, sum: 0 }; o.n++; o.sum += +s.sold || 0; }
  for (const t of ['sp', 'sc', 'st', 'kind']) for (const o of Object.values(out[t])) { o.avg = o.sum / o.n; o.w = Math.max(-1.6, Math.min(1.6, Math.log2(((o.sum + mean * 2 + .5) / (o.n + 2)) / (mean + .25 || 1)))); } return out; }

// ---- 狙い: だれが、だれに、いつ使うか ----
// id|だれが|だれに|いつ|題名|場面|使う月|言葉@ポーズ
const AIMS = `yakin|夜勤の人|家族|帰る前と起きたとき|夜勤の連絡|work||夜勤いってきます@run 夜勤おわった！@yay 朝に帰るよ@sun 先に寝てて@night 仮眠とるね@sleepy 夜食たべた@meal 明けです…@melt 明けの空きれい@light 起きたら連絡@phone 今日は日勤@pc
baito|バイトの学生|店長と先輩|シフトの連絡|バイトの連絡|senpai||シフト出しました@salute その日入れます！@yes その日は難しいです@bow 代わり探します@run もうすぐ着きます@wait レジ入ります！@fight まかない最高@meal 上がります！@bye テスト期間です@study 給料日だ！@money
shinjin|新入社員|先輩と上司|覚えている途中|新人さんの敬語|work|3,4,5|メモしました！@study もう一度お願いします@please すぐ直します@run 教わりました！@light 一人でできました@yay 確認お願いします@bow 今日も学びました@clap 緊張してます…@cold 名刺もらいました@gift 定時で失礼します@bye
zaitaku|在宅で働く人|同じチーム|会議と会議の間|在宅ワーク|work||会議はいります@pc 今マイク切ってた@shock 宅配きた！@run 席はずします@bye 戻りました@home 画面見えてますか@peek 猫がのった@lie ひるやすみ@meal 部屋着です@shy 集中タイム@fight
eigyo|外回りの人|会社の人|移動の合間|外回りの連絡|work||訪問おわりました@flag 次に向かいます@run 直帰します@home 駅に着きました@trip 資料おくります@pc 決まりました！@jump 少し押してます@wait 足が棒です…@melt 雨にふられた@rain 一本電話します@phone
juken|受験生|友だちと家族|勉強の合間|受験の合間|exam|10,11,12,1,2|あと1問だけ@study 単語おわった@clap 過去問とくね@pc 模試こわい…@cold 今日は休む日@lie 判定のびた！@jump 眠くない…@sleepy 本番いってくる@run 終わったー！@yay 通知きた…！@shock
ouen|受験生の家族|受験生|試験の日まで|受験の応援|cheer|11,12,1,2|夜食おいとくね@meal 静かにしとくね@peek 早く寝なさい@night 送っていくよ@trip 忘れもの見た？@what 深呼吸だよ@tea 待ってるからね@welcome よくがんばった@clap 好きなの作るね@cake 結果はあとでいい@hug
shiken|大学生|同じ授業の友だち|テストの前|テスト前の連絡|school|1,2,6,7|過去問ある？@please 出席とった？@what 範囲ひろい…@shock 単位ください@dogeza レポートおわらん@pc 一夜漬けする@night 席とっといて@point 休講だって！@jump フル単めざす@fight あきらめた@lie
bukatsu|部活の子|チームの仲間|練習と試合の前|部活の連絡|school||朝練いこう@sun 今日ミーティング@point 部室あいてる？@peek 水わすれずに@tea 試合かつぞ！@fight 自主練してく@lift 筋肉痛です…@melt 遠征の準備@trip ナイスプレー！@clap 雨で中止だって@rain
hitorigurashi|一人暮らしの子|実家の家族|ときどきの連絡|実家への連絡|kid|3,4,5|元気にしてるよ@bye 荷物とどいた！@gift 自炊したよ@meal 来月かえるね@trip 洗濯おわった@clap お米ください@please ちゃんと寝てる@night 風邪なおった@ok 部屋かたづけた@home 電話するね@phone
oya|離れて暮らす親|子ども|様子を知りたいとき|離れた子どもへ|mama||ちゃんと食べてる？@meal 荷物おくったよ@gift 返事はいつでも@tea 寒いから着てね@cold いつでも帰っといで@welcome 無理しないで@hug 写真おくって@please 届いたら教えて@phone 体に気をつけて@flower 応援してるよ@cheer
hoikuen|保育園の親|パートナー|送り迎えの連絡|送り迎えの連絡|baby||お迎えおねがい@please お迎えいったよ@flag 熱だって…@shock 今日はごきげん@music 昼寝しすぎた@sleepy 着替え足りない@run もうすぐ着く@wait 先生に伝えた@salute おむつ買って@gift 寝かしつけ中@night
futago|小さい子の親|親どうし|息ぬきしたいとき|育児の息ぬき|baby||やっと寝た…@tea ひと息つこう@bath 今日も一日えらい@clap ごはん投げた@shock 公園いく？@run 抱っこマン@lift 眠いのは私@sleepy 写真とれた！@yay コーヒー冷めた@melt あしたも遊ぼ@bye
mamabento|お弁当を作る人|家族|朝と昼|お弁当の連絡|mama|4,5,9,10|お弁当できたよ@meal おはし入れた！@ok 水筒わすれてる@shock 今日はからあげ@yay 残さず食べてね@point 弁当箱だして@please 朝ねぼうした@run パンでごめん@sorry 完食えらい！@clap リクエストは？@what
papa|お父さん|家族|帰り道|お父さんの帰り道|papa||今から帰るよ@run 何か買う？@what 電車おくれてる@wait お風呂わいてる？@bath 先に食べてて@meal ケーキ買った@cake 駅に着いたよ@flag 肩がこった@melt 土日あそぼう@jump いつもありがとう@bow
grand|おじいちゃんおばあちゃん|孫|会いたいとき|孫への連絡|grand|7,8,9,12|元気かい@bye 遊びにおいで@welcome お年玉あるよ@gift 大きくなったね@clap おやつ用意した@cake 顔が見たいよ@peek 畑でとれたよ@fish 電話ちょうだい@phone 気をつけてね@flower また来てね@hug
mago|孫|おじいちゃんおばあちゃん|近況を伝えるとき|祖父母への連絡|grand|9,12,1|会いにいくね@run 学校たのしいよ@yay 野菜ありがとう@bow 長生きしてね@flower 写真おくるね@phone 部活がんばってる@fight 体だいじょうぶ？@what 冬休みいくね@trip おいしかった！@meal だいすきだよ@love
enkyori|遠距離の二人|恋人|会えない日|遠距離の二人|couple||会いたいな@love 次いつ会える？@what 夢で会おう@night 新幹線とった！@trip 声ききたい@phone あと3日！@jump 空つながってる@light 寝落ちしよ@sleepy もう着くよ！@run 帰りたくない@cry
fufu|夫婦|パートナー|買い物と家事|夫婦の家事連絡|couple||牛乳おねがい@please ゴミ出したよ@clap 皿あらっとく@fight 今日は外食？@meal 洗剤きれてる@shock 鍵しめた？@what 先に寝るね@night 風呂わいたよ@bath おつかれ私たち@beer 週末なにする@think
kataomoi|片思いの人|気になる人|さりげなく話したいとき|さりげない返事|friend|1,2,3|それ気になる@peek 今ちょっといい？@shy 話せてうれしい@love おすすめある？@what また誘ってね@bye 覚えててくれた！@shock 楽しかったよ@music 風邪ひかないで@tea 写真みたいな@please おやすみなさい@night
yoruyori|夜ふかしの人|仲のいい友だち|夜中のおしゃべり|夜ふかし仲間|friend||まだ起きてる？@peek ラーメン食べたい@meal あと1話だけ@pc もう3時だよ@shock 明日おきれない@sleepy 夜風きもちいい@light 眠気どっかいった@wink そろそろ寝よ@night 笑いすぎた@laugh 続きはあした@bye
hisashiburi|昔からの友だち|旧友|久しぶりの連絡|久しぶりの友だち|friend|12,1,7,8|元気してた？@bye 久しぶりすぎる@shock ごはんいこう@meal 変わらないね@laugh 地元かえるよ@trip いつ空いてる？@what 写真でてきた@peek また集まろう@cheer 声きけてよかった@phone 次は春ね@sakura
futsukayoi|お酒が好きな人|飲み仲間|飲む前と次の日|飲み仲間へ|drink|12,3,4|今日いける？@what 一杯だけね@beer 二軒目いく？@run 終電だ！@shock 水のんで@tea 記憶がない…@think 頭いたい…@melt もう飲まない@no またいこう@bye 割り勘でね@money
oshikatsu|推しがいる人|推し友だち|ライブと配信の日|推し活の連絡|oshi||当落きた…！@shock チケットとれた！@jump 配信はじまる@pc 尊い…@melt グッズ並んだ@wait 銀テとれた@flag 遠征するよ@trip 今日も顔がいい@love 新曲やばい@music お金がとけた@money
gamer|ゲームをする人|ゲーム仲間|集まる前と終わった後|ゲーム仲間へ|game||今からできる？@what あと1戦だけ@game 回線おちた@shock ナイス！@clap 負けた…@back 部屋たてた@point ご飯してくる@meal レア出た！@jump 眠いから落ちる@sleepy リベンジしよう@fight
yama|山が好きな人|山の仲間|登る前と下りた後|山の仲間へ|travel|4,5,9,10|天気どうかな@light 登山口ついた@flag 頂上だー！@jump 下山しました@ok 足ぷるぷる@melt 雲海みえた！@shock 装備みた？@what 山ごはん@meal 熊すずOK@salute 温泉よろう@bath
tsuri|釣りが好きな人|釣り仲間|出かける前と釣れたとき|釣り仲間へ|travel|5,6,9,10|明日いく？@fish 潮どうかな@think つれた！@jump 今日はボウズ…@back 朝4時集合@sun えさ買った？@what 風つよいね@rain 大物だ！@fish さばいて食べる@meal 次は勝つ@fight
camp|キャンプの人|キャンプ仲間|準備と当日|キャンプの準備|travel|4,5,9,10|テントはれた！@flag 焚き火しよ@tea まき買った？@what 星すごい@light 肉やけたよ@meal 寝袋ぬくい@night 雨ふってきた@rain 朝コーヒー@sun 忘れ物した…@shock 撤収おわり@clap
kinniku|筋トレする人|トレ仲間|ジムの前と後|ジム仲間へ|gym||今日は脚の日@lift ジムいく？@what 追いこんだ！@fight 筋肉痛うれしい@laugh タンパク質とる@meal 自己ベスト！@jump 休むのも筋トレ@lie 体重へった@clap あと1回！@lift さぼった…@back
diet|ダイエット中の人|いっしょに続ける友だち|食べたいとき|ダイエット仲間|gym|1,4,5,6|あしたから本気@think 歩いてきた@run 甘いものがまん@no 今日はごほうび@cake へったかも！@jump 水のもう@tea 夜はスープ@meal 続いてるね@clap 食べちゃった…@sorry また明日から@fight
setsuyaku|節約する人|家族と友だち|買い物のとき|節約生活|money||今月ピンチ@money 半額だった！@jump 弁当もってく@meal ポイントたまった@clap 今回はやめとく@no 家で飲もう@beer 給料日まだ？@wait 詰め替えにした@ok 貯金できた！@yay 値上げつらい@cry
neko|猫と暮らす人|猫好きの友だち|猫を見せたいとき|猫のいる毎日|friend||うちの子みて@peek ひざで寝てる@lie 動けません…@melt 朝4時に起こされた@sun おもちゃ無視@back 毛だらけ@laugh 病院いやがる@no ごはん催促@meal 今日もかわいい@love 箱に入った@home
sanpo|犬と暮らす人|散歩仲間|散歩の前と後|お散歩仲間へ|friend||散歩いこう@run 公園ついたよ@flag 雨だから短め@rain おすわり上手！@clap 帰りたがらない@no シャンプーした@bath 尻尾ふってる@music 足ふいてね@home 暑いから夜いく@night おやつもった？@meal
hanahaba|花粉がつらい人|みんな|春の外出|花粉の季節|care|2,3,4|目がかゆい…@cry くしゃみ止まらん@shock マスクした？@what 今日は飛んでる@rain 外でたくない@home 薬のんだ@ok 春はすき…@sakura 鼻がゆるい@melt 窓しめて！@run 涙じゃないよ@laugh
taicho|体調が悪い人|家族と友だち|休むと伝えるとき|休む日の連絡|care|11,12,1,2|今日は休みます@bow 少し楽になった@ok 熱はないよ@think 寝てれば治る@night 声がでない@no うつしたくない@cold ゼリーたべた@meal 心配ありがとう@flower 病院いってくる@run 復活しました！@jump
mimai|気づかう人|休んでいる人|具合が悪いとき|ゆっくり休んでね|care|11,12,1,2,7,8|返事いらないよ@tea 何かとどける？@gift こっちは大丈夫@ok 水分とってね@bath よく寝てね@night 仕事まかせて@fight そばにいるよ@hug 焦らなくていい@flower 声きけて安心@phone 待ってるね@bye
sotsugyo|卒業する人|同級生と先生|卒業の前後|卒業の春|spring|2,3|3年間ありがとう@bow 卒業しても友だち@hug 制服さいごだ@shy 写真とろう@peek 泣かない予定@cry 式おわった！@yay 寄せ書きして@please 第二ボタン…@love また集まろう@bye 旅立ちの日@sakura
shinseikatsu|引っ越した人|家族と友だち|新しい生活|はじめての新生活|spring|3,4|鍵もらった！@home 段ボールだらけ@shock 住所おくるね@pc 遊びにきて@welcome 友だちできた！@jump 迷子なう@what カーテンない@run 近くにスーパー@meal 少しさみしい@back なんとかなる@fight
hanami|花見に行く人|友だちと家族|花見の約束|お花見の約束|spring|3,4|桜さいたよ@sakura 場所とった！@flag 満開は週末@point おだんご買った@meal 花より団子@laugh 風で散ってる@cry 夜桜いこう@night 写真とって@please 寒かったね@cold 来年も見よう@flower
hahanohi|子ども|お母さん|母の日の前後|お母さんありがとう|kid|4,5|お母さんありがとう@flower 花とどいた？@gift ごはん作るよ@meal 今日は休んで@tea 肩もむね@hug いつもごめんね@sorry 長生きしてね@love 似てきたかも@laugh 旅行いこう@trip お母さんだいすき@love
tsuyu|雨がにがてな人|友だちと家族|雨の日|雨の日の連絡|weather|5,6,7,9|傘もった？@rain 雨やんだ！@sun 髪まとまらん@shock 靴ぬれた…@cry 洗濯ほせない@back 迎えにきて@please 今日は家にいる@home 虹でてる！@light 頭が重い@melt カエルごきげん@music
natsuyasumi|夏休みの子|友だち|夏休みの約束|夏休みの約束|summer|6,7,8|プールいこう！@floatie 花火いつ行く？@what 宿題やった？@study 浴衣きる@shy アイス3本目@meal やけた！@laugh 自由研究どうしよ@think 海ついた！@flag まだ寝てた@sleepy 夏おわらないで@cry
manatsu|暑がりの人|みんな|暑い日|暑い日の返事|summer|6,7,8,9|とけた…@melt クーラーついた@yay 水のんで！@tea 外でたら負け@no アイス買って@please まだ6月だよ@shock 帽子わすれずに@point 汗がとまらん@hot 夜も暑い@night 秋まだ？@wait
obon|帰省する人|実家の家族|帰る前と着いたとき|帰省の連絡|travel|7,8,12|切符とれたよ@trip 渋滞してる@wait おみやげ何がいい@gift もうすぐ着く！@run お墓まいりした@flower 食べすぎた@meal 帰りたくない@lie 無事についた@flag またすぐ来るね@bye 玄関あけて@home
undokai|小学生の親|家族|学校の行事の日|学校行事の日|school|9,10,5|場所とりいく@run 動画とった！@phone 1位だった！@jump 転んだけど完走@cry 弁当6時起き@sun 晴れますように@please 次うちの子！@point 日焼けした@hot 感動した…@clap 先生おつかれ@bow
halloween|仮装したい人|友だち|10月の終わり|ハロウィンの夜|party|9,10|おかしちょうだい@please いたずらするぞ@wink 仮装どうする？@what 夜に集合@night びっくりした？@shock 似合ってる！@clap 写真とろ@peek おかし多すぎ@laugh かぼちゃ重い@lift 来年もやろう@bye
xmas|クリスマスを待つ人|家族と恋人|12月|クリスマスの夜|winter|10,11,12|ケーキ予約した@cake プレゼントなに？@what サンタきた！@jump 今年はチキン@meal ツリーかざった@light 雪ふるかな@cold いい子にしてた@shy 仕事だけどね@pc 会えてよかった@love 夜ふかしの日@night
nenmatsu|年末がいそがしい人|家族と仕事の人|12月の終わり|年末のごあいさつ|winter|10,11,12|今年もお世話に@bow 大そうじ終わらん@run よいお年を@bye 仕事おさめ！@beer そば食べた？@meal 来年もよろしく@please こたつから出ない@lie 紅白みてる@music 年賀状まだ…@shock あと1日だ@wait
nenga|新年のあいさつをする人|みんな|お正月|新年のごあいさつ|winter|10,11,12|明けましておめでとう@cake 今年もよろしく@bow おもち3つめ@meal 初夢みた？@sleepy 初もうで行く？@what 寝正月です@lie お年玉まってる@please 凶だった…@cry ことしの抱負@fight 仕事はじめ…@melt
yukiguni|雪国の人|家族と友だち|雪の朝|雪国の冬|weather|10,11,12,1|雪つもった！@jump 雪かきしてる@lift 道つるつる@shock バスこない@wait 手がこおる@cold 今日は吹雪@rain 早めに出るね@run あったかい鍋@meal 融けてきた@sun 転ばないでね@flower
hokkaido|北海道の人|地元の友だち|ふだんのおしゃべり|道民のおしゃべり|hokkaido||なまらうまい@meal したっけね@bye 手袋はいた？@what ゴミ投げてきて@please あずましいわ@bath いずい…@think なんもなんも@ok はんかくさい@laugh しばれるね@cold ゆるくないわ@melt
kansai|関西の人|気楽な友だち|つっこみたいとき|関西のつっこみ|kansai||なんでやねん@point ほんまそれ@yes 知らんけど@think めっちゃええやん@clap ちゃうちゃう@no はよ寝えや@night おなかすいた〜@meal ぼちぼちやで@tea すごいやん！@jump ほなまたな@bye
teinei|ていねいに話したい人|ご近所と先生|お礼と連絡|ていねいな返事|mamatomo||恐れいります@bow お心づかいに感謝@flower 承りました@salute お先にどうぞ@gift 明日うかがいます@trip 助かりました@love ご都合いかがですか@what 念のため連絡です@phone 楽しみにしてます@music またご一緒に@bye
mukuchi|返事が短い人|みんな|一言で返したいとき|ひとこと返事|lazy||ん。@yes りょ@salute おけ@ok ほう@think それで？@what 今むり@no あとで@night 寝る@sleepy うける@laugh 見た@peek
homeru|ほめ上手な人|がんばった人|がんばりを認めたいとき|ほめことば|cheer||今日も生きてえらい@clap 起きただけで100点@sun ちゃんと見てたよ@peek 努力のかたまり@fight 天才かもしれない@light その笑顔いいね@wink 休むのも才能@lie 前よりうまい！@jump 自慢していい@flag えらすぎて泣く@cry
kotowaru|断るのが苦手な人|友だちと職場|誘いを断るとき|やさしい断り方|sorry||また誘ってください@bow 今回は見送ります@bye 気持ちだけもらう@love 先約がありまして@sorry 予定みてみるね@think 体力がもうない@melt 今月はきびしい@money 無理はしない主義@no 次はぜったい！@fight 行きたかった〜@cry
okurasu|遅れがちな人|待ってくれる人|待ち合わせ|待ち合わせの連絡|friend||いま家でた@run 5分だけまって@please 反対の電車のった@shock もう見えてる！@flag 先にはいってて@point 道にまよった@what 寝坊しました@dogeza 走ってます！@run お茶おごるね@tea ついたよどこ？@peek
tanjobi|お祝いする人|誕生日の人|誕生日の当日|誕生日おめでとう|party||生まれてくれて感謝@love 今日の主役！@flag ケーキ何号？@cake 0時ぴったり！@night いい一年に@flower プレゼント選んだ@gift また1つ大人@clap いくつになった？@what 歌います@music 来年も祝うね@hug
seishun|推しも仕事もある大人|同じ年ごろの友だち|週末の前|大人の毎日|friend||やっと金曜！@jump 月曜こないで@cry 腰にきた…@melt 早寝が正義@night 若いってすごい@clap 昼から飲む@beer 健康診断ひっかかった@shock 温泉いこう@bath 推しは元気の素@cheer 無理せずいこ@tea`.split('\n').map(l => { const [id, who, to, when, t, scene, m, w] = l.split('|'); return { id, who, to, when, t, scene, m: m ? m.split(',').map(Number) : null, words: w.split(' ').map(x => { const [word, pose] = x.split('@'); return { word, pose: POSES[pose] ? pose : 'ok' }; }) }; });
const aimOf = id => AIMS.find(a => a.id === id), aimLine = a => `${a.who}が、${a.to}に、${a.when}`;
const AIMEV = { sotsugyo: '卒業式', shinseikatsu: '入学式', shinjin: '入学式', hanami: '花見', hahanohi: '母の日', tsuyu: '梅雨', natsuyasumi: '夏休み', obon: 'お盆', mago: '敬老の日', undokai: '運動会', halloween: 'ハロウィン', xmas: 'クリスマス', nenmatsu: '大晦日', nenga: '正月', juken: '大学入学共通テスト', ouen: '大学入学共通テスト', kataomoi: 'バレンタインデー', papa: '父の日' };
const LEAD = 2; // 審査を待つ月数の目安
// 狙いに点を付ける。why は画面に出す理由
function rankAims({ sets = [], days = [], taste = {}, trend = null, now = new Date(), lead = LEAD } = {}) { const S = salesOf(sets), m1 = (now.getMonth() + lead) % 12 + 1, m2 = m1 % 12 + 1, seen = {}, ev = Auto.events(now).filter(e => e.day >= lead * 30 - 14 && e.day <= lead * 30 + 66); days.slice(0, 6).forEach((d, i) => { for (const x of [...(d.designs || []), ...(d.emoji || [])]) if (x.aim) seen[x.aim] = Math.max(seen[x.aim] || 0, 3.4 - i * .5); }); for (const s of sets.slice(0, 60)) if (s.aim) seen[s.aim] = (seen[s.aim] || 0) + 1.2;
  return AIMS.map(a => { const why = [], s = S.sc[a.scene], e = ev.find(x => x.t === AIMEV[a.id]); let p = Math.random() * 1.6; if (a.m) { const on = a.m.includes(m1), on2 = a.m.includes(m2); if (on2) { p += on ? 2.6 : 2.2; why.push(`今申請すると発売は${m1}月ごろの見込みで、使う時期に間に合います`); } else p -= on ? 1.5 : 6; } if (e) { p += .8; why.unshift(`「${e.t}」まであと${e.day}日です`); } if ((trend?.scenes || []).includes(a.scene)) { p += 1.3; why.push('この行事への注目が伸びています'); } if (s?.n) { p += s.w * 2.2; if (s.w > .25) why.push(`前の作品で「${SCENES[a.scene][0]}」がよく売れています(平均${s.avg.toFixed(1)}個)`); } p += Math.min(1.2, (taste['sc_' + a.scene] || 0) * .3) - (seen[a.id] || 0); return { a, p, why, tested: !!s?.n }; }).sort((x, y) => y.p - x.p); }
// 今日の9案: 先に狙いを決め、それに合うキャラと画風を選ぶ
const FITS = { yakin: 'owl bat blackcat okojo hedgehog', neko: 'cat blackcat calico hachi', sanpo: 'shiba corgi poodle dachs whitedog', yukiguni: 'whitefox polar okojo tit penguin seal', hokkaido: 'fox tit seal okojo deer', tsuyu: 'frog duck penguin', tsuri: 'otter sea penguin cat', kinniku: 'lion bear tiger boar', zaitaku: 'cat sloth penguin', manatsu: 'polar penguin seal', hanami: 'onigiri rabbit tit', ouen: 'owl tanuki capybara', juken: 'owl hamster rabbit', mukuchi: 'capybara sloth hyrax tanuki', hoikuen: 'chicken duck penguin koala', undokai: 'rabbit horse hedgehog', halloween: 'bat blackcat', xmas: 'deer polar penguin', nenga: 'sheep horse rabbit', yama: 'goat deer okojo', homeru: 'capybara owl shiba', kansai: 'tanuki tiger octopus' };
function aimNine({ rank, past = '', sets = [], taste = {}, days = [], trend = null, now = new Date() }) { const base = localNine({ rank, past, sets, taste, days, trend }), S = salesOf(sets), R = rankAims({ sets, days, taste, trend, now }), pick = [], sc = {}; for (const x of R) { if (pick.length >= 9) break; if ((sc[x.a.scene] || 0) >= 2 || (x.a.m && pick.filter(y => y.a.m).length >= 4)) continue; sc[x.a.scene] = (sc[x.a.scene] || 0) + 1; pick.push(x); } for (const x of R) if (pick.length < 9 && !pick.includes(x)) pick.push(x);
  // 売れた記録がたまってきても、2つは試したことのない場面を残す
  if (S.n >= 3) { const un = R.filter(x => !x.tested && !pick.includes(x)); while (pick.filter(x => !x.tested).length < 2 && un.length) { const i = pick.map((x, k) => [x.tested ? k : -1]).map(x => x[0]).filter(k => k >= 0).at(-1); pick[i] = un.shift(); } }
  const left = [...base], used = new Set(left.map(x => x.sp)), old = new Set(days.slice(0, 3).flatMap(d => (d.designs || []).map(x => x.sp))), bestSp = Object.entries(S.sp).filter(([k, o]) => SPECIES[k] && o.w > .25).sort((a, b) => b[1].w - a[1].w).map(x => x[0]), hotSt = Object.entries(S.st).filter(([k, o]) => STYLES[k] && o.w > .25).sort((a, b) => b[1].w - a[1].w).map(x => x[0]), lowSt = new Set(Object.entries(S.st).filter(([, o]) => o.n > 1 && o.w < -.35).map(x => x[0]));
  return pick.map((x, i) => { const { a } = x, why = [...x.why], fit = (FITS[a.id] || '').split(' ').filter(k => SPECIES[k] && !past.includes(SPECIES[k][0])); let d = left.shift(); const alt = fit.filter(k => !used.has(k) && !old.has(k) && (S.sp[k]?.w ?? 0) > -.5); if (i === 1 && bestSp[0] && !used.has(bestSp[0])) { used.add(bestSp[0]); d = { ...d, sp: bestSp[0], g: genes(bestSp[0]) }; } else if (alt.length && Math.random() < .75) { const k = pickOne(alt); used.add(k); d = { ...d, sp: k, g: genes(k) }; }
    if (hotSt[i] && i < 2) d = { ...d, st: hotSt[i] }; else if (lowSt.has(d.st)) d = { ...d, st: pickOne(Object.keys(STYLES).filter(k => k !== 'pixel' && !lowSt.has(k))) };
    const t = trend?.sp?.[d.sp], q = S.sp[d.sp], n = String(rank || '').trim() ? analyse(rank).sp[d.sp] : null; if (q?.w > .25) why.push(`${SPECIES[d.sp][0]}は前に平均${q.avg.toFixed(1)}個売れています`); if (t && t.r > 1.05) why.push(`「${t.art}」の注目は前の4週間の${t.r.toFixed(1)}倍です`); if (n > 0 && n < 3) why.push(`人気の題名に${n}作だけある、まだ混んでいないキャラです`); if (S.n >= 3 && !x.tested) why.push('まだ試していない場面なので、反応を見る案です'); if (!why.length) why.push('一年じゅう使えて、相手がはっきりしている狙いです');
    const md = { cool: 'クールな', sleepy: 'ねむそうな', fire: '熱血', kira: 'きらきら', poker: '無表情の', shy: 'てれやな', imp: 'いたずら' }[d.mood] || '', T = [`${md}${SPECIES[d.sp][0]}の${a.t}`, `${SPECIES[d.sp][0]}の${a.t}`, a.t].find(y => width(y) <= 40); return { ...d, scene: a.scene, aim: a.id, title: T, words: a.words, reason: why.slice(0, 3).join('。') + '。', desc_ja: `${a.who}が、${a.to}に、${a.when}使いやすい言葉をそろえた${SPECIES[d.sp][0]}です。` }; }); }
