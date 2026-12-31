(function () {
  'use strict';

  // 1. Load the chat box styles
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'assets/assistant.css';
  document.head.appendChild(css);

  // A small helper that creates one element and puts it on the page
  function make(tag, className, parent, text) {
    var element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  // 2. Build the button and the chat box once the styles are ready
  css.addEventListener('load', function () {
    var button = make('button', 'va-button', document.body);
    // Person inside a chat bubble
    button.innerHTML =
      '<svg class="va-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M5 2.5h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-4.5L12 22l-2.5-3.5H5a3 3 0 0 1-3-3v-10a3 3 0 0 1 3-3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<circle cx="12" cy="8.2" r="2.4" fill="currentColor"/>' +
      '<path d="M7.5 15.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4z" fill="currentColor"/>' +
      '</svg><span>Chat with us</span>';
    var panel = make('section', 'va-panel', document.body);
    var head = make('div', 'va-head', panel);
    make('span', 'va-title', head, 'Portfolio assistant');
    var closeButton = make('button', 'va-close', head, '\u00d7');
    var messages = make('div', 'va-messages', panel);
    var form = make('form', 'va-form', panel);
    var input = make('input', 'va-input', form);
    var send = make('button', 'va-send', form, 'Send');

    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Portfolio assistant');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close chat');
    messages.setAttribute('role', 'log');
    input.placeholder = 'Ask a question';
    input.maxLength = 300;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Your question');

    // 3. Open and close the chat box
    function setOpen(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      (open ? input : button).focus();
    }

    button.addEventListener('click', function () { setOpen(panel.hidden); });
    closeButton.addEventListener('click', function () { setOpen(false); });
    panel.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false);
    });

    // 4. Add one message to the chat
    function addMessage(text, who) {
      var bubble = make('div', 'va-message va-' + who, messages, text);
      messages.scrollTop = messages.scrollHeight;
      return bubble;
    }

    addMessage("Hi! I'm an AI assistant. Ask me about Himal's projects, skills or availability.", 'bot');

    // 5. Send the question to your backend and show the answer
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var question = input.value.trim();
      if (!question || send.disabled) return;

      addMessage(question, 'user');
      input.value = '';
      send.disabled = true;
      var reply = addMessage('Thinking...', 'bot');

      try {
        var response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: question })
        });
        var data = await response.json();
        reply.textContent = data.answer || data.error;
      } catch (error) {
        reply.textContent = 'Sorry, I could not connect. Please try again.';
      }

      messages.scrollTop = messages.scrollHeight;
      send.disabled = false;
      input.focus();
    });
  });
})();