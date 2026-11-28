# OCX Standard v0.62β

最終更新日: 2026-11-20 小木曽

v0.5 からの主な変更点は [付録 D](#付録-d-v05-からの変更点) にまとめています。旧版は [OCX Standard v0.5](ocx-standard_v05.md) を参照してください。

## 目次
- [1. 目的と位置づけ](#1-目的と位置づけ)
- [2. 基本原則](#2-基本原則)
- [3. 名前空間と接頭辞運用](#3-名前空間と接頭辞運用)
- [4. 文書構造](#4-文書構造)
- [5. TEI 語彙の利用](#5-tei-語彙の利用)
- [6. 文境界](#6-文境界)
- [7. 割書（warigaki）](#7-割書warigaki)
- [8. ルビ（フリガナ）](#8-ルビフリガナ)
- [9. 踊り字（odoriji）](#9-踊り字odoriji)
- [10. 濁点付与（vMark）](#10-濁点付与vmark)
- [11. 誤字・脱字・衍字（corr）](#11-誤字脱字衍字corr)
- [12. 注記](#12-注記)
- [13. 解析制御](#13-解析制御)
- [14. 解析入力生成規則（要約）](#14-解析入力生成規則要約)
- [15. 適合性（Conformance）](#15-適合性conformance)
- [16. 互換性と拡張](#16-互換性と拡張)
- [付録 A: 用語](#付録-a-用語)
- [付録 B: 実装者向けメモ](#付録-b-実装者向けメモ)
- [付録 C: TEI ガイドラインとの対応と相違点](#付録-c-tei-ガイドラインとの対応と相違点)
- [付録 D: v0.5 からの変更点](#付録-d-v05-からの変更点)

---

## 1. 目的と位置づけ

**OCX (Open CHJ XML)** は、日本語テキストを中心とする人文系資料を対象に、次を同時に満たすことを目的とした XML 規格です。

- 形態素解析・構文解析などの言語解析に適したテキスト表現
- 文字オフセット（character offsets）に基づく解析結果管理
- 原文表記（割書・ルビ・踊り字等）の保持

**OCX Standard** は、OCX mini（最小マークアップ）を包含しつつ、TEI 語彙を利用し、OCX 独自語彙で解析制御を明示します。  
本規格は **TEI 文書そのものではありません**（TEI の語彙を借用しつつ、解析用途に最適化します）。TEI ガイドラインとの対応と相違点は [付録 C](#付録-c-tei-ガイドラインとの対応と相違点) にまとめています。

TEI を使わずに OCX Standard の文書を作ることもできます。その手順は、[OCX Standard の作り方（OCX のタグだけで書く場合）](ocx-standard-guide.md) を参照してください。

### 1.1 OCX mini との関係

OCX mini の要素（`ocx:doc`, `ocx:eos`, `ocx:r`, `ocx:comment`）は、OCX Standard でも同じ意味で使用できます。OCX mini 準拠文書は、そのまま OCX Standard 準拠文書です。

- 文境界は、OCX Standard では `tei:s` または `ocx:eos` で表します（[6章](#6-文境界)）。OCX mini の `ocx:eos` による文境界はそのまま有効です。
- OCX mini で認めている **デフォルト名前空間による接頭辞の省略**（`<doc>`, `<eos/>` など）は、OCX の要素だけで書かれた文書であれば OCX Standard でも認めます（[3.3](#33-接頭辞の省略ocx-の要素だけで書く文書)）。

---

## 2. 基本原則

1. 本文に含まれる文字は、原則としてすべて解析対象とします。  
2. 形態素解析を行わない範囲（解析対象外）は、**`ocx:skip`** によって明示します。解析対象外の範囲も本文文字列としては残り、規則による擬似トークン化で短単位と品詞（`pos`）が与えられます（[13.2](#132-ocxskip解析対象外範囲)）。  
3. 原文表記（ルビ・踊り字など）や注記の情報は、属性値として本文文字列と分離して保持します。属性値は解析用テキストに含めません。  
4. XML 要素の交差を避け、実装可能性を優先します。  
5. TEI など他の名前空間の要素と組み合わせる文書では、**OCX 要素は常に `ocx:` 接頭辞**で識別できるようにします。OCX の要素だけで書く文書では、接頭辞を省略できます（[3.3](#33-接頭辞の省略ocx-の要素だけで書く文書)）。

---

## 3. 名前空間と接頭辞運用

### 3.1 名前空間宣言

```xml
xmlns:ocx="https://openchj.github.io/ns/ocx"
xmlns:tei="http://www.tei-c.org/ns/1.0"
```

### 3.2 接頭辞の運用方針（重要）

- TEI や XHTML など、OCX 以外の名前空間の要素を含む文書では、OCX 独自語彙（`ocx:*`）は **常に接頭辞付き**で記述します。
- `ocx:doc` を TEI や XHTML の文書に埋め込む場合、埋め込み先文書の要素（TEI や XHTML の要素）は **接頭辞なし（デフォルト名前空間）**で記述して構いません。本仕様では、説明の都合上、TEI の要素を `tei:` 付きで表記します。
- ただし、その場合でも OCX 要素は必ず `ocx:` 接頭辞を付与します。

この方針により、(a) 他の名前空間の要素と OCX 要素を見分けやすくし、(b) 埋め込み先（TEI, XHTML 等）の既存ツールチェーンとの親和性を保ちます。

例（XHTML への埋め込み）:

```xml
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ocx="https://openchj.github.io/ns/ocx">
  <body>
    <ocx:doc textID="…" corpusName="…">
      …
    </ocx:doc>
  </body>
</html>
```

### 3.3 接頭辞の省略（OCX の要素だけで書く文書）

次の条件をすべて満たす文書では、OCX 要素の `ocx:` 接頭辞を省略できます。

1. 文書に OCX 以外の名前空間の要素（TEI, XHTML など）を含まない
2. ルート要素でデフォルト名前空間を `xmlns="https://openchj.github.io/ns/ocx"` と宣言する
3. 一つの文書の中で、接頭辞付きの書き方と省略した書き方を混在させない

```xml
<doc textID="作品ID" corpusName="コーパス名" xmlns="https://openchj.github.io/ns/ocx">
これは文です。<eos/>
これは<r rt="ふた">二</r>文目です。<eos/>
</doc>
```

接頭辞を省略しても、名前空間を考慮して処理すれば `<eos/>` と `<ocx:eos/>` は同じ要素です。本仕様では、説明の都合上、要素名を常に `ocx:` 付きで表記します。

---

## 4. 文書構造

### 4.1 本文コンテナ `ocx:doc`

解析対象の本文全体を `ocx:doc` で囲みます。`ocx:doc` は、文書のルート要素とすることも、TEI や XHTML の文書の中（`tei:body` や XHTML の `body` の中など）に埋め込むこともできます。

原本（[4.3](#43-原本と解析用-xml)）の一つのファイルには、複数の `ocx:doc` を置くことができます（一つのファイルに複数の作品を収める場合など）。

- それぞれの `ocx:doc` は、別々の文書として扱います。解析用 XML は `ocx:doc` ごとに作り、文字オフセットも `ocx:doc` ごとに先頭から数えます。
- `textID` は、同じファイルの中で重複させません。
- `ocx:doc` を入れ子にしてはなりません（`ocx:doc` の中に `ocx:doc` を置かない）。
- `ocx:doc` をルート要素とする文書では、`ocx:doc` は一つです。

```xml
<ocx:doc textID="…" corpusName="…" xmlns:ocx="https://openchj.github.io/ns/ocx">
  …
</ocx:doc>
```

| 属性 | 必須 | 内容 |
|---|---|---|
| `textID` | ○ | テキスト識別子 |
| `corpusName` | ○ | コーパス名 |
| `version` | 任意 | 文書が従う OCX Standard の版（例: `0.62`） |

### 4.2 解析対象範囲

解析対象となるのは **`ocx:doc` の内部のみ**です。`tei:front`, `tei:back` などの要素も、`ocx:doc` の内部にあれば解析対象になります。埋め込み先文書（XHTML の `head` など）のうち `ocx:doc` の外にある部分は解析対象になりません。

書誌情報などのヘッダー（`tei:teiHeader` や XHTML の `head` など）は、`ocx:doc` の **外** に置きます。`ocx:doc` の内部に置くと、その文字列が解析対象になります。

### 4.3 原本と解析用 XML

OCX では、作成・公開する文書（**原本**）と、解析にかける文書（**解析用 XML**）を区別します。

- **原本**: 人が作成・校正する XML です。`ocx:doc` を TEI や XHTML の文書に埋め込んだものでも、`ocx:doc` をルートとするものでも構いません。読みやすさのための改行やインデントを含んでいて構いません。
- **解析用 XML**: 原本から `ocx:doc` を取り出してルート要素とし、空白を除去した XML です。原本に複数の `ocx:doc` がある場合は、`ocx:doc` ごとに一つずつ作ります。形態素解析と文字オフセット（[14.2](#142-文字オフセット)）は、解析用 XML を基準にします。

解析用 XML を作るときに除去する空白は、**半角スペース（U+0020）・タブ・改行**です。全角スペース（U+3000）は本文の文字として残します。

変換時のオプションとして、**行頭の全角スペース**（原本のファイル上で改行の直後にある全角スペース。段落の字下げなど）を除去できます。このオプションを使うと、除去した全角スペースは解析用 XML に残らず、文字オフセットにも数えません。行の途中にある全角スペースは、オプションを使っても残します。同じ `ocx:doc` の解析結果を作り直すときは、同じオプション設定を使います。`ocx:doc` の外にある部分（`tei:teiHeader` や XHTML の `head` など）は解析用 XML に含めません。

`ocx:doc` をルートとし、上記の空白を含まない原本は、そのまま解析用 XML です。

### 4.4 文字コード

- 文字コードは **UTF-8** とします（BOM なしを推奨）。
- 文書は Unicode の正規化形式 NFC で作成します。処理系は Unicode 正規化を行わず、文書中の文字をそのまま扱います。
- 異体字セレクタ（IVS など）や結合文字（結合用濁点 U+3099 など）は、それぞれ 1 文字として数えられ、文字オフセットに影響します。使用は推奨しません。異体字の情報を残す場合は `ocx:comment` に記録します。

### 4.5 最小例（標準）

```xml
<ocx:doc textID="作品ID" corpusName="コーパス名"
         xmlns:ocx="https://openchj.github.io/ns/ocx"
         xmlns:tei="http://www.tei-c.org/ns/1.0">
  <tei:body>
    <tei:p>
      <tei:s>これは文です。</tei:s>
      <tei:s>これは二文目です。</tei:s>
    </tei:p>
  </tei:body>
</ocx:doc>
```

---

## 5. TEI 語彙の利用

OCX Standard は TEI 語彙を **閉じたサブセットとしては限定しません**。OCX の原則（[2章](#2-基本原則)：本文中の文字は原則としてすべて解析対象となり、読み・注記などを本文文字列に混ぜない）を破らない TEI 要素は使用できます。TEI ガイドラインとの相違点は [付録 C](#付録-c-tei-ガイドラインとの対応と相違点) を参照してください。

### 5.1 よく用いる TEI 要素

次の要素は OCX Standard でよく用いる TEI 要素です（これに限定するものではありません）。

- `tei:front`, `tei:body`, `tei:back`
- `tei:div`, `tei:p`, `tei:s`
- `tei:head`
- `tei:sp`, `tei:speaker`, `tei:said`
- `tei:pb`, `tei:lb`, `tei:g`

このうち OCX Standard が解析上の意味を与えるのは `tei:s`（文境界、[6章](#6-文境界)）のみです。その他の TEI 要素は、上記の一覧にないものも含め、解析入力生成ではタグを無視し、要素内容の文字列を通常の本文として扱います。

- `tei:speaker`（話者表示）や `tei:head`（見出し）の文字列も解析対象です。解析から除きたい情報は、本文に書かずに属性値（例: `tei:sp@who`）に記録します。
- `tei:foreign` などで外国語であることを示しても、形態素解析の対象のままです。形態素解析を行わない場合は `ocx:skip`（`pos="foreign"`）で囲みます（[13.2](#132-ocxskip解析対象外範囲)）。
- `tei:w`, `tei:pc` などで語や句読点の単位を示しても、タグは無視されるため解析結果には反映されません（単位への分割は形態素解析が行います）。
- `tei:add`（加筆）の要素内容は、通常の本文として解析対象になります。

### 5.2 使用しない TEI 要素と制約

次の要素は OCX の原則と両立しないため使用しません。

- `tei:note` は使用しません（注記は `ocx:comment` を使用し、本文に注釈が入り込むのを避ける）。
- `tei:ruby` は使用しません（ルビは `ocx:r` を使用し、本文に振り仮名が入り込むのを避ける）。
- `tei:choice` は使用しません（本文は解析対象となる一つにしぼる）。
- `tei:app`, `tei:lem`, `tei:rdg`（校異）は使用しません（本文は解析対象となる一つにしぼる）。本文には採用した読みだけを書き、異文は `ocx:comment` に記録します。
- `tei:del`（原文で削除された文字）、`tei:subst`（置き換え）は使用しません。削除された文字は `ocx:comment` に記録し、加筆された文字は本文として（必要なら `tei:add` で）記述します。
- `tei:fw`（柱・ノンブル・丁付けなどの版面の文字）は使用しません。記録する場合は `ocx:comment` に記録するか、本文に残して `ocx:skip`（`pos="other"`）で囲みます。

次の要素は OCX の要素と役割が重なるため使用せず、OCX の要素を用います。

| TEI | 代わりに用いる OCX 要素 |
|---|---|
| `tei:sic`, `tei:corr`, `tei:supplied`, `tei:surplus` | `ocx:corr`（[11章](#11-誤字脱字衍字corr)） |
| `tei:orig`, `tei:reg` | `ocx:odoriji`（[9章](#9-踊り字odoriji)）, `ocx:vMark`（[10章](#10-濁点付与vmark)） |

その他の制約:

- `tei:g`（外字）には、代替文字を **要素内容として必ず** 記述します。空の `tei:g` は解析用テキストに文字が残らず、文字オフセットがずれる原因になります。適当な代替文字が見当たらない場合は、`〓`（げた記号）を用います。

```xml
<tei:g ref="#gaiji01">吉</tei:g>
<tei:g ref="#gaiji02">〓</tei:g>
```

### 5.3 OCX の要素と TEI の語彙の使い分け

OCX が独自の要素を定めるのは、次の二つの場合に限ります。

1. TEI の要素を使うと、本文ではない文字列が本文に入ってしまう場合（注記 `ocx:comment`、ルビ `ocx:r`、訂正・踊り字・濁点 `ocx:corr`・`ocx:odoriji`・`ocx:vMark`、割書 `ocx:warigaki` など）
2. TEI に相当する要素がない場合（解析の制御 `ocx:proc`・`ocx:skip`、文境界の印 `ocx:eos`）

これ以外の情報は、TEI の語彙で表します。同じ役割の要素を OCX には設けません。

| 表したい情報 | 用いる TEI 要素の例 |
|---|---|
| 底本のページ・行 | `tei:pb`, `tei:lb`（空要素。本文の文字数に影響しない） |
| 見出し | `tei:head` |
| 会話・引用 | `tei:said`, `tei:q` |
| 詩歌 | `tei:lg`, `tei:l`, `tei:caesura` |
| 外字 | `tei:g`（代替文字を要素内容として記述） |
| 判読不能な箇所 | `tei:unclear` |

`ocx:doc` をルートとする文書でも、これらの TEI 要素を `ocx:doc` の中で使えます（[4.5](#45-最小例標準) の形）。その場合、OCX の要素には `ocx:` 接頭辞が必要です（[3.2](#32-接頭辞の運用方針重要)）。

---

## 6. 文境界

### 6.1 正規形（推奨）: `tei:s`

文は原則 `tei:s` で括ります。`tei:s` の終端は文境界であり、解析用テキストでは改行 1 文字になります。

```xml
<tei:s>……。</tei:s>
```

`tei:s` は入れ子にしてはなりません（`tei:s` の中に `tei:s` を置かない。TEI と同じ）。

### 6.2 `ocx:eos`（文境界表示）

OCX mini 由来の `ocx:eos`（空要素）も文境界の表示として使用できます。`tei:s` と `ocx:eos` のどちらを用いても OCX Standard 準拠です。

```xml
……。<ocx:eos/>
```

`ocx:eos` も解析用テキストでは改行 1 文字になります。

**制約（必須）**
- `ocx:eos` は、`tei:s` の内部では **終端の直前**（`</tei:s>` の直前）にのみ置けます。この `ocx:eos` と `tei:s` の終端は、合わせて一つの文境界として扱います（改行は 1 文字です）。

```xml
<tei:s>……。<ocx:eos/></tei:s>
```

- `tei:s` の内部の、終端の直前以外の位置に `ocx:eos` を置いてはなりません。

**推奨**
- 同一段落（`tei:p`）内で `tei:s` と `ocx:eos` を混在させない（段落単位で方式を統一）。

---

## 7. 割書（warigaki）

### 7.1 `ocx:warigaki`（構造要素）

割書を表す構造要素です。属性を持ちません。

```xml
<ocx:warigaki>割書本文</ocx:warigaki>
```

### 7.2 解析制御（推奨）: `ocx:skip` を外側に付与

割書の解析上の扱いを変える場合、外側に `ocx:skip`（[13.2](#132-ocxskip解析対象外範囲)）を付与します（`ocx:skip` が親、`ocx:warigaki` が子）。

```xml
<ocx:skip tokenize="single" pos="other">
  <ocx:warigaki>（割書）</ocx:warigaki>
</ocx:skip>
```

### 7.3 割書内改行: `ocx:wbr`（空要素）

原文で割書の内部に改行がある場合、`tei:lb` ではなく `ocx:wbr` を用います。

```xml
<ocx:warigaki>第一行<ocx:wbr/>第二行</ocx:warigaki>
```

- `ocx:wbr` は **`ocx:warigaki` 内のみ**で使用します。
- 解析入力生成では `ocx:wbr` は除去されます。

---

## 8. ルビ（フリガナ）

### 8.1 `ocx:r`

```xml
<ocx:r rt="よみ">表記</ocx:r>
```

要素内容（文字列）は表記であり、解析対象です。

| 属性 | 必須 | 内容 |
|---|---|---|
| `rt` | △ | ふりがな（右側、または通常の位置） |
| `lrt` | △ | 左側についたふりがな |

△: `@rt` と `@lrt` のうち少なくとも一方が必要です。`@lrt` だけを持つ場合も認めます。いずれも属性値のため、解析用テキストには含めません。

```xml
<ocx:r rt="よみ" lrt="いみ">表記</ocx:r>
<ocx:r lrt="いみ">表記</ocx:r>
```

---

## 9. 踊り字（odoriji）

### 9.1 `ocx:odoriji`

踊り字（ゝゞヽヾ々〳〵 等）を、対応する文字へ展開した上で、原表記を保持します。

```xml
こ<ocx:odoriji orig="ゝ">こ</ocx:odoriji>ろ
人<ocx:odoriji orig="々">人</ocx:odoriji>
```

| 属性 | 必須 | 内容 |
|---|---|---|
| `orig` | ○ | 原表記の踊り字記号（制限語彙） |

`orig` 制限語彙:
`ゝ` `ゞ` `ヽ` `ヾ` `〻` `々` `〳〵` `〱` `〲`

解析入力生成では、`ocx:odoriji` の **要素内容のみ**を出力し、`@orig` は保持情報（解析用テキストに含めない）とします。

`々` について: 解析処理では `々` を自動展開しません（`人々` は `人々` のまま解析されます）。`ocx:odoriji` で展開した記述（上の `人<ocx:odoriji orig="々">人</ocx:odoriji>`）も許容します。

踊り字の展開に濁点の補いを伴う場合は、`ocx:odoriji` を外側、`ocx:vMark` を内側にします（[10章](#10-濁点付与vmark)）。

---

## 10. 濁点付与（vMark）

### 10.1 `ocx:vMark`（濁点）

原文に付与されていなかった濁点を補った場合、濁点を補った文字を `ocx:vMark` で括って表します。要素内容は **1 文字**です（複数の文字に濁点を補う場合は、1 文字ずつ `ocx:vMark` で括ります）。原表記は、要素内容から濁点を除いた文字です。

例:

```xml
<tei:s>智に働け<ocx:vMark>ば</ocx:vMark>角が立つ。情に棹させば流される。意地を通せば窮屈だ。とかくに人の世は住みにくい。</tei:s>
```

解析入力生成では、`ocx:vMark` の **要素内容（濁点を補った文字）**を出力します。

### 10.2 踊り字との組み合わせ

踊り字の展開に濁点の補いを伴う場合は、`ocx:odoriji` を外側、`ocx:vMark` を内側にします（逆の入れ子は用いません）。

例（原文「かゝみ」を「かがみ」として扱う場合）:

```xml
か<ocx:odoriji orig="ゝ"><ocx:vMark>が</ocx:vMark></ocx:odoriji>み
```

---

## 11. 誤字・脱字・衍字（corr）

### 11.1 `ocx:corr`（誤字・脱字・衍字の修正）

原文に対する修正を `ocx:corr` で表し、修正後の文字を要素内容とします。修正前の文字は `ocx:corr@orig` に保存します。

- 衍字を処理した場合（原文の余分な文字を削除した場合）は空要素になります。
- 脱字を処理した場合（原文にない文字を補った場合）は `@orig` の値が空文字列になります。
- 要素内容と `@orig` の両方が空であってはなりません。
- 誤字・脱字・衍字の別は、要素内容と `@orig` が空かどうかで判別できるため、種別を示す属性は設けません。

（`tei:corr` とは仕様が異なります。）

| 属性 | 必須 | 内容 |
|---|---|---|
| `orig` | ○ | 原表記（修正前の文字列。脱字の場合は空文字列） |

例:

```xml
<tei:s>智に<ocx:corr orig="動">働</ocx:corr>けば角が立つ。情に<ocx:corr orig="竿">棹</ocx:corr>させば流される。
意地を通せば<ocx:corr orig="ば"/>窮屈だ。とかく<ocx:corr orig="">に</ocx:corr>人の世は住みにくい。</tei:s>
```

解析入力生成では、`ocx:corr` の **要素内容のみ**を出力し、`@orig` は保持情報（解析用テキストに含めない）とします。

---

## 12. 注記

### 12.1 `ocx:comment`（空要素）

```xml
<ocx:comment text="注記内容"/>
```

- 注記は `@text` 属性に記述し、本文文字列に混ぜません。
- 空要素であるため本文の文字数・オフセットに影響せず、解析入力生成時には除去されます。

---

## 13. 解析制御

OCX Standard は、形態素解析の制御を **2種類の範囲タグ**で表します。

### 13.1 `ocx:proc`（解析範囲の特殊処理）

```xml
<ocx:proc dic="Kindai-bungo" norm="kata2hira">…</ocx:proc>
```

| 属性 | 必須 | 内容 |
|---|---|---|
| `dic` | 任意 | 形態素解析に用いる辞書（制限語彙、下記） |
| `norm` | 任意 | 解析前に適用する正規化規則（制限語彙、下記） |

**処理順**
1. `norm` を適用（指定がある場合）
2. `dic` で指定した辞書（指定がなければ既定辞書の `Gendai-written`：現代書き言葉）で通常解析

`dic` 制限語彙

各辞書は [Web茶まめ](https://chamame.ninjal.ac.jp/) で利用できる UniDic です。値は辞書名をもとにした略称です。

| 値 | 辞書名 | 時代 |
|---|---|---|
| `Gendai-written`（`Gendai` も可） | 現代書き言葉（既定） | 現代 |
| `Gendai-spoken` | 現代話し言葉 | 現代 |
| `Kansai` | 関西方言 | 現代 |
| `Kingendai-novel` | 近現代口語小説 | 近代〜現代 |
| `Qkana` | 旧仮名口語 | 近代〜現代 |
| `Kindai-bungo` | 近代文語 | 近代 |
| `Kinsei-edo` | 近世江戸口語 | 近世 |
| `Kinsei-kamigata` | 近世上方口語 | 近世 |
| `Kinsei-bungo` | 近世文語 | 近世 |
| `Chusei-kogo` | 中世口語 | 中世 |
| `Chusei-bungo` | 中世文語 | 中古〜中世 |
| `Chuko-wabun` | 中古和文 | 中古 |
| `Jodai` | 上代語 | 上代 |
| `Waka` | 和歌 | 上代〜中古 |
| `Kanbunkei` | 漢文系 | 中古 |

既定の辞書で解析したい範囲を、別の辞書を指定した `ocx:proc` の中で示す場合は、`dic="Gendai-written"`（または `dic="Gendai"`）を指定します。

`norm` 制限語彙

- `kata2hira`　カタカナをひらがなに置き換えてから解析
- `none`　正規化を行わない（外側の `ocx:proc` で指定した `norm` を取り消す）

**入れ子にした場合**

`ocx:proc` は入れ子にできます。内側の `ocx:proc` は、指定していない属性について外側の `ocx:proc` の指定を引き継ぎ、指定した属性は外側の指定を上書きします。

- 外側の辞書指定を取り消して既定の辞書に戻す場合は、`dic="Gendai-written"`（または `dic="Gendai"`）を指定します。
- 外側の正規化指定を取り消す場合は、`norm="none"` を指定します。

```xml
<ocx:proc dic="Kindai-bungo" norm="kata2hira">
  カタカナ交じりの文語文（近代文語UniDic、カタカナをひらがなに置き換えて解析）
  <ocx:proc norm="none">カタカナのまま解析する範囲（近代文語UniDic）</ocx:proc>
  <ocx:proc dic="Gendai-written" norm="none">既定の状態で解析する範囲</ocx:proc>
</ocx:proc>
```

### 13.2 `ocx:skip`（解析対象外範囲）

```xml
<ocx:skip tokenize="single" pos="uri">https://example.org</ocx:skip>
```

| 属性 | 必須 | 内容 |
|---|---|---|
| `tokenize` | ○ | `single` / `space` |
| `pos` | ○ | 制限語彙（下記） |

`tokenize` の意味:

- `single`: 範囲全体を 1 短単位として扱う
- `space`: 全角スペース（U+3000）で分割して短単位を生成する（各短単位に同一 `pos` を付与）

`pos` 制限語彙

- `kanbun`（漢文）
- `foreign`（外国語）
- `uri`（URL・メールアドレス等）
- `code`（プログラムコード）
- `other`（その他）

**`ocx:proc` との関係**

- `ocx:proc` の中に `ocx:skip` を置けます。その場合は `ocx:skip` を優先し、`ocx:skip` の範囲には外側の `ocx:proc` の `dic`・`norm` を適用しません。
- `ocx:skip` の中に `ocx:proc` を置いてはなりません。
- `ocx:skip` の中に `ocx:skip` を置いてはなりません（`ocx:skip` は入れ子にしない）。

```xml
<ocx:proc dic="Kindai-bungo">文語文<ocx:skip tokenize="single" pos="foreign">English</ocx:skip>文語文</ocx:proc>
```

---

## 14. 解析入力生成規則（要約）

### 14.1 解析用テキスト

解析用 XML（[4.3](#43-原本と解析用-xml)）から、次の規則で解析用テキスト（形態素解析にかける文字列）を作ります。

- 対象範囲 → `ocx:doc` の内部のみ
- `tei:s` の終端 → 文境界（改行 1 文字）
- `ocx:eos` → 文境界（改行 1 文字）。`tei:s` の終端の直前にある `ocx:eos` は、`tei:s` の終端と合わせて一つの文境界
- 原本中の半角スペース・タブ・改行 → 除去（改行が残るのは文境界のみ）
- 全角スペース → 本文文字として保持（解析用 XML を作るときのオプションで除去した行頭の全角スペースを除く）
- TEI 要素・埋め込み先の要素（`tei:speaker`, `tei:head`, `tei:g` などを含む） → タグを無視し、要素内容を通常の本文として出力
- `ocx:warigaki` → 要素内容を通常の本文として出力
- `ocx:wbr` → 除去
- `ocx:r` → 要素内容のみ出力（`@rt`, `@lrt` は除外）
- `ocx:odoriji` → 要素内容のみ出力（`@orig` は除外）
- `ocx:vMark` → 要素内容のみ出力
- `ocx:corr` → 要素内容のみ出力（`@orig` は除外）
- `ocx:comment` → 除去
- `ocx:proc` → `norm` 適用 → `dic` 指定解析
- `ocx:skip` → `tokenize` 規則で擬似トークン化し `pos` を付与（`ocx:proc` の中にあっても `dic`・`norm` は適用しない）
- 属性値 → 出力しない
- 本仕様にない要素・属性 → 何もしない（下記）

**本仕様にない要素・属性の扱い**

処理系は、本仕様で定めていない要素（OCX の名前空間の要素を含む）に出会った場合、特別な処理を行いません。タグを取り去り、要素内容を通常の本文として扱います。その要素の属性は無視します。本仕様で定めた要素に、定めていない属性が付いている場合も、その属性を無視します。

本仕様で定めた属性に、制限語彙にない値が指定されている場合は、既定値で処理します。

| 属性 | 既定値 |
|---|---|
| `ocx:proc@dic` | 指定がない場合と同じ（外側の `ocx:proc` の指定、なければ既定辞書 `Gendai-written`） |
| `ocx:proc@norm` | 指定がない場合と同じ（外側の `ocx:proc` の指定、なければ正規化を行わない） |
| `ocx:skip@tokenize` | `single` |
| `ocx:skip@pos` | `other` |

いずれの場合も、文書としては本仕様に適合しません（[15章](#15-適合性conformance)）。処理系が処理を止めないための規則です。

### 14.2 文字オフセット

解析結果（短単位など）の位置は、解析用テキストから **文境界の改行を除いた文字列** の上の文字オフセットで表します。

- 単位は Unicode のコードポイントです。BMP 外の文字（サロゲートペアになる漢字など）も 1 文字と数えます。
- 先頭の文字の開始位置を `10` とし、1 文字ごとに `10` 増やします（文字の位置 × 10）。
- 終了位置は、その単位の最後の文字の次の位置です。隣り合う単位では、前の単位の終了位置と次の単位の開始位置が一致します。
- 文境界の改行は数えません。全角スペースなど、解析用テキストに残る文字はすべて数えます。
- 一つの `ocx:doc` の解析結果を複数のファイルに分割する場合も、位置は `ocx:doc` の先頭からの通し番号です。

例: 解析用テキストが「これは文です。」「二文目。」の 2 文の場合

| 単位 | 開始位置 | 終了位置 |
|---|---|---|
| これ | 10 | 30 |
| は | 30 | 40 |
| 文 | 40 | 50 |
| です | 50 | 70 |
| 。 | 70 | 80 |
| 二 | 80 | 90 |

解析結果を記録するファイルの形式は、別の文書 [OpenCHJ 形態論情報データの形式](ocx-morph.md) で定めます。

---

## 15. 適合性（Conformance）

### 15.1 OCX Standard 準拠文書

OCX Standard 準拠と主張する文書は、少なくとも次を満たす必要があります。

- 文字コードは UTF-8
- 解析対象の本文を `ocx:doc` で囲む。必須属性 `textID`, `corpusName`
- `ocx:doc` は入れ子にしない。一つのファイルに複数の `ocx:doc` を置く場合、`textID` は重複させない
- OCX 要素は `ocx:` 接頭辞付きで記述する。ただし [3.3](#33-接頭辞の省略ocx-の要素だけで書く文書) の条件を満たす文書では省略してよい
- 文境界を `tei:s` または `ocx:eos` で示す
- [5.2](#52-使用しない-tei-要素と制約) で使用しないとした TEI 要素を用いない
- `tei:s` は入れ子にしない
- `tei:g` は要素内容（代替文字）を持つ
- `ocx:eos` は `tei:s` 内では終端の直前にのみ出現する
- `ocx:wbr` は `ocx:warigaki` 内にのみ出現
- `ocx:r` は `@rt` と `@lrt` の少なくとも一方を持つ
- `ocx:odoriji@orig` は制限語彙のいずれか
- `ocx:vMark` の要素内容は 1 文字
- `ocx:odoriji` と `ocx:vMark` を入れ子にする場合は `ocx:odoriji` が外側
- `ocx:corr` は `@orig` を持ち、要素内容と `@orig` の両方が空ではない
- `ocx:proc` の `@dic`, `@norm` は制限語彙のいずれか
- `ocx:skip` の `@tokenize` は `single|space` のいずれか
- `ocx:skip` の `@pos` は制限語彙のいずれか
- `ocx:proc` は `ocx:skip` 内に出現しない
- `ocx:skip` は入れ子にしない

---

## 16. 互換性と拡張

- `dic` 値の追加
- `norm` 規則の追加
- `pos` 値の追加
- OCX が解析上の意味を与える TEI 要素の追加

はいずれも後方互換性を保つ形で追加します。

---

## 付録 A: 用語

- **文字オフセット**: 文字列上の位置（開始・終了）で注釈や解析結果を対応付ける方法。
- **解析対象外**: 形態素解析を行わないこと（`ocx:skip`）。文字は本文文字列として残り、擬似トークン化される。
- **擬似トークン化**: 形態素解析器にかけず、ルールで短単位化する処理（`ocx:skip`）。

---

## 付録 B: 実装者向けメモ

### B.1 スキーマ

検証用に次の 3 つのファイルを公開しています。XSD で要素の配置と属性値を検証し、XSD では表現できない規則を Schematron で検証します。

| ファイル | 対象 |
|---|---|
| [ocx-standard.xsd](https://openchj.github.io/schema/ocx/standard/0.6/ocx-standard.xsd) | OCX の要素だけで書く文書（接頭辞の有無は問わない） |
| [ocx-standard-tei.xsd](https://openchj.github.io/schema/ocx/standard/0.6/ocx-standard-tei.xsd) | TEI や XHTML の要素と組み合わせる文書 |
| [ocx-standard.sch](https://openchj.github.io/schema/ocx/standard/0.6/ocx-standard.sch) | 上のどちらの文書にも使う Schematron |

スキーマの置き場所（URL）は、小数点第1位までのバージョンごとに分けています。小数点第2位以下のバージョンアップ（例: v0.6β → v0.62β）では置き場所を変えず、同じ URL のファイルを更新します。v0.62β のスキーマも `schema/ocx/standard/0.6/` に置いています。

`ocx-standard-tei.xsd` は、TEI 要素を閉じたサブセットとして限定しない方針（[5章](#5-tei-語彙の利用)）に合わせ、TEI 要素を緩やかに（`processContents="lax"`）許容します。TEI 要素自体の構造は検証しませんが、TEI 要素の中にある OCX 要素は検証します。

Schematron（`ocx-standard.sch`）では、次の規則を検証します。

- 接頭辞付きの書き方と省略した書き方を混在させないこと、TEI と組み合わせる文書では接頭辞を付けること（[3.2](#32-接頭辞の運用方針重要), [3.3](#33-接頭辞の省略ocx-の要素だけで書く文書)）
- 使用しない TEI 要素を用いないこと、`tei:g` が代替文字を持つこと（[5.2](#52-使用しない-tei-要素と制約)）
- `ocx:doc` を入れ子にしないこと、同じファイルの中で `textID` を重複させないこと（[4.1](#41-本文コンテナ-ocxdoc)）
- 文境界が示されていること、`tei:s` を入れ子にしないこと、`ocx:eos` を `tei:s` の内部の終端直前以外に置かないこと（[6章](#6-文境界)）
- `ocx:wbr` が `ocx:warigaki` の内部にあること（[7.3](#73-割書内改行-ocxwbr空要素)）
- `ocx:r` が `@rt` と `@lrt` の少なくとも一方を持つこと（[8.1](#81-ocxr)）
- `ocx:proc` を `ocx:skip` の内部に置かないこと、`ocx:skip` を入れ子にしないこと（[13.2](#132-ocxskip解析対象外範囲)）
- `ocx:odoriji` と `ocx:vMark` の入れ子の順（[10.2](#102-踊り字との組み合わせ)）
- `ocx:corr` の要素内容と `@orig` の両方が空ではないこと（[11.1](#111-ocxcorr誤字脱字衍字の修正)）

XSD による検証の対象は、`ocx:doc` をルートとする文書（解析用 XML、または原本から `ocx:doc` を取り出したもの）です。`ocx:doc` を TEI や XHTML の文書に埋め込んだ原本は、`ocx:doc` を取り出してから検証します（複数ある場合は、それぞれを検証します）。`ocx-standard-tei.xsd` は、TEI に限らず、XHTML など OCX 以外の名前空間の要素を含む文書に使えます。

文境界は、`tei:s` または `ocx:eos` が文書中にあるかどうかだけを検証します。すべての文が区切られているかどうかは検証できません。

検証の例（Python の lxml を使う場合）:

```python
from lxml import etree, isoschematron

doc = etree.parse("document.xml")
xsd = etree.XMLSchema(etree.parse("ocx-standard.xsd"))  # TEI と組み合わせる場合は ocx-standard-tei.xsd
sch = isoschematron.Schematron(etree.parse("ocx-standard.sch"), store_report=True)

print(xsd.validate(doc), xsd.error_log)
print(sch.validate(doc))
for text in sch.validation_report.iter("{http://purl.oclc.org/dsdl/svrl}text"):
    print(text.text.strip())
```

XSD の検証には `xmllint --noout --schema ocx-standard.xsd document.xml` も使えます。Schematron は、oXygen などの XML エディタでも使えます。

TEI の構造まで含めて検証する場合は、TEI のカスタマイズ（ODD）で `https://openchj.github.io/ns/ocx` 名前空間の要素を許可したスキーマを作る必要があります。

TEI のスキーマ（TEI All など）で検証する場合、`ocx:*` 要素は TEI の名前空間外の要素としてエラーになります。ODD で `https://openchj.github.io/ns/ocx` 名前空間の要素を許可するカスタマイズが必要です（[付録 C.6](#c6-tei-スキーマで検証する場合)）。

---

## 付録 C: TEI ガイドラインとの対応と相違点

この付録は、TEI に慣れた利用者や、OCX 文書を TEI 文書に変換する実装者のための参考情報です（規範ではありません）。

### C.1 文書構造

TEI 文書は `tei:TEI` > `tei:teiHeader` + `tei:text` > `tei:front` / `tei:body` / `tei:back` という構造をとります。OCX では、解析対象の本文を `ocx:doc` で囲みます。`ocx:doc` を TEI 文書の `tei:body` などの中に置くことも、`ocx:doc` をルートとしてその中に `tei:body` などを置くこともできます（[4.1](#41-本文コンテナ-ocxdoc)）。`teiHeader` などの書誌情報は `ocx:doc` の外に置き、`ocx:doc` 自体は `@textID`, `@corpusName` を持ちます。

| OCX | TEI |
|---|---|
| `ocx:doc` | `tei:text` / `tei:body`（の内容） |
| `ocx:doc@textID` | `tei:TEI@xml:id` または `tei:idno` |

### C.2 使用しない TEI 要素と代わりの OCX 要素

| TEI | OCX | 理由 |
|---|---|---|
| `tei:note` | `ocx:comment` | 注記の文字列を本文に入れないため |
| `tei:ruby` / `tei:rb` / `tei:rt` | `ocx:r` | ふりがなの文字列を本文に入れないため |
| `tei:choice` + `tei:sic` / `tei:corr` | `ocx:corr` | 本文を解析対象となる一つにしぼるため |
| `tei:choice` + `tei:orig` / `tei:reg` | `ocx:odoriji`, `ocx:vMark` | 同上 |
| `tei:app` / `tei:lem` / `tei:rdg` | `ocx:comment`（異文を記録） | 同上 |
| `tei:del`, `tei:subst` | `ocx:comment`（削除された文字を記録） | 削除された文字を本文に入れないため |
| `tei:fw` | `ocx:comment` または `ocx:skip` | 版面の文字を本文として解析しないため |
| `tei:sic`, `tei:corr`, `tei:supplied`, `tei:surplus` | `ocx:corr` | 書き方を一つにそろえるため |
| `tei:orig`, `tei:reg` | `ocx:odoriji`, `ocx:vMark` | 同上 |

### C.3 意味がずれる点・名前が重なる点

- **`@who`**: TEI では `#A` のような URI 参照（`tei:particDesc` の人物などを指す）ですが、OCX では話者名などの任意の文字列を認めます。
- **`ocx:corr` と `tei:corr`**: `tei:corr` は `tei:choice` の中で訂正後の文字列を示す要素ですが、`ocx:corr` は単独で用い、訂正前の文字列を `@orig` に持ちます。
- **`@orig` と `tei:orig`**: OCX の `@orig` 属性（原表記）は、TEI の `tei:orig` 要素とは別のものです。

### C.4 TEI の書き方と OCX での扱いが異なる点

- **外字 `tei:g`**: TEI では `<tei:g ref="#gaiji01"/>` のような空要素も使えますが、OCX では代替文字（見当たらない場合は `〓`）を要素内容として必ず記述します（[5.2](#52-使用しない-tei-要素と制約)）。
- **外国語 `tei:foreign`**: TEI で外国語を示しても、OCX では形態素解析の対象のままです。形態素解析を行わない場合は `ocx:skip` で囲みます。

### C.5 TEI への変換の目安

| OCX | TEI での表現例 |
|---|---|
| `<ocx:r rt="よみ">表記</ocx:r>` | `<tei:ruby><tei:rb>表記</tei:rb><tei:rt>よみ</tei:rt></tei:ruby>` |
| `<ocx:r lrt="いみ">表記</ocx:r>` | `<tei:ruby><tei:rb>表記</tei:rb><tei:rt place="left">いみ</tei:rt></tei:ruby>` |
| `<ocx:comment text="注記"/>` | `<tei:note>注記</tei:note>` |
| `<ocx:corr orig="動">働</ocx:corr>`（誤字） | `<tei:choice><tei:sic>動</tei:sic><tei:corr>働</tei:corr></tei:choice>` |
| `<ocx:corr orig="ば"/>`（衍字） | `<tei:surplus>ば</tei:surplus>` |
| `<ocx:corr orig="">に</ocx:corr>`（脱字） | `<tei:supplied reason="omitted">に</tei:supplied>` |
| `<ocx:odoriji orig="ゝ">こ</ocx:odoriji>` | `<tei:choice><tei:orig>ゝ</tei:orig><tei:reg>こ</tei:reg></tei:choice>` |
| `<ocx:vMark>ば</ocx:vMark>` | `<tei:choice><tei:orig>は</tei:orig><tei:reg>ば</tei:reg></tei:choice>` |
| `<ocx:warigaki>…</ocx:warigaki>` | `<tei:seg type="warigaki">…</tei:seg>` など |
| `<ocx:wbr/>` | `<tei:lb/>` |
| `<ocx:eos/>` | `tei:s` による文の括り |
| `ocx:proc`, `ocx:skip` | 対応する TEI 要素なし（`ocx:skip pos="foreign"` は `tei:foreign` に近い） |

### C.6 TEI スキーマで検証する場合

OCX 文書の `tei:*` 部分を TEI のスキーマで検証する場合は、ODD で次のカスタマイズを行います。

- `https://openchj.github.io/ns/ocx` 名前空間の要素を、TEI 要素の内容として許可する
- `@who` で任意の文字列を値として許可する（OCX の `@who` の扱いに合わせる場合）

---

## 付録 D: v0.5 からの変更点

### D.1 新しい要素・規則

- **`ocx:corr`**（誤字・脱字・衍字の修正）と **`ocx:vMark`**（濁点の補い）を追加しました（[11章](#11-誤字脱字衍字corr)、[10章](#10-濁点付与vmark)）。
- **接頭辞の省略**: OCX の要素だけで書く文書では、`ocx:` 接頭辞を省略できるようにしました（[3.3](#33-接頭辞の省略ocx-の要素だけで書く文書)）。これにより、OCX mini 準拠文書はそのまま OCX Standard 準拠文書になります（[1.1](#11-ocx-mini-との関係)）。
- **解析対象範囲**: 解析対象は `ocx:doc` の内部のみであり、ヘッダーは `ocx:doc` の外に置くことを明記しました（[4.2](#42-解析対象範囲)）。
- **`ocx:r`**: 左側のふりがなを表す `@lrt` を追加しました。`@rt` と `@lrt` の少なくとも一方が必要です（[8.1](#81-ocxr)）。
- **`ocx:odoriji`**: `@orig` の制限語彙に `〻` を追加しました。`々` は自動展開しないこと、`ocx:vMark` と組み合わせる場合の入れ子の順を明記しました（[9.1](#91-ocxodoriji)）。
- **`ocx:proc@dic`**: Web茶まめで利用できる UniDic に合わせて制限語彙を拡張し、既定の辞書を `Gendai-written`（現代書き言葉）と明記しました（[13.1](#131-ocxproc解析範囲の特殊処理)）。
- **`ocx:proc` の入れ子**: 内側の `ocx:proc` が外側の指定を引き継ぎ・上書きする規則を定め、外側の正規化を取り消す `norm="none"` を追加しました（[13.1](#131-ocxproc解析範囲の特殊処理)）。

### D.2 TEI 語彙の扱い

- TEI 語彙を閉じたサブセットとして限定せず、OCX の原則を破らない要素は使用できることにしました（[5章](#5-tei-語彙の利用)）。
- 使用しない TEI 要素に `tei:choice`, `tei:app` / `tei:lem` / `tei:rdg`, `tei:del` / `tei:subst`, `tei:fw` を加え、OCX の要素と役割が重なる `tei:sic` / `tei:corr` / `tei:supplied` / `tei:surplus` / `tei:orig` / `tei:reg` は OCX の要素を用いることにしました（[5.2](#52-使用しない-tei-要素と制約)）。
- `tei:g` には代替文字（見当たらない場合は `〓`）を要素内容として必ず記述することにしました。
- `tei:s` の入れ子を禁止し、`tei:quote` に関する独自の制約を削除しました。
- 「会話（speech）」の章を削除しました。`tei:speaker` の要素内容は解析対象であり、話者表示を解析から除く場合は属性値（`tei:sp@who` など）に記録します。
- TEI の名前空間 URI を `http://www.tei-c.org/ns/1.0` に訂正しました。
- TEI ガイドラインとの対応と相違点を [付録 C](#付録-c-tei-ガイドラインとの対応と相違点) にまとめました。

### D.3 解析入力生成の明確化

- `tei:s` の終端と `ocx:eos` は、どちらも改行 1 文字になります。原文データ中の改行は除去されます（[6章](#6-文境界)、[14章](#14-解析入力生成規則要約)）。
- 原本と解析用 XML を区別し、`ocx:doc` を TEI や XHTML の文書に埋め込めること、解析用 XML では半角スペース・タブ・改行を除去すること、オプションで行頭の全角スペースを除去できることを定めました（[4.1](#41-本文コンテナ-ocxdoc)、[4.3](#43-原本と解析用-xml)）。
- 文字コード（UTF-8, NFC）と文字オフセットの数え方を定めました（[4.4](#44-文字コード)、[14.2](#142-文字オフセット)）。
- `tei:s` の終端の直前に置いた `ocx:eos` を、`tei:s` の終端と合わせて一つの文境界として扱うことにしました（[6.2](#62-ocxeos文境界表示)）。
- `ocx:doc` に、文書が従う版を示す任意属性 `version` を追加しました（[4.1](#41-本文コンテナ-ocxdoc)）。
- OCX が独自の要素を定める場合を限定し、それ以外の情報（ページ・見出し・会話・詩歌など）は TEI の語彙で表す方針を明記しました（[5.3](#53-ocx-の要素と-tei-の語彙の使い分け)）。
- 処理系は、本仕様にない要素・属性について何もせず、タグを取り去るだけとすること、制限語彙にない属性値は既定値で処理することを定めました（[14.1](#141-解析用テキスト)）。
- `ocx:proc` の中の `ocx:skip` は `ocx:skip` を優先すること、`ocx:skip` の中に `ocx:proc` を置けないこと、`ocx:skip` を入れ子にできないことを定めました（[13.2](#132-ocxskip解析対象外範囲)）。
- 原本の一つのファイルに複数の `ocx:doc` を置けることにしました。それぞれを別々の文書として扱い、入れ子は認めません（[4.1](#41-本文コンテナ-ocxdoc)）。
- `ocx:skip tokenize="space"` の分割に用いる空白は全角スペースであることを明記しました（[13.2](#132-ocxskip解析対象外範囲)）。
- 「解析対象外」は「形態素解析を行わない」という意味であることを定義しました（[2章](#2-基本原則)、[付録 A](#付録-a-用語)）。

### D.4 構成・表記

- 章の順序を、構造（文境界・割書）→ 原表記を保持する要素（ルビ・踊り字・濁点・誤字）→ 除去される要素（注記）→ 解析制御、の順に見直しました。
- 制限語彙に付けていた版表記（「(v0.5)」など）を削除しました。
- 適合性（[15章](#15-適合性conformance)）の条件を、上記の変更に合わせて追加・整理しました。
- TEI を使わずに文書を作る手順を、別ページ [OCX Standard の作り方（OCX のタグだけで書く場合）](ocx-standard-guide.md) にまとめました。
