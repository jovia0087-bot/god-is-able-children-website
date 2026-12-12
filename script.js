(() => {
  'use strict';
  const config = window.GIA_CONFIG || {};
  const text = (value) => typeof value === 'string' ? value.trim() : '';
  const validEmail = (value) => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value);
  const dialNumber = (value) => {
    const number = text(value).replace(/[\s().-]/g, '');
    if (!/^\+?\d{7,15}$/.test(number)) return '';
    return /^0\d{9}$/.test(number) ? `+256${number.slice(1)}` : number;
  };
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#primary-nav');
  const menuLabel = document.querySelector('.menu-label');
  function closeMenu() {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuLabel.textContent = 'Menu';
  }
  if (menuButton && navigation) {
    menuButton.hidden = false;
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      navigation.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuLabel.textContent = open ? 'Close' : 'Menu';
    });
    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.site-header')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuButton.focus();
      }
    });
    window.matchMedia('(max-width: 1180px)').addEventListener('change', closeMenu);
    document.documentElement.classList.add('js');
  }
  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
  document.querySelectorAll('[data-org-field]').forEach((element) => {
    const value = text(config[element.dataset.orgField]);
    if (value) element.textContent = value;
  });
  function makeLink(href, label) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    return link;
  }
  for (const [key, slot] of [['phone', 'phone'], ['phoneTwo', 'phone-two']]) {
    const number = dialNumber(config[key]);
    if (!number) continue;
    document.querySelectorAll(`[data-call="${key}"]`).forEach((link) => {
      link.href = `tel:${number}`;
      if (link.hasAttribute('data-phone-label')) link.textContent = text(config[key]);
    });
    document.querySelectorAll(`[data-contact="${slot}"]`).forEach((element) => {
      element.replaceChildren(makeLink(`tel:${number}`, text(config[key])));
    });
  }
  const whatsappPhone = dialNumber(config.whatsappPhone);
  if (whatsappPhone) {
    document.querySelectorAll('[data-whatsapp]').forEach((link) => {
      link.href = `https://wa.me/${whatsappPhone.replace(/^\+/, '')}`;
    });
  }
  // Legacy school contact slots also use the client's shared number by default.
  const schoolPhone = dialNumber(config.schoolPhone || config.phone);
  if (schoolPhone) {
    document.querySelectorAll('[data-contact="school-phone"]').forEach((element) => {
      element.replaceChildren(makeLink(`tel:${schoolPhone}`, text(config.schoolPhone || config.phone)));
    });
  }
  for (const [key, slot] of [['email', 'email'], ['emailTwo', 'email-two']]) {
    const address = text(config[key]);
    if (!validEmail(address)) continue;
    document.querySelectorAll(`[data-contact="${slot}"]`).forEach((element) => {
      element.replaceChildren(makeLink(`mailto:${address}`, address));
    });
  }
  document.querySelectorAll('[data-email-link]').forEach((link) => {
    const address = text(config.enquiryEmail || config.email);
    if (validEmail(address)) link.href = `mailto:${address}`;
  });
  const topics = {
    general: ['General enquiry', 'Write your enquiry.', 'Tell us about your enquiry and how to reach you. Email and village or area are optional.'],
    programs: ['Our work', 'Ask about our work.', 'Ask about the school or the wider Help Centre work.'],
    school: ['School & Day Care', 'School and day care enquiries.', 'Ask about admissions, classes, fees, or day care arrangements.'],
    'help-centre': ['Family and community support enquiry', 'Help Centre enquiries.', 'Ask what family or community support is currently available.'],
    'learning-support': ['Learning-materials support enquiry', 'Ask about learning materials.', 'Learning-materials assistance is proposed and depends on confirmed needs and available resources. Sending an enquiry does not guarantee assistance.'],
    volunteering: ['Volunteering', 'Share your time and skills.', 'Tell us about your time and skills, and ask about current opportunities.'],
    supplies: ['Supplies', 'Help with the right supplies.', 'Ask about current needs and suitable collection or delivery arrangements.'],
    partnerships: ['Partnerships', 'Explore a shared purpose.', 'Tell us about a possible partnership supporting the school or community work.'],
    giving: ['Giving', 'Discuss support for our work.', 'Ask about current needs, how support could be used, and suitable arrangements.'],
  };
  const requested = new URLSearchParams(window.location.search).get('topic');
  const topic = Object.hasOwn(topics, requested) ? requested : 'general';
  const select = document.querySelector('#enquiry-topic');
  if (select) select.value = topic;
  const heading = document.querySelector('[data-enquiry-heading]');
  const description = document.querySelector('[data-enquiry-description]');
  function updateEnquiryDetails() {
    const selected = select && Object.hasOwn(topics, select.value) ? select.value : topic;
    if (heading) heading.textContent = topics[selected][1];
    if (description) description.textContent = topics[selected][2];
  }
  if (select) select.addEventListener('change', updateEnquiryDetails);
  updateEnquiryDetails();
  const confirmationPage = document.querySelector('[data-enquiry-confirmation]');
  const receipt = new URLSearchParams(window.location.search).get('receipt');
  if (confirmationPage && /^[a-z0-9-]{16,80}$/i.test(receipt || '') && 'BroadcastChannel' in window) {
    try {
      const channel = new BroadcastChannel('gia-enquiry-confirmation');
      channel.postMessage({ type: 'enquiry-submitted', receipt });
      channel.close();
    } catch { /* The confirmation page remains usable without cross-tab updates. */ }
  }
  const form = document.querySelector('.contact-form');
  if (form) {
    const nameInput = form.querySelector('#sender-name');
    const phoneInput = form.querySelector('#sender-phone');
    const emailInput = form.querySelector('#sender-email');
    const areaInput = form.querySelector('#sender-area');
    const messageInput = form.querySelector('#enquiry-message');
    const submitButton = form.querySelector('.send-message-button');
    const status = form.querySelector('#form-status');
    const fallback = form.querySelector('#form-fallback');
    const copyStatus = fallback.querySelector('.copy-status');
    const nextInput = form.elements.namedItem('_next');
    const confirmationUrl = nextInput.value;
    let sending = false;
    let pendingReceipt = '';

    function showStatus(message, state) {
      status.textContent = message;
      status.dataset.state = state;
      status.hidden = false;
    }
    function clearFeedback() {
      status.hidden = true;
      status.textContent = '';
      delete status.dataset.state;
      fallback.hidden = true;
      copyStatus.textContent = '';
    }
    function allowEditing() {
      sending = false;
      pendingReceipt = '';
      submitButton.disabled = false;
      submitButton.textContent = 'Send message';
      clearFeedback();
    }
    // Only the provider's return to our confirmation page acknowledges submission.
    // A failed request or blocked new tab never clears the visitor's entries.
    if ('BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel('gia-enquiry-confirmation');
        channel.addEventListener('message', (event) => {
          if (!sending || !pendingReceipt || event.data?.type !== 'enquiry-submitted' || event.data.receipt !== pendingReceipt) return;
          form.reset();
          showStatus('Your enquiry has been submitted for email delivery to our team.', 'success');
        });
      } catch { /* The visitor can still read the sending result in the new tab. */ }
    }
    [nameInput, phoneInput, emailInput, messageInput].forEach((input) => {
      input.addEventListener('input', () => input.setCustomValidity(''));
    });
    form.addEventListener('input', allowEditing);
    form.addEventListener('reset', () => {
      [nameInput, phoneInput, emailInput, messageInput].forEach((input) => input.setCustomValidity(''));
      allowEditing();
      setTimeout(() => {
        if (select) select.value = topic;
        updateEnquiryDetails();
      }, 0);
    });
    form.addEventListener('formdata', (event) => {
      const fields = event.formData;
      fields.set('topic', Object.hasOwn(topics, select.value) ? topics[select.value][0] : topics.general[0]);
      for (const key of ['name', 'phone', 'email', 'area', 'message']) {
        const value = text(fields.get(key));
        if (value) fields.set(key, value);
        else fields.delete(key);
      }
    });
    form.addEventListener('submit', (event) => {
      if (sending || !form.reportValidity()) {
        event.preventDefault();
        return;
      }
      const checks = [
        [nameInput, !text(nameInput.value), 'Please enter your name.'],
        [phoneInput, !dialNumber(phoneInput.value), 'Enter a valid phone number where we can reach you.'],
        [emailInput, text(emailInput.value) && !validEmail(text(emailInput.value)), 'Enter a valid email address, or leave this field empty.'],
        [messageInput, !text(messageInput.value), 'Please write your message.'],
      ];
      for (const [input, invalid, message] of checks) {
        if (!invalid) continue;
        event.preventDefault();
        input.setCustomValidity(message);
        input.reportValidity();
        return;
      }
      const address = text(config.enquiryEmail || config.email);
      if (!validEmail(address) || text(form.elements.namedItem('_honey').value)) {
        event.preventDefault();
        showStatus('This message could not be sent. Please contact our team by WhatsApp, email, or phone.', 'error');
        fallback.hidden = false;
        return;
      }
      const label = Object.hasOwn(topics, select.value) ? topics[select.value][0] : topics.general[0];
      form.action = `https://formsubmit.co/${address}`;
      form.elements.namedItem('_subject').value = label + ' — ' + (text(config.organisationName) || 'God Is Able Help Children Uganda Ltd');
      form.elements.namedItem('_url').value = text(config.enquiryFormUrl) || form.elements.namedItem('_url').defaultValue;
      pendingReceipt = window.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      const next = new URL(confirmationUrl);
      next.searchParams.set('receipt', pendingReceipt);
      nextInput.value = next.href;
      sending = true;
      showStatus('Check the new tab for the sending result. Your details remain here until confirmation returns.', 'sending');
      fallback.hidden = false;
      // Let the browser submit all enabled fields. Never disable the fieldset.
      setTimeout(() => {
        if (!sending) return;
        submitButton.disabled = true;
        submitButton.textContent = 'Check the confirmation tab';
      }, 0);
    });
    fallback.querySelector('.edit-message').addEventListener('click', () => {
      allowEditing();
      nameInput.focus();
    });
    fallback.querySelector('.copy-message').addEventListener('click', async () => {
      const message = [
        `Name: ${text(nameInput.value)}`,
        `Phone: ${text(phoneInput.value)}`,
        ...(text(emailInput.value) ? [`Email: ${text(emailInput.value)}`] : []),
        ...(text(areaInput.value) ? [`Village or area: ${text(areaInput.value)}`] : []),
        `Enquiry: ${Object.hasOwn(topics, select.value) ? topics[select.value][0] : topics.general[0]}`,
        '',
        text(messageInput.value),
      ].join('\n');
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(message);
        copyStatus.textContent = 'Copied. You can paste your message into WhatsApp or an email.';
      } catch {
        messageInput.focus();
        messageInput.select();
        copyStatus.textContent = 'Select and copy your message above, then paste it into WhatsApp or an email.';
      }
    });
  }
})();
