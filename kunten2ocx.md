# 返り点付き漢文の OCX 変換ツール

返り点を付けた漢文を、[OCX Standard](ocx-standard.md) v0.7 の `ocx:del` / `ocx:ins`（[12章](ocx-standard.md#12-返読再読補読置き字delins)）に変換します。入力は **原文の順序** で書き、出力は **読む順（訓読順）** の本文になります。

変換はブラウザの中だけで行います。入力したテキストは、どこにも送信されません。

<div id="k2o">
<style>
#k2o textarea { width: 100%; box-sizing: border-box; font-size: 1.05rem; line-height: 1.6; padding: 0.5em; font-family: inherit; }
#k2o .k2o-out { font-family: "OpenCHJ Kunten", Consolas, "Liberation Mono", Menlo, monospace; font-size: 0.85rem; background: #f3f6fa; }
#k2o .k2o-keys { margin: 0.4em 0; display: flex; flex-wrap: wrap; gap: 0.25em; align-items: center; }
#k2o .k2o-keys button { font-size: 1.25rem; min-width: 2.1em; padding: 0.1em 0.3em; cursor: pointer; }
#k2o .k2o-keys .k2o-word { font-size: 0.9rem; min-width: 0; padding: 0.3em 0.6em; }
#k2o .k2o-opts { margin: 0.6em 0; display: flex; flex-wrap: wrap; gap: 0.3em 1.2em; font-size: 0.95rem; }
#k2o .k2o-opts input[type="text"] { width: 9em; }
#k2o .k2o-label { font-weight: bold; margin: 1em 0 0.3em; }
#k2o .k2o-warn { color: #9a3412; font-size: 0.95rem; margin: 0.4em 0; padding-left: 1.2em; }
#k2o .k2o-warn:empty { display: none; }
#k2o .k2o-plain { white-space: pre-wrap; background: #f3f6fa; padding: 0.5em; margin: 0; font-size: 1rem; min-height: 1.6em; }
#k2o .k2o-note { font-size: 0.85rem; color: #57606a; }
</style>
<div class="k2o-label"><label for="k2o-in">入力（返り点付きの原文）</label></div>
<div class="k2o-keys" id="k2o-keys" role="group" aria-label="返り点の入力"></div>
<textarea id="k2o-in" rows="6" spellcheck="false"></textarea>
<div class="k2o-opts">
<label><input type="checkbox" id="k2o-mark" checked> 返り点を <code>mark</code> に記録する</label>
<label><input type="checkbox" id="k2o-saidoku" checked> 再読文字を自動で判定する</label>
<label><input type="checkbox" id="k2o-alt" checked> 代用表記（<code>ﾚ 1 2 j k -</code> など）を返り点として扱う</label>
<label><input type="checkbox" id="k2o-prefix" checked> 接頭辞 <code>ocx:</code> を付ける</label>
<label><input type="checkbox" id="k2o-eos"> 「。」のあとに <code>eos</code> を入れる</label>
<label><input type="checkbox" id="k2o-doc"> <code>doc</code> で囲む</label>
<label>textID <input type="text" id="k2o-textid" value="作品ID"></label>
<label>corpusName <input type="text" id="k2o-corpus" value="コーパス名"></label>
</div>
<div class="k2o-label"><label for="k2o-out">出力（OCX）</label> <button type="button" id="k2o-copy" class="k2o-word">コピー</button> <span id="k2o-copied" class="k2o-note" role="status"></span></div>
<textarea id="k2o-out" class="k2o-out" rows="8" readonly spellcheck="false"></textarea>
<ul id="k2o-warn" class="k2o-warn" aria-live="polite"></ul>
<div class="k2o-label">解析用テキスト（読む順）</div>
<pre id="k2o-text" class="k2o-plain"></pre>
<div class="k2o-label">出力から復元した原文</div>
<pre id="k2o-orig" class="k2o-plain"></pre>
<noscript><p>このツールを使うには、ブラウザの JavaScript を有効にしてください。</p></noscript>
</div>
<script src="assets/js/kunten2ocx.js"></script>
<script src="assets/js/kunten2ocx-page.js"></script>

## 入力の書き方

返り点は、Unicode の漢文用記号（㆑㆒㆓ など）で書きます。入力欄の上のボタン（レ・一・二 …、「竪」は竪点 ㆐）を押すと、その返り点の記号がカーソルの位置に入ります。

| 書くもの | 書き方 | 例 |
|---|---|---|
| 返り点 | 漢字の後ろに書く | `不㆑知㆓其人㆒` |
| 一レ点など | 二つの記号を続けて書く | `乙㆒㆑` |
| 原文にある送り仮名 | 漢字の後ろに仮名で書く。返り点の前でも後でもよい | `知ラ㆓`、`知㆓ラ` |
| 補読（原文にない送り仮名・語） | 漢字の後ろに `( )` で書く。返り点の前でも後でもよい | `習(ふ)㆑之(を)` |
| 読み替え（字を仮名で読む） | 読み替える字の直後に `{ }` で書く。書かなければ原文の字のまま | `不{ズ}㆑猒` |
| 返って読む字を入れる位置 | 返る先の字の後ろに `_` で書く。書かなければ、送り仮名・補読の後ろ | `可{ベ}㆑死_シ` |
| 置き字（読まない字） | `[ ]` で囲む | `学[而]時` |
| 熟語をまとめて返す | 竪点 ㆐ でつなぐ | `所㆐以㆑然` |

`( )`・`{ }`・`[ ]`・`_` は **半角** で書きます。全角の括弧（`（）` `｛｝` `［］`）と `＿` は、本文の文字として扱います。

### 返り点の代用表記

漢文用記号の代わりに、キーボードから入力しやすい次の文字でも返り点を書けます。漢文用記号と混ぜて書いても構いません。

| 返り点 | 代用表記 |
|---|---|
| レ | `ﾚ`（半角カタカナ） |
| 一 二 三 四 | `1` `2` `3` `4` |
| 上 中 下 | `j` `c` `g` |
| 甲 乙 丙 丁 | `k` `o` `h` `t` |
| 竪点 | `-`（半角ハイフン） |

```
不ﾚ知2其人1        （不㆑知㆓其人㆒ と同じ）
有g能為2狗盗1者j    （有㆘能為㆓狗盗㆒者㆖ と同じ）
所-以ﾚ然           （所㆐以㆑然 と同じ）
```

- 数字・英字・ハイフンは **半角** で書きます（英字は大文字でも構いません）。全角の数字・英字・ハイフンは、返り点として扱いません。
- 代用表記は、**漢字（とその送り仮名・`( )`・`{ }`）の直後** に書いた場合だけ返り点として扱います。一レ点は `1ﾚ` と書きます。
- 竪点のハイフンは、**漢字と漢字の間** に書いた場合だけ竪点として扱います。
- 天・地・人点には代用表記がありません。漢文用記号（入力欄の上のボタン）で書いてください。
- 対応する返り点が見つからない代用表記（「巻1」の `1` など）は、本文の文字としてそのまま残し、警告を出します。本文に、漢字の直後に半角の数字や上の英字が多く出てくる場合は、「代用表記を返り点として扱う」のチェックを外してください。

### `( )` と `{ }` の使い分け

- `( )` は **補読** です。原文にない送り仮名や語を、直前の漢字に付けて書きます。その漢字が返って読む字なら、補読も一緒に読む位置へ移ります。出力では、対のない `ocx:ins` になります。
- `{ }` は **読み替え** です。直前の漢字そのものを、仮名に置き換えて読みます（「不」を「ズ」と読むなど）。出力では、`ocx:del` と対になる `ocx:ins` の中身になります。

| 入力 | 解析用テキスト | 説明 |
|---|---|---|
| `習(ふ)㆑之(を)` | 之を習ふ | 「ふ」「を」は補読。「習」は原文の字のまま |
| `不{ず}㆑知(ら)` | 知らず | 「不」を「ず」と読み替える。「ら」は補読 |
| `不{ズ}㆑可{ベカラ}㆑知` | 知ベカラズ | 「可」を「ベカラ」、「不」を「ズ」と読み替える |
| `人不{ず}(して)㆑知(ら)` | 人知らずして | 読み替えた字にも補読を付けられる |
| `可{ベ}シ㆑死` | 死ベシ | 「シ」は原文にある送り仮名（`orig` は「可シ」） |
| `使㆓人(ヲシテ)往㆒` | 人ヲシテ往使 | 「ヲシテ」は補読。「使」は原文の字のまま |
| `之{の}人` | の人 | 返らない字の読み替え（その場に `ocx:del` と `ocx:ins` の対を置く） |

漢字の直後でない `( )`（行頭や句読点の後など）は、その位置の補読になります。漢字の直後でない `{ }` は、本文の文字として残し、警告を出します。

### 返って読む字を入れる位置（`_`）

漢字の直後に書いた仮名は、**その漢字の送り仮名** として扱います。返って読む字（とその送り仮名・補読）は、返る先の字の送り仮名・補読を読み終えた **後ろ** に入ります。

| 入力 | 解析用テキスト | 説明 |
|---|---|---|
| `不{ズ}㆑知ラ` | 知ラズ | 「ラ」は「知」の送り仮名。「知ラ」の後ろに「ズ」が入る |
| `可{ベ}㆑死シ` | 死シベ | 「シ」も「死」の送り仮名として扱うので、「死シ」の後ろに「ベ」が入る |

二つ目の例の「シ」は、本当は上の字「可」（ベシ）の送り仮名です。しかし、入力の形は一つ目の例と同じなので、ツールには見分けられません。このように、原文で、返って読む字の送り仮名が下の字の後ろに書かれている場合は、返って読む字を入れる位置を `_`（半角アンダースコア）で示します。

| 入力 | 解析用テキスト | 復元した原文 |
|---|---|---|
| `可{ベ}㆑死_シ` | 死ベシ | 可死シ |
| `不{ザ}㆑可{ベカラ}㆑知_ル` | 知ベカラザル | 不可知ル |

```
可{ベ}㆑死_シ
→ <ocx:del henID="h1" orig="可" mark="レ"/>死<ocx:ins henID="h1">ベ</ocx:ins>シ
```

送り仮名を「可」の側に書いて `可{ベ}シ㆑死` としても、同じ「死ベシ」になります。ただし、復元した原文は「可シ死」になり、原文の語順（可死シ）は保てません。

`_` は、返って読む字の側（`不{ザ}㆑可{ベカラ}_(ル)㆑知`）にも書けます。その字の次に返って読む字が、その位置に入ります。

### 再読文字

返り点の付いた「未・将・且・当・応・宜・須・猶・由・盍」は、再読文字として扱います。字は元の位置に残り（一度目の読み）、返る位置に二度目の読みが入ります。

```
未ダ{ズ}㆑知ラ
→ 未ダ<ocx:del henID="h1" orig="" mark="レ"/>知ラ<ocx:ins henID="h1">ズ</ocx:ins>
```

二度目の読みを `{ }` で書かないと、既定の読み（未＝ズ、将・且＝ス、当・応・宜・須＝ベシ、猶・由＝ゴトシ、盍＝ザル）を入れて、警告を出します。活用形は文脈によって変わるので、`{ }` で書くことを勧めます。一度目の読みの送り仮名が原文になければ、`未(ダ){ズ}㆑知(ラ)` のように `( )` で書きます。

## 変換例

『論語』学而篇の冒頭を、送り仮名を補読（`( )`）、「不」の読みを読み替え（`{ }`）、「而」を置き字（`[ ]`）として書いた例です。

**入力（漢文用記号）**

```
學(びて)[而]時(に)習(ふ)㆑之(を)，不{ず}㆓亦(た)說(しから)㆒乎。有(り)㆑朋自(り)㆓遠方㆒來(たる)，不{ず}㆓亦(た)樂(しから)㆒乎。人不{ずして}㆑知(ら)[而]不{ず}㆑慍，不{ず}㆓亦君子㆒(なら)乎。
```

**入力（代用表記）** — 上と同じ結果になります。

```
學(びて)[而]時(に)習(ふ)ﾚ之(を)，不{ず}2亦(た)說(しから)1乎。有(り)ﾚ朋自(り)2遠方1來(たる)，不{ず}2亦(た)樂(しから)1乎。人不{ずして}ﾚ知(ら)[而]不{ず}ﾚ慍，不{ず}2亦君子1(なら)乎。
```

**出力（OCX）**

```xml
學<ocx:ins>びて</ocx:ins><ocx:del orig="而"/>時<ocx:ins>に</ocx:ins><ocx:del henID="h1" orig="習" mark="レ"/>之<ocx:ins>を</ocx:ins><ocx:ins henID="h1">習</ocx:ins><ocx:ins>ふ</ocx:ins>，<ocx:del henID="h2" orig="不" mark="二"/>亦<ocx:ins>た</ocx:ins>說<ocx:ins>しから</ocx:ins><ocx:ins henID="h2" mark="一">ず</ocx:ins>乎。<ocx:del henID="h3" orig="有" mark="レ"/>朋<ocx:ins henID="h3">有</ocx:ins><ocx:ins>り</ocx:ins><ocx:del henID="h4" orig="自" mark="二"/>遠方<ocx:ins henID="h4" mark="一">自</ocx:ins><ocx:ins>り</ocx:ins>來<ocx:ins>たる</ocx:ins>，<ocx:del henID="h5" orig="不" mark="二"/>亦<ocx:ins>た</ocx:ins>樂<ocx:ins>しから</ocx:ins><ocx:ins henID="h5" mark="一">ず</ocx:ins>乎。人<ocx:del henID="h6" orig="不" mark="レ"/>知<ocx:ins>ら</ocx:ins><ocx:ins henID="h6">ずして</ocx:ins><ocx:del orig="而"/><ocx:del henID="h7" orig="不" mark="レ"/>慍<ocx:ins henID="h7">ず</ocx:ins>，<ocx:del henID="h8" orig="不" mark="二"/>亦君子<ocx:ins>なら</ocx:ins><ocx:ins henID="h8" mark="一">ず</ocx:ins>乎。
```

**解析用テキスト（読む順）**

```
學びて時に之を習ふ，亦た說しからず乎。朋有り遠方自り來たる，亦た樂しからず乎。人知らずして慍ず，亦君子ならず乎。
```

**出力から復元した原文**

```
學而時習之，不亦說乎。有朋自遠方來，不亦樂乎。人不知而不慍，不亦君子乎。
```

- `習(ふ)㆑之(を)`: 補読「ふ」は「習」と一緒に移り、「之を習ふ」になります。
- `不{ず}㆓亦(た)說(しから)㆒`: 「不」は「ず」と読み替えて、一点の付いた「說しから」の後ろに入ります。
- `人不{ずして}㆑知(ら)`: 読み替えの中に、続く仮名（「して」）も含めて書けます。
- `君子㆒(なら)`: 補読は、返り点の後ろに書いても構いません。

## 注意

- 変換結果は、必ず「解析用テキスト」と「復元した原文」を見て確かめてください。返り点の対応が取れない字（返る先のないレ点、相手のない一点・二点など）は、原文の位置のまま出力し、警告を出します。
- ルビ・割書などの記法には対応していません。変換したあとで、`ocx:r` などのタグを加えてください。
- 竪点があったことは、出力に残りません（熟語は一つの `orig` にまとまります）。
- `mark` の語彙にない返り点（二レ点など）は、`mark` を省いて警告を出します。
- 文境界（`ocx:eos`）は、地の文の「。」のあとにだけ入れます。`( )`・`{ }`・`[ ]` の中に書いた「。」のあとには入れません。
- 出力は OCX の断片です。文書として検証する場合は、「`doc` で囲む」を選ぶか、`ocx:doc` と文境界（`ocx:eos`）を加えてください（[OCX Standard 付録 B.1](ocx-standard.md#b1-スキーマ)）。

プログラムは [kunten2ocx.js](assets/js/kunten2ocx.js) です。Node.js からも `require()` で使えます。

------

| [TOP](index.md) | [OpenCHJ XML](ocx.md) | [OCX Standard](ocx-standard.md) | [OCX Standard の作り方](ocx-standard-guide.md) |
