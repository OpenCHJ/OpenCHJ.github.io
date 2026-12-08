// kunten2ocx のテスト。  node tests/kunten2ocx.test.js
'use strict';
const assert = require('assert');
const k = require('../assets/js/kunten2ocx.js');

// 入力から返り点・補った文字・括弧を取り除いた原文
function original(src) {
  return Array.from(src.replace(/\([^)]*\)/g, '').replace(/\{[^}]*\}/g, '').replace(/[\[\]_]/g, ''))
    .filter((c) => !(c in k.MARK_NAME) && c !== k.TATE).join('');
}

// [説明, 入力, 期待する出力, 解析用テキスト]
const CASES = [
  {
    "name": "レ点＋読みの指定",
    "src": "不{ズ}㆑猒",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/>猒<ocx:ins henID=\"h1\">ズ</ocx:ins>",
    "text": "猒ズ"
  },
  {
    "name": "レ点＋一二点",
    "src": "不㆑知㆓其人㆒",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/><ocx:del henID=\"h2\" orig=\"知\" mark=\"二\"/>其人<ocx:ins henID=\"h2\" mark=\"一\">知</ocx:ins><ocx:ins henID=\"h1\">不</ocx:ins>",
    "text": "其人知不"
  },
  {
    "name": "読みと送り仮名",
    "src": "可{ベ}シ㆑死",
    "want": "<ocx:del henID=\"h1\" orig=\"可シ\" mark=\"レ\"/>死<ocx:ins henID=\"h1\">ベシ</ocx:ins>",
    "text": "死ベシ"
  },
  {
    "name": "今昔物語集の例",
    "src": "「我垢穢ヲ不{ズ}㆑猒」ト云テ",
    "want": "「我垢穢ヲ<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/>猒<ocx:ins henID=\"h1\">ズ</ocx:ins>」ト云テ",
    "text": "「我垢穢ヲ猒ズ」ト云テ"
  },
  {
    "name": "レ点の連続",
    "src": "不㆑可㆑不㆑知",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/><ocx:del henID=\"h2\" orig=\"可\" mark=\"レ\"/><ocx:del henID=\"h3\" orig=\"不\" mark=\"レ\"/>知<ocx:ins henID=\"h3\">不</ocx:ins><ocx:ins henID=\"h2\">可</ocx:ins><ocx:ins henID=\"h1\">不</ocx:ins>",
    "text": "知不可不"
  },
  {
    "name": "レ点の連続に読みを指定",
    "src": "不{ズ}㆑可{ベカラ}㆑知",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/><ocx:del henID=\"h2\" orig=\"可\" mark=\"レ\"/>知<ocx:ins henID=\"h2\">ベカラ</ocx:ins><ocx:ins henID=\"h1\">ズ</ocx:ins>",
    "text": "知ベカラズ"
  },
  {
    "name": "読みと一二点",
    "src": "不{ズ}㆑知㆓其人㆒",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/><ocx:del henID=\"h2\" orig=\"知\" mark=\"二\"/>其人<ocx:ins henID=\"h2\" mark=\"一\">知</ocx:ins><ocx:ins henID=\"h1\">ズ</ocx:ins>",
    "text": "其人知ズ"
  },
  {
    "name": "レ点の連続と読み・送り仮名",
    "src": "不㆑可{ベ}シ㆑死",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/><ocx:del henID=\"h2\" orig=\"可シ\" mark=\"レ\"/>死<ocx:ins henID=\"h2\">ベシ</ocx:ins><ocx:ins henID=\"h1\">不</ocx:ins>",
    "text": "死ベシ不"
  },
  {
    "name": "上下点と一二点の入れ子",
    "src": "有㆘能為㆓狗盗㆒者㆖",
    "want": "<ocx:del henID=\"h1\" orig=\"有\" mark=\"下\"/>能<ocx:del henID=\"h2\" orig=\"為\" mark=\"二\"/>狗盗<ocx:ins henID=\"h2\" mark=\"一\">為</ocx:ins>者<ocx:ins henID=\"h1\" mark=\"上\">有</ocx:ins>",
    "text": "能狗盗為者有"
  },
  {
    "name": "一二三点",
    "src": "欲㆔得㆓其人㆒",
    "want": "<ocx:del henID=\"h1\" orig=\"欲\" mark=\"三\"/><ocx:del henID=\"h2\" orig=\"得\" mark=\"二\"/>其人<ocx:ins henID=\"h2\" mark=\"一\">得</ocx:ins><ocx:ins henID=\"h1\">欲</ocx:ins>",
    "text": "其人得欲"
  },
  {
    "name": "一レ点",
    "src": "甲㆓乙㆒㆑丙",
    "want": "<ocx:del henID=\"h1\" orig=\"甲\" mark=\"二\"/><ocx:del henID=\"h2\" orig=\"乙\" mark=\"一レ\"/>丙<ocx:ins henID=\"h2\">乙</ocx:ins><ocx:ins henID=\"h1\">甲</ocx:ins>",
    "text": "丙乙甲"
  },
  {
    "name": "送り仮名付きの返読",
    "src": "不㆑知ラ㆓其ノ人ヲ㆒",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/><ocx:del henID=\"h2\" orig=\"知ラ\" mark=\"二\"/>其ノ人ヲ<ocx:ins henID=\"h2\" mark=\"一\">知ラ</ocx:ins><ocx:ins henID=\"h1\">不</ocx:ins>",
    "text": "其ノ人ヲ知ラ不"
  },
  {
    "name": "返り点を送り仮名の前に書く",
    "src": "知㆓ラ其ノ人ヲ㆒",
    "want": "<ocx:del henID=\"h1\" orig=\"知ラ\" mark=\"二\"/>其ノ人ヲ<ocx:ins henID=\"h1\" mark=\"一\">知ラ</ocx:ins>",
    "text": "其ノ人ヲ知ラ"
  },
  {
    "name": "再読文字",
    "src": "未ダ{ズ}㆑知ラ",
    "want": "未ダ<ocx:del henID=\"h1\" orig=\"\" mark=\"レ\"/>知ラ<ocx:ins henID=\"h1\">ズ</ocx:ins>",
    "text": "未ダ知ラズ"
  },
  {
    "name": "再読文字（読みの指定なし）",
    "src": "未㆑知",
    "want": "未<ocx:del henID=\"h1\" orig=\"\" mark=\"レ\"/>知<ocx:ins henID=\"h1\">ズ</ocx:ins>",
    "text": "未知ズ"
  },
  {
    "name": "補読",
    "src": "使㆓人(ヲシテ)往㆒",
    "want": "<ocx:del henID=\"h1\" orig=\"使\" mark=\"二\"/>人<ocx:ins>ヲシテ</ocx:ins>往<ocx:ins henID=\"h1\" mark=\"一\">使</ocx:ins>",
    "text": "人ヲシテ往使"
  },
  {
    "name": "置き字",
    "src": "学[而]時習㆑之",
    "want": "学<ocx:del orig=\"而\"/>時<ocx:del henID=\"h1\" orig=\"習\" mark=\"レ\"/>之<ocx:ins henID=\"h1\">習</ocx:ins>",
    "text": "学時之習"
  },
  {
    "name": "竪点",
    "src": "所㆐以㆑然",
    "want": "<ocx:del henID=\"h1\" orig=\"所以\" mark=\"レ\"/>然<ocx:ins henID=\"h1\">所以</ocx:ins>",
    "text": "然所以"
  },
  {
    "name": "返り点のない文",
    "src": "子曰、學而時習之。",
    "want": "子曰、學而時習之。",
    "text": "子曰、學而時習之。"
  },
  {
    "name": "XML の特殊文字",
    "src": "不{<&>}㆑知",
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/>知<ocx:ins henID=\"h1\">&lt;&amp;&gt;</ocx:ins>",
    "text": "知<&>"
  }
];

const OPTION_CASES = [
  {
    "name": "mark を記録しない",
    "src": "不{ズ}㆑猒",
    "opts": {
      "mark": false
    },
    "want": "<ocx:del henID=\"h1\" orig=\"不\"/>猒<ocx:ins henID=\"h1\">ズ</ocx:ins>"
  },
  {
    "name": "接頭辞なし",
    "src": "不{ズ}㆑猒",
    "opts": {
      "prefix": ""
    },
    "want": "<del henID=\"h1\" orig=\"不\" mark=\"レ\"/>猒<ins henID=\"h1\">ズ</ins>"
  },
  {
    "name": "再読文字を判定しない",
    "src": "未{ズ}㆑知",
    "opts": {
      "saidoku": false
    },
    "want": "<ocx:del henID=\"h1\" orig=\"未\" mark=\"レ\"/>知<ocx:ins henID=\"h1\">ズ</ocx:ins>"
  },
  {
    "name": "henID の指定",
    "src": "不㆑猒",
    "opts": {
      "idPrefix": "k",
      "idStart": 30
    },
    "want": "<ocx:del henID=\"k30\" orig=\"不\" mark=\"レ\"/>猒<ocx:ins henID=\"k30\">不</ocx:ins>"
  },
  {
    "name": "文境界",
    "src": "不㆑知。「不㆑猒。」",
    "opts": {
      "eos": true
    },
    "want": "<ocx:del henID=\"h1\" orig=\"不\" mark=\"レ\"/>知<ocx:ins henID=\"h1\">不</ocx:ins>。<ocx:eos/>「<ocx:del henID=\"h2\" orig=\"不\" mark=\"レ\"/>猒<ocx:ins henID=\"h2\">不</ocx:ins>。」<ocx:eos/>"
  }
];

// 警告が出て、返り点の対応が取れない字は原文の位置のままになる
const WARN_CASES = [
  {
    "name": "返る先のないレ点",
    "src": "知不㆑",
    "want": "知不"
  },
  {
    "name": "対応のない一点",
    "src": "知㆒其人",
    "want": "知其人"
  },
  {
    "name": "対応のない二点",
    "src": "知㆓其人",
    "want": "知其人"
  },
  {
    "name": "漢字に付かない返り点",
    "src": "㆑知",
    "want": "知"
  },
  {
    "name": "閉じていない括弧",
    "src": "知(ズ",
    "want": "知(ズ"
  }
];

let n = 0;
for (const c of CASES) {
  const r = k.convert(c.src);
  assert.strictEqual(r.xml, c.want, c.name);
  assert.strictEqual(k.analysisText(r.xml), c.text, c.name + '（解析用テキスト）');
  assert.strictEqual(k.restore(r.xml), original(c.src), c.name + '（原文の復元）');
  if (c.name !== '再読文字（読みの指定なし）') assert.deepStrictEqual(r.warnings, [], c.name + '（警告なし）');
  n++;
}
for (const c of OPTION_CASES) {
  assert.strictEqual(k.convert(c.src, c.opts).xml, c.want, c.name);
  n++;
}
for (const c of WARN_CASES) {
  const r = k.convert(c.src);
  assert.strictEqual(r.xml, c.want, c.name);
  assert.ok(r.warnings.length > 0, c.name + '（警告あり）');
  n++;
}

// 複数行: henID は通し番号、警告には行番号が付く
{
  const r = k.convert('不㆑猒\n知不㆑\n不㆑知');
  assert.strictEqual(r.xml.split('\n')[2], '<ocx:del henID="h2" orig="不" mark="レ"/>知<ocx:ins henID="h2">不</ocx:ins>');
  assert.strictEqual(r.warnings.length, 1);
  assert.strictEqual(r.warnings[0].line, 2);
  n++;
}
// doc で囲む: 「。」と行末に eos が入る
{
  const r = k.convert('不㆑知。不㆑猒\n', { doc: { textID: 'T"1', corpusName: 'C' } });
  assert.strictEqual(r.xml,
    '<ocx:doc textID="T&quot;1" corpusName="C" version="0.7" xmlns:ocx="https://openchj.github.io/ns/ocx">\n' +
    '<ocx:del henID="h1" orig="不" mark="レ"/>知<ocx:ins henID="h1">不</ocx:ins>。<ocx:eos/>' +
    '<ocx:del henID="h2" orig="不" mark="レ"/>猒<ocx:ins henID="h2">不</ocx:ins><ocx:eos/>\n</ocx:doc>\n');
  assert.strictEqual(k.analysisText(r.xml).trim(), '知不。\n猒不');
  n++;
}
// BMP 外の漢字（サロゲートペア）も 1 字として扱う
{
  const r = k.convert('不㆑\u{20BB7}');
  assert.strictEqual(r.xml, '<ocx:del henID="h1" orig="不" mark="レ"/>\u{20BB7}<ocx:ins henID="h1">不</ocx:ins>');
  n++;
}
// 代用表記: 漢文用記号で書いた場合と同じ出力になる
for (const [alt, std] of [
  ['不{ズ}ﾚ猒', '不{ズ}㆑猒'],
  ['不ﾚ知2其人1', '不㆑知㆓其人㆒'],
  ['有g能為2狗盗1者j', '有㆘能為㆓狗盗㆒者㆖'],
  ['有G能為2狗盗1者J', '有㆘能為㆓狗盗㆒者㆖'],
  ['欲3得2其人1', '欲㆔得㆓其人㆒'],
  ['甲2乙1ﾚ丙', '甲㆓乙㆒㆑丙'],
  ['不ﾚ知ラ2其ノ人ヲ1', '不㆑知ラ㆓其ノ人ヲ㆒'],
  ['未ダ{ズ}ﾚ知ラ', '未ダ{ズ}㆑知ラ'],
  ['使2人(ヲシテ)往1', '使㆓人(ヲシテ)往㆒'],
  ['為t知h其o人k', '為㆜知㆛其㆚人㆙'],
  ['聞g知c其人j', '聞㆘知㆗其人㆖'],
  ['不ﾚ知㆓其人1', '不㆑知㆓其人㆒'],
  ['所-以ﾚ然', '所㆐以㆑然'],
  ['不ﾚ得2已-矣1', '不㆑得㆓已㆐矣㆒'],
]) {
  const a = k.convert(alt), b = k.convert(std);
  assert.strictEqual(a.xml, b.xml, alt);
  assert.deepStrictEqual(a.warnings, b.warnings, alt + '（警告）');
  assert.ok(/henID/.test(a.xml), alt + '（返読として変換されている）');
  n++;
}
// 代用表記にしない場合: 漢字の直後でない数字・英字、全角、オプションで無効にした場合
for (const [src, opts] of [
  ['1知', undefined], ['知、1人', undefined], ['不１知２', undefined], ['不ｊ知', undefined],
  ['不ﾚ知2其人1', { alt: false }], ['所-以', { alt: false }],
  // 全角の括弧・アンダースコアは、本文の文字として残す
  ['知（ヲ）', undefined], ['学［而］時', undefined], ['不｛ズ｝知', undefined], ['死＿シ', undefined],
  ['知-', undefined], ['-知', undefined], ['知ラ-人', undefined], ['知－人', undefined],
]) {
  const r = k.convert(src, opts);
  assert.strictEqual(r.xml, src, src);
  assert.deepStrictEqual(r.warnings, [], src);
  n++;
}
// 対応の取れない代用表記は、本文の文字として残し、警告を出す
for (const src of ['巻1', '第2章', '1知2', '知ラt']) {
  const r = k.convert(src);
  assert.strictEqual(r.xml, src, src);
  assert.ok(r.warnings.length > 0 && /本文の文字として残します/.test(r.warnings[0].message), src + '（警告）');
  n++;
}
// ( ) は補読（送り仮名）、{ } は読み替え
for (const [src, text, orig] of [
  ['學(て)[而]時(に)習(ふ)㆑之(を)', '學て時に之を習ふ', '學而時習之'],
  ['不{ず}㆓亦(た)說(しから)㆒乎', '亦た說しからず乎', '不亦說乎'],
  ['有(り)㆑朋自(り)㆓遠方㆒來(たる)', '朋有り遠方自り來たる', '有朋自遠方來'],
  ['人不{ず}(して)㆑知(ら)[而]不{ず}㆑慍(ら)', '人知らずして慍らず', '人不知而不慍'],
  ['未(だ){ず}㆑知(ら)', '未だ知らず', '未知'],
  ['(蓋し)知', '蓋し知', '知'],
]) {
  const r = k.convert(src);
  assert.strictEqual(k.analysisText(r.xml), text, src);
  assert.strictEqual(k.restore(r.xml), orig, src + '（原文の復元）');
  assert.deepStrictEqual(r.warnings, [], src + '（警告なし）');
  n++;
}
{
  // 補読は、返って読む字の対とは別の ins になる
  assert.strictEqual(k.convert('習(ふ)㆑之(を)').xml,
    '<ocx:del henID="h1" orig="習" mark="レ"/>之<ocx:ins>を</ocx:ins><ocx:ins henID="h1">習</ocx:ins><ocx:ins>ふ</ocx:ins>');
  // 返らない字の読み替えは、その場の del と ins の対になる
  assert.strictEqual(k.convert('之{の}人').xml, '<ocx:del henID="h1" orig="之"/><ocx:ins henID="h1">の</ocx:ins>人');
  // 漢字に付かない { } は本文に残して警告する
  const r = k.convert('、{ズ}知');
  assert.strictEqual(r.xml, '、{ズ}知');
  assert.strictEqual(r.warnings.length, 1);
  n += 3;
}
// _ は、返って読む字を入れる位置
for (const [src, want, orig] of [
  ['可{ベ}㆑死_シ', '<ocx:del henID="h1" orig="可" mark="レ"/>死<ocx:ins henID="h1">ベ</ocx:ins>シ', '可死シ'],
  ['不{ザ}㆑可{ベカラ}㆑知_ル', '<ocx:del henID="h1" orig="不" mark="レ"/><ocx:del henID="h2" orig="可" mark="レ"/>知' +
    '<ocx:ins henID="h2">ベカラ</ocx:ins><ocx:ins henID="h1">ザ</ocx:ins>ル', '不可知ル'],
  ['不{ザ}㆑可{ベカラ}_(ル)㆑知', '<ocx:del henID="h1" orig="不" mark="レ"/><ocx:del henID="h2" orig="可" mark="レ"/>知' +
    '<ocx:ins henID="h2">ベカラ</ocx:ins><ocx:ins henID="h1">ザ</ocx:ins><ocx:ins>ル</ocx:ins>', '不可知'],
  ['不{ズ}㆓知(ラ)_ト㆒', '<ocx:del henID="h1" orig="不" mark="二"/>知<ocx:ins>ラ</ocx:ins>' +
    '<ocx:ins henID="h1" mark="一">ズ</ocx:ins>ト', '不知ト'],
]) {
  const r = k.convert(src);
  assert.strictEqual(r.xml, want, src);
  assert.strictEqual(k.restore(r.xml), orig, src + '（原文の復元）');
  assert.deepStrictEqual(r.warnings, [], src + '（警告なし）');
  n++;
}
{
  // 返って読む字のない _ は取り除いて警告する。漢字に付かない _ は本文に残す
  const r = k.convert('知_ル');
  assert.strictEqual(r.xml, '知ル');
  assert.strictEqual(r.warnings.length, 1);
  assert.strictEqual(k.convert('a_b').xml, 'a_b');
  n += 2;
}
// ツールのページに載せている変換例（漢文用記号と代用表記で同じ出力になる）
{
  const want = '學<ocx:ins>びて</ocx:ins><ocx:del orig="而"/>時<ocx:ins>に</ocx:ins><ocx:del henID="h1" orig="習" mark="レ"/>之<ocx:ins>を</ocx:ins><ocx:ins henID="h1">習</ocx:ins><ocx:ins>ふ</ocx:ins>，<ocx:del henID="h2" orig="不" mark="二"/>亦<ocx:ins>た</ocx:ins>說<ocx:ins>しから</ocx:ins><ocx:ins henID="h2" mark="一">ず</ocx:ins>乎。<ocx:del henID="h3" orig="有" mark="レ"/>朋<ocx:ins henID="h3">有</ocx:ins><ocx:ins>り</ocx:ins><ocx:del henID="h4" orig="自" mark="二"/>遠方<ocx:ins henID="h4" mark="一">自</ocx:ins><ocx:ins>り</ocx:ins>來<ocx:ins>たる</ocx:ins>，<ocx:del henID="h5" orig="不" mark="二"/>亦<ocx:ins>た</ocx:ins>樂<ocx:ins>しから</ocx:ins><ocx:ins henID="h5" mark="一">ず</ocx:ins>乎。人<ocx:del henID="h6" orig="不" mark="レ"/>知<ocx:ins>ら</ocx:ins><ocx:ins henID="h6">ずして</ocx:ins><ocx:del orig="而"/><ocx:del henID="h7" orig="不" mark="レ"/>慍<ocx:ins henID="h7">ず</ocx:ins>，<ocx:del henID="h8" orig="不" mark="二"/>亦君子<ocx:ins>なら</ocx:ins><ocx:ins henID="h8" mark="一">ず</ocx:ins>乎。';
  for (const src of [
    '學(びて)[而]時(に)習(ふ)㆑之(を)，不{ず}㆓亦(た)說(しから)㆒乎。有(り)㆑朋自(り)㆓遠方㆒來(たる)，不{ず}㆓亦(た)樂(しから)㆒乎。人不{ずして}㆑知(ら)[而]不{ず}㆑慍，不{ず}㆓亦君子㆒(なら)乎。',
    '學(びて)[而]時(に)習(ふ)ﾚ之(を)，不{ず}2亦(た)說(しから)1乎。有(り)ﾚ朋自(り)2遠方1來(たる)，不{ず}2亦(た)樂(しから)1乎。人不{ずして}ﾚ知(ら)[而]不{ず}ﾚ慍，不{ず}2亦君子1(なら)乎。',
  ]) {
    const r = k.convert(src);
    assert.strictEqual(r.xml, want, 'ページの変換例');
    assert.deepStrictEqual(r.warnings, [], 'ページの変換例（警告なし）');
    assert.strictEqual(k.analysisText(r.xml),
      '學びて時に之を習ふ，亦た說しからず乎。朋有り遠方自り來たる，亦た樂しからず乎。人知らずして慍ず，亦君子ならず乎。');
    assert.strictEqual(k.restore(r.xml), '學而時習之，不亦說乎。有朋自遠方來，不亦樂乎。人不知而不慍，不亦君子乎。');
    n++;
  }
}
// 文境界は地の文の「。」にだけ入れる（属性値や ins の中には入れない）
for (const [src, want, orig] of [
  ['学[而。]時', '学<ocx:del orig="而。"/>時', '学而。時'],
  ['習(ふ。)之', '習<ocx:ins>ふ。</ocx:ins>之', '習之'],
  ['不{ず。}㆑知', '<ocx:del henID="h1" orig="不" mark="レ"/>知<ocx:ins henID="h1">ず。</ocx:ins>', '不知'],
  ['不㆑知。「不㆑猒。」[而。]', '<ocx:del henID="h1" orig="不" mark="レ"/>知<ocx:ins henID="h1">不</ocx:ins>。<ocx:eos/>「' +
    '<ocx:del henID="h2" orig="不" mark="レ"/>猒<ocx:ins henID="h2">不</ocx:ins>。」<ocx:eos/><ocx:del orig="而。"/>', '不知。\n「不猒。」\n而。'],
]) {
  for (const opts of [{ eos: true }, { doc: { textID: 'T', corpusName: 'C' } }]) {
    const r = k.convert(src, opts);
    assert.ok(!/="[^"]*</.test(r.xml), src + '（属性値にタグが入らない）');
    assert.ok(!/<ocx:ins[^>]*>[^<]*<ocx:eos/.test(r.xml), src + '（ins の中に eos が入らない）');
    if (opts.eos) {
      assert.strictEqual(r.xml, want, src);
      assert.strictEqual(k.restore(r.xml), orig, src + '（原文の復元）');
    }
    assert.deepStrictEqual(r.warnings, [], src + '（警告なし）');
    n++;
  }
}
console.log('ok: ' + n + ' 件');
