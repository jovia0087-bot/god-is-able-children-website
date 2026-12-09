# God Is Able — organisation website

A responsive, nine-page website using the full name God Is Able Help Children Uganda Ltd as a text wordmark in every header and footer. The School & Day Care is one programme under the organisation; the wider Help Centre is another part of its work.

Open `index.html` directly in a browser. No installation or build is required. Every page and asset works offline.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Organisation introduction, school and Help Centre, shared contacts, and participation |
| `about.html` | Organisation background, purpose, programme relationship, location, and values |
| `programs.html` | School, Help Centre, and ways to participate in the wider work |
| `school.html` | School name, motto, core values, and organisation support |
| `help-centre.html` | Starting service plan and clear resource-dependent assistance descriptions |
| `contact.html` | Shared contacts and a visible local enquiry-preparation form |
| `get-involved.html` | Volunteering, supplies, partnerships, and giving enquiries |
| `trust.html` | Organisation information, responsible communication, and care |
| `privacy.html` | How this website handles browsing and enquiries |

Shared presentation lives in `styles.css`; shared behaviour is in `script.js`. Every HTML page has complete navigation and contact information, including without JavaScript.

## Confirmed client information

- Organisation named in the supplied school information: **God Is Able Help Children Uganda Ltd**.
- The full displayed name is **God Is Able Help Children Uganda Ltd**. Do not shorten it to “God Is Able / Children Organisation” in the header or footer.
- School: **God Is Able Community Junior School & Day Care**.
- School motto: “God is able, education for every child.”
- Core values: Respect, God-fearing, Integrity, Caring, Excellence, and Honesty.
- Phone contact: **0789 817 917**, dialled as **+256789817917**, also available on WhatsApp.
- Phone contact: **0706 258 687**, dialled as **+256706258687**, from the client’s clearer phone-number photograph.
- Shared location: **Katooke, Wakiso, Uganda**.
- Shared postal address: **P.O. Box 223855**.
- Email contacts: **godisablehelp@gmail.com** and **davidkato802@gmail.com**. Both were supplied by the client. Neither is labelled as an alternative.
- Shared contact availability: **24/7**, confirmed by the client. This is not a school timetable or an unrestricted visiting schedule.

The client explicitly clarified that the organisation and school use the same contact details, that the school is under the organisation's support, and that the organisation also has wider Help Centre work. Preserve that hierarchy. Do not reintroduce a distinction between available school contacts and supposedly missing general organisation contacts.

The scope of individual Help Centre services, school fees, timetables, leadership, registration numbers, and detailed policies has not been supplied. Do not invent them or present the Help Centre as providing specialist clinical, legal, or emergency services. No registration status, tax status, impact totals, testimonials, or actual beneficiary stories are claimed.

## Shared configuration

`site-config.js` defines the shared phone contacts, email contacts, WhatsApp number, address, and postal address. School aliases derive from those values. JavaScript normalises Ugandan telephone links and updates marked shared contact elements. When changing confirmed details, also update static HTML fallbacks so they remain correct without JavaScript.

The public email contacts are **godisablehelp@gmail.com** and **davidkato802@gmail.com**, displayed together on Contact, shared contact lists, and every footer. Both phone numbers are presented equally as contacts. WhatsApp links use **0789 817 917** only, via `https://wa.me/256789817917`. Visitors can prepare, copy, or download an enquiry, or choose one of the two email-draft buttons. Nothing is sent automatically or stored in browser storage.

Each configured email adds its own email-draft button to the prepared result. Each button addresses one contact only, with no automatic copying to the other address. The visitor reviews and sends the message in their own email application; there is no online submission backend. Inbox access and delivery have not been tested. School, Help Centre, learning-support, and other topics can be selected by URL, for example `contact.html?topic=school#enquiry-form`. The form stays disabled without JavaScript, with working telephone and public email links, so it does not fall back to submitting personal details into the URL.

The Trust & care page explains how to raise a concern through the shared phone numbers or inbox, what to leave out of the first message, and how the organisation aims to respond. It includes Uganda Police emergency guidance, with a direct official source link. The detailed concern-handling draft is in `ORGANISATION-DRAFT.md`; named roles, contact cover, secure records, and follow-up arrangements still need to be agreed by the organisation. No dedicated specialist hotline, guaranteed response time, or automatic case-submission service is claimed.

## Design

- Pure white (`#ffffff`) page, section, card, and footer backgrounds.
- Forest-green header with the full organisation name and navigation in white; yellow highlights and a clear support button.
- The extra address/phone strip above the header has been removed. Contact details remain in the page content and footer.
- Forest green (`#173f35`) for text and strong controls.
- Warm yellow (`#f6cf6d`) for restrained accents and buttons.
- Quiet borders are derived from the green and white palette.
- Content remains centred at a maximum width of 960px.
- Responsive menu switches at 900px.
- The header and footer use the full organisation name as text. The generic image logo and generated hero photograph are no longer displayed. The School page uses an original generated education illustration beside the readable motto. It does not depict actual staff or pupils; see `ASSET-NOTES.md` for artwork details and prompts.

No online payment collection is connected. Contributions are discussed directly with the organisation. Update privacy information if hosting, message handling, analytics, or donations change.

## Optional local preview

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000>. Press Ctrl+C to stop the server.

## Design references

Information structure was informed by [UNICEF](https://www.unicef.org/) and [Save the Children](https://www.savethechildren.org/us/about-us). The organisation has its own branding, content, artwork, and layout. There is no affiliation with those organisations.

## Organisation content draft

The client confirmed that the organisation is new and requested draft services, a background, and a form. See `ORGANISATION-DRAFT.md` for the proposed copy, starting-service plan, blank enquiry template, and launch priorities. School/day care information and family enquiries are starting points; learning-materials assistance is clearly marked as proposed and resource-dependent. Do not convert proposed services into claims of existing capacity or past results.

The client requested removing “new” from public organisation descriptions. Preserve that editorial choice without inventing a founding year or established track record. WhatsApp links open the service for the visitor to use; this website does not send messages automatically.
