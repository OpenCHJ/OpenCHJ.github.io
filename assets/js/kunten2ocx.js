/*
 * kunten2ocx: 返り点付きの漢文を OCX Standard v0.7 の ocx:del / ocx:ins に変換する。
 * https://openchj.github.io/kunten2ocx
 *
 * 入力は原文の順序で書き、返り点を Unicode の漢文用記号（U+3191〜U+319F）で示す。
 * 出力は読む順（訓読順）の本文で、原文との違いを ocx:del / ocx:ins に記録する。
 *
 *   不{ズ}㆑猒      -> <ocx:del henID="h1" orig="不" mark="レ"/>猒<ocx:ins henID="h1">ズ</ocx:ins>
 *
 * 返り点は、手で入力しやすい代用表記（不ﾚ知2其人1）でも書ける。
 *
 * ブラウザでは window.kunten2ocx、Node.js では require() で使える。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.kunten2ocx = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---- 文字の分類 ---------------------------------------------------------

  var TATE = '㆐'; // ㆐ 竪点（合符）
  var MARK_NAME = {
    '㆑': 'レ',
    '㆒': '一', '㆓': '二', '㆔': '三', '㆕': '四',
    '㆖': '上', '㆗': '中', '㆘': '下',
    '㆙': '甲', '㆚': '乙', '㆛': '丙', '㆜': '丁',
    '㆝': '天', '㆞': '地', '㆟': '人'
  };
  // 代用表記: 漢字（と送り仮名・( )）の直後に書いた場合だけ、返り点として扱う
  var ALT_NAME = {
    '\uFF9A': 'レ',                              // ﾚ（半角カタカナ）
    '1': '一', '2': '二', '3': '三', '4': '四',
    'j': '上', 'c': '中', 'g': '下',
    'k': '甲', 'o': '乙', 'h': '丙', 't': '丁'
  };
  var START = { '一': 1, '上': 1, '甲': 1, '天': 1 }; // 返読が始まる字に付く返り点
  var NEXT = { // 次に読む字の返り点
    '一': ['二'], '二': ['三'], '三': ['四'],
    '上': ['中', '下'], '中': ['下'],
    '甲': ['乙'], '乙': ['丙'], '丙': ['丁'],
    '天': ['地'], '地': ['人']
  };
  var PAIR_OK = { '二一': 1, '中上': 1, '下上': 1, '乙甲': 1, '地天': 1 };
  var DEL_MARKS = {};
  ['レ', '二', '三', '四', '中', '下', '乙', '丙', '丁', '地', '人', '一レ', '上レ', '甲レ', '天レ']
    .forEach(function (m) { DEL_MARKS[m] = 1; });

  // 再読文字と、二度目の読みの既定値（{ } で指定がない場合に使う）
  var SAIDOKU = {
    '未': 'ズ', '将': 'ス', '將': 'ス', '且': 'ス', '当': 'ベシ', '當': 'ベシ',
    '応': 'ベシ', '應': 'ベシ', '宜': 'ベシ', '須': 'ベシ',
    '猶': 'ゴトシ', '由': 'ゴトシ', '盍': 'ザル'
  };

  // 括弧と _ は半角に限る（全角は本文の文字として扱う）
  var OPEN_SUPP = '(', CLOSE_SUPP = ')';
  var OPEN_OKI = '[', CLOSE_OKI = ']';
  var OPEN_YOMI = '{', CLOSE_YOMI = '}';
  var HERE = '_'; // 返って読む字を入れる位置

  function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }

  function isKana(c) {
    return (c >= 'ぁ' && c <= 'ゟ') || (c >= 'ァ' && c <= 'ヺ') || 'ーヽヾ'.indexOf(c) >= 0;
  }

  function isKanji(c) {
    var o = c.codePointAt(0);
    return (o >= 0x4E00 && o <= 0x9FFF) || (o >= 0x3400 && o <= 0x4DBF) || (o >= 0xF900 && o <= 0xFAFF) ||
      (o >= 0x20000 && o <= 0x3FFFF) || '々〻〇'.indexOf(c) >= 0;
  }

  function escapeText(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function quoteAttr(s) {
    return '"' + escapeText(s).replace(/"/g, '&quot;') + '"';
  }

  // ---- 字句解析 -----------------------------------------------------------

  // 漢字 1 字（竪点でつないだ場合は複数字）と、それに付く送り仮名・返り点・( )・{ }
  function Unit(base) {
    this.base = base;
    // [{k: 'k', t: 送り仮名} | {k: 'p', t: ( ) の中身（補読）} | {k: 'm'}（_ の位置）] を書かれた順に
    this.tail = [];
    this.yomi = null;      // { } で指定された読み（この字を読み替える仮名）
    this.marks = [];       // 返り点（名前に直したもの）
    this.alt = '';         // 代用表記で書かれた返り点（書かれたままの文字）
    this.failed = false;   // 返り点の対応が取れなかった
    this.children = [];    // この字を読んだ直後に返って読む字
    this.emitted = false;
    this.deferred = false; // 後から返って読む字か
    this.saidoku = false;
    this.henId = null;
    this.delMark = null;
    this.insMark = null;
  }
  Unit.prototype.okuri = function () {
    return this.tail.filter(function (x) { return x.k === 'k'; }).map(function (x) { return x.t; }).join('');
  };
  Unit.prototype.orig = function () { return this.base + this.okuri(); };

  function parse(text, warn, useAlt) {
    var s = Array.from(text); // サロゲートペアの漢字も 1 文字として扱う
    var i = 0, tokens = [];

    function group(closers) { // 開き括弧の次から閉じ括弧までを読む
      var j = i + 1;
      while (j < s.length && closers.indexOf(s[j]) < 0 && s[j] !== '\n') j++;
      if (j >= s.length || closers.indexOf(s[j]) < 0) {
        warn('括弧が閉じていません: ' + s.slice(i, i + 10).join(''));
        return null;
      }
      var body = s.slice(i + 1, j).join('');
      i = j + 1;
      return body;
    }

    function pushText(c) {
      var last = tokens[tokens.length - 1];
      if (last && last.type === 'text') last.t += c; else tokens.push({ type: 'text', t: c });
    }

    function unit() {
      var base = s[i];
      i++;
      // 竪点（代用表記では半角ハイフン）でつないだ熟語は一つの単位
      while (i + 1 < s.length && (s[i] === TATE || (useAlt && s[i] === '-')) && isKanji(s[i + 1])) {
        base += s[i + 1];
        i += 2;
      }
      var u = new Unit(base);
      while (i < s.length) {
        var c = s[i];
        if (isKana(c)) {
          var j = i;
          while (j < s.length && isKana(s[j])) j++;
          u.tail.push({ k: 'k', t: s.slice(i, j).join('') });
          i = j;
        } else if (has(MARK_NAME, c)) {
          u.marks.push(MARK_NAME[c]);
          i++;
        } else if (useAlt && has(ALT_NAME, c.toLowerCase())) {
          u.marks.push(ALT_NAME[c.toLowerCase()]);
          u.alt += c;
          i++;
        } else if (OPEN_SUPP.indexOf(c) >= 0) {
          var body = group(CLOSE_SUPP);
          if (body === null) break;
          if (body) u.tail.push({ k: 'p', t: body });
        } else if (HERE.indexOf(c) >= 0) {
          if (u.tail.some(function (x) { return x.k === 'm'; })) {
            warn('「' + base + '」に _ が複数あります。最初のものを使います');
          } else {
            u.tail.push({ k: 'm' });
          }
          i++;
        } else if (OPEN_YOMI.indexOf(c) >= 0) {
          var yomi = group(CLOSE_YOMI);
          if (yomi === null) break;
          if (u.yomi !== null) warn('「' + base + '」に { } が複数あります。最後のものを使います');
          if (yomi) u.yomi = yomi;
        } else {
          break;
        }
      }
      tokens.push(u);
    }

    while (i < s.length) {
      var c = s[i], body;
      if (isKanji(c)) {
        unit();
      } else if (OPEN_SUPP.indexOf(c) >= 0) {
        body = group(CLOSE_SUPP);
        if (body === null) { pushText(c); i++; } else if (body) tokens.push({ type: 'supp', t: body });
      } else if (OPEN_OKI.indexOf(c) >= 0) {
        body = group(CLOSE_OKI);
        if (body === null) { pushText(c); i++; } else if (body) tokens.push({ type: 'okiji', t: body });
      } else if (OPEN_YOMI.indexOf(c) >= 0) {
        warn('{ } が漢字の直後にありません（本文の文字として残します）');
        pushText(c);
        i++;
      } else if (has(MARK_NAME, c) || c === TATE) {
        warn('返り点 ' + c + ' が漢字に付いていません（無視します）');
        i++;
      } else {
        pushText(c);
        i++;
      }
    }
    return tokens;
  }

  // ---- 読む順の決定 -------------------------------------------------------

  // 返り点から、後で読む字かどうかと、記録する mark を決める
  function classify(u, warn, useSaidoku) {
    u.re = u.marks.indexOf('レ') >= 0;
    var series = u.marks.filter(function (m) { return m !== 'レ'; });
    if (series.length > 1) {
      warn('「' + u.base + '」に返り点が複数あります（' + series.join('') + '）。最初のものを使います');
    }
    u.series = series.length ? series[0] : null;
    u.start = u.series && has(START, u.series) ? u.series : null;
    u.deferred = u.re || (u.series !== null && !has(START, u.series));
    if (u.deferred) {
      var name = (u.series || '') + (u.re ? 'レ' : '');
      if (has(DEL_MARKS, name)) {
        u.delMark = name;
      } else {
        warn('「' + u.base + '」の返り点 ' + name + ' は mark の語彙にありません（mark を省きます）');
      }
      u.saidoku = useSaidoku && has(SAIDOKU, u.base);
    }
  }

  // 対応の取れない代用表記は、本文の数字・英字かもしれないので、消さずに残す
  function keepNote(u) {
    return u.alt ? '（「' + u.alt + '」は本文の文字として残します）' : '';
  }

  // units に children（直後に返って読む字）を設定する
  function readingOrder(units, warn) {
    function emit(i) {
      var u = units[i];
      u.emitted = true;
      // レ点: 一つ前の字に返る
      if (i > 0 && units[i - 1].re && !units[i - 1].emitted) {
        u.children.push(units[i - 1]);
        emit(i - 1);
      }
      // 一二点など: 次の返り点の付いた字に返る
      if (u.series && has(NEXT, u.series)) {
        var found = false;
        for (var j = i - 1; j >= 0; j--) {
          var t = units[j];
          if (!t.emitted && NEXT[u.series].indexOf(t.series) >= 0) {
            u.children.push(t);
            if (u.start && !u.re && has(PAIR_OK, t.series + u.start) && t.delMark === t.series) {
              t.insMark = u.start;
            }
            emit(j);
            found = true;
            break;
          }
        }
        if (!found && u.start) {
          u.failed = true;
          warn('「' + u.base + '」の ' + u.start + ' 点に対応する返り点が見つかりません' + keepNote(u));
        }
      }
    }

    units.forEach(function (u, i) { if (!u.deferred) emit(i); });
    units.forEach(function (u) {
      if (!u.emitted) {
        u.failed = true;
        warn('「' + u.base + '」の返り点（' + u.marks.join('') + '）の返る先が見つかりません。原文の位置のままにします' + keepNote(u));
        u.deferred = u.saidoku = false;
        u.delMark = null;
      }
    });
  }

  // ---- 出力 ---------------------------------------------------------------

  function Writer(o, warn) {
    this.p = o.prefix;
    this.withMark = o.mark;
    this.idPrefix = o.idPrefix;
    this.n = o.idStart;
    this.warn = warn;
  }
  Writer.prototype.newId = function () { return this.idPrefix + (this.n++); };
  Writer.prototype.del = function (orig, henId, mark) {
    var a = '';
    if (henId) a += ' henID=' + quoteAttr(henId);
    a += ' orig=' + quoteAttr(orig);
    if (mark && this.withMark) a += ' mark=' + quoteAttr(mark);
    return '<' + this.p + 'del' + a + '/>';
  };
  Writer.prototype.ins = function (text, henId, mark) {
    var a = '';
    if (henId) a += ' henID=' + quoteAttr(henId);
    if (mark && this.withMark) a += ' mark=' + quoteAttr(mark);
    return '<' + this.p + 'ins' + a + '>' + escapeText(text) + '</' + this.p + 'ins>';
  };
  Writer.prototype.supp = function (tail) { // ( ) で書かれた補読
    var self = this;
    return tail.filter(function (x) { return x.k === 'p'; }).map(function (x) { return self.ins(x.t); }).join('');
  };
  Writer.prototype.kids = function (u) { // u を読んだ直後に返って読む字
    var self = this;
    return u.children.map(function (c) { return self.landed(c); }).join('');
  };
  Writer.prototype.noKids = function (u) {
    this.warn('「' + u.base + '」の _ の位置に入る、返って読む字がありません');
  };
  Writer.prototype.landed = function (c) { // 返って読む字 c を、読む位置に書く
    var self = this, text;
    if (c.saidoku) {
      text = c.yomi;
      if (text === null) {
        text = SAIDOKU[c.base];
        this.warn('再読文字「' + c.base + '」の二度目の読みが { } で指定されていません。既定の「' + text + '」を使います');
      }
      return this.ins(text, c.henId, c.insMark) + this.kids(c);
    }
    // _ があれば、その位置に c の次に返って読む字を入れる
    var m = c.tail.findIndex(function (x) { return x.k === 'm'; });
    var before = m < 0 ? c.tail : c.tail.slice(0, m), after = m < 0 ? [] : c.tail.slice(m + 1);
    if (m >= 0 && !c.children.length) this.noKids(c);
    text = (c.yomi !== null ? c.yomi : c.base) +
      before.filter(function (x) { return x.k === 'k'; }).map(function (x) { return x.t; }).join('');
    return this.ins(text, c.henId, c.insMark) + this.supp(before) + this.kids(c) +
      after.map(function (x) { return self.ins(x.t); }).join('');
  };
  Writer.prototype.unit = function (u) {
    var self = this;
    if (u.deferred) { // 原文での位置
      if (u.saidoku) return escapeText(u.orig()) + this.del('', u.henId, u.delMark) + this.supp(u.tail);
      return this.del(u.orig(), u.henId, u.delMark);
    }
    // { } の付いた、返らない字: その場で読み替える
    var out = u.yomi !== null ? this.del(u.base, u.henId) + this.ins(u.yomi, u.henId) : escapeText(u.base);
    var placed = false;
    u.tail.forEach(function (x) {
      if (x.k === 'k') {
        out += escapeText(x.t);
      } else if (x.k === 'p') {
        out += self.ins(x.t);
      } else { // _ の位置に、返って読む字を入れる
        if (!u.children.length) self.noKids(u);
        out += self.kids(u);
        placed = true;
      }
    });
    return out + (placed ? '' : this.kids(u)) + (u.failed ? escapeText(u.alt) : '');
  };

  // 「。」（直後の閉じ括弧を含む）のあとに文境界を入れる。
  // s は本文の地の文（タグにする前の文字列）。( ) { } [ ] の中の「。」には入れない
  function addEos(s, prefix) {
    return s.replace(/。[」』）]*/g, function (m) { return m + '<' + prefix + 'eos/>'; });
  }

  var DEFAULTS = {
    prefix: 'ocx:',   // 要素名の接頭辞（'' で省略）
    mark: true,       // 返り点を mark 属性に記録する
    saidoku: true,    // 再読文字を自動で判定する
    alt: true,        // 代用表記（ﾚ 1 2 3 4 j c g k o h t、竪点の -）を返り点として扱う
    idPrefix: 'h',    // henID の接頭辞
    idStart: 1,       // henID の開始番号
    eos: false,       // 「。」のあとに eos を入れる
    doc: null         // {textID, corpusName} を指定すると doc 要素で囲む
  };

  function options(o) {
    var r = {};
    Object.keys(DEFAULTS).forEach(function (k) { r[k] = o && o[k] !== undefined ? o[k] : DEFAULTS[k]; });
    return r;
  }

  // 1 行（改行を含まない文字列）を変換する。{xml, nextId} を返す
  function convertLine(line, o, warn) {
    var tokens = parse(line, warn, o.alt);
    var units = tokens.filter(function (t) { return t instanceof Unit; });
    units.forEach(function (u) { classify(u, warn, o.saidoku); });
    readingOrder(units, warn);
    var w = new Writer(o, warn);
    var withEos = o.eos || o.doc;
    units.forEach(function (u) { if (u.deferred || u.yomi !== null) u.henId = w.newId(); });
    var xml = tokens.map(function (t) {
      if (t instanceof Unit) return w.unit(t);
      if (t.type === 'okiji') return w.del(t.t);
      if (t.type === 'supp') return w.ins(t.t);
      return withEos ? addEos(escapeText(t.t), o.prefix) : escapeText(t.t);
    }).join('');
    return { xml: xml, nextId: w.n };
  }

  /*
   * 返り点付きの漢文 text を変換する。
   * 戻り値: {xml: 変換結果, warnings: [{line: 行番号, message: 内容}]}
   */
  function convert(text, opts) {
    var o = options(opts);
    var warnings = [], n = o.idStart;
    var eosTag = '<' + o.prefix + 'eos/>';
    var lines = text.replace(/\r\n?/g, '\n').split('\n').map(function (line, idx) {
      var lo = options(o);
      lo.idStart = n;
      var r = convertLine(line, lo, function (m) { warnings.push({ line: idx + 1, message: m }); });
      n = r.nextId;
      if (o.doc && r.xml.trim() && !/eos\/>\s*$/.test(r.xml)) r.xml += eosTag;
      return r.xml;
    });
    var xml = lines.join('\n');
    if (o.doc) {
      var ns = o.prefix ? 'xmlns:ocx="https://openchj.github.io/ns/ocx"' : 'xmlns="https://openchj.github.io/ns/ocx"';
      xml = '<' + o.prefix + 'doc textID=' + quoteAttr(o.doc.textID || '') +
        ' corpusName=' + quoteAttr(o.doc.corpusName || '') + ' version="0.7" ' + ns + '>\n' +
        xml.replace(/\n+$/, '') + '\n</' + o.prefix + 'doc>\n';
    }
    return { xml: xml, warnings: warnings };
  }

  function unescapeText(s) {
    return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  }

  // 変換結果から解析用テキスト（タグを取り去った本文）を作る。eos は改行にする
  function analysisText(xml) {
    return unescapeText(xml.replace(/<(?:ocx:)?eos\/>\n?/g, '\n').replace(/<[^>]+>/g, ''));
  }

  // 変換結果から原文を復元する（del を @orig に置き換え、ins を取り除く）
  function restore(xml) {
    var s = xml.replace(/<(?:ocx:)?ins(?: [^>]*)?>[^<]*<\/(?:ocx:)?ins>/g, '')
      .replace(/<(?:ocx:)?del(?: [^>]*?)? orig="([^"]*)"[^>]*\/>/g, '$1')
      .replace(/<(?:ocx:)?eos\/>\n?/g, '\n').replace(/<[^>]+>/g, '');
    return unescapeText(s);
  }

  return {
    convert: convert,
    analysisText: analysisText,
    restore: restore,
    MARKS: Object.keys(MARK_NAME).concat([TATE]),
    MARK_NAME: MARK_NAME,
    ALT_NAME: ALT_NAME,
    TATE: TATE,
    SAIDOKU: SAIDOKU
  };
});
