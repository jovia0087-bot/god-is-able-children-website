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
  const form = document.querySelector('.contact-form');
  if (form) {
    const fieldset = form.querySelector('.enquiry-fields');
    const nameInput = form.querySelector('#sender-name');
    const phoneInput = form.querySelector('#sender-phone');
    const emailInput = form.querySelector('#sender-email');
    const areaInput = form.querySelector('#sender-area');
    const messageInput = form.querySelector('#enquiry-message');
    const submitButton = form.querySelector('.send-message-button');
    const status = form.querySelector('#form-status');
    const fallback = form.querySelector('#form-fallback');
    const copyStatus = fallback.querySelector('.copy-status');
    let sending = false;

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
    [nameInput, phoneInput, emailInput, messageInput].forEach((input) => {
      input.addEventListener('input', () => input.setCustomValidity(''));
    });
    form.addEventListener('input', () => {
      if (!sending) clearFeedback();
    });
    form.addEventListener('reset', () => {
      [nameInput, phoneInput, emailInput, messageInput].forEach((input) => input.setCustomValidity(''));
      if (!sending) clearFeedback();
      setTimeout(() => {
        if (select) select.value = topic;
        updateEnquiryDetails();
      }, 0);
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending || !form.reportValidity()) return;
      if (!text(nameInput.value)) {
        nameInput.setCustomValidity('Please enter your name.');
        nameInput.reportValidity();
        return;
      }
      const replyPhone = text(phoneInput.value);
      const replyEmail = text(emailInput.value);
      if (!dialNumber(replyPhone)) {
        phoneInput.setCustomValidity('Enter a valid phone number where we can reach you.');
        phoneInput.reportValidity();
        return;
      }
      if (replyEmail && !validEmail(replyEmail)) {
        emailInput.setCustomValidity('Enter a valid email address, or leave this field empty.');
        emailInput.reportValidity();
        return;
      }
      if (!text(messageInput.value)) {
        messageInput.setCustomValidity('Please write your message.');
        messageInput.reportValidity();
        return;
      }
      const fields = new FormData(form);
      const address = text(config.enquiryEmail || config.email);
      if (!validEmail(address) || text(fields.get('_honey'))) {
        showStatus('This message could not be sent. Please contact our team by WhatsApp, email, or phone.', 'error');
        fallback.hidden = false;
        return;
      }
      const selected = fields.get('topic');
      const label = Object.hasOwn(topics, selected) ? topics[selected][0] : topics.general[0];
      const organisation = text(config.organisationName) || 'God Is Able Help Children Uganda Ltd';
      const payload = {
        name: text(nameInput.value),
        phone: replyPhone,
        topic: label,
        message: text(messageInput.value),
        contact_permission: 'Yes',
        _subject: label + ' — ' + organisation,
        _url: text(config.enquiryFormUrl) || 'https://jovia0087-bot.github.io/god-is-able-children-website/contact.html',
        _template: 'table',
        _captcha: 'false',
        _honey: '',
      };
      if (replyEmail) payload.email = replyEmail;
      const area = text(areaInput.value);
      if (area) payload.area = area;
      sending = true;
      fieldset.disabled = true;
      fallback.hidden = true;
      copyStatus.textContent = '';
      submitButton.textContent = 'Sending…';
      showStatus('Sending your message… This can take up to a minute.', 'sending');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);
      try {
        const response = await fetch(`https://formsubmit.co/ajax/${address}`, {
          method: 'POST',
          credentials: 'omit',
          headers: { 'Accept': 'application/json' },
          // Use normal form encoding so cross-origin sending needs no JSON preflight.
          body: new URLSearchParams(payload),
          signal: controller.signal,
        });
        if (response.status === 429) {
          showStatus('The email service is busy. Please wait before trying again, or contact our team directly. Your details are still here.', 'error');
          fallback.hidden = false;
          return;
        }
        const result = await response.json();
        if (/needs activation|activation required/i.test(String(result.message || ''))) {
          showStatus('Email delivery needs attention from our team. Please use WhatsApp, phone, or your email app for now. Your details are still here.', 'error');
          fallback.hidden = false;
          return;
        }
        if (!response.ok || !(result.success === true || result.success === 'true')) {
          throw new Error('Delivery not confirmed');
        }
        form.reset();
        showStatus('Thank you. Your message has been submitted to our team.', 'success');
      } catch (error) {
        const message = error.name === 'AbortError'
          ? 'The email service is taking too long to respond. We can’t confirm delivery. Your details are still here; please contact our team directly.'
          : 'We couldn’t confirm delivery. Your details are still here. Check your connection or contact our team directly.';
        showStatus(message, 'error');
        fallback.hidden = false;
      } finally {
        clearTimeout(timeout);
        sending = false;
        fieldset.disabled = false;
        submitButton.textContent = 'Send message';
      }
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
    fieldset.disabled = false;
    submitButton.hidden = false;
  }
})();
