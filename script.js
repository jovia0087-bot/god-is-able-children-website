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
    window.matchMedia('(max-width: 900px)').addEventListener('change', closeMenu);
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
  const topics = {
    general: ['General enquiry', 'How can we help?', 'Call our shared numbers to discuss the school, wider support, or a way to get involved.'],
    programs: ['Our work', 'Ask about our work.', 'The organisation supports the school and wider Help Centre work. Call our shared numbers to discuss your enquiry.'],
    school: ['School & Day Care', 'School and day care enquiries.', 'Call the organisation’s shared numbers to ask about the school, admissions, classes, fees, or day care arrangements.'],
    'help-centre': ['Family and community support enquiry', 'Help Centre enquiries.', 'Prepare a brief enquiry or call our team to discuss what support is currently available.'],
    'learning-support': ['Learning-materials support enquiry', 'Ask about learning materials.', 'Learning-materials assistance is proposed and depends on confirmed needs and available resources. Preparing an enquiry does not guarantee assistance.'],
    volunteering: ['Volunteering', 'Share your time and skills.', 'Call our team to discuss current volunteering opportunities and the process for getting involved.'],
    supplies: ['Supplies', 'Help with the right supplies.', 'Call our team to ask about current needs and appropriate collection or delivery arrangements.'],
    partnerships: ['Partnerships', 'Explore a shared purpose.', 'Call the organisation to discuss a possible partnership supporting the school or wider community work.'],
    giving: ['Giving', 'Discuss support for our work.', 'Call our team to discuss current needs, how support could be used, and the appropriate arrangements.'],
  };
  const requested = new URLSearchParams(window.location.search).get('topic');
  const topic = Object.hasOwn(topics, requested) ? requested : 'general';
  const select = document.querySelector('#enquiry-topic');
  if (select) select.value = topic;
  const heading = document.querySelector('[data-enquiry-heading]');
  const description = document.querySelector('[data-enquiry-description]');
  if (heading) heading.textContent = topics[topic][1];
  if (description) description.textContent = topics[topic][2];
  const form = document.querySelector('.contact-form');
  if (form) {
    const fieldset = form.querySelector('.enquiry-fields');
    const nameInput = form.querySelector('#sender-name');
    const phoneInput = form.querySelector('#sender-phone');
    const messageInput = form.querySelector('#enquiry-message');
    const result = document.querySelector('#prepared-enquiry');
    const output = document.querySelector('#prepared-message');
    const copyStatus = result.querySelector('.copy-status');
    const deliveryForms = result.querySelectorAll('.delivery-form');
    let preparedText = '';

    const hideResult = () => {
      result.hidden = true;
      output.value = '';
      copyStatus.textContent = '';
      preparedText = '';
      deliveryForms.forEach((delivery) => delivery.reset());
    };
    nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));
    phoneInput.addEventListener('input', () => phoneInput.setCustomValidity(''));
    messageInput.addEventListener('input', () => messageInput.setCustomValidity(''));
    form.addEventListener('input', hideResult);
    form.addEventListener('reset', () => {
      hideResult();
      nameInput.setCustomValidity('');
      phoneInput.setCustomValidity('');
      messageInput.setCustomValidity('');
      setTimeout(() => { if (select) select.value = topic; }, 0);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (text(nameInput.value).length < 2) {
        nameInput.setCustomValidity('Enter your name using at least two characters.');
        nameInput.reportValidity();
        return;
      }
      if (!dialNumber(phoneInput.value)) {
        phoneInput.setCustomValidity('Enter a valid phone number using digits and an optional country code.');
        phoneInput.reportValidity();
        return;
      }
      if (text(messageInput.value).length < 10) {
        messageInput.setCustomValidity('Enter a brief message of at least ten characters.');
        messageInput.reportValidity();
        return;
      }
      const fields = new FormData(form);
      const selected = fields.get('topic');
      const label = Object.hasOwn(topics, selected) ? topics[selected][0] : topics.general[0];
      const organisation = text(config.organisationName) || 'God Is Able Help Children Uganda Ltd';
      const lines = [
        `Enquiry to: ${organisation}`,
        `Topic: ${label}`,
        '',
        `Adult contact name: ${text(fields.get('name'))}`,
        `Phone: ${text(fields.get('phone'))}`,
      ];
      const senderEmail = text(fields.get('email'));
      const area = text(fields.get('area'));
      if (senderEmail) lines.push(`Email: ${senderEmail}`);
      if (area) lines.push(`Village or area: ${area}`);
      lines.push('', 'Message:', text(fields.get('message')), '', 'Permission to contact about this enquiry: Yes.', '', 'Prepared by the visitor. This message has not been sent automatically.');
      preparedText = lines.join('\n');
      output.value = preparedText;
      deliveryForms.forEach((delivery) => {
        const address = text(config[delivery.dataset.emailField]);
        delivery.hidden = !validEmail(address);
        if (delivery.hidden) return;
        delivery.action = `https://formsubmit.co/${address}`;
        delivery.querySelector('button').textContent = `Send to ${address}`;
        const values = {
          name: text(fields.get('name')),
          phone: text(fields.get('phone')),
          email: senderEmail,
          area,
          topic: label,
          message: text(fields.get('message')),
          contact_permission: 'Yes',
          _subject: label + ' — ' + organisation,
          _next: text(config.enquiryReturnUrl) || 'https://jovia0087-bot.github.io/god-is-able-children-website/enquiry-sent.html',
        };
        Object.entries(values).forEach(([name, value]) => {
          delivery.elements.namedItem(name).value = value;
        });
        delivery.elements.namedItem('email').disabled = !senderEmail;
      });
      result.hidden = false;
      result.focus();
    });
    deliveryForms.forEach((delivery) => {
      delivery.addEventListener('submit', (event) => {
        if (!preparedText || result.hidden) {
          event.preventDefault();
          copyStatus.textContent = 'Review your enquiry before sending it.';
          return;
        }
        const address = text(config[delivery.dataset.emailField]);
        if (!validEmail(address) || delivery.action !== `https://formsubmit.co/${address}`) {
          event.preventDefault();
          copyStatus.textContent = 'Please contact our team by phone while this email option is unavailable.';
        }
      });
    });
    result.querySelector('.copy-enquiry').addEventListener('click', async () => {
      if (!preparedText) return;
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(preparedText);
        copyStatus.textContent = 'Copied. You can paste this enquiry into a message when you contact the organisation.';
      } catch {
        output.focus();
        output.select();
        copyStatus.textContent = 'Select and copy the prepared message above, or use Download text copy.';
      }
    });
    result.querySelector('.download-enquiry').addEventListener('click', () => {
      if (!preparedText) return;
      const file = new Blob([preparedText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'god-is-able-enquiry.txt';
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    // Enable the form only after its local preparation behaviour is connected.
    fieldset.disabled = false;
    form.querySelector('.prepare-enquiry-button').hidden = false;
  }
})();
