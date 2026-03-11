(function () {
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var thread = document.getElementById('chat-thread');
  var starters = document.getElementById('suggested-starters');

  var replies = [
    'Got it. In a real app, this would be a model response.',
    'Thanks for your message. This is a simulated reply.',
    'Noted. You can add more patterns to this library later.',
    '__RICH__',
  ];

  var richTextReply =
    '<p class="mb-2">Okay, here\'s an example of how I can respond with rich text:</p>' +
    '<p class="mb-2">Here is <strong>bold</strong>, <em>italic</em>, and <u>underlined</u> text in one sentence.</p>' +
    '<p class="mb-2">A short list:</p>' +
    '<ul class="list-disc list-inside mb-2 space-y-0.5">' +
    '<li>First bullet item</li><li>Second bullet item</li><li>Third bullet item</li>' +
    '</ul>' +
    '<p class="mb-2">A simple table:</p>' +
    '<table class="w-full border border-gray-300 text-left text-sm mb-0">' +
    '<thead><tr class="bg-gray-200"><th class="border border-gray-300 px-2 py-1">Column A</th><th class="border border-gray-300 px-2 py-1">Column B</th></tr></thead>' +
    '<tbody>' +
    '<tr><td class="border border-gray-300 px-2 py-1">Row 1</td><td class="border border-gray-300 px-2 py-1">Value</td></tr>' +
    '<tr><td class="border border-gray-300 px-2 py-1">Row 2</td><td class="border border-gray-300 px-2 py-1">Value</td></tr>' +
    '</tbody></table>';

  var whatCanYouDoReply =
    '<p class="mb-2">Here\'s what an assistant in a <strong>Conversational UI</strong> can do and why it\'s useful.</p>' +
    '<p class="mb-1 font-medium text-gray-700">What it can do:</p>' +
    '<ul class="list-disc list-inside mb-2 space-y-0.5">' +
    '<li><strong>Answer questions</strong> in natural language</li>' +
    '<li><strong>Summarize</strong> long content or threads</li>' +
    '<li><strong>Suggest next steps</strong> based on context</li>' +
    '<li><strong>Do tasks</strong> (e.g. &quot;schedule a meeting&quot;, &quot;find that doc&quot;)</li>' +
    '</ul>' +
    '<p class="mb-1 font-medium text-gray-700">Value for you:</p>' +
    '<ul class="list-disc list-inside mb-0">' +
    '<li><em>Speed</em> — get answers without hunting through menus</li>' +
    '<li><em>Clarity</em> — one place to ask instead of learning every screen</li>' +
    '<li><em>Less cognitive load</em> — converse instead of memorizing flows</li>' +
    '</ul>';

  var valueReply =
    '<p class="mb-2">The main <strong>value</strong> an AI assistant brings in this pattern:</p>' +
    '<ul class="list-disc list-inside mb-2 space-y-0.5">' +
    '<li><strong>Speed</strong> — answers and actions without clicking through multiple UIs</li>' +
    '<li><strong>Clarity</strong> — you ask in your words; the system interprets intent</li>' +
    '<li><strong>One place</strong> — same chat for questions, summaries, and tasks</li>' +
    '<li><strong>Lower cognitive load</strong> — no need to learn every menu or shortcut</li>' +
    '</ul>' +
    '<p class="mb-0">That makes it easier to explore and get things done.</p>';

  var patternReply =
    '<p class="mb-2">Why <strong>Conversational UI</strong> works well as an AI pattern:</p>' +
    '<ul class="list-disc list-inside mb-0 space-y-0.5">' +
    '<li><strong>Familiar</strong> — chat is a known mental model; people know how to take turns.</li>' +
    '<li><strong>Flexible</strong> — many intents in one place (ask, do, explore) without separate screens.</li>' +
    '<li><strong>Good for exploration</strong> — users can refine with follow-ups instead of starting over.</li>' +
    '</ul>';

  var followUps = ['Tell me more', 'Give an example', 'Show me rich text', 'Try something else'];
  var whatCanYouDoFollowUps = ['What value does it bring?', 'Why is this pattern useful?'];
  var replyDelay = 600;

  function hideStarters() {
    if (starters) starters.hidden = true;
  }

  function showTypingIndicator() {
    var wrap = document.createElement('div');
    wrap.className = 'flex justify-start';
    wrap.setAttribute('data-typing-indicator', 'true');
    var bubble = document.createElement('div');
    bubble.className = 'max-w-[85%] sm:max-w-md rounded-lg rounded-tl-none bg-gray-100 px-4 py-2 text-gray-800 text-sm';
    bubble.innerHTML = '<span class="font-medium text-gray-500 text-xs">Assistant</span><p class="mt-1 typing-dots" aria-hidden="true"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></p>';
    wrap.appendChild(bubble);
    thread.appendChild(wrap);
    thread.scrollTop = thread.scrollHeight;
    return wrap;
  }

  function removeTypingIndicator(typingEl) {
    if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
  }

  function addFollowUps(container, onSelect, chips) {
    var labels = chips || followUps;
    var row = document.createElement('div');
    row.className = 'flex flex-wrap gap-2 mt-2';
    labels.forEach(function (label) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'follow-up-chip text-xs text-gray-600 hover:text-gray-900 underline focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1 rounded';
      btn.textContent = label;
      btn.addEventListener('click', function () {
        onSelect(label);
      });
      row.appendChild(btn);
    });
    container.appendChild(row);
  }

  function getReplyHtml(contentKey) {
    if (contentKey === '__RICH__') return richTextReply;
    if (contentKey === '__WHAT_CAN_YOU_DO__') return whatCanYouDoReply;
    if (contentKey === '__VALUE_REPLY__') return valueReply;
    if (contentKey === '__PATTERN_REPLY__') return patternReply;
    return null;
  }

  function addMessage(text, isUser, customFollowUps) {
    var wrap = document.createElement('div');
    wrap.className = isUser ? 'flex justify-end' : 'flex justify-start';

    var bubble = document.createElement('div');
    bubble.className = isUser
      ? 'max-w-[85%] sm:max-w-md rounded-lg rounded-tr-none bg-gray-800 px-4 py-2 text-white text-sm'
      : 'max-w-[85%] sm:max-w-md rounded-lg rounded-tl-none bg-gray-100 px-4 py-2 text-gray-800 text-sm';

    if (!isUser) {
      var label = document.createElement('span');
      label.className = 'font-medium text-gray-500 text-xs';
      label.textContent = 'Assistant';
      bubble.appendChild(label);
      var body = document.createElement('div');
      body.className = 'mt-1';
      var html = getReplyHtml(text);
      if (html) {
        body.innerHTML = html;
      } else {
        body.textContent = text;
      }
      bubble.appendChild(body);
      addFollowUps(bubble, function (prompt) {
        sendUserMessage(prompt);
      }, customFollowUps);
    } else {
      bubble.textContent = text;
    }

    wrap.appendChild(bubble);
    thread.appendChild(wrap);
    thread.scrollTop = thread.scrollHeight;
  }

  function normalize(msg) {
    return (msg || '').trim().toLowerCase();
  }

  function isRichTextRequest(msg) {
    var n = normalize(msg);
    return n === 'show me rich text' || n === 'show me rich text responses';
  }

  function getReplyForMessage(trimmed) {
    var n = normalize(trimmed);
    if (n === 'show me rich text' || n === 'show me rich text responses') {
      return { content: '__RICH__', followUps: null };
    }
    if (n === 'what can you do?') {
      return { content: '__WHAT_CAN_YOU_DO__', followUps: whatCanYouDoFollowUps };
    }
    if (n === 'what value does it bring?') {
      return { content: '__VALUE_REPLY__', followUps: null };
    }
    if (n === 'why is this pattern useful?') {
      return { content: '__PATTERN_REPLY__', followUps: null };
    }
    return {
      content: replies[Math.floor(Math.random() * replies.length)],
      followUps: null,
    };
  }

  function sendUserMessage(text) {
    if (!text || !text.trim()) return;
    hideStarters();
    var trimmed = text.trim();
    addMessage(trimmed, true);
    input.value = '';

    var typingEl = showTypingIndicator();
    var replyPayload = getReplyForMessage(trimmed);

    setTimeout(function () {
      removeTypingIndicator(typingEl);
      addMessage(replyPayload.content, false, replyPayload.followUps);
    }, replyDelay);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    sendUserMessage(input.value);
  });

  if (starters) {
    [].slice.call(starters.querySelectorAll('.suggested-chip')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var prompt = btn.getAttribute('data-prompt');
        if (prompt) sendUserMessage(prompt);
      });
    });
  }
})();
