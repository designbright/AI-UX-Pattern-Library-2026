(function () {
  var modeInputs = document.querySelectorAll('input[name="pb-mode"]');
  var flowAssistant = document.getElementById('pb-flow-assistant');
  var flowKb = document.getElementById('pb-flow-kb');
  var stepLabel = document.getElementById('pb-step-label');
  var btnBack = document.getElementById('pb-back');
  var btnNext = document.getElementById('pb-next');
  var preview = document.getElementById('pb-preview');
  var btnCopy = document.getElementById('pb-copy');
  var btnDownload = document.getElementById('pb-download');
  var copyFeedback = document.getElementById('pb-copy-feedback');
  var btnBlank = document.getElementById('pb-template-blank');
  var btnTplAssistant = document.getElementById('pb-template-assistant-example');
  var btnTplKb = document.getElementById('pb-template-kb-example');

  var fields = {
    assistant: ['pb-audience', 'pb-should-do', 'pb-avoid', 'pb-tone'],
    kb: ['pb-kb-title', 'pb-kb-summary', 'pb-kb-keypoints', 'pb-kb-when'],
  };

  var currentMode = 'assistant';
  var currentStep = 1;
  var totalSteps = 4;

  function getMode() {
    var checked = document.querySelector('input[name="pb-mode"]:checked');
    return checked ? checked.value : 'assistant';
  }

  function setTemplateButtonsVisibility() {
    var m = getMode();
    if (btnTplAssistant) btnTplAssistant.classList.toggle('hidden', m !== 'assistant');
    if (btnTplKb) btnTplKb.classList.toggle('hidden', m !== 'kb');
  }

  function showStep() {
    var m = getMode();
    currentMode = m;
    var isAssistant = m === 'assistant';
    flowAssistant.classList.toggle('hidden', !isAssistant);
    flowKb.classList.toggle('hidden', isAssistant);

    var selector = isAssistant ? '.pb-step-assistant' : '.pb-step-kb';
    var steps = document.querySelectorAll(selector);
    steps.forEach(function (el) {
      var n = parseInt(el.getAttribute('data-step'), 10);
      el.classList.toggle('hidden', n !== currentStep);
    });

    if (stepLabel) {
      stepLabel.textContent = 'Step ' + currentStep + ' of ' + totalSteps;
    }
    if (btnBack) btnBack.disabled = currentStep <= 1;
    if (btnNext) btnNext.textContent = currentStep >= totalSteps ? 'Done' : 'Next';

    setTemplateButtonsVisibility();
  }

  function gatherAssistant() {
    return {
      audience: (document.getElementById('pb-audience') || {}).value || '',
      shouldDo: (document.getElementById('pb-should-do') || {}).value || '',
      avoid: (document.getElementById('pb-avoid') || {}).value || '',
      tone: (document.getElementById('pb-tone') || {}).value || '',
    };
  }

  function gatherKb() {
    return {
      title: (document.getElementById('pb-kb-title') || {}).value || '',
      summary: (document.getElementById('pb-kb-summary') || {}).value || '',
      keypoints: (document.getElementById('pb-kb-keypoints') || {}).value || '',
      when: (document.getElementById('pb-kb-when') || {}).value || '',
    };
  }

  function buildAssistantText() {
    var d = gatherAssistant();
    var lines = [
      'ASSISTANT INSTRUCTIONS',
      '====================',
      '',
      'Who this is for',
      '----------------',
      d.audience.trim() || '(not filled in yet)',
      '',
      'What the assistant should do',
      '----------------------------',
      d.shouldDo.trim() || '(not filled in yet)',
      '',
      'What the assistant should avoid',
      '--------------------------------',
      d.avoid.trim() || '(not filled in yet)',
      '',
      'Tone and style',
      '--------------',
      d.tone.trim() || '(not filled in yet)',
      '',
    ];
    return lines.join('\n');
  }

  function buildKbText() {
    var d = gatherKb();
    var lines = [
      'KNOWLEDGE BASE ARTICLE',
      '======================',
      '',
      'Title',
      '-----',
      d.title.trim() || '(not filled in yet)',
      '',
      'Summary',
      '-------',
      d.summary.trim() || '(not filled in yet)',
      '',
      'Key facts or steps',
      '------------------',
      d.keypoints.trim() || '(not filled in yet)',
      '',
      'When this applies',
      '-----------------',
      d.when.trim() || '(not filled in yet)',
      '',
    ];
    return lines.join('\n');
  }

  function updatePreview() {
    if (!preview) return;
    preview.textContent = getMode() === 'assistant' ? buildAssistantText() : buildKbText();
  }

  function clearAllFields() {
    fields.assistant.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    fields.kb.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    currentStep = 1;
    showStep();
    updatePreview();
  }

  function applyAssistantTemplate() {
    var a = document.getElementById('pb-audience');
    var s = document.getElementById('pb-should-do');
    var v = document.getElementById('pb-avoid');
    var t = document.getElementById('pb-tone');
    if (a) a.value = 'Website visitors who need help with orders, shipping, and returns.';
    if (s)
      s.value =
        'Answer questions using only approved help articles. If you are not sure, say so and offer to connect them with a person. Keep replies short and actionable.';
    if (v)
      v.value =
        'Never share full payment details or passwords. Never promise a refund outside the published policy. Do not invent product features or policies.';
    if (t) t.value = 'Warm, clear, and professional—like a helpful store associate.';
    currentStep = 1;
    showStep();
    updatePreview();
  }

  function applyKbTemplate() {
    var title = document.getElementById('pb-kb-title');
    var sum = document.getElementById('pb-kb-summary');
    var keys = document.getElementById('pb-kb-keypoints');
    var when = document.getElementById('pb-kb-when');
    if (title) title.value = 'Return policy for online orders';
    if (sum)
      sum.value =
        'Most items can be returned within 30 days of delivery for a full refund if unused and in original packaging, unless marked final sale.';
    if (keys)
      keys.value =
        '• Start a return from your account under Orders.\n• Refunds usually post within 5–7 business days after we receive the item.\n• Final sale items are labeled at checkout and cannot be returned.';
    if (when)
      when.value =
        'Applies to orders shipped in the United States. Policy updated January 2025. In-store purchases follow the receipt policy.';
    currentStep = 1;
    showStep();
    updatePreview();
  }

  modeInputs.forEach(function (radio) {
    radio.addEventListener('change', function () {
      currentStep = 1;
      showStep();
      updatePreview();
    });
  });

  if (btnBack) {
    btnBack.addEventListener('click', function () {
      if (currentStep > 1) {
        currentStep -= 1;
        showStep();
      }
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', function () {
      if (currentStep < totalSteps) {
        currentStep += 1;
        showStep();
      }
    });
  }

  if (btnBlank) {
    btnBlank.addEventListener('click', function () {
      clearAllFields();
    });
  }

  if (btnTplAssistant) {
    btnTplAssistant.addEventListener('click', function () {
      applyAssistantTemplate();
    });
  }

  if (btnTplKb) {
    btnTplKb.addEventListener('click', function () {
      applyKbTemplate();
    });
  }

  fields.assistant.concat(fields.kb).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    }
  });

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
      } else {
        if (copyFeedback) copyFeedback.textContent = 'Clipboard not available in this browser.';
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
      a.download = getMode() === 'assistant' ? 'assistant-instructions.txt' : 'knowledge-base-article.txt';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  showStep();
  updatePreview();
})();
