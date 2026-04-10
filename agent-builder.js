(function () {
  var preview = document.getElementById('ab-preview');
  var btnCopy = document.getElementById('ab-copy');
  var btnDownload = document.getElementById('ab-download');
  var copyFeedback = document.getElementById('ab-copy-feedback');
  var btnBlank = document.getElementById('ab-template-blank');
  var btnExample = document.getElementById('ab-template-example');

  var caps = [
    { id: 'ab-cap-docs', line: 'Read approved help articles and summarize them for the customer' },
    { id: 'ab-cap-draft', line: 'Draft replies for a human to review before anything is sent' },
    { id: 'ab-cap-lookup', line: 'Look up order status when the customer provides a valid order number' },
    { id: 'ab-cap-handoff', line: 'Collect details and open a ticket for a specialist team' },
  ];

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function checkedCapLines() {
    var lines = [];
    caps.forEach(function (c) {
      var el = document.getElementById(c.id);
      if (el && el.checked) lines.push('• ' + c.line);
    });
    return lines;
  }

  function buildText() {
    var name = val('ab-name');
    var mission = val('ab-mission');
    var capLines = checkedCapLines();
    var mustNot = val('ab-must-not');
    var human = val('ab-human');
    var sources = val('ab-sources');

    var parts = [
      'AGENT BRIEF',
      '===========',
      '',
      'Name',
      '----',
      name || '(not filled in yet)',
      '',
      'Mission (one line)',
      '--------------------',
      mission || '(not filled in yet)',
      '',
      'Allowed to try',
      '--------------',
    ];

    if (capLines.length) {
      parts = parts.concat(capLines);
    } else {
      parts.push('(none selected — choose one or more above)');
    }

    parts.push('', 'Must never do', '-------------', mustNot || '(not filled in yet)', '', 'Human should take over when', '----------------------------', human || '(not filled in yet)', '');

    if (sources) {
      parts.push('Where answers should come from', '------------------------------', sources, '');
    } else {
      parts.push('Where answers should come from', '------------------------------', '(optional — not specified)', '');
    }

    return parts.join('\n');
  }

  function updatePreview() {
    if (preview) preview.textContent = buildText();
  }

  function clearAll() {
    var name = document.getElementById('ab-name');
    var mission = document.getElementById('ab-mission');
    var mustNot = document.getElementById('ab-must-not');
    var human = document.getElementById('ab-human');
    var sources = document.getElementById('ab-sources');
    if (name) name.value = '';
    if (mission) mission.value = '';
    if (mustNot) mustNot.value = '';
    if (human) human.value = '';
    if (sources) sources.value = '';
    caps.forEach(function (c) {
      var el = document.getElementById(c.id);
      if (el) el.checked = false;
    });
    updatePreview();
  }

  function applyExample() {
    var name = document.getElementById('ab-name');
    var mission = document.getElementById('ab-mission');
    var mustNot = document.getElementById('ab-must-not');
    var human = document.getElementById('ab-human');
    var sources = document.getElementById('ab-sources');
    if (name) name.value = 'Internal Order Help Agent';
    if (mission)
      mission.value =
        'Help employees answer customer order questions using only approved sources, and escalate anything outside policy.';
    var d = document.getElementById('ab-cap-docs');
    var dr = document.getElementById('ab-cap-draft');
    var lu = document.getElementById('ab-cap-lookup');
    var ho = document.getElementById('ab-cap-handoff');
    if (d) d.checked = true;
    if (dr) dr.checked = true;
    if (lu) lu.checked = true;
    if (ho) ho.checked = false;
    if (mustNot)
      mustNot.value =
        'Never change shipping addresses or payment methods. Never promise delivery dates not listed in the system. Never share employee-only pricing.';
    if (human)
      human.value =
        'A person must take over if the customer is angry, mentions legal action, requests a manager, or the issue is not covered by the help center.';
    if (sources) sources.value = 'Company help center (published articles only) + order lookup tool when an order number is provided.';
    updatePreview();
  }

  ['ab-name', 'ab-mission', 'ab-must-not', 'ab-human', 'ab-sources'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    }
  });

  caps.forEach(function (c) {
    var el = document.getElementById(c.id);
    if (el) el.addEventListener('change', updatePreview);
  });

  if (btnBlank) btnBlank.addEventListener('click', clearAll);
  if (btnExample) btnExample.addEventListener('click', applyExample);

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      var text = preview ? preview.textContent : '';
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            if (copyFeedback) copyFeedback.textContent = 'Copied to clipboard.';
            setTimeout(function () {
              if (copyFeedback) copyFeedback.textContent = '';
            }, 2500);
          },
          function () {
            if (copyFeedback) copyFeedback.textContent = 'Could not copy. Select the preview and copy manually.';
          }
        );
      } else if (copyFeedback) {
        copyFeedback.textContent = 'Clipboard not available in this browser.';
      }
    });
  }

  if (btnDownload) {
    btnDownload.addEventListener('click', function () {
      var text = preview ? preview.textContent : '';
      if (!text) return;
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'agent-brief.txt';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  updatePreview();
})();
