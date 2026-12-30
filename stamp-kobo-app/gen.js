// 選択肢と企画。通信もAIも使わない
// キャラ: [日本語, 英語, 分類, 題名の中から探す言葉]
const SPECIES = {}; for (const l of `otter|カワウソ|Otter|k|かわうそ
sea|ラッコ|Sea Otter|s|らっこ
capybara|カピバラ|Capybara|k|かぴばら
tanuki|たぬき|Tanuki|m|タヌキ,狸
redpanda|レッサーパンダ|Red Panda|m|レッサー
panda|パンダ|Panda|m|ぱんだ
bear|くま|Bear|m|クマ,熊
polar|白くま|Polar Bear|s|シロクマ,しろくま
koala|コアラ|Koala|m|こあら
sloth|ナマケモノ|Sloth|m|なまけもの
shiba|しば犬|Shiba Inu|d|シバ,柴,しば
corgi|コーギー|Corgi|d|こーぎー
poodle|プードル|Poodle|d|トイプー
dachs|ダックス|Dachshund|d|だっくす
whitedog|白いぬ|White Dog|d|わんこ,子犬,マルチーズ,maltese,puppy
cat|茶トラねこ|Tabby Cat|c|猫,ねこ,ネコ,meow,cat
blackcat|黒ねこ|Black Cat|c|黒猫,black cat
calico|三毛ねこ|Calico Cat|c|三毛
hachi|ハチワレねこ|Tuxedo Cat|c|はちわれ
rabbit|うさぎ|Rabbit|k|ウサギ,うさ,bunny,rabbit
loprabbit|たれ耳うさぎ|Lop Rabbit|k|ロップ
hamster|ハムスター|Hamster|k|ハム,はむ
mouse|ねずみ|Mouse|k|ネズミ
squirrel|リス|Squirrel|k|りす
hedgehog|はりねずみ|Hedgehog|k|ハリネズミ
mole|もぐら|Mole|k|モグラ
fox|きつね|Fox|m|キツネ,狐
whitefox|白ぎつね|White Fox|m|白狐
pig|ぶた|Pig|g|ブタ,豚
boar|うりぼう|Baby Boar|m|イノシシ,ウリ坊
cow|うし|Cow|g|ウシ,牛
sheep|ひつじ|Sheep|g|ヒツジ,羊,未年
blacksheep|黒顔ひつじ|Blackface Sheep|g|サフォーク
goat|やぎ|Goat|g|ヤギ
alpaca|アルパカ|Alpaca|g|あるぱか
deer|しか|Deer|m|シカ,鹿,バンビ
giraffe|きりん|Giraffe|g|キリン
horse|うま|Horse|g|ウマ,馬
lion|ライオン|Lion|g|らいおん
tiger|とら|Tiger|g|トラ,虎
elephant|ぞう|Elephant|g|ゾウ,象
hippo|かば|Hippo|g|カバ
monkey|さる|Monkey|m|サル,猿
hyrax|ハイラックス|Hyrax|k|はいらっくす
bat|こうもり|Bat|m|コウモリ
okojo|オコジョ|Stoat|k|おこじょ,イタチ,フェレット
meerkat|ミーアキャット|Meerkat|k|みーあ
seal|あざらし|Seal|s|アザラシ
walrus|セイウチ|Walrus|s|せいうち
penguin|ペンギン|Penguin|s|ぺんぎん
babypenguin|子ペンギン|Baby Penguin|s|ヒナペンギン
chick|ひよこ|Chick|b|ヒヨコ
chicken|にわとり|Chicken|b|ニワトリ
owl|ふくろう|Owl|b|フクロウ,ミミズク
duck|あひる|Duck|b|アヒル,カモ
tit|シマエナガ|Long-tailed Tit|b|しまえなが
sparrow|すずめ|Sparrow|b|スズメ
buncho|文鳥|Java Sparrow|b|ぶんちょう,finch
budgie|インコ|Budgie|b|いんこ,セキセイ
cockatiel|オカメインコ|Cockatiel|b|オカメ
crow|からす|Crow|b|カラス
flamingo|フラミンゴ|Flamingo|b|ふらみんご
shark|さめ|Shark|s|サメ
whale|くじら|Whale|s|クジラ
dolphin|いるか|Dolphin|s|イルカ
orca|シャチ|Orca|s|しゃち
puffer|ふぐ|Pufferfish|s|フグ
octopus|たこ|Octopus|s|タコ
jelly|くらげ|Jellyfish|s|クラゲ
crab|かに|Crab|s|カニ
axolotl|ウーパールーパー|Axolotl|s|うーぱー
goldfish|きんぎょ|Goldfish|s|金魚
shrimp|えび|Shrimp|s|エビ
frog|かえる|Frog|r|カエル,froggy
turtle|かめ|Turtle|r|カメ,亀
dino|恐竜|Dinosaur|r|きょうりゅう,ザウルス
croc|わに|Crocodile|r|ワニ
chameleon|カメレオン|Chameleon|r|かめれおん
snail|かたつむり|Snail|r|カタツムリ
bee|みつばち|Honeybee|r|ハチミツ,ミツバチ
ladybug|てんとう虫|Ladybug|r|てんとう
mochi|おもち|Mochi|f|もちもち,餅,モチ
onigiri|おにぎり|Rice Ball|f|オニギリ
toast|食パン|Toast|f|パンさん,ぱん
pudding|プリン|Pudding|f|ぷりん
shortcake|ショートケーキ|Shortcake|f|ケーキ
egg|目玉焼き|Fried Egg|f|たまご,卵
melonpan|メロンパン|Melon Bread|f|めろんぱん
icecream|ソフトクリーム|Soft Cream|f|アイス
tofu|とうふ|Tofu|f|豆腐
cheese|チーズ|Cheese|f|ちーず
sushi|おすし|Sushi|f|寿司,すし
potato|じゃがいも|Potato|f|ポテト,いも
strawberry|いちご|Strawberry|v|イチゴ,苺
peach|もも|Peach|v|モモ,桃
lemon|レモン|Lemon|v|れもん
tomato|トマト|Tomato|v|とまと
avocado|アボカド|Avocado|v|あぼかど
eggplant|なす|Eggplant|v|ナス
daikon|だいこん|Daikon|v|大根
carrot|にんじん|Carrot|v|ニンジン,人参
pumpkin|かぼちゃ|Pumpkin|v|カボチャ
mushroom|きのこ|Mushroom|v|キノコ
cactus|サボテン|Cactus|v|さぼてん
acorn|どんぐり|Acorn|v|ドングリ
ghost|おばけ|Ghost|o|オバケ
teru|てるてる坊主|Teru Teru Bozu|o|てるてる
oni|おに|Little Oni|o|鬼
kappa|かっぱ|Kappa|o|カッパ,河童
devil|あくま|Little Devil|o|悪魔
angel|てんし|Angel|o|天使
dragon|ドラゴン|Dragon|o|どらごん,龍,竜
unicorn|ユニコーン|Unicorn|o|ゆにこーん
alien|うちゅう人|Alien|o|宇宙人,エイリアン
robot|ロボット|Robot|o|ろぼ
slime|しずくの精|Droplet Sprite|n|スライム
snowman|雪だるま|Snowman|n|ゆきだるま
daruma|だるま|Daruma|n|ダルマ
star|おほしさま|Little Star|n|お星さま
cloud|くもさん|Little Cloud|n|雲
sunny|おひさま|Little Sun|n|太陽
heartman|ハートさん|Little Heart|n|はーと
drop|あめつぶ|Raindrop|n|雨粒`.split('\n')) { const [k, ja, en, cat, alt] = l.split('|'); const q = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); SPECIES[k] = [ja, en, new RegExp([ja, ...alt.split(',')].map(q).join('|') + `|\\b${q(en)}(s|es)?\\b`, 'i'), cat]; }
const CATS = { d: ['いぬ', 'shiba'], c: ['ねこ', 'cat'], k: ['うさぎ・小動物', 'rabbit'], m: ['森・山', 'bear'], g: ['牧場・草原', 'cow'], s: ['海・水辺', 'seal'], b: ['とり', 'owl'], r: ['両生・は虫・虫', 'frog'], f: ['食べもの', 'onigiri'], v: ['野菜・果物・植物', 'strawberry'], o: ['おばけ・伝説', 'oni'], n: ['空・もの', 'cloud'] };
const STCAT = { '手描き': 'brush pen crayon pencil water marker doodle sumi'.split(' '), '印刷・版画': 'retro wood stamp mono pop stain'.split(' '), 'もの・デジタル': 'paper felt clay flat pastel pixel'.split(' ') };
const STYLES = { brush: ['筆と墨', 'Ink Brush', 'Potta One'], pen: ['ボールペン', 'Ballpoint Pen', 'Zen Kurenaido'], retro: ['レトロ印刷', 'Retro Print', 'Yusei Magic'], crayon: ['クレヨン', 'Crayon', 'Yusei Magic'], wood: ['木版画', 'Woodcut', 'Potta One'], paper: ['切り絵', 'Paper Cut', 'Potta One'], water: ['水彩', 'Watercolor', 'Zen Kurenaido'], pencil: ['色えんぴつ', 'Colored Pencil', 'Zen Kurenaido'], marker: ['マーカー', 'Marker', 'Yusei Magic'], clay: ['ねんど', 'Clay', 'Potta One'], felt: ['フェルト刺しゅう', 'Felt', 'Yusei Magic'], mono: ['白黒まんが', 'Monochrome Manga', 'Yusei Magic'], sumi: ['淡墨', 'Pale Ink', 'Potta One'], stamp: ['消しゴムはんこ', 'Rubber Stamp', 'Yusei Magic'], pop: ['アメコミ', 'Pop Comic', 'Potta One'], pastel: ['パステル', 'Pastel', 'Yusei Magic'], pixel: ['ドット絵', 'Pixel Art', 'DotGothic16'], stain: ['ステンドグラス', 'Stained Glass', 'Potta One'], flat: ['シンプル', 'Simple Flat', 'Yusei Magic'], doodle: ['らくがき', 'Doodle', 'Zen Kurenaido'] };
const FONTS = { brush: ['Potta One', 'Zen Antique', 'Klee One', 'Dela Gothic One'], pen: ['Zen Kurenaido', 'Yomogi', 'Klee One'], retro: ['Dela Gothic One', 'Kiwi Maru', 'Yusei Magic'], crayon: ['Yusei Magic', 'Yomogi', 'Mochiy Pop One'], wood: ['Zen Antique', 'Dela Gothic One', 'Potta One'], paper: ['Dela Gothic One', 'Kiwi Maru', 'Mochiy Pop One'], water: ['Yomogi', 'Klee One', 'Zen Kurenaido'], pencil: ['Yomogi', 'Klee One', 'Zen Kurenaido'], marker: ['Yusei Magic', 'Dela Gothic One'], sumi: ['Zen Antique', 'Klee One'], stamp: ['Zen Antique', 'Kiwi Maru', 'Klee One'], doodle: ['Yomogi', 'Zen Kurenaido', 'Yusei Magic'], mono: ['Dela Gothic One', 'Yusei Magic'], flat: ['Dela Gothic One', 'Kiwi Maru'] };
// 1セットの文字色は2色まで。[ふだん, 気持ちが強いとき]
const INKS = [['#2a2624', '#a63b28'], ['#2a2624', '#2a2624'], ['#2b3a55', '#2b3a55'], ['#2a2624', '#2f5f73'], ['#4a3327', '#a3512c'], ['#33402f', '#8a6a1f'], ['#2a2624', '#8a3a4a']];
const MOODS = { '': 'ふつう', cool: 'クール（ジト目）', sleepy: 'ねむそう', fire: 'やる気まんまん', kira: '目がきらきら', poker: '無表情', shy: 'てれや', imp: 'いたずらっ子' };
const ACCS = { '': 'なし', scarf: 'マフラー', bow: '蝶ネクタイ', tie: 'ネクタイ', bib: 'よだれかけ', bell: '鈴の首輪', glasses: 'まるめがね', shades: 'サングラス', ribbon: 'リボン', flower: '花', crown: '王冠', beret: 'ベレー帽', straw: '麦わら帽子', beanie: 'ニット帽', phones: 'ヘッドホン', cap: 'キャップ', leaf: '葉っぱ' };
// ポーズ: [表示名, 短い言葉, 長い言葉, 文字色, 文字の動き]
const POSES = {
  sun: ['朝日', 'おはよ/朝だよ', 'おはよう！/おはようございます', 'r', 'wave'], bow: ['おじぎ', 'ありがと/感謝', 'ありがとう！/ありがとうございます', 'k', 'wave'], ok: ['ばんざい', 'OK!/いいよ', 'オッケー！/いいですね！', 'r', 'hop'], tea: ['お茶', 'おつかれ/一息', 'おつかれさま/ひと休みしよ', 'g', 'wave'], sorry: ['あやまる', 'ごめん/すまん', 'ごめんね/申し訳ないです', 'b', 'droop'], fight: ['はちまき', 'がんばれ/いける', 'がんばるぞ！/応援してるよ', 'r', 'shake'], yay: ['大よろこび', 'わーい/やった', 'やったー！/うれしい！', 'o', 'hop'], night: ['おやすみ', 'おやすみ/ねる', 'おやすみなさい/また明日ね', 'b', 'wave'],
  salute: ['敬礼', '了解/りょ', '了解です！/かしこまりました', 'g', 'wave'], what: ['はてな', 'なに？/ん？', 'どういうこと？/何の話？', 'b', 'wave'], shock: ['びっくり', 'えっ！/まじ？', 'びっくりした！/うそでしょ？', 'r', 'shake'], love: ['ハート', '好き/だいすき', 'だいすきだよ/いつもありがと', 'r', 'hop'], laugh: ['大笑い', '笑/ウケる', '笑いすぎた/おもしろすぎ', 'o', 'shake'], cry: ['泣く', '泣いた/かなしい', '泣いちゃう/さみしいよ', 'b', 'droop'], angry: ['おこる', 'むっ/おこ', 'おこだよ！/ゆるさん！', 'r', 'shake'], meal: ['ごはん', 'ごはん/腹へった', 'ごはん行こ！/いただきます', 'r', 'hop'],
  bath: ['お風呂', 'ふろ/いい湯', 'お風呂入るね/いい湯だな', 'b', 'wave'], phone: ['電話', '電話/もしもし', '電話していい？/あとで電話する', 'k', 'shake'], run: ['走る', 'いそげ/今行く', 'いま向かってる/すぐ行くね', 'r', 'shake'], wait: ['時計', 'まって/遅れる', 'ちょっと待って/少し遅れます', 'b', 'shake'], flag: ['到着', 'ついた/とうちゃく', 'ついたよ！/もう着いてるよ', 'r', 'hop'], cake: ['ケーキ', 'おめ！/祝', 'おめでとう！/お誕生日おめでとう', 'r', 'hop'], please: ['お願い', 'お願い/たのむ', 'お願いします/よろしくね', 'o', 'wave'], think: ['考える', 'うーん/むむ', '考え中です/どうしようかな', 'b', 'none'],
  flower: ['花をどうぞ', 'どうぞ/はいこれ', 'これどうぞ/元気だしてね', 'g', 'wave'], study: ['勉強', '勉強中/集中', '勉強がんばる/集中してます', 'k', 'none'], clap: ['拍手', 'すごい/さすが', 'すごいね！/さすがです！', 'o', 'hop'], cold: ['寒い', 'さむい/ぶるぶる', 'さむすぎる/あったかくしてね', 'b', 'shake'], hot: ['暑い', 'あつい/とける', 'あつすぎる/水分とってね', 'r', 'droop'], sleepy: ['眠い', 'ねむい/うとうと', 'ねむすぎる/まだねむい…', 'b', 'droop'], bye: ['手をふる', 'またね/ばいばい', 'またね！/気をつけてね', 'k', 'wave'], home: ['家', 'ただいま/帰宅', 'いま帰ったよ/家に着いたよ', 'r', 'hop'],
  light: ['ひらめき', 'なるほど/わかった', 'なるほど！/そういうことか', 'o', 'hop'], floatie: ['うきわ', 'ぷかぷか/まったり', 'ゆらゆら…/のんびりしよ', 'b', 'wave'], fish: ['大物をかかげる', 'とれた/どや', 'つかまえた！/見て見て！', 'b', 'hop'], beans: ['節分の豆まき', '鬼は外/福は内', '鬼は外！/福は内！', 'r', 'shake'], choc: ['チョコ', 'チョコ/どうぞ', 'チョコどうぞ/ハッピーバレンタイン', 'r', 'hop'], welcome: ['むかえる', 'おかえり/ようこそ', 'おかえり！/待ってたよ', 'o', 'hop'], rain: ['雨と傘', '雨だ/かさ', '雨ふってる/傘わすれた…', 'b', 'droop'], music: ['ごきげん', 'るんるん/ご機嫌', 'いい気分！/たのしみだな', 'g', 'hop'],
  no: ['だめ', 'だめ/ムリ', 'それはダメ/今日はムリかも', 'r', 'shake'], yes: ['手をあげる', 'はい/はーい', 'はい！/行きます！', 'g', 'hop'], peek: ['のぞく', 'じー/ちらっ', '見てるよ/返事まってる', 'k', 'none'], sakura: ['さくら', '春だ/さくら', '春ですね/お花見しよ', 'p', 'wave'], pass: ['合格', '合格/サクラサク', '合格したよ！/合格おめでとう', 'r', 'hop'], gift: ['おくりもの', 'あげる/贈り物', 'プレゼント！/気持ちです', 'r', 'hop'],
  pc: ['パソコン', '作業中/仕事中', 'お仕事中です/いま作業中', 'k', 'none'], money: ['お金', '給料日/節約', '給料日だ！/今月きびしい', 'o', 'hop'], lift: ['筋トレ', '筋トレ/ふんっ', '筋トレ中！/追い込んでる', 'r', 'shake'], cheer: ['ペンライト', '推し/尊い', '推しが尊い/最高すぎる', 'p', 'hop'], beer: ['かんぱい', '乾杯/飲も', 'かんぱーい！/飲みに行こ', 'o', 'hop'], trip: ['旅行かばん', '旅行/出発', '行ってきます/旅行いこう！', 'g', 'hop'], game: ['ゲーム', 'やろう/勝った', 'ゲームしよ！/もう1回！', 'b', 'shake'], dogeza: ['土下座', 'すみません/ごめんて', '本当にごめん/申し訳ございません', 'b', 'droop'], lie: ['ごろ寝', 'だる…/無理', '今日はもうダメ/なにもしたくない', 'k', 'droop'], point: ['指さし', 'それな/これ', 'ほんとそれ！/そこ大事！', 'r', 'hop'], shy: ['てれる', '照れる/えへ', '照れちゃうな/ほめないで…', 'p', 'wave'],
  jump: ['大ジャンプ', '最高/いえーい', '最高すぎる！/いえーい！', 'r', 'hop'], roll: ['ころころ', 'ころころ/ひま', 'ひまだなぁ/ごろごろ中', 'o', 'wave'], flip: ['ひっくり返る', 'ガーン/がくっ', 'ショック…/立ち直れない', 'b', 'shake'], back: ['しょんぼり背中', 'はぁ/しょぼん', 'しょんぼり…/そっとしといて', 'b', 'droop'], sidepeek: ['横からのぞく', 'いる？/ねえねえ', '今いい？/ねえねえ', 'k', 'wave'], hug: ['ぎゅっ', 'ぎゅー/すき', 'ぎゅーっ/いつも味方だよ', 'r', 'wave'], hi: ['あいさつ', 'やあ/どうも', 'こんにちは！/ひさしぶり！', 'g', 'hop'], stretch: ['のび', 'のび〜/休憩', 'ちょっと休憩/のびーっ', 'g', 'wave'], melt: ['とろける', 'とろける/幸せ', 'しあわせ〜/とろけちゃう', 'p', 'droop'], wink: ['ウインク', '任せて/よろ', 'まかせて！/よろしくね！', 'o', 'hop'], mega: ['メガホン', '聞いて/注目', '聞いて聞いて！/お知らせです', 'r', 'shake'],
};
// 同じ意味で使える新しいポーズ
const MOREP = { 了解: 'wink', OK: 'wink jump', ありがとう: 'hug', ありがと: 'hug', おつかれ: 'stretch hug', よろしく: 'wink', うれしい: 'jump', 最高: 'jump', たのしみ: 'jump', ごめん: 'back', 好き: 'hug', だるい: 'melt roll back', 無理: 'back flip', 待って: 'sidepeek', こんにちは: 'hi', またね: 'hi', すごい: 'jump', いいね: 'jump wink', 悲しい: 'back flip', びっくり: 'flip', 'まじ？': 'flip', ははは: 'roll', 笑: 'roll', いま何: 'sidepeek roll', 応援: 'mega', がんばれ: 'mega', おはよう: 'stretch', ひと休み: 'stretch melt', だいじょうぶ: 'wink hug', 見てる: 'sidepeek', おかえり: 'hug hi', えへ: 'melt' };
const TEXTC = { r: '#c93f26', k: '#2b2724', g: '#4f7030', b: '#336a9c', o: '#b8720c', p: '#c8506a' };
// 場面: [名前, 分類, 言葉「短い/長い@ポーズ」]。相手や場面に合わせた言葉を先に使い、足りない分はふだんの返事で埋める
const SCENES = {}; for (const l of `d|ふだんの会話|日常|OK!/オッケー！@ok ありがと/ありがとう！@bow おつかれ/おつかれさま@tea ごめん/ごめんね@sorry おはよ/おはよう！@sun おやすみ/おやすみ〜@night それな/ほんとそれ@point 了解/りょうかい！@salute いいね/いいね！@clap またね/またね！@bye
lazy|やる気ゼロ|日常|だる/だるい…@lie 無理/もうムリ@dogeza ねむ/ねむすぎる@sleepy 明日で/明日やる@night 帰りた/もう帰りたい@run しらん/しらんけど@think まあね/まあいっか@tea 既読/既読だけした@peek むり/今日は休業@bath やだ/やだやだ@no はぁ/ため息でる@cry 出たく/家から出たくない@home
work|上司・取引先へ|仕事|承知/承知しました@salute 感謝/ありがとうございます@bow お疲れ/お疲れさまです@tea 失礼/失礼いたします@bye 確認/確認いたします@pc すみません/申し訳ございません@dogeza よろしく/よろしくお願いします@please 助かる/助かります！@clap 遅れ/少し遅れます@wait 了解/かしこまりました@ok 向かう/ただいま向かいます@run 完了/完了しました！@flag 早退/お先に失礼します@home 相談/ご相談があります@phone
senpai|バイト先・先輩へ|仕事|はい/はいっ！@yes 了解/了解っす！@salute 行けます/シフト入れます！@ok 無理/その日ムリです…@sorry 遅刻/遅れます！すみません@run ありがと/助かりました！@bow お疲れ/お疲れさまでした！@tea 教えて/教えてください！@please さすが/さすが先輩！@clap 代わり/代わってもらえますか@phone 着いた/着きました！@flag 寝坊/寝坊しました…@dogeza ごち/ごちそうさまです！@meal
kohai|後輩・部下へ|仕事|ナイス/ナイス！@clap 大丈夫/だいじょうぶだよ@tea 任せた/まかせたよ！@point 助かる/ほんと助かる！@bow 休んで/ちゃんと休んでね@night 相談/いつでも相談して@phone 無理/無理しないでね@flower お疲れ/今日もおつかれ！@beer いいね/その調子！@fight 見とく/見ておくね@pc
keigo|ひとこと敬語|仕事|はい/はい。@yes 承知/承知です@salute 感謝/感謝です@bow お疲れ/お疲れ様です@tea 確認/確認します@think 失礼/失礼します@bye 可能/可能です@ok 不可/難しいです@no 少々/少々お待ちを@wait 恐縮/恐れ入ります@shy 是非/ぜひお願いします@please 良し/良いと思います@clap
mama|お母さんから子へ|家族|ごはん/ごはんできたよ@meal 何時？/何時に帰る？@wait 起きて/もう起きなさい！@sun 気をつけ/気をつけてね@bye 傘は？/傘もった？@rain おかえり/おかえり！@welcome 買って/ついでに買ってきて@phone えらい/えらいね！@clap 返事/返事してー@peek あったか/あったかくしてね@cold 勉強/宿題おわった？@study だいすき/いつでも味方だよ@love 早く/早く寝なさい@night
papa|お父さんから家族へ|家族|帰る/今から帰るよ@run 駅/駅についた@flag 遅い/今日は遅くなる@wait 迎え/迎えに行くよ@trip 了解/了解！父より@salute 飲み/飲み会です…@beer すまん/すまん、忘れた@dogeza おみやげ/おみやげ買ったぞ@gift 元気/元気にしてるか@phone 風呂/風呂わいてる？@bath ありがと/いつもありがとう@bow
kid|子どもから親へ|家族|迎え/むかえに来て！@please 帰る/いまから帰る@run お腹/おなかすいた@meal 了解/わかったってば@salute 忘れた/忘れものした！@shock お金/おこづかいピンチ@money 着いた/ぶじ着いたよ@flag 遅い/ちょっと遅くなる@wait ありがと/いつもありがと@love 今日何/今日のごはん何？@think 元気/元気だよ！@yes 友だち/友だちとごはん@beer
grand|祖父母と孫|家族|元気/元気にしてる？@phone 会いた/会いにいくね@run ありがと/ありがとうね@bow 写真/写真おくるね@peek 体/体に気をつけてね@flower おめでと/おめでとう！@cake たのしみ/楽しみにしてるよ@music だいすき/だいすき！@love おやすみ/ゆっくり休んでね@night 届いた/とどいたよ！@gift
baby|子育て中|家族|寝た/やっと寝た…@night 起きた/もう起きた@sun ミルク/ミルクの時間@tea 泣いた/ギャン泣き中@cry かわい/うちの子天才@clap 交代/交代おねがい！@please 熱/熱でちゃった@hot 迎え/お迎え行ってくる@run 一息/やっとコーヒー@tea ねむい/寝不足です@sleepy 歩いた/あるいたよ！@yay
couple|恋人へ|なかよし|すき/すきだよ@love 会いた/会いたいな@peek おはよ/おはよ、すき@sun おやすみ/夢で会お@night 電話/電話したい@phone ぎゅ/ぎゅーして@shy さみし/さみしい…@cry 楽しみ/デート楽しみ！@music ごめん/仲直りしよ？@sorry かわい/かわいすぎ@clap 帰り/もうすぐ着くね@run ずっと/ずっと一緒ね@flower むっ/やきもち中@angry
friend|親友とのノリ|なかよし|それな/それな！@point 草/草はえる@laugh まじ/まじで？@shock やば/やばすぎ！@yay ひま/ひま？あそぼ@trip 行く/いくいく！@yes 遅い/おそい！@angry 天才/天才じゃん@clap 知らん/知らんけど@think 会お/はやく会お！@run 奢って/おごって〜@please 既読/既読つけたな？@peek 最高/最高かよ@cheer
mamatomo|ママ友・ご近所|なかよし|ありがと/いつもありがとう@bow 了解/了解です！@salute 助かる/助かります〜@clap お世話/お世話になってます@please 行きます/参加します！@yes 欠席/欠席します@sorry 持ち物/持ち物なんだっけ@think お茶/お茶しましょ@tea また/またご一緒に@bye お大事/お大事にね@flower
thanks|感謝を伝える|気持ち|感謝/感謝しかない@bow ありがと/ほんとにありがと@love 助かる/助かったよ！@clap うれしい/うれしすぎる@yay 感動/感動した…@cry お礼/お礼させて！@gift いつも/いつも支えてくれて@flower 最高/あなたが最高@cheer 神/神さまですか@shock 恩人/一生ついてく@salute
sorry|あやまる・断る|気持ち|ごめん/ほんとごめん@dogeza 今日は/今日はムリかも@no また今度/また今度さそって@bye 反省/反省してます@sorry 忘れて/忘れてた！@shock 許して/ゆるして〜@please 遅れ/遅れてごめん@run 寝てた/寝てました…@sleepy 行けない/行けなくなった@cry 次は/次はぜったい！@fight
cheer|はげます・応援|気持ち|がんば/がんばれ！@fight 大丈夫/だいじょうぶ！@ok 応援/応援してる！@cheer 休も/少し休も？@tea えらい/生きててえらい@clap 味方/味方だよ@love 聞くよ/話きくよ@phone いける/きみならいける@point 無理なく/無理しないで@flower よしよし/よしよし@shy 上出来/もう十分だよ@night
care|体調・気づかい|気持ち|お大事/お大事に@flower 熱/熱がある…@hot 休む/今日は休みます@lie 薬/薬のんだ？@think 寝て/寝ててね@night 平気？/だいじょうぶ？@peek 治った/なおったよ！@yay 水分/水分とってね@tea 寒気/さむけがする@cold 病院/病院いってくる@run 心配/心配してるよ@phone
exam|受験・勉強|がんばる|勉強/勉強してくる@study 合格/合格するぞ！@pass いける/ぜったい受かる@fight ねむい/ねむいけどやる@sleepy 休憩/10分だけ休憩@tea 過去問/過去問といてる@think 終わった/テスト終わった！@yay やばい/範囲やばい@shock 応援/応援してるよ@cheer 朝活/朝活なう@sun 自習/自習室いる@pc サクラ/サクラサケ@sakura お守り/お守りあげる@gift
school|学校・部活|がんばる|遅刻/遅刻する！@run 宿題/宿題みせて@please 部活/部活いってくる@trip 勝った/試合勝った！@yay 負けた/くやしい…@cry テスト/テストむり@lie 先生/先生きた！@shock 帰ろ/一緒に帰ろ@bye 放課後/放課後ひま？@what ジャージ/ジャージ貸して@please 朝練/朝練つらい@sleepy 休み/明日やすみ！@ok
gym|筋トレ・ダイエット|がんばる|筋トレ/筋トレしてくる@lift やせた/1キロやせた@yay 食べた/食べちゃった…@dogeza 走る/走ってきた！@run 追込/追い込み中@fight 明日/明日からやる@lie 筋肉/筋肉痛です@cry 風呂/サウナいこ@bath 水/プロテイン飲む@tea 我慢/夜食がまん@no
money|お金・節約|がんばる|給料日/給料日きた！@money 金欠/お金がない@cry 節約/節約中です@study 買った/買っちゃった@gift ポチ/ポチった@pc 安い/安くない？@point 割り勘/割り勘でいい？@think 払った/送金したよ@salute 奢る/今日はおごる！@ok 副業/ひと稼ぎしてくる@run
oshi|推し活|趣味|尊い/推しが尊い@cheer 無理/顔がよすぎて無理@lie 当選/チケット当たった@yay 落選/落選しました…@cry 供給/供給ありがとう@bow 泣いた/最高で泣いた@cry 布教/布教していい？@gift 現場/現場いってくる@trip 新曲/新曲きいた？@music 貯金/推しに使う貯金@money 沼/沼へようこそ@welcome 正装/ペンラ準備よし@salute 待機/配信待機中@pc
game|ゲーム仲間|趣味|やろ/やろう！@game 勝ち/勝った！@yay 負け/負けた…@cry もう1回/もう1回だけ@please 落ちた/回線おちた@shock 今入る/いま入るね@run ナイス/ナイス！@clap 寝る/寝落ちします@sleepy 沼/沼ってる@lie 課金/課金しちゃった@money レア/レア出た！@fish 待機/ロビーで待つ@wait
drink|飲み会・ごはん|趣味|乾杯/かんぱーい！@beer 飲も/飲みいこ！@run 何食べ/何食べたい？@think 予約/予約しといた@salute 二軒目/二軒目いく？@what 酔った/酔ってません@laugh 帰る/終電で帰る@run ごち/ごちそうさま！@meal 腹パン/おなかいっぱい@lie また/また飲もうね@bye 二日酔/二日酔いです@dogeza
travel|旅行・おでかけ|趣味|出発/出発〜！@trip 着いた/着いたよ！@flag 楽しみ/楽しみすぎる@music 晴れ/晴れますように@sun 写真/写真おくるね@peek おみや/おみやげ買った@gift 迷った/迷子です@what 絶景/景色やばい@shock 温泉/温泉さいこう@bath 集合/集合何時？@wait 食べ/食べ歩き中@meal 帰る/もう帰りたくない@cry
weather|天気の話|季節|雨/雨ふってきた@rain 晴れ/いい天気！@sun 寒い/さむすぎる@cold 暑い/あつすぎる@hot 傘/傘いるよ@rain 風/風つよい！@run 花粉/花粉つらい@cry 雪/雪だー！@cold 水分/水分とってね@tea 台風/気をつけてね@fight
feb|節分・バレンタイン|季節|鬼は外/鬼は外！@beans 福は内/福は内！@beans 恵方巻/恵方巻たべた？@meal チョコ/チョコどうぞ！@choc 義理/義理じゃないよ@shy 本命/本命です@love ください/チョコください@please 友チョコ/友チョコ交換しよ@gift 寒い/まだまだ寒いね@cold 春近/もうすぐ春だね@sakura 受験/受験おうえん！@fight
spring|卒業・入学・新生活|季節|卒業/卒業おめでとう@cake 入学/入学おめでとう@sakura 花見/お花見しよ！@sakura 新生活/新生活がんばる@fight 引越/引っ越しました@home よろしく/これからよろしく@please さみし/さみしくなるね@cry 花粉/花粉がひどい@hot 春/春がきた！@yay またね/また会おうね@bye 合格/合格しました！@pass
summer|夏|季節|暑い/とけそう…@hot 海/海いこう！@floatie 夏休み/夏休みだー！@yay 花火/花火みよ！@what アイス/アイス食べたい@please 祭り/お祭りいこ@music 水分/水分補給してね@tea 冷房/冷房つけていい？@point 帰省/帰省するよ@trip 残暑/まだ暑いね@lie
winter|秋冬・年末年始|季節|寒い/さむいね@cold 鍋/鍋しよ！@meal クリスマス/メリークリスマス@gift 良いお年/良いお年を@bye あけおめ/あけましておめでとう@sun ことよろ/今年もよろしく@bow こたつ/こたつから出ない@lie 雪/雪ふってる！@shock 紅葉/紅葉みにいこ@trip 焼き芋/焼き芋たべたい@please 大掃除/大掃除おわった@yay
party|お祝い・誕生日|季節|おめ！/おめでとう！@cake 誕生日/お誕生日おめでとう@cake 祝/お祝いしよ！@beer プレゼント/プレゼントだよ@gift 出産/ご出産おめでとう@flower 結婚/ご結婚おめでとう@love やった/やったね！@yay 最高/最高の一年に！@cheer 乾杯/かんぱい！@beer ありがと/祝ってくれてありがと@bow
kansai|関西弁|ことば|ほんま/ほんまに？@what おおきに/おおきに！@bow ええよ/ええよ！@ok なんで/なんでやねん@angry すまん/すまんなぁ@sorry あかん/それはあかん@no せやな/せやな@point おもろ/おもろすぎ@laugh 行こ/はよ行こ！@run 知らん/知らんけど@think まいど/まいど！@welcome ほな/ほなまた！@bye めっちゃ/めっちゃ好き@love しんど/しんどいわ@lie
hokkaido|北海道弁|ことば|なまら/なまらいい！@yay したっけ/したっけね！@bye しばれる/しばれるね@cold いいべさ/いいべさ@ok そだね/そだねー@point わや/わやだわ@shock めんこい/めんこいね@love あずまし/あずましいわ@tea こわい/こわいわ…（つかれた）@lie なんも/なんもなんも@clap ゆるくない/ゆるくないね@cry 行くべ/いくべ！@run
samurai|武士ことば|ことば|御意/御意！@salute かたじけ/かたじけない@bow 参る/いざ参る！@run 無念/無念…@cry 出陣/出陣じゃ！@fight 許せ/許してつかぁさい@dogeza 天晴/あっぱれ！@clap 腹が/腹が減っては@meal 何奴/何奴！@shock さらば/さらばじゃ@bye 眠い/ねむうござる@sleepy 好き/お慕い申す@love 承知/承知つかまつった@yes
ojou|お嬢さまことば|ことば|ごきげん/ごきげんよう@bye よくて/よろしくてよ@ok 感謝/感謝いたしますわ@bow まあ/まあ！@shock 無理/無理ですわ@no お茶/お茶にしません？@tea 優勝/わたくしの勝ちですわ@yay 眠い/ねむいですわ…@sleepy 参り/参りますわ！@run 好き/お慕いしてますわ@shy 許し/お許しになって@sorry 素敵/すてきですわ@clap
eng|ひとこと英語|ことば|OK!/OK!@ok Thx/Thank you!@bow Sorry/I'm sorry@sorry LOL/LOL@laugh Hi!/Hello!@bye Yes!/Yes!@yes No/No way!@no Love/Love you@love Wow/Wow!@shock Nice/Nice!@clap GN/Good night@night GM/Good morning@sun Yay/Yay!@yay Pls/Please!@please Go!/Let's go!@run
mute|言葉なし（絵だけ）|ことば|`.split('\n')) { const [k, n, c, w] = l.split('|'); SCENES[k] = [n, c, w ? w.split(' ').map(x => { const [t, p] = x.split('@'), [s, lg] = t.split('/'); return { s, l: (lg || s).replace(/_/g, ' '), p: POSES[p] ? p : 'lie' }; }) : []]; }
SCENES.eng[2] = [['OK!', 'OK!', 'ok'], ['Thx', 'Thank you!', 'bow'], ['Sorry', "I'm sorry", 'sorry'], ['LOL', 'LOL', 'laugh'], ['Hi!', 'Hello!', 'bye'], ['Yes!', 'Yes!', 'yes'], ['No', 'No way!', 'no'], ['Love', 'Love you', 'love'], ['Wow', 'Wow!', 'shock'], ['Nice', 'Nice!', 'clap'], ['GN', 'Good night', 'night'], ['GM', 'Good morning', 'sun'], ['Yay', 'Yay!', 'yay'], ['Pls', 'Please!', 'please'], ['Go!', "Let's go!", 'run'], ['Hmm', 'Hmm...', 'think'], ['Wait', 'Wait!', 'wait'], ['BRB', 'Be right back', 'home'], ['Zzz', 'So sleepy', 'sleepy'], ['Hug', 'Big hug', 'shy'], ['Cheers', 'Cheers!', 'beer'], ['HBD', 'Happy birthday', 'cake'], ['Cry', "I'm crying", 'cry'], ['Grr', 'Grrr!', 'angry'], ['Done', 'All done!', 'flag'], ['Luck', 'Good luck!', 'fight'], ['TEA', 'Tea time', 'tea'], ['Yum', 'Yummy!', 'meal'], ['Same', 'Same here', 'point'], ['Idea', 'Got it!', 'light'], ['Gift', 'For you', 'gift'], ['Work', 'Working', 'pc'], ['Study', 'Studying', 'study'], ['Bath', 'Bath time', 'bath'], ['Call', 'Call me', 'phone'], ['Rain', 'Rainy day', 'rain'], ['Cold', 'So cold', 'cold'], ['Hot', 'So hot', 'hot'], ['Game', 'Game on!', 'game'], ['Peek', 'I see you', 'peek']].map(([s, l, p]) => ({ s, l, p }));

// 人気の言葉: LINE公式の言葉見本と「よく使われる表現」のまとめを先頭に、毎日の返事で使う順。毎朝の分析が settings/words に新しい順番を書けば、そちらを使う
let POPULAR = `了解/了解です！@salute OK/OK！@ok ありがとう/ありがとう！@bow おつかれ/おつかれさま！@tea よろしく/よろしくお願いします@please いいね/いいね！@clap ごめん/ごめんね@sorry おはよう/おはよう@sun おやすみ/おやすみ@night 好き/好き@love お願い/お願い！@please ははは/ははは@laugh がんばれ/頑張って！@fight 悲しい/悲しい…@cry 承知/承知しました@salute こんにちは/こんにちは@bye うれしい/うれしい！@yay びっくり/びっくり！@shock すごい/すごい！@clap おめでとう/おめでとう！@cake はい/はい！@yes 待って/ちょっと待って@wait 今行く/今から行くね@run 帰ります/もうすぐ帰ります@home 着いた/着いたよ@flag いま何/いま何してる？@what お大事に/お大事にね@flower ゆっくり/ゆっくり休んでね@night なるほど/なるほど@light だいじょうぶ/大丈夫だよ@ok えへ/ちょっと照れる@shy うーん/うーん…@think まじ？/まじで？@shock 助かる/助かります！@bow 確認中/確認します@pc たのしみ/楽しみ！@music いただきます/いただきます@meal おかえり/おかえり@welcome ただいま/ただいま@home またね/またね@bye 行ってきます/行ってきます@trip わかった/わかった！@yes それな/それな@point 無理/ちょっと無理かも@no だるい/だるい…@lie 眠い/眠い…@sleepy おなかすいた/おなかすいた@meal ありがと/いつもありがとう@love すみません/すみません！@dogeza 感謝/感謝です@bow 笑/笑った@laugh 最高/最高！@yay むっ/むっ…@angry お風呂/お風呂入ってくる@bath 電話/電話していい？@phone 遅れる/少し遅れます@wait 見てる/見てるよ@peek いいよ/いいよ！@ok どうぞ/どうぞどうぞ@gift ひと休み/ひと休み@tea 寒い/寒すぎる@cold 乾杯/乾杯！@beer お先/お先に失礼します@bye さすが/さすがです！@clap 応援/応援してるよ@cheer`.split(' ').map(x => { const [t, p] = x.split('@'), [s, l] = t.split('/'); return { s, l, p }; });
const setPopular = a => { const ok = (Array.isArray(a) ? a : []).filter(x => x && typeof x.s === 'string' && typeof x.l === 'string' && POSES[x.p]); if (ok.length >= 30) POPULAR = ok; };
const pickOne = a => a[Math.floor(Math.random() * a.length)], shuffle = a => a.map(x => [Math.random(), x]).sort((p, r) => p[0] - r[0]).map(x => x[1]);
const long = kind => KIND[kind].max > 4;
let libSrc; async function lib() { return libSrc ??= window.SRC?.lib ?? await (await fetch('lib.js')).text(); }
function item(pose, kind, word, color) { const p = POSES[pose] || POSES.ok; return { pose: POSES[pose] ? pose : 'ok', word: word ?? pickOne(p[long(kind) ? 2 : 1].split('/')), color: color || TEXTC[p[3]], move: p[4], code: `return POSE.${POSES[pose] ? pose : 'ok'}(t);` }; }
// 同じ意味の別の言い方と、合うポーズ。「先頭の言葉|長い言い方|短い言い方|ポーズ」
const VARY = {}; for (const l of `了解|了解です！,りょうかい！,了解っ！,はい、了解です|了解,りょ,りょーかい|salute,yes,ok
OK|OK！,オッケー！,OKだよ！,おっけーです|OK,おけ,おっけー|ok,yes,salute
ありがとう|ありがとう！,ありがと〜！,ありがとうね,ありがとうございます|ありがとう,ありがと,サンキュー|bow,love,flower
おつかれ|おつかれさま！,今日もおつかれ！,おつかれ〜！,お疲れさまでした|おつかれ,お疲れ,おつ！|tea,beer,clap
よろしく|よろしくお願いします,よろしくね！,よろしく〜！,どうぞよろしく|よろしく,よろ！|please,bow,salute
いいね|いいね！,すごくいい！,それいいね！,いい感じ！|いいね,いいじゃん,ナイス|clap,point,ok
ごめん|ごめんね,ごめん〜！,ほんとにごめん,ごめんなさい|ごめん,ごめんね,すまん|sorry,dogeza
おはよう|おはよう,おはよ〜！,おはようございます,朝だよ〜|おはよう,おはよ,朝だよ|sun,bye,yay
おやすみ|おやすみ,おやすみ〜,おやすみなさい,いい夢みてね|おやすみ,ねるね,すやぁ|night,sleepy
好き|好き,だいすき！,好きだなぁ,すきすき！|好き,だいすき,すき|love,shy
お願い|お願い！,お願いします！,たのむ〜！,おねが〜い！|お願い,たのむ,頼んだ|please,bow
ははは|ははは,笑っちゃう,おもしろすぎ！,おなかいたい笑|ははは,ウケる,笑|laugh
がんばれ|頑張って！,ファイト！,がんばれ〜！,いけるいける！|がんばれ,ファイト,いける|fight,cheer
悲しい|悲しい…,しょんぼり…,かなしいよ〜,泣いちゃう|悲しい,ぐすん,泣いた|cry
承知|承知しました,承知です！,かしこまりました,うけたまわりました|承知,承知です|salute,bow
こんにちは|こんにちは,こんにちは〜！,やっほー！,どうもどうも|こんにちは,やっほー,どうも|bye,yes
うれしい|うれしい！,うれしすぎる！,やったー！,わーい！|うれしい,わーい,やった|yay,music,love
びっくり|びっくり！,えぇっ！？,びっくりした〜,うそでしょ！？|びっくり,えっ！,うそ！|shock
すごい|すごい！,すごすぎる！,天才では？,やるね〜！|すごい,天才,やるね|clap,yay
おめでとう|おめでとう！,おめでと〜！,おめでとうございます,お祝いだ！|おめでとう,おめ！,祝|cake,gift,yay
はい|はい！,は〜い！,はいっ！,はい、喜んで！|はい,はーい,はいっ|yes,salute
待って|ちょっと待って,ちょい待ち！,待って待って！,少し待っててね|待って,まって,少々|wait,shock
今行く|今から行くね,いま向かってる！,すぐ行く！,今出たよ！|今行く,すぐ行く,出たよ|run,trip
帰ります|もうすぐ帰ります,今から帰るね,帰るよ〜！,帰り道です|帰ります,帰るね|home,run
着いた|着いたよ,とうちゃく！,着きました！,もう着いてるよ|着いた,到着|flag,yes
いま何|いま何してる？,ひましてる？,今いい？,どこにいる？|いま何,ひま？,どこ？|what,peek,phone
お大事に|お大事にね,お大事に…,無理しないでね,ゆっくり治してね|お大事に,無理せず|flower,tea
ゆっくり|ゆっくり休んでね,ちゃんと寝てね,のんびりしてね,休もう休もう|ゆっくり,休んで|night,tea,bath
なるほど|なるほど,なるほどね！,そういうことか,たしかに！|なるほど,たしかに|light,point
だいじょうぶ|大丈夫だよ,だいじょうぶ！,大丈夫です,平気平気！|大丈夫,平気|ok,yes
えへ|ちょっと照れる,てれるなぁ,えへへ…,ほめすぎだよ|えへ,てれる|shy
うーん|うーん…,どうしよう…,悩むなぁ…,考えさせて|うーん,悩む|think
まじ？|まじで？,ほんとに？,え、まじ？,本当ですか？|まじ？,ほんと？|shock,what
助かる|助かります！,助かる〜！,助かったよ！,神対応！|助かる,神！|bow,clap,yay
確認中|確認します,確認中です,見てみますね,調べてみるね|確認中,確認|pc,think
たのしみ|楽しみ！,楽しみだな〜,わくわく！,待ちきれない！|たのしみ,わくわく|music,yay
いただきます|いただきます,ごはんだ〜！,おいしそう！,もぐもぐ中|いただき！,もぐもぐ|meal
おかえり|おかえり,おかえり〜！,おかえりなさい,待ってたよ！|おかえり|welcome,tea
ただいま|ただいま,ただいま〜！,帰ったよ！,家に着いたよ|ただいま,帰宅|home,flag
またね|またね,またね〜！,またあした！,またあそぼ！|またね,ばいばい,また！|bye
行ってきます|行ってきます,いってきま〜す,出かけてくるね,しゅっぱつ！|出発,行くね|trip,run
わかった|わかった！,わかったよ！,わかりました,うん、わかった|わかった,うん！|yes,light,ok
それな|それな,ほんとそれ！,わかる〜！,それそれ！|それな,わかる|point,clap
無理|ちょっと無理かも,むりです…,今日はむり〜,きびしいかも|無理,むり…|no,dogeza
だるい|だるい…,なにもしたくない,動けません…,だる〜ん|だるい,だる…|lie,sleepy
眠い|眠い…,ねむすぎる…,まぶたが重い…,もう寝そう…|眠い,うとうと|sleepy,night
おなかすいた|おなかすいた,はらぺこです…,何か食べたい,ごはんまだ？|はらぺこ,空腹|meal,please
ありがと|いつもありがとう,ほんとに感謝！,感謝してるよ,ありがとう大好き|感謝！,ありがとね|love,flower,gift
すみません|すみません！,すみません…,申し訳ないです,失礼しました|すみません,失礼|dogeza,sorry
感謝|感謝です,感謝いたします,感謝しかない！,圧倒的感謝！|感謝,感謝です|bow,gift
笑|笑った,爆笑,わらった〜,笑いとまらん|笑,爆笑,草|laugh
最高|最高！,最高すぎる！,さいこ〜！,今日も最高！|最高,神回|yay,cheer,music
むっ|むっ…,ぷんぷん！,むぅ…,ちょっと怒ってる|むっ,ぷんぷん|angry
お風呂|お風呂入ってくる,ふろタイム,お風呂いってきます,ほかほか〜|お風呂,ほかほか|bath
電話|電話していい？,電話するね,あとで電話する,電話ちょうだい|電話,もしもし|phone
遅れる|少し遅れます,ちょっと遅れる！,遅れそう…,急いでます！|遅れる,いそげ|wait,run
見てる|見てるよ,じーっ…,ちらっ,返事まってる|見てる,じーっ,ちらっ|peek
いいよ|いいよ！,いいよ〜！,もちろん！,ぜんぜんOK！|いいよ,もちろん|ok,yes
どうぞ|どうぞどうぞ,はい、どうぞ！,これあげる,よかったら|どうぞ,あげる|gift,flower
ひと休み|ひと休み,ちょっと休憩,お茶にしよ,まったり中|ひと休み,休憩|tea,bath,floatie
寒い|寒すぎる,さむ〜い！,こごえる…,ぶるぶる…|寒い,ぶるぶる|cold
乾杯|乾杯！,かんぱ〜い！,飲もう飲もう！,おつかれ乾杯！|乾杯,飲も！|beer
お先|お先に失礼します,お先に〜！,先に帰るね,お先です|お先,お先に|bye,home
さすが|さすがです！,さすが〜！,やっぱりすごい,お見事！|さすが,お見事|clap,cheer
応援|応援してるよ,応援してます！,味方だよ！,きみならできる|応援,味方だよ|cheer,fight`.split('\n')) { const [k, a, b, p] = l.split('|'); VARY[k] = { l: a.split(','), s: b.split(','), p: p.split(',') }; }
for (const [k, v] of Object.entries(MOREP)) if (VARY[k]) VARY[k].p.push(...v.split(' '));
// 重みつきの並べ替え。重いものほど前に来やすいが、毎回ちがう順になる
const lot = (a, w) => a.map((x, i) => [Math.pow(Math.random(), 1 / Math.max(.02, w(x, i))), x]).sort((p, q) => q[0] - p[0]).map(x => x[1]);
const bareW = w => String(w || '').replace(/[！!。…、〜ー？?]+$/, '');
const sameKind = (s, sp) => (s.bs || s.sp) === sp || (SPECIES[sp] && String(s.character || '').includes(SPECIES[sp][0]));
const usedWords = (past, sp, id) => { const u = {}; (id ? past.filter(s => s.sp === id).slice(0, 12) : past.filter(s => sameKind(s, sp)).slice(0, 4)).forEach((s, i) => { for (const x of s.items || []) { const b = bareW(x.word); u[b] = (u[b] || 0) + 1 / (i + 1); } }); return u; };
// 指定のないところを、同じキャラの過去の作品と重ならないように決める。keepは指定された項目
const PLAIN = ['d', 'd', 'd', 'friend', 'thanks', 'cheer', 'keigo', 'lazy', 'care', 'sorry'];
const rnd01 = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// 1セットの作り分け。同じ言葉から作っても、体形・耳・顔・服・背景・文字・色の組み合わせが毎回変わる
const SCHEMES = [['#c9523a', '#fff3dc', ['#f9dfc0', '#f3c7a6', '#fbeecb'], '#a63b28'], ['#4f7fa8', '#fffdf6', ['#d9e8f3', '#bcd6e8', '#f4ead2'], '#2f5f86'], ['#6f9468', '#fdf6e0', ['#dfead0', '#c6dab4', '#f6ecc4'], '#3f6a3a'], ['#e0a53a', '#fffaf0', ['#fbecbd', '#f7dc92', '#f3e6d3'], '#8f5c14'], ['#8d74ad', '#fff8ec', ['#e6dcf0', '#d3c3e6', '#f7e6d8'], '#5f4688'], ['#d98098', '#fffaf4', ['#fbdfe4', '#f6c9d2', '#fdf0dc'], '#a83e5a'], ['#3f8f8a', '#fff6e2', ['#cfe8e2', '#aed8d2', '#fbe9c8'], '#23645f'], ['#39465e', '#f4d06a', ['#d8dde8', '#f6e3a8', '#c3cbdb'], '#2f3f63'], ['#8a5f45', '#fbe6c4', ['#ecdac4', '#dcc1a2', '#f7edd9'], '#6a412a'], ['#e07b4a', '#e8f1ea', ['#fcdcc6', '#cfe5da', '#f9ecc9'], '#b1481c'], ['#55606a', '#ffffff', ['#e4e6e8', '#ced3d8', '#f1ece2'], '#3b444d'], ['#b5405a', '#dcebf5', ['#f7d3d6', '#d5e6f2', '#fbf0dd'], '#8f2540'], ['#5b8fc9', '#ffe08a', ['#d6e6f8', '#fdeeb5', '#bfd8f2'], '#2b5c96'], ['#7f8f3a', '#fff0d6', ['#e9edc4', '#d6dda0', '#fae3cb'], '#56631f']];
const WEARS = { tee: 'Tシャツ', stripe: 'しましまの服', polka: '水玉の服', check: 'チェックの服', overall: 'オーバーオール', hoodie: 'パーカー', sailor: 'セーラー服', kimono: '着物', apron: 'エプロン', vest: 'ベスト', heart: 'ハートの服', star: '星の服', rain: 'レインコート', knit: '編みこみのセーター', suit: 'スーツ', happi: 'はっぴ' };
const BGS = { disc: '丸', ringed: '二重の丸', blob: 'ゆがんだ形', card: 'カード', stripes: 'ななめしま', dots: '水玉', sun: '日ざし', cloud: '雲', bubble: 'ふきだし', brushy: '筆あと', scatter: 'きらきら', petal: '花びら' };
const TXS = { '': '白ふち', white: '白ぬき文字', label: 'ラベル文字', mark: 'マーカー', shade: '影つき文字', two: '2色の文字', pop: 'はずむ文字', edge: '色ふち文字' };
// 1個ごとの向きと寄り。並べたときに同じ正面顔が続かないようにする
const TOP = { tea: .7, phone: .6, wait: .8, flag: .7, flower: .8, point: .9, beer: .8, trip: .6, run: 1, bye: .7, think: .7, beans: .7, light: 0 }, NEARP = ['what', 'shock', 'laugh', 'cry', 'angry', 'shy', 'sleepy', 'yes', 'no', 'ok', 'please', 'sorry', 'love', 'clap', 'wink', 'hug', 'salute', 'music'], FIX = ['jump', 'roll', 'flip', 'back', 'sidepeek', 'hi', 'stretch', 'melt', 'wink', 'mega', 'lie', 'dogeza', 'home'];
function cams(items, photo) { let since = 9, side = Math.random() < .5 ? 1 : -1; const near = Math.max(1, Math.round(items.length * .16)); let left = near; items.forEach((x, i) => { since++; if (photo) return; const p = x.pose; if (left > 0 && since > 3 && NEARP.includes(p) && (i > 0 || Math.random() < .3) && Math.random() < .55) { since = 0; left--; x.cm = { z: 1, u: Math.round(side * 5) / 10 }; side = -side; return; } if (FIX.includes(p)) return; if (TOP[p] !== undefined) { x.cm = { u: TOP[p], k: p === 'light' ? -1 : 0 }; return; } if (i % 3 === 2 && Math.random() < .8) return; x.cm = { u: Math.round(side * (5 + 5 * Math.random())) / 10, k: Math.random() < .25 ? -.7 : Math.random() < .2 ? .6 : 0 }; side = -side; }); return items; }
// 色の近さ(0〜441)と明るさ
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), apart = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }, lum = h => { const [r, g, b] = rgb(h); return .3 * r + .59 * g + .11 * b; };
// 体の色に、服・背景・小物が沈む組み合わせを減点する
function murky(c, S0) { const col = S0?.c?.[(c.v | 0) % S0.c.length]; if (!/^#[0-9a-f]{6}$/i.test(col || '')) return 0; const g = c.g; let p = 0; if (g.wear) { const d = apart(g.w[0], col); if (d < 95) p += 9 * (1 - d / 95) + 4; } if (g.bg && g.bg !== 'scatter') { const d = Math.min(...g.bc.map(x => apart(x, col))); if (d < 60) p += 8 * (1 - d / 60) + 3; } if (lum(col) < 100 && ['glasses', 'shades'].includes(c.acc)) p += 12; if (c.acc && !['glasses', 'shades', 'crown', 'bib', 'leaf', 'straw'].includes(c.acc) && apart(g.a, col) < 80) p += 5; return p; }
// 絵文字は小さいので、背景と文字の飾りをひかえめにする
function genes(sp, { color = false, base = sp, photo = false } = {}) { const S1 = (typeof SPEC !== 'undefined' && SPEC[base]) || {}, cat = SPECIES[base]?.[3] || '', fur = 'dckmg'.includes(cat || '-'), R = Math.random, w = (p, a) => R() < p ? pickOne(a) : '', r2 = (a, b) => Math.round((a + (b - a) * R()) * 100) / 100, [w1, w2, bc, tc] = pickOne(SCHEMES), sw = R() < .3, plainB = !S1.b || ['round', 'pear', 'boxy', 'mochi'].includes(S1.b);
  return { b: !photo && plainB && fur && R() < .7 ? pickOne(['round', 'pear', 'boxy', 'mochi', 'egg']) : '', e: !photo && ['bear', 'small', 'mouse', 'cat', 'fox', 'rabbit', 'lop', 'koala', 'red', 'leaf', 'side', 'owl', 'tuft'].includes(S1.e) ? [r2(.84, 1.2), r2(.7, 1.3)] : null, fold: R() < .3 ? 1 : 0, f: [r2(.82, 1.26), Math.round(-4 + 9 * R())], eye: w(.72, ['big', 'ring', 'lash', 'arc', 'lid', 'seed']), brow: R() < .3 ? 1 + Math.floor(R() * 2) : 0, wear: photo || ['star', 'cloud', 'drop', 'heart'].includes(S1.b) || ['turtle', 'shell', 'quill'].includes(S1.e) || ['nori', 'panel', 'yolk', 'daruma'].includes([].concat(S1.k)[0]) ? '' : w(fur || 'bs'.includes(cat || '-') ? .68 : .4, Object.keys(WEARS)), w: sw ? [w2 === '#ffffff' ? '#f1ece2' : w2, w1] : [w1, w2], a: w1, k: !photo && fur && !S1.k && !color ? w(.3, ['spots', 'cow', 'back', 'tiger']) : '', c: photo ? null : color ? [Math.round(-5 + 10 * R()), r2(-.03, .04)] : [Math.round(-16 + 32 * R()), r2(-.09, .07)], pr: Math.floor(R() * 5), bg: w(.62, Object.keys(BGS)), bc, tx: w(.72, Object.keys(TXS).filter(Boolean)), tc }; }
// 2つの見た目がどれくらい似ているか。大きいほど似ている
const alike = (o, c) => (o.st === c.st) * 3 + (o.v === c.v) * .6 + (o.mood === c.mood) * 1 + (o.acc === c.acc) * 1.2 + (o.scene === c.scene) * .8 + (o.sp === c.sp) * 1 + (o.g ? (o.g.wear === c.g.wear) * 2.4 + (o.g.bg === c.g.bg) * 2 + (o.g.tx === c.g.tx) * 1.2 + (o.g.b === c.g.b) * 1 + (o.g.eye === c.g.eye) * 1.2 + (o.g.a === c.g.a) * 1.4 + (o.g.k === c.g.k) * .4 : 0);
const keyOf = c => [c.sp, c.st, c.v, c.mood, c.acc, c.g?.wear, c.g?.bg, c.g?.tx, c.g?.b, c.g?.eye, c.g?.a].join();
const lookOf = s => ({ sp: s.sp, st: s.st, v: s.cfg?.v | 0, mood: s.cfg?.mood || '', acc: s.cfg?.acc || '', scene: s.scene, g: s.cfg?.g });
function fresh(d, past = [], { base = d.sp, color = false, avoid = [], spec = null } = {}) { const S0 = d.photos || d.sp === 'photo' ? null : spec || (typeof SPEC !== 'undefined' && SPEC[base]), old = [...avoid, ...past.filter(s => sameKind(s, base)).slice(0, 40).map(lookOf)], named = /黒|白|くろ|しろ|赤|青|三毛|みけ/.test(SPECIES[base]?.[0] || ''), sts = Object.keys(STYLES).filter(k => k !== 'pixel' && !(color && ['mono', 'sumi', 'stamp', 'doodle'].includes(k))), hand = ['brush', 'crayon', 'pencil', 'marker', 'retro', 'water', 'pen', 'pastel'], keys = new Set(old.map(keyOf)), half = o => Math.random() < .45 ? '' : pickOne(Object.keys(o).filter(Boolean)); let best = null;
  for (let i = 0; i < 140; i++) { const c = { ...d, st: d.st || pickOne(Math.random() < .6 ? hand : sts), v: d.v ?? (named ? 0 : Math.floor(Math.random() * 3)), mood: d.mood ?? half(MOODS), acc: d.acc ?? half(ACCS), scene: d.scene || pickOne(PLAIN), h: d.h ?? 1 + Math.floor(Math.random() * 9998), g: d.g || { ...genes(d.sp, { base, color, photo: !!d.photos || d.sp === 'photo' }), ...d.fx } }; if (!d.acc && d.acc == null && c.acc && ['scarf', 'bow', 'tie', 'bib'].includes(c.acc) && c.g.wear) c.acc = ''; let p = Math.random() * .4, top = 0;
    old.forEach((o, j) => { const a = alike(o, c); p += a / (1 + j * .3); top = Math.max(top, a); }); p += top * 1.5 + murky(c, S0) + (keys.has(keyOf(c)) ? 60 : 0); if (!best || p < best[0]) best = [p, c]; }
  return { ...best[1], bs: base }; }
// 1つの言葉から、見た目のちがう案をn個つくる。spsは使ってよいキャラ
function ideas(d, n, past, { sps = [d.sp], base, color = false, seen = [], spec = null } = {}) { const out = [], order1 = shuffle(sps); for (let i = 0; i < n; i++) { const sp = order1[i % order1.length]; out.push(fresh({ ...d, sp }, past, { base: base || sp, color, spec, avoid: [...[...out].reverse(), ...seen] })); } return out; }
const lookName = d => [d.g?.wear && WEARS[d.g.wear], d.acc && ACCS[d.acc], d.g?.bg && '背景は' + BGS[d.g.bg], d.g && TXS[d.g.tx]].filter(Boolean).join('、');
// 言葉とポーズを必要な数だけそろえる。first: 優先して入れる言葉 [{word,pose}]
function makeItems(kind, count, scene, first = [], used = {}) {
  const lg = long(kind), out = [], words = new Set(), poses = {}, flip = {}, lim = lg ? 14 : 6;
  if (scene === 'mute') return shuffle(Object.keys(POSES)).slice(0, count).map(p => item(p, kind, ''));
  const add = (w, p) => { w = String(w || '').trim(); const bare = w.replace(/[！!。…、]+$/, ''); if (!w || words.has(bare) || [...w].length > lim || out.length >= count) return false; words.add(bare); const n = poses[p] = (poses[p] || 0) + 1; const it = item(p, kind, w); if (n % 2 === (flip[p] ??= Math.random() < .5 ? 1 : 0)) it.code = `return '<g transform="scale(-1 1)">' + POSE.${it.pose}((t + .4) % 1) + '</g>';`; out.push(it); return true; };
  const polite = { work: 14, keigo: 14, senpai: 5, mamatomo: 3 }[scene] || 0, seen = w => used[bareW(w)] || 0, old = x => 1 / (1 + 1.6 * seen(lg ? x.l : x.s));
  // 人気の言葉は、よく使われるものほど入りやすくしたうえで、言い方とポーズを毎回選び直す
  const pop = lot(POPULAR, (x, i) => (i < 12 ? 7 : i < 34 ? 2 : 1) * (i < 12 ? 1 : old(x))).map(x => { const y = VARY[x.s]; if (!y) return x; const w = lot([...new Set([lg ? x.l : x.s, ...(lg ? y.l : y.s)])].filter(q => [...q].length <= lim), q => (polite && /です|ます|ました|さい|ません|承知|かしこまり/.test(q) ? polite : 1) / (1 + 3 * seen(q)))[0]; return { s: w, l: w, ps: y.p.filter(p => POSES[p]) , p: x.p }; });
  const run = (a, max, one) => { let n = 0; for (const x of a) if (n < max && !(one && (x.ps || [x.p]).every(p => poses[p])) && add(lg ? x.l : x.s, x.ps?.length ? lot(one ? x.ps.filter(p => !poses[p]) : x.ps, p => 1 / (1 + 4 * (poses[p] || 0)))[0] : x.p)) n++; }, sc = lot(SCENES[scene]?.[2] || [], old), talk = SCENES[scene]?.[1] === 'ことば';
  for (const f of first) add(f.word, POSES[f.pose] ? f.pose : 'ok');
  if (scene === 'eng') { run(sc, count); return out; }
  // 方言などは言葉そのものが売りなので先に。ほかは人気の言葉を多めに、そのキャラや場面だけの言葉は3割まで
  if (talk) run(sc, 99); const few = count <= 24; run(sc, Math.floor(count * .3), few); run(pop, Math.ceil(count * .7), few); run(pop, 99); run(sc, 99);
  for (const k of [0, 1]) for (const p of shuffle(Object.keys(POSES))) add(POSES[p][lg ? 2 : 1].split('/')[k], p);
  return out;
}
// 売り場で最初に見える8個に、気持ちがはっきり伝わる絵を並べる
const STRONG = ['jump', 'hug', 'wink', 'flip', 'back', 'hi', 'salute', 'bow', 'ok', 'tea', 'love', 'sorry', 'laugh', 'yay', 'clap', 'cry', 'please', 'night', 'shock'];
function order(items, last = []) { const a = items.filter(x => STRONG.includes(x.pose)).map((x, i) => [i * .35 + (last.includes(x.pose) ? 4 : 0) + Math.random() * 3, x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), head = [], used = new Set(); for (const x of a) if (head.length < 8 && !used.has(x.pose)) { used.add(x.pose); head.push(x); } return [...head, ...items.filter(x => !head.includes(x))]; }
const ownName = (d, chars) => chars.find(c => c.id === d.sp)?.name;
const fontOf = (st, h) => h && FONTS[st] ? FONTS[st][Math.floor(((Math.sin(h * 3.1 + 7.7) * 9999 % 1 + 1) % 1) * FONTS[st].length)] : STYLES[st][2];
function build(d, { kind, count, chars = [], first = [], title, past = [], name = '' } = {}) { // 企画1つから、描ける状態のセットを作る
  const my = chars.find(c => c.id === d.sp), N = d.photos ? [d.name || '写真', 'Original Photo'] : my ? [my.name, my.en || 'Original Character'] : SPECIES[d.sp] || SPECIES.otter, st = STYLES[d.st] ? d.st : 'brush', Y = STYLES[st], K = KIND[kind], lg = long(kind), sc = SCENES[d.scene] ? d.scene : 'd', nm = lg ? 'スタンプ' : '絵文字';
  if (K.counts.every(n => n !== count)) count = K.counts.filter(n => n <= count).pop() || K.counts[0];
  const cut = (t, n) => { let o = ''; for (const c of String(t || '').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')) { if (width(o + c) > n) break; o += c; } return o.trim(); };
  const scn = SCENES[sc][0], md = my?.fx ? '' : { cool: 'クールな', sleepy: 'ねむそうな', fire: '熱血', kira: 'きらきら', poker: '無表情の', shy: 'てれやな', imp: 'いたずら' }[d.mood] || '';
  const fit = (...a) => a.find(x => [...x].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 1 : 2), 0) <= 40) || cut(a.at(-1), 40), av = K.anim ? '動く！' : '', had = new Set(past.map(s => s.title_ja)), len = x => [...x].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 1 : 2), 0), other = x => { if (!had.has(x)) return x; const more = [ACCS[d.acc] && d.acc ? `${av}${ACCS[d.acc]}の${N[0]}の${scn}${nm}` : '', `${av}${Y[0]}の${N[0]}の${scn}${nm}`, `${av}${md}${N[0]}の${scn}（${Y[0]}）`, `${av}${Y[0]}の${md}${N[0]}${nm}`].find(q => q && len(q) <= 40 && !had.has(q)); if (more) return more; for (let n = 2; ; n++) { const q = cut(x, 40 - String(n).length - 1) + ' ' + n; if (!had.has(q)) return q; } }, tJa = other(cut(title || d.title, 40) || (name && fit(`${name}の${md}${N[0]}${nm}`, `${name}の${N[0]}${nm}`, `${name}の${N[0]}`)) || fit(`${av}${md}${N[0]}の${scn}${nm}`, `${av}${N[0]}の${scn}${nm}`, `${av}${N[0]}の${scn}`, `${av}${N[0]}${nm}`, `${av}${N[0]}`)), own = d.aim ? shuffle((d.words || []).filter(w => [...w.word].length <= (lg ? 14 : 6))).slice(0, Math.ceil(count * .4)) : (d.words || []).slice(0, Math.floor(count * .25)), phr = my?.phr?.length ? lot(my.phr, w => 1 / (1 + past.filter(s => s.sp === d.sp && s.items?.some(x => x.word === w)).length * 3)).slice(0, count > 8 ? 3 : 1).map(word => ({ word, pose: poseFor(word, past) })) : [], items = order(makeItems(kind, count, sc, [...first, ...phr, ...own], usedWords(past, d.bs || d.sp, my?.fx ? d.sp : '')), (past.find(s => sameKind(s, d.bs || d.sp))?.items || []).slice(0, 8).map(x => x.pose)), h = d.h === 0 ? 0 : d.h || 1 + Math.floor(Math.random() * 9998), lh = my?.fx && h ? 1 + Math.floor(Math.random() * 9998) : h, rn = k => (Math.sin(lh * 3.1 + k * 7.7) * 9999 % 1 + 1) % 1, fnt = fontOf(st, h), g = d.g || { ...genes(d.sp, { base: d.bs || my?.base || d.sp, color: !!my?.spec, photo: !!d.photos }), ...d.fx }, ink = INKS[Math.floor(rn(2) * INKS.length)];
  if (my?.end && lg) { const has = new Set(items.map(x => bareW(x.word))), fixed = new Set([...first, ...phr].map(x => x.word)); items.forEach((x, i) => { if (i % 2 || fixed.has(x.word)) return; const w = speak(x.word, my.end); if (!has.has(bareW(w))) { has.add(bareW(w)); x.word = w; } }); }
  if (h) items.forEach((x, i) => { x.h = h + i; x.color = ['r', 'p', 'o'].includes(POSES[x.pose]?.[3]) ? ink[1] : ink[0]; x.lay = ['lift', 'fish', 'sun', 'rain', 'home', 'light', 'night', 'hot', 'cheer', 'jump', 'stretch', 'hi', 'sidepeek', 'roll', 'flip'].includes(x.pose) ? 0 : [0, 0, 1, 0, 2, 1][Math.floor(rn(i + 5) * 6)]; });
  items.forEach((x, i) => { x.bi = i; x.tl = [Math.round((rn(i * 3 + 40) * 9 - 4.5) * 10) / 10, Math.round((.95 + .1 * rn(i * 5 + 70)) * (g.bg && g.bg !== 'scatter' ? 1.1 : 1) * 100) / 100]; });
  cams(items, !!d.photos);
  if (d.photos) items.forEach((x, i) => x.ph = i % d.photos.length);
  return { id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), created: Date.now(), gen: 2, kind, scene: sc, sp: d.sp, bs: d.bs || d.sp, st, cfg: { sp: my?.spec ? 'custom' : SPECIES[d.sp] ? d.sp : SPECIES[my?.base] ? my.base : 'otter', st, v: (d.v | 0) % 3, mood: MOODS[d.mood] ? d.mood || '' : '', acc: ACCS[d.acc] ? d.acc || '' : '', flip: d.flip ? 1 : 0, h, g, ...(my?.spec ? { custom: my.spec } : {}) }, ...(d.aim ? { aim: d.aim } : {}), extra: my?.extra || '', ...(d.photos ? { photos: d.photos } : {}), character: N[0], style: Y[0], font: fnt,
    reason: d.reason || (d.photos ? `取り込んだ写真や絵を、${scn}で使う言葉と組み合わせました。` : `${scn}で使う言葉を中心に、${N[0]}を${Y[0]}で描きました。`), title_ja: tJa, title_en: cut(d.title_en, 40) || (d.photos ? `Original ${lg ? 'Stickers' : 'Emoji'} ${new Date().getMonth() + 1}${new Date().getDate()}` : '') || cut(`${K.anim ? 'Moving ' : ''}${Y[1]} ${N[1]} ${lg ? 'Stickers' : 'Emoji'}`, 40),
    desc_ja: cut(d.desc_ja, 160) || (d.photos ? cut(`オリジナルの${N[0]}を使った${nm}です。${scn}で使いやすい言葉をそろえました。`, 160) : '') || cut(`${Y[0]}で描いた${md}${N[0]}の${nm}です。${scn}にぴったりの言葉をそろえました。`, 160), desc_en: cut(d.desc_en, 160) || (d.photos ? 'Original stickers with handy words for everyday chat.' : '') || cut(`${N[1]} ${lg ? 'stickers' : 'emoji'} in a ${Y[1].toLowerCase()} style. Handy for everyday greetings and replies.`, 160), copyright: (globalThis.CREATOR || ''), ...(name ? { name } : {}), items };
}
async function charaCode(s, it) { if (s.gen !== 2) return s.chara; let cfg = s.cfg; if (s.photos?.length) { const p = s.photos[(it?.ph | 0) % s.photos.length]; cfg = { ...cfg, h: cfg.h || 0, photo: { src: await photoSrc(p), w: p.w, h: p.h } }; } return `const CFG=${JSON.stringify(cfg)};\n${s.extra ? `function EXTRA(K){${s.extra}\n}\n` : ''}${await lib()}`; }

// ---- 人気の題名を数える ----
function analyse(text) { const t = String(text || '').split('\n').map(x => x.trim()).filter(x => x && !/^【.*の人気.*】$/.test(x)), hit = r => t.filter(x => r.test(x)).length;
  return { n: t.length, anim: hit(/動く|動き|うごく|飛び出す|おどる|animat|moving|moves/i), sp: Object.fromEntries(Object.entries(SPECIES).map(([k, v]) => [k, hit(v[2])])), season: hit(/クリスマス|christmas|x'mas|正月|年賀|new year|年始|あけおめ|未年/i), keigo: hit(/敬語|大人|丁寧/), simple: hit(/シンプル|使いやすい|simple/i) }; }
// 自動分析が届いていない日のための仮の9案。混み具合・過去作・好みで点をつけて選ぶ
function localNine({ rank, past = '', sets = [], taste = {}, days = [], trend = null }) {
  const A = analyse(rank), sold = {}, seen = new Set(days.slice(0, 5).flatMap(d => (d.designs || []).map(x => x.sp))), m = new Date().getMonth() + 1; for (const s of sets) sold[s.sp] = (sold[s.sp] || 0) + (+s.sold || 0) - (s.status === '却下' ? 3 : 0);
  const sc = Object.keys(SPECIES).map(k => { const n = A.sp[k]; const t = trend?.sp[k], w = !t || ['bear', 'shark', 'boar', 'bee', 'croc'].includes(k) ? 0 : Math.max(-1.5, Math.min(3, Math.log2(t.r) * 3)) + Math.max(-.5, Math.min(1.2, Math.log10(t.v + 1) - 2)); return [k, w + Math.random() * (trend ? 1.8 : 3) + (n === 1 || n === 2 ? 1.2 : n > 3 ? -2 : 0) - (past.includes(SPECIES[k][0]) ? 2.5 : 0) - (seen.has(k) ? 3 : 0) + Math.max(-4, Math.min(4, sold[k] || 0)) + Math.min(2, (taste['sp_' + k] || 0) * .5), n]; }).sort((a, b) => b[1] - a[1]);
  const cats = {}, chosen = []; for (const x of sc) { const c = SPECIES[x[0]][3]; if ((cats[c] || 0) < 2 && chosen.length < 9) { cats[c] = (cats[c] || 0) + 1; chosen.push(x); } }
  const seas = { 11: 'winter', 12: 'feb', 1: 'feb', 2: 'spring', 3: 'spring', 4: 'd', 5: 'summer', 6: 'summer', 7: 'summer', 8: 'weather', 9: 'winter', 10: 'winter' }[m], scs = [...new Set([...(trend?.scenes || []), seas, ...shuffle(Object.keys(SCENES).filter(k => !['mute', 'winter', 'feb', 'spring', 'summer', 'd'].includes(k)))])], sts = shuffle(Object.keys(STYLES)).sort((a, b) => (taste['st_' + b] || 0) - (taste['st_' + a] || 0));
  return chosen.map(([k, , n], i) => { const mood = pickOne(Object.keys(MOODS)), acc = Math.random() < .5 ? pickOne(Object.keys(ACCS)) : '', scene = scs[i], md = { cool: 'クールな', sleepy: 'ねむそうな', fire: '熱血', kira: 'きらきら', poker: '無表情の', shy: 'てれやな', imp: 'いたずら' }[mood] || ''; return { g: genes(k), sp: k, st: sts[i], v: i % 3, mood, acc, scene, title: `${md}${SPECIES[k][0]}の${SCENES[scene][0]}`, reason: trend?.sp[k] ? `Wikipediaの「${trend.sp[k].art}」は1日平均${trend.sp[k].v}回、前の4週間の${trend.sp[k].r.toFixed(1)}倍。「${SCENES[scene][0]}」に絞りました。` : !A.n ? `${SPECIES[k][0]}を「${SCENES[scene][0]}」に絞った案です。` : `題名${A.n}作のうち${SPECIES[k][0]}は${n}作。${n ? '需要があり、まだ少ない題材' : 'まだ見当たらない題材'}を、「${SCENES[scene][0]}」に絞りました。` }; });
}

// ---- 絵がないまま残った古いセットを仕上げる ----
const MATCH = [['night', /おやすみ/], ['sun', /おはよ/], ['bow', /ありがと|感謝/], ['sorry', /ごめん|すま|申し訳/], ['salute', /りょうかい|了解/], ['tea', /おつかれ/], ['wait', /まって|待って/], ['what', /どこ|なに|？/], ['run', /すいすい|行く|いそ|むかって/], ['home', /ただいま/], ['welcome', /おかえり/], ['ok', /いいね|OK/i], ['please', /おねがい|お願い/], ['clap', /たすかる|すごい/], ['yes', /だいじょうぶ|はい/], ['light', /わかった|なるほど/], ['fight', /まかせ|がんば/], ['music', /たのしみ|るん/], ['cake', /おめでとう/], ['no', /だめ|ムリ/], ['yay', /うれしい|やった/], ['sleepy', /ねむ/], ['flag', /ついた/], ['peek', /みた|見て/], ['bye', /またね|ばい/], ['meal', /いただき|ごはん/], ['floatie', /ぷかぷか/], ['fish', /魚/], ['beans', /鬼|福は/], ['choc', /チョコ/], ['bath', /ぬくぬく|ふろ|風呂/], ['lie', /ゼロ|だる/], ['shy', /ほめて|手つな/], ['dogeza', /おくれ|遅れ/], ['laugh', /ごちそう/], ['trip', /ゆらゆら/], ['cold', /さむ|寒/], ['hot', /あつ|暑/], ['love', /好き|すき/], ['cry', /泣|かなし/], ['lift', /コツコツ/]];
function finish(s) { const sp = Object.keys(SPECIES).find(k => SPECIES[k][2].test(s.character + s.title_ja + s.title_en)) || 'otter', st = Object.keys(STYLES).find(k => s.style.includes(STYLES[k][0])) || 'brush', used = {}, got = s.items.map(it => { const p = MATCH.find(([k, r]) => r.test(it.word) && !used[k])?.[0]; if (p) used[p] = 1; return p; });
  Object.assign(s, { gen: 2, sp, st, cfg: { sp, st, v: 0, mood: '', acc: '', flip: 0 }, extra: '', style: STYLES[st][0], font: STYLES[st][2] });
  s.items = s.items.map((it, i) => { let p = got[i]; if (!p) { p = ['gift', 'pass', 'flower', 'love', 'sakura', 'point', ...Object.keys(POSES)].find(k => !used[k]) || 'ok'; used[p] = 1; } return item(p, s.kind, it.word, it.color); }); return s; }

// 文字だけから近いものを選ぶ(Claudeを使わない)
function parseWish(t) { const hit = (o, f) => Object.keys(o).filter(k => k && f(o[k], k)); t = String(t); const sp = hit(SPECIES, v => v[2].test(t)).sort((a, b) => SPECIES[b][0].length - SPECIES[a][0].length)[0], st = hit(STYLES, v => t.includes(v[0]))[0] || [['brush', /筆|和風|渋/], ['water', /水彩|淡い|やさし/], ['pixel', /ドット|ゲーム風/], ['doodle', /ラフ|落書き|らくがき|ゆる/], ['wood', /版画|浮世絵/], ['crayon', /クレヨン|絵本/], ['mono', /白黒|モノクロ|漫画|まんが/], ['pop', /アメコミ|ポップ|派手/], ['pastel', /パステル/], ['flat', /シンプル/], ['pencil', /鉛筆|えんぴつ/]].find(([, r]) => r.test(t))?.[0];
  const scene = [['work', /上司|取引先|仕事|ビジネス/], ['senpai', /先輩|バイト/], ['kohai', /後輩|部下/], ['keigo', /敬語/], ['mama', /母|お母さん|ママから/], ['papa', /父|お父さん|パパ/], ['couple', /恋人|彼氏|彼女|カップル/], ['oshi', /推し/], ['exam', /受験|勉強|合格/], ['school', /学校|部活/], ['gym', /筋トレ|ダイエット|ジム/], ['game', /ゲーム/], ['drink', /飲み会|居酒屋/], ['travel', /旅行/], ['kansai', /関西|大阪/], ['hokkaido', /北海道/], ['samurai', /武士|侍|サムライ/], ['ojou', /お嬢/], ['eng', /英語/], ['feb', /節分|バレンタイン/], ['spring', /卒業|入学|春/], ['summer', /夏/], ['winter', /冬|年末|正月|クリスマス/], ['party', /誕生日|お祝い/], ['lazy', /だる|やる気/], ['care', /体調|お大事/], ['cheer', /応援|はげま/], ['friend', /友だち|友達|親友/], ['baby', /子育て|赤ちゃん/], ['money', /節約|お金/], ['thanks', /感謝/], ['sorry', /謝|断/]].find(([, r]) => r.test(t))?.[0], mood = [['cool', /クール|ジト目|冷/], ['sleepy', /眠|ねむ/], ['fire', /熱血|やる気/], ['poker', /無表情|真顔|シュール/], ['shy', /照れ|恥/], ['imp', /いたずら|生意気/]].find(([, r]) => r.test(t))?.[0] || '', acc = hit(ACCS, v => t.includes(v))[0] || [['glasses', /めがね|メガネ|眼鏡/], ['shades', /グラサン/], ['phones', /ヘッドフォン/], ['tie', /スーツ|会社員|サラリーマン/], ['cap', /帽子/]].find(([, r]) => r.test(t))?.[0] || '';
  return { sp, st, scene, mood, acc }; }
// 同じ言葉でも、前と違うポーズになるように選ぶ
function poseFor(word, past = []) { const b = bareW(word), ps = new Set(MATCH.filter(([, r]) => r.test(word)).map(x => x[0])); for (const [k, v] of Object.entries(VARY)) if (k === b || [...v.l, ...v.s].some(x => bareW(x) === b)) v.p.forEach(p => ps.add(p)); for (const [k, v] of Object.entries(POSES)) if ((v[1] + '/' + v[2]).split('/').some(x => bareW(x) === b)) ps.add(k); const all = ps.size > 1 ? [...ps] : [...ps, 'ok', 'point', 'yay', 'salute', 'shy', 'music', 'light', 'love', 'clap', 'peek', 'flag', 'tea'], n = {}; for (const s of past.slice(0, 12)) for (const x of s.items || []) if (bareW(x.word) === b) n[x.pose] = (n[x.pose] || 0) + 1; return lot([...new Set(all)].filter(p => POSES[p]), p => (ps.has(p) ? 3 : 1) / (1 + 6 * (n[p] || 0)))[0]; }

// ---- 作品をそのまま送る・受け取る ----
// 絵は命令(コード)ではなく「どのポーズ、どの言葉、どの色」という設計だけで送る。受け取った側は中身を1つずつ確かめてから、自分のアプリの部品で組み直す
const FLIP = c => /^return '<g transform="scale\(-1 1\)">'/.test(c || ''), flipOf = p => `return '<g transform="scale(-1 1)">' + POSE.${p}((t + .4) % 1) + '</g>';`;
function packSet(s, photos) { if (s.gen !== 2 || s.extra || !s.items?.length || s.items.some(x => !POSES[x.pose] || ![`return POSE.${x.pose}(t);`, flipOf(x.pose)].includes(x.code))) throw new Error('この作品は前の版の形式なので、送れません。新しく作った作品を送ってください。'); const { sp, bs, kind, scene, st, cfg, font, character, style, title_ja, title_en, desc_ja, desc_en, copyright } = s; return JSON.stringify({ v: 1, sp, bs, kind, scene, st, cfg, font, character, style, title_ja, title_en, desc_ja, desc_en, copyright, items: s.items.map(x => ({ p: x.pose, w: x.word, c: x.color, m: x.move, f: FLIP(x.code) ? 1 : 0, h: x.h, l: x.lay, ph: x.ph, bi: x.bi, tl: x.tl, cm: x.cm })), ...(photos ? { photos } : {}) }); }
function unpackSet(j) { let o; try { o = JSON.parse(j); } catch { o = null; } const bad = () => { throw new Error('この作品は読み取れませんでした。'); }, txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').slice(0, n), num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : undefined, own = (t, k) => typeof k === 'string' && Object.hasOwn(t, k), hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v : undefined;
  // 見た目の設定は、英数字の短い名前・色・数だけを通す
  const safe = (v, d = 0) => typeof v === 'number' ? num(v, -10000, 10000) : typeof v === 'boolean' ? v : typeof v === 'string' ? (/^#?\w{0,16}$/.test(v) ? v : undefined) : v && d < 4 ? Array.isArray(v) ? v.slice(0, 10).map(x => safe(x, d + 1)) : Object.fromEntries(Object.entries(v).filter(([k]) => /^[a-z]\w{0,8}$/i.test(k)).slice(0, 40).map(([k, x]) => [k, safe(x, d + 1)]).filter(([, x]) => x !== undefined)) : undefined;
  if (o?.v !== 1 || typeof o.cfg !== 'object' || !own(KIND, o.kind) || !own(STYLES, o.st) || !Array.isArray(o.items) || !KIND[o.kind].counts.includes(o.items.length) || !o.cfg) bad(); const photos = Array.isArray(o.photos) ? o.photos.slice(0, 8).map(p => /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(p?.data) && num(p.w, 1, 2000) && num(p.h, 1, 2000) ? { data: p.data, w: num(p.w, 1, 2000), h: num(p.h, 1, 2000) } : bad()) : null, c = safe(o.cfg), fonts = new Set([...Object.values(FONTS).flat(), ...Object.values(STYLES).map(x => x[2])]);
  const cfg = { ...c, st: o.st, sp: c.custom ? 'custom' : own(SPECIES, c.sp) ? c.sp : 'otter' }; delete cfg.photo; if (c.custom && !(Array.isArray(c.custom.c) && c.custom.c.length && c.custom.c.every(hex))) bad();
  const items = o.items.map(x => { if (!own(POSES, x?.p)) bad(); const lg = 14, it = item(x.p, o.kind, [...txt(x.w, 40)].slice(0, lg).join(''), hex(x.c)); it.move = ['wave', 'hop', 'droop', 'shake', 'none'].includes(x.m) ? x.m : it.move; if (x.f) it.code = flipOf(x.p); for (const [a, b, lo, hi] of [['h', 'h', 0, 99999], ['lay', 'l', 0, 2], ['ph', 'ph', 0, 7], ['bi', 'bi', 0, 60]]) { const v = num(x[b], lo, hi); if (v !== undefined) it[a] = Math.floor(v); } if (Array.isArray(x.tl)) it.tl = [num(x.tl[0], -15, 15) ?? 0, num(x.tl[1], .7, 1.4) ?? 1]; if (x.cm && typeof x.cm === 'object') it.cm = { u: num(x.cm.u, -1, 1) ?? 0, k: num(x.cm.k, -1, 1) ?? 0, z: x.cm.z ? 1 : 0 }; return it; });
  return { id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), created: Date.now(), gen: 2, kind: o.kind, scene: own(SCENES, o.scene) ? o.scene : 'd', sp: photos ? 'photo' : own(SPECIES, o.sp) ? o.sp : own(SPECIES, o.bs) ? o.bs : 'otter', bs: own(SPECIES, o.bs) ? o.bs : 'otter', st: o.st, cfg, extra: '', ...(photos ? { photos } : {}), character: txt(o.character, 40), style: STYLES[o.st][0], font: fonts.has(o.font) ? o.font : STYLES[o.st][2], title_ja: txt(o.title_ja, 40), title_en: txt(o.title_en, 40), desc_ja: txt(o.desc_ja, 160), desc_en: txt(o.desc_en, 160), copyright: txt(o.copyright, 50), items }; }
// 名前入りの言葉。「たろう」→「たろう、おつかれ！」
const NAMEW = '{n}です！@hi|{n}、おつかれ！@tea|{n}だよ@wink|{n}、了解です！@salute|{n}より愛をこめて@love|{n}がんばります！@fight|{n}、ありがとう！@bow|{n}、寝ます…@night|{n}、起きました！@sun|{n}は見た！@sidepeek|{n}うれしい！@jump|{n}、反省中…@back|{n}におまかせ！@wink|{n}、向かってます！@run|{n}、着いたよ！@flag|{n}、ごめんね@sorry|{n}、休憩中@stretch|{n}、ショック…@flip|{n}からのお知らせ@mega|{n}大好き！@hug|さすが{n}！@clap|{n}、帰るね@bye|{n}も行く！@yes|{n}ねむい…@sleepy|{n}、おなかすいた@meal|{n}しあわせ〜@melt'.split('|').map(x => x.split('@')), NAMES = '{n}！@hi|{n}OK@ok|{n}より@bow|{n}だよ@wink|{n}中@study|{n}…@back|好き{n}@love|さす{n}@clap|{n}？@what|{n}寝る@night'.split('|').map(x => x.split('@'));
const nameWords = (n, kind, count) => { n = [...String(n || '').trim()].slice(0, 6).join(''); if (!n) return []; const lim = long(kind) ? 14 : 6; return shuffle(long(kind) ? NAMEW : NAMES).map(([w, pose]) => ({ word: w.replace('{n}', n), pose })).filter(x => [...x.word].length <= lim).slice(0, Math.ceil(count * .6)); };
