# OCX Standard の作り方（XHTML のタグを少し使う場合）

最終更新日: 2026-11-28 小木曽

このページでは、**XHTML（HTML）のタグを少しだけ使って**、ブラウザで読める形のまま **OCX Standard 準拠の文書** を作る手順を説明します。例文には宮沢賢治「やまなし」（青空文庫）を用います。

OCX のタグ（`ocx:r` や `ocx:odoriji` など）の一つ一つの使い方は、[OCX Standard の作り方（OCX のタグだけで書く場合）](ocx-standard-guide.md) と同じです。このページでは、XHTML と組み合わせるときに変わる点を中心に説明します。規則の詳細は [OCX Standard](ocx-standard.md) を参照してください。

## 目次
- [1. この方法が向いている場合](#1-この方法が向いている場合)
- [2. 最小のファイル](#2-最小のファイル)
- [3. XHTML として書くための五つの約束](#3-xhtml-として書くための五つの約束)
- [4. 使う XHTML のタグ](#4-使う-xhtml-のタグ)
- [5. OCX のタグを足す](#5-ocx-のタグを足す)
- [6. 完成例と解析用テキスト](#6-完成例と解析用テキスト)
- [7. ブラウザで確認する](#7-ブラウザで確認する)
- [8. 検証する](#8-検証する)
- [9. よくある間違い](#9-よくある間違い)
- [10. 提出前のチェックリスト](#10-提出前のチェックリスト)

---

## 1. この方法が向いている場合

OCX Standard の文書の作り方には、大きく三つあります。

| 作り方 | 向いている場合 | 説明ページ |
|---|---|---|
| OCX のタグだけで書く | いちばん手軽に作りたい | [作り方（OCX のタグだけで書く場合）](ocx-standard-guide.md) |
| **XHTML のタグを少し使う** | ブラウザで読める形にしたい。見出しや段落を示したい。青空文庫などの HTML をもとに作りたい | このページ |
| TEI と組み合わせる | 底本のページ、会話、詩歌の構造などを詳しく記述したい | [OCX Standard](ocx-standard.md) |

XHTML のタグを使うと、次のことができます。

- ファイルをそのまま **ブラウザで開いて読める**（校正しやすい）
- 題名・作者名・底本情報を、解析されない場所（`ocx:doc` の外）に **見える形で** 書ける
- 見出し（`h2`）や段落（`p`）、改行（`br`）で、本文を読みやすく整えられる

XHTML のタグは **読みやすくするためのもの** で、解析には影響しません。解析のときは XHTML のタグは取り除かれ、中の文字だけが使われます。

---

## 2. 最小のファイル

```xml
<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ocx="https://openchj.github.io/ns/ocx" xml:lang="ja">
<head>
  <meta charset="UTF-8"/>
  <title>宮沢賢治　やまなし</title>
</head>
<body>
<h1>やまなし</h1>
<p>宮沢賢治</p>

<ocx:doc textID="宮沢賢治　やまなし" corpusName="青空文庫">
<p>　小さな谷川の底を写した二枚の青い幻燈です。<ocx:eos/></p>
</ocx:doc>

</body>
</html>
```

ふつうの HTML のページに、次の三つを足した形です。

1. `html` タグに、二つの名前空間の宣言を書く
   - `xmlns="http://www.w3.org/1999/xhtml"`（XHTML）
   - `xmlns:ocx="https://openchj.github.io/ns/ocx"`（OCX）
2. `body` の中で、**解析したい本文を `ocx:doc` で囲む**（`textID` と `corpusName` を書く）
3. 文の終わりに `<ocx:eos/>` を置く

**解析されるのは `ocx:doc` の中だけ** です。上の例では、`title`、題名の `h1`、作者名の `p` は `ocx:doc` の外にあるので、ブラウザには表示されますが、解析はされません。

ファイルの文字コードは UTF-8、拡張子は `.xhtml` にします（[7章](#7-ブラウザで確認する)）。

---

## 3. XHTML として書くための五つの約束

OCX の文書は XML なので、HTML よりも書き方が厳密です。ふだん HTML を書いている方は、次の五つに注意してください。

| 約束 | × 誤り | ○ 正しい |
|---|---|---|
| 開いたタグは必ず閉じる | `<p>本文` | `<p>本文</p>` |
| 中身のないタグは `/>` で閉じる | `<br>`、`<hr>`、`<meta charset="UTF-8">` | `<br/>`、`<hr/>`、`<meta charset="UTF-8"/>` |
| タグ名・属性名は小文字で書く | `<P>`、`<BR/>` | `<p>`、`<br/>` |
| 属性値は引用符で囲む | `<p class=main>` | `<p class="main">` |
| `&` と `<` は書き換える。`&nbsp;` などは使わない | `A & B`、`&nbsp;` | `A &amp; B`（`<` は `&lt;`） |

- 入れ子の順序も守ります（`<p><b>…</p></b>` は誤りで、`<p><b>…</b></p>` が正しい）。
- `&nbsp;`（改行しない空白）は XML では使えません。字下げには全角スペースを使います。
- 一つでも守られていないと、ファイル全体が読み込めません。[7章](#7-ブラウザで確認する) の方法で、ブラウザを使って確かめられます。

---

## 4. 使う XHTML のタグ

使うタグは、次のものだけで足ります。

**`ocx:doc` の外で使うタグ**（解析されない部分）

| タグ | 用途 |
|---|---|
| `html`, `head`, `body` | ページの骨組み |
| `title`, `meta` | ページの題名、文字コードの指定 |
| `h1`, `p`, `hr` | 題名・作者名・底本情報などを表示する |
| `style` | 表示の調整（[7章](#7-ブラウザで確認する)） |

**`ocx:doc` の中で使うタグ**（解析される部分）

| タグ | 用途 |
|---|---|
| `h2`, `h3` など | 本文の中の見出し（章・節の題） |
| `p` | 段落 |
| `br` | 段落の中の改行 |
| `div` | まとまり（章など）を囲む |

ほかの XHTML のタグ（`b`, `i`, `span` など）を使っても構いません。どのタグも、解析のときは **タグが取り除かれ、中の文字が本文として解析されます**。

`ocx:doc` の中で XHTML のタグを使うときは、次の四点に注意してください。

- **`p` や `br` は文の区切りになりません。** 段落や改行の終わりでも、文の終わりには必ず `<ocx:eos/>` を置きます。
- **見出しも解析されます。** `h2` の中の文字も本文として解析されるので、見出しの終わりにも `<ocx:eos/>` を置きます。解析したくない見出しは、`ocx:doc` の外に書くか、`ocx:comment` に書きます。
- **ルビに XHTML の `ruby` タグを使いません。** `<ruby>疋<rt>ひき</rt></ruby>` と書くと、読みの「ひき」も本文として解析されてしまいます。ルビは `ocx:r` で書きます（[5章](#5-ocx-のタグを足す)）。
- **OCX のタグには必ず `ocx:` を付けます。** XHTML と組み合わせる文書では、`ocx:` を省略する書き方はできません。

---

## 5. OCX のタグを足す

ルビ、踊り字、注記などは、OCX のタグで書きます。書き方は、OCX のタグだけで書く場合と同じです。

| 表したいこと | タグ | 例 | 説明 |
|---|---|---|---|
| 文の終わり | `ocx:eos` | `…幻燈です。<ocx:eos/>` | [3.1](ocx-standard-guide.md#31-文を区切る-ocxeos) |
| ルビ | `ocx:r` | `<ocx:r rt="かに">蟹</ocx:r>` | [3.2](ocx-standard-guide.md#32-ルビ-ocxr) |
| 踊り字 | `ocx:odoriji` | `つ<ocx:odoriji orig="ゞ">づ</ocx:odoriji>けて` | [3.3](ocx-standard-guide.md#33-踊り字-ocxodoriji) |
| 濁点の補い | `ocx:vMark` | `た<ocx:vMark>づ</ocx:vMark>ねました` | [3.4](ocx-standard-guide.md#34-濁点の補い-ocxvmark) |
| 誤字・脱字・衍字 | `ocx:corr` | `<ocx:corr orig="解">蟹</ocx:corr>` | [3.5](ocx-standard-guide.md#35-誤字脱字衍字-ocxcorr) |
| 返読 | `ocx:hendokuOrig`, `ocx:hendoku` | `<ocx:hendokuOrig henID="h1" orig="不"/>猒<ocx:hendoku henID="h1">ズ</ocx:hendoku>` | [3.6](ocx-standard-guide.md#36-返読-ocxhendokuorig-と-ocxhendoku) |
| 注記 | `ocx:comment` | `<ocx:comment text="…"/>` | [3.7](ocx-standard-guide.md#37-注記-ocxcomment) |
| 割書 | `ocx:warigaki` | `<ocx:warigaki>…<ocx:wbr/>…</ocx:warigaki>` | [3.8](ocx-standard-guide.md#38-割書-ocxwarigaki) |
| 解析する辞書の指定 | `ocx:proc` | `<ocx:proc dic="Qkana">…</ocx:proc>` | [3.9](ocx-standard-guide.md#39-解析の制御-ocxproc-と-ocxskip) |
| 形態素解析をしない範囲 | `ocx:skip` | `<ocx:skip tokenize="single" pos="uri">…</ocx:skip>` | [3.9](ocx-standard-guide.md#39-解析の制御-ocxproc-と-ocxskip) |

XHTML のタグと OCX のタグは、入れ子の順序さえ正しければ、自由に組み合わせられます。たとえば、本文全体の辞書を指定する `ocx:proc` は、`ocx:doc` のすぐ内側に置き、その中に `p` や `h2` を並べます。

```xml
<ocx:doc textID="宮沢賢治　やまなし" corpusName="青空文庫">
<ocx:proc dic="Qkana">
<h2>一、五月<ocx:eos/></h2>
<p>　二<ocx:r rt="ひき">疋</ocx:r>の<ocx:r rt="かに">蟹</ocx:r>の子供らが…<ocx:eos/></p>
</ocx:proc>
</ocx:doc>
```

### 青空文庫の XHTML をもとに作る場合

青空文庫の XHTML ファイルをもとにする場合は、次の点を直します。

- 文字コードを Shift_JIS から UTF-8 に変換し、`head` の中の文字コードの指定も UTF-8 にします。
- ルビ（`<ruby><rb>疋</rb><rp>（</rp><rt>ひき</rt><rp>）</rp></ruby>`）を、`<ocx:r rt="ひき">疋</ocx:r>` に書き換えます。
- 本文を `ocx:doc` で囲み、文の終わりに `<ocx:eos/>` を置きます。
- 題名・作者名・底本情報・入力者注など、解析したくない部分を `ocx:doc` の外に出します。
- 外字の画像（`img`）は、対応する文字か `〓` に置き換えます（`img` は中に文字を持たないので、そのままでは何も解析されません）。

底本情報や入力者・校正者の表示は本文ではないので、消さずに `ocx:doc` の外に残しておきます（[6章](#6-完成例と解析用テキスト) の完成例を参照）。

---

## 6. 完成例と解析用テキスト

### 6.1 完成例

「やまなし」の冒頭部分です。このファイルは [sample/yamanashi.xhtml](sample/yamanashi.xhtml) に置いてあります。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ocx="https://openchj.github.io/ns/ocx" xml:lang="ja">
<head>
  <meta charset="UTF-8"/>
  <title>宮沢賢治　やまなし</title>
  <style>
    @namespace ocx "https://openchj.github.io/ns/ocx";
    ocx|r::after { content: "（" attr(rt) "）"; font-size: 0.6em; color: gray; }
    ocx|odoriji, ocx|vMark, ocx|corr { background: #ffe9a8; }
    ocx|eos::after { content: "↵"; color: #c33; }
    ocx|comment::after { content: "［" attr(text) "］"; display: block; font-size: 0.8em; color: gray; }
  </style>
</head>
<body>
<h1>やまなし</h1>
<p>宮沢賢治</p>

<ocx:doc textID="宮沢賢治　やまなし" corpusName="青空文庫" version="0.62">
<ocx:proc dic="Qkana">
<p>　小さな谷川の底を写した二枚の青い幻燈です。<ocx:eos/></p>

<h2>一、五月<ocx:eos/></h2>
<p>　二<ocx:r rt="ひき">疋</ocx:r>の<ocx:r rt="かに">蟹</ocx:r>の子供らが青じろい水の底で話てゐました。<ocx:eos/><br/>
『クラムボンはわらつたよ。』<ocx:eos/><br/>
『クラムボンはかぷかぷわらつたよ。』<ocx:eos/><br/>
『クラムボンは跳てわらつたよ。』<ocx:eos/><br/>
『クラムボンはかぷかぷわらつたよ。』<ocx:eos/></p>
<p>　上の方や横の方は、青くくらく鋼のやうに見えます。<ocx:eos/>そのなめらかな天井を、つぶつぶ暗い泡が流れて行きます。<ocx:eos/></p>
<p>　つぶつぶ泡が流れて行きます。<ocx:eos/>蟹の子供らもぽつぽつぽつとつ<ocx:odoriji orig="ゞ">づ</ocx:odoriji>けて五六粒泡を吐きました。<ocx:eos/>それはゆれながら水銀のやうに光つて斜めに上の方へのぼつて行きました。<ocx:eos/></p>
</ocx:proc>
</ocx:doc>

<hr/>
<p>底本：「宮沢賢治全集8」ちくま文庫、筑摩書房、1986（昭和61）年1月28日第1刷発行。入力：石井健児、校正：高橋美奈子。青空文庫作成ファイル（冒頭部分）。</p>
</body>
</html>
```

- 題名（`h1`）、作者名、底本情報は `ocx:doc` の外にあるので、解析されません。これらを解析したい場合は、`ocx:doc` の内側に入れてください（その場合は、それぞれの終わりに `<ocx:eos/>` を置きます）。
- `head` の中の `style` は、ブラウザでの表示を調整するためのもので、なくても構いません（[7章](#7-ブラウザで確認する)）。
- `ocx:doc` の `version` は、文書が従う OCX Standard の版です（省略できます）。

### 6.2 解析用テキスト

上の文書から作られる、形態素解析にかけるテキストです。`ocx:doc` の中だけが取り出され、タグと属性値が取り除かれ、`<ocx:eos/>` の位置だけが改行になります。

```txt
　小さな谷川の底を写した二枚の青い幻燈です。
一、五月
　二疋の蟹の子供らが青じろい水の底で話てゐました。
『クラムボンはわらつたよ。』
『クラムボンはかぷかぷわらつたよ。』
『クラムボンは跳てわらつたよ。』
『クラムボンはかぷかぷわらつたよ。』
　上の方や横の方は、青くくらく鋼のやうに見えます。
そのなめらかな天井を、つぶつぶ暗い泡が流れて行きます。
　つぶつぶ泡が流れて行きます。
蟹の子供らもぽつぽつぽつとつづけて五六粒泡を吐きました。
それはゆれながら水銀のやうに光つて斜めに上の方へのぼつて行きました。
```

- 題名「やまなし」、作者名、底本情報は含まれません（`ocx:doc` の外）。
- 見出し「一、五月」は含まれます（`ocx:doc` の中）。
- `p` や `br` の位置は、改行になりません。同じ段落の中の二つの文は、`<ocx:eos/>` で区切られています。
- ルビの読み「ひき」「かに」は含まれず、「つゞけて」は「つづけて」として解析されます。
- ファイルの中の改行・半角スペース・タブは取り除かれます。字下げの全角スペースは残ります。

---

## 7. ブラウザで確認する

ファイルの拡張子を **`.xhtml`** にして、ブラウザ（Chrome, Firefox, Edge, Safari など）で開きます。

- **正しく書けていれば**、ページとして表示されます。
- **[3章](#3-xhtml-として書くための五つの約束) の約束が守られていなければ**、ブラウザがエラーの位置（行番号）を表示します。閉じ忘れたタグなどを、ここで見つけられます。

拡張子を `.html` にすると、ブラウザは誤りを自動的に補って表示するため、誤りに気づけません。作業中は `.xhtml` にしておくことを勧めます。

### OCX のタグを見えるようにする（任意）

OCX のタグはブラウザにとって未知のタグなので、そのままでは中の文字だけが表示され、ルビの読みや文の区切りは見えません。`head` の中に次の `style` を書いておくと、校正のときに確かめやすくなります。

```xml
<style>
  @namespace ocx "https://openchj.github.io/ns/ocx";
  ocx|r::after { content: "（" attr(rt) "）"; font-size: 0.6em; color: gray; }
  ocx|odoriji, ocx|vMark, ocx|corr { background: #ffe9a8; }
  ocx|eos::after { content: "↵"; color: #c33; }
  ocx|comment::after { content: "［" attr(text) "］"; display: block; font-size: 0.8em; color: gray; }
</style>
```

- ルビの読みを、文字の後ろに小さく表示します。
- 踊り字・濁点の補い・誤字の修正をした箇所に、色を付けます。
- 文の区切り（`ocx:eos`）の位置に、赤い「↵」を表示します。`<ocx:eos/>` の付け忘れを見つけやすくなります。
- 注記（`ocx:comment`）の内容を、［ ］に入れて表示します。

[6章](#6-完成例と解析用テキスト) の完成例をブラウザで開くと、次のように表示されます。

![完成例をブラウザで開いた画面](img/ocx-xhtml-guide.png)

この `style` は表示のためだけのもので、`ocx:doc` の外にあるので解析には影響しません。`.xhtml` として開いた場合にだけ働きます。

---

## 8. 検証する

スキーマによる検証は、XHTML のファイル全体ではなく、**`ocx:doc` を取り出したもの** に対して行います（仕様書 [付録 B.1](ocx-standard.md#b1-スキーマ)）。XHTML と組み合わせた文書には、次の二つを使います。

- XSD: [ocx-standard-tei.xsd](https://openchj.github.io/schema/ocx/standard/0.6/ocx-standard-tei.xsd)（TEI や XHTML の要素と組み合わせる文書用）
- Schematron: [ocx-standard.sch](https://openchj.github.io/schema/ocx/standard/0.6/ocx-standard.sch)

次の Python のスクリプトは、ファイルの中の `ocx:doc` を取り出して検証します（lxml が必要です。二つのスキーマのファイルを同じフォルダに置いて実行します）。

```python
import sys
from lxml import etree, isoschematron

OCX = "https://openchj.github.io/ns/ocx"
xsd = etree.XMLSchema(etree.parse("ocx-standard-tei.xsd"))
sch = isoschematron.Schematron(etree.parse("ocx-standard.sch"), store_report=True)

for doc in etree.parse(sys.argv[1]).iter("{" + OCX + "}doc"):
    doc.tail = None
    one = etree.ElementTree(etree.fromstring(etree.tostring(doc)))  # ocx:doc を取り出す
    print(doc.get("textID"), "XSD:", xsd.validate(one), "Schematron:", sch.validate(one))
    for e in xsd.error_log:
        print(" ", e.message)
    for t in sch.validation_report.iter("{http://purl.oclc.org/dsdl/svrl}text"):
        print(" ", t.text.strip())
```

実行例（`check.py` という名前で保存した場合）:

```txt
$ python check.py yamanashi.xhtml
宮沢賢治　やまなし XSD: True Schematron: True
```

誤りがあると `False` になり、その内容が表示されます。たとえば、`ocx:r` に `rt` を書き忘れると、次のように表示されます。

```txt
宮沢賢治　やまなし XSD: True Schematron: False
  ocx:r には @rt と @lrt の少なくとも一方が必要です（8.1）。
```

検証できるのは、OCX のタグの使い方です。XHTML のタグの使い方は検証しません。また、すべての文が `<ocx:eos/>` で区切られているかどうかは検証できないので、[7章](#7-ブラウザで確認する) の方法などで目で確かめてください。

---

## 9. よくある間違い

- **`<br>` や `<meta …>` を閉じていない**: `<br/>`、`<meta …/>` と書きます。
- **`&nbsp;` を使っている**: XML では使えません。字下げには全角スペースを使います。
- **段落や改行で文を区切ったつもりになっている**: `p` や `br` は文の区切りになりません。文の終わりには `<ocx:eos/>` を置きます。
- **見出しに `<ocx:eos/>` を付けていない**: `ocx:doc` の中の見出しは本文として解析されます。付けないと、次の文とつながって解析されます。
- **題名や底本情報を `ocx:doc` の中に本文として書いている**: `ocx:doc` の中の文字はすべて解析されます。解析したくない情報は、`ocx:doc` の外に書くか、`ocx:comment` の `text` に書きます。
- **`ocx:doc` を `head` の中や `body` の外に置いている**: `ocx:doc` は `body` の中に置きます。
- **ルビを XHTML の `ruby` タグで書いている**: 読みまで解析されます。`ocx:r` で書きます。
- **`ocx:` を省略している**: XHTML と組み合わせる文書では、OCX のタグに必ず `ocx:` を付けます。`html` タグに `xmlns:ocx="https://openchj.github.io/ns/ocx"` を書くのも忘れないでください。
- **`style` や `script` を `ocx:doc` の中に書いている**: 中の文字が本文として解析されます。`head` の中に書きます。

---

## 10. 提出前のチェックリスト

- [ ] ファイルの文字コードは UTF-8
- [ ] `.xhtml` としてブラウザで開いて、エラーが出ずに表示される
- [ ] `html` タグに `xmlns="http://www.w3.org/1999/xhtml"` と `xmlns:ocx="https://openchj.github.io/ns/ocx"` がある
- [ ] 解析したい本文が `ocx:doc` で囲まれ、`textID` と `corpusName` がある
- [ ] 解析したくない情報（題名・作者名・底本情報など）は `ocx:doc` の外にある
- [ ] OCX のタグには、すべて `ocx:` が付いている
- [ ] すべての文の終わり（見出しの終わりを含む）に `<ocx:eos/>` がある
- [ ] ルビは `ocx:r` で書き、XHTML の `ruby` タグを使っていない
- [ ] `ocx:doc` を取り出して、XSD（`ocx-standard-tei.xsd`）と Schematron による検証を通る（[8章](#8-検証する)）
- [ ] OCX のタグについて、[作り方（OCX のタグだけで書く場合）のチェックリスト](ocx-standard-guide.md#6-提出前のチェックリスト) の該当する項目を満たす

---

例文の出典: 宮沢賢治「やまなし」（青空文庫 <https://www.aozora.gr.jp/cards/000081/files/472_42317.html>）。底本：「宮沢賢治全集8」ちくま文庫、筑摩書房、1986（昭和61）年1月28日第1刷発行。入力：石井健児、校正：高橋美奈子。
