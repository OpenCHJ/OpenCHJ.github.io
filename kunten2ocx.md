# 返り点付き漢文の OCX 変換ツール

返り点を付けた漢文を、[OCX Standard](ocx-standard.md) v0.7 の `ocx:del` / `ocx:ins`（[12章](ocx-standard.md#12-返読再読補読置き字delins)）に変換します。入力は **原文の順序** で書き、出力は **読む順（訓読順）** の本文になります。

変換はブラウザの中だけで行います。入力したテキストは、どこにも送信されません。

<div id="k2o">
<style>
#k2o textarea { width: 100%; box-sizing: border-box; font-size: 1.05rem; line-height: 1.6; padding: 0.5em; font-family: inherit; }
#k2o .k2o-out { font-family: Consolas, "Liberation Mono", Menlo, monospace; font-size: 0.85rem; background: #f3f6fa; }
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
| 送り仮名 | 漢字の後ろに仮名で書く。返り点の前でも後でもよい | `知ラ㆓`、`知㆓ラ` |
| 返って読む字の読み | 読む位置に `( )` で書く。書かなければ原文の字のまま | `不㆑猒(ズ)` |
| 補読（原文にない語） | 補う位置に `( )` で書く | `人(ヲシテ)` |
| 置き字（読まない字） | `[ ]` で囲む | `学[而]時` |
| 熟語をまとめて返す | 竪点 ㆐ でつなぐ | `所㆐以㆑然` |

`( )` と `[ ]` は全角（`（）` `［］`）でも書けます。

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
- 代用表記は、**漢字（とその送り仮名・`( )`）の直後** に書いた場合だけ返り点として扱います。一レ点は `1ﾚ` と書きます。
- 竪点のハイフンは、**漢字と漢字の間** に書いた場合だけ竪点として扱います。
- 天・地・人点には代用表記がありません。漢文用記号（入力欄の上のボタン）で書いてください。
- 対応する返り点が見つからない代用表記（「巻1」の `1` など）は、本文の文字としてそのまま残し、警告を出します。本文に、漢字の直後に半角の数字や上の英字が多く出てくる場合は、「代用表記を返り点として扱う」のチェックを外してください。

### `( )` の扱い

`( )` は、**書かれた位置より後に返って読む字** の読みとして、読む順に割り当てます。返って読む字がない（または足りない）場合は、補読（対のない `ocx:ins`）になります。

| 入力 | 解析用テキスト | 説明 |
|---|---|---|
| `不㆑可㆑知(ベカラ)(ズ)` | 知ベカラズ | 「可」を「ベカラ」、「不」を「ズ」と読む |
| `可㆑死(ベ)シ` | 死ベシ | 読みは `( )` を書いた位置に入る。「シ」は原文の送り仮名 |
| `使㆓人(ヲシテ)往㆒` | 人ヲシテ往使 | 「ヲシテ」は補読。「使」は原文の字のまま |

返って読む字を原文の字のままにして、その後ろに補読を置く場合は、原文の字を `( )` に書きます（`不㆑猒(不)(ト)`）。

### 再読文字

返り点の付いた「未・将・且・当・応・宜・須・猶・由・盍」は、再読文字として扱います。字は元の位置に残り（一度目の読み）、返る位置に二度目の読みが入ります。

```
未ダ㆑知ラ(ズ)
→ 未ダ<ocx:del henID="h1" orig="" mark="レ"/>知ラ<ocx:ins henID="h1">ズ</ocx:ins>
```

二度目の読みを `( )` で書かないと、既定の読み（未＝ズ、将・且＝ス、当・応・宜・須＝ベシ、猶・由＝ゴトシ、盍＝ザル）を入れて、警告を出します。活用形は文脈によって変わるので、`( )` で書くことを勧めます。

## 注意

- 変換結果は、必ず「解析用テキスト」と「復元した原文」を見て確かめてください。返り点の対応が取れない字（返る先のないレ点、相手のない一点・二点など）は、原文の位置のまま出力し、警告を出します。
- ルビ・割書などの記法には対応していません。変換したあとで、`ocx:r` などのタグを加えてください。
- 字をその場で仮名に読み替える書き方（移動のない `ocx:del` と `ocx:ins` の対）には対応していません。
- 竪点があったことは、出力に残りません（熟語は一つの `orig` にまとまります）。
- `mark` の語彙にない返り点（二レ点など）は、`mark` を省いて警告を出します。
- 出力は OCX の断片です。文書として検証する場合は、「`doc` で囲む」を選ぶか、`ocx:doc` と文境界（`ocx:eos`）を加えてください（[OCX Standard 付録 B.1](ocx-standard.md#b1-スキーマ)）。

プログラムは [kunten2ocx.js](assets/js/kunten2ocx.js) です。Node.js からも `require()` で使えます。

------

| [TOP](index.md) | [OpenCHJ XML](ocx.md) | [OCX Standard](ocx-standard.md) | [OCX Standard の作り方](ocx-standard-guide.md) |
