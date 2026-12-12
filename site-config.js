// The client confirmed that organisation, school, and Help Centre share contacts.
(() => {
  const shared = Object.freeze({
    phone: '0789 817 917',
    phoneTwo: '0706 258 687',
    address: 'Katooke, Wakiso, Uganda',
    postalAddress: 'P.O. Box 223855',
    email: 'godisablehelp@gmail.com',
    emailTwo: 'davidkato802@gmail.com',
  });
  window.GIA_CONFIG = Object.freeze({
    organisationName: 'God Is Able Help Children Uganda Ltd',
    phone: shared.phone,
    phoneTwo: shared.phoneTwo,
    whatsappPhone: shared.phone,
    address: shared.address,
    postalAddress: shared.postalAddress,
    email: shared.email,
    emailTwo: shared.emailTwo,
    contactAvailability: 'Available 24/7',
    enquiryEmail: shared.email,
    enquiryReturnUrl: 'https://jovia0087-bot.github.io/god-is-able-children-website/enquiry-sent.html',
    officeHours: '',
    safeguardingEmail: '',
    safeguardingPhone: '',
    schoolName: 'God Is Able Community Junior School & Day Care',
    schoolMotto: 'God is able, education for every child.',
    schoolLocation: shared.address,
    schoolPostalAddress: shared.postalAddress,
    schoolSupporter: 'God Is Able Help Children Uganda Ltd',
    schoolPhone: shared.phone,
    schoolPhoneTwo: shared.phoneTwo,
  });
})();
