/* 返り点付き漢文の OCX 変換ツール（kunten2ocx.md）の画面の動作 */
(function () {
  'use strict';
  var k = window.kunten2ocx;
  var $ = function (id) { return document.getElementById(id); };
  var input = $('k2o-in'), output = $('k2o-out');
  if (!k || !input || !output) return;

  var SAMPLE = '「我垢穢ヲ不{ズ}㆑猒」ト云テ\n可{ベ}㆑死_シ\n不㆑知㆓其人㆒\n未ダ{ズ}㆑知ラ\n使㆓人(ヲシテ)往㆒\n學(て)[而]時(に)習(ふ)㆑之(を)，不{ず}㆓亦(た)說(しから)㆒乎。';

  // 返り点などを入力するボタン
  var keys = $('k2o-keys');
  var NAMES = { '㆐': '竪点' };
  Object.keys(k.MARK_NAME).forEach(function (c) { NAMES[c] = k.MARK_NAME[c] + '点'; });
  function addKey(label, text, title, word) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.title = title;
    b.setAttribute('aria-label', title);
    if (word) b.className = 'k2o-word';
    b.addEventListener('click', function () { insert(text); });
    keys.appendChild(b);
  }
  // ボタンの表示は普通の文字にする（漢文用記号は字形が小さく、見分けにくいため）
  k.MARKS.forEach(function (c) { addKey(k.MARK_NAME[c] || '竪', c, NAMES[c] + 'を入力'); });
  addKey('( )', '()', '補読の括弧を入力', true);
  addKey('{ }', '{}', '読み替えの括弧を入力', true);
  addKey('[ ]', '[]', '置き字の括弧を入力', true);
  addKey('_', '_', '返って読む字を入れる位置を入力', true);
  var sample = document.createElement('button');
  sample.type = 'button';
  sample.className = 'k2o-word';
  sample.textContent = '例を入れる';
  sample.addEventListener('click', function () { input.value = SAMPLE; input.focus(); run(); });
  keys.appendChild(sample);

  // カーソルの位置に文字を入れる。括弧は、選択範囲を囲むか、中にカーソルを置く
  function insert(text) {
    var s = input.selectionStart, e = input.selectionEnd, v = input.value;
    var pos;
    if (text.length === 2 && (text === '()' || text === '{}' || text === '[]')) {
      var sel = v.slice(s, e);
      input.value = v.slice(0, s) + text[0] + sel + text[1] + v.slice(e);
      pos = sel ? e + 2 : s + 1;
    } else {
      input.value = v.slice(0, s) + text + v.slice(e);
      pos = s + text.length;
    }
    input.focus();
    input.setSelectionRange(pos, pos);
    run();
  }

  function run() {
    var opts = {
      mark: $('k2o-mark').checked,
      saidoku: $('k2o-saidoku').checked,
      alt: $('k2o-alt').checked,
      prefix: $('k2o-prefix').checked ? 'ocx:' : '',
      eos: $('k2o-eos').checked,
      doc: $('k2o-doc').checked ? { textID: $('k2o-textid').value, corpusName: $('k2o-corpus').value } : null
    };
    var r = k.convert(input.value, opts);
    output.value = r.xml;
    $('k2o-text').textContent = k.analysisText(r.xml).replace(/^\n+|\n+$/g, '');
    $('k2o-orig').textContent = k.restore(r.xml).replace(/^\n+|\n+$/g, '');
    var list = $('k2o-warn');
    list.textContent = '';
    r.warnings.forEach(function (w) {
      var li = document.createElement('li');
      li.textContent = w.line + ' 行目: ' + w.message;
      list.appendChild(li);
    });
    $('k2o-copied').textContent = '';
  }

  input.addEventListener('input', run);
  ['k2o-mark', 'k2o-saidoku', 'k2o-alt', 'k2o-prefix', 'k2o-eos', 'k2o-doc'].forEach(function (id) {
    $(id).addEventListener('change', run);
  });
  ['k2o-textid', 'k2o-corpus'].forEach(function (id) { $(id).addEventListener('input', run); });

  $('k2o-copy').addEventListener('click', function () {
    var done = function () { $('k2o-copied').textContent = 'コピーしました'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(output.value).then(done, function () {
        output.select();
        document.execCommand('copy');
        done();
      });
    } else {
      output.select();
      document.execCommand('copy');
      done();
    }
  });

  input.value = SAMPLE;
  run();
})();
