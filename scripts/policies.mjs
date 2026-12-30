/** Terms, refund and privacy pages. Names, email and refund days come from LEGAL in config.js. */
import { LEGAL, PLANS, SITE_URL, TRIAL_DAYS } from "../config.js";

const mail = `<a href="mailto:${LEGAL.email}">${LEGAL.email}</a>`;
const link = (path, text) => `<a href="${path}">${text}</a>`;
const dodo = '<a href="https://dodopayments.com" target="_blank" rel="noopener">Dodo Payments</a>';
const { pro, lifetime } = PLANS;

/* A section is { h: heading, p: [paragraphs], ul: [points] }. Text may hold links. */
export const POLICIES = [
  {
    path: "/terms/", title: "Terms of service", about: "The agreement between you and Typefling when you use the site or buy Pro.",
    sections: [
      { h: "Who we are", p: [`Typefling is run by ${LEGAL.seller}, based in ${LEGAL.place}. In these terms, "we" means ${LEGAL.seller} and "you" means the person or company using Typefling. Questions go to ${mail}.`, `By using ${SITE_URL.replace("https://", "")} or buying Pro, you agree to these terms, the ${link("/refunds/", "refund policy")} and the ${link("/privacy/", "privacy policy")}.`] },
      { h: "What Typefling is", p: ["Typefling is a website with animated letter packs, tools for making words and initials, a studio for type people can grab, and code for putting them on your own site. Everything is delivered digitally. Nothing is posted to you."] },
      { h: "Free and Pro", ul: [
        "Free covers the Googly, Marker, Pixel and Toy blocks packs, the tags, the React package, image links, and the studio with PNG and HTML export.",
        `Pro adds the other eight packs, moving words, and SVG, React and video exports. It costs ${pro.price} a ${pro.per}, renewing until you cancel, or ${lifetime.price} once for Lifetime.`,
        "Lifetime means for as long as Typefling is offered. It is not tied to your own lifetime or to any set number of years.",
        `The free trial gives you Pro for ${TRIAL_DAYS} days in one browser. It needs no card and never turns into a paid plan by itself.`,
        `The ${link("/pricing/", "pricing page")} shows current prices and whether each plan is on sale. Taxes may be added at checkout, depending on where you live.`,
      ] },
      { h: "Paying", p: [`Payments are handled by ${dodo}, which acts as the merchant of record. That means it is the seller on your receipt, and it takes the payment, handles sales tax and sends the receipt. Its own terms also apply to your purchase. We never see your full card number.`, "After you pay, Dodo Payments brings you back here and Pro turns on in that browser. You also get a licence key by email. Paste it on the pricing page to turn Pro on in another one. Each key works on a limited number of browsers, and you can remove it from one to use it on another. Please don't share or resell your key."] },
      { h: "What you can do with the letters", p: ["The four free packs in the React package come under the MIT License, which is generous: use them anywhere, including paid work. For everything you download or export with Pro:"], ul: [
        "You can use it in your own projects and in work for clients, paid or unpaid, with no credit needed.",
        "You can change the colours, size and artwork to suit your project.",
        "You can keep using what you exported after your plan or trial ends.",
        "You can't resell or give away the Pro letters as a pack, font, template or library, whether or not you have changed them.",
        "You can't use them to build a product that competes with Typefling's letter packs.",
      ] },
      { h: "The code on GitHub", p: ["Some of Typefling's code is public so people can read it. Being able to see the Pro artwork there does not give you a licence to use it. That comes with Pro."] },
      { h: "Fair use of the site", p: ["Please don't break or overload the site or its image links, get around the Pro checks, use Typefling for anything illegal, or use it to impersonate or harass someone. We may block access or end a key that is used this way."] },
      { h: "Your content", p: ["The words and names you type are yours. You are responsible for having the right to use them, including brand names."] },
      { h: "Sponsors", p: ["Sponsors pay to have their name shown. They don't control what we make, and showing them is not a promise about their products. We may turn down a sponsor that isn't a fit and refund them."] },
      { h: "Changes and downtime", p: ["We add, change and sometimes remove features. We try to keep the site and image links running, but can't promise they will always be available. If something matters to your project, download the files and host them yourself.", "If we close Typefling for good, we will stop taking renewals and post a notice on the site beforehand so you can export your work."] },
      { h: "If something goes wrong", p: ["Typefling is provided as it is. As far as the law allows, we are not responsible for indirect losses such as lost profit or lost data, and the most we will owe you is what you paid for Typefling in the 12 months before the problem.", "Nothing here takes away rights that the law where you live gives you as a consumer."] },
      { h: "Law", p: [`These terms follow the laws of India, and disputes go to the courts in ${LEGAL.city}, unless the law where you live gives you the right to use your own courts. Write to us first. Most problems can be fixed by email.`] },
      { h: "Updates to these terms", p: ["If we change these terms, we will update the date at the top. If a change matters to people who already pay, we will also note it in the changelog before it takes effect."] },
    ],
  },
  {
    path: "/refunds/", title: "Refunds and cancellation", about: `${LEGAL.refundDays} days to change your mind, and how to cancel a monthly plan.`,
    sections: [
      { h: "The short version", ul: [
        `Not happy? Ask within ${LEGAL.refundDays} days of your first payment and we will refund it in full.`,
        "You can cancel a monthly plan at any time. You keep Pro until the end of the month you paid for.",
        `The ${TRIAL_DAYS}-day trial is free and needs no card, so there is nothing to cancel.`,
      ] },
      { h: "Pro, monthly", p: [`Your first payment can be refunded within ${LEGAL.refundDays} days. Later renewals are not refunded by default, but if you forgot to cancel and haven't used Pro since the renewal, write to us within ${LEGAL.refundDays} days of it and we will refund that month.`] },
      { h: "Lifetime", p: [`Your payment can be refunded within ${LEGAL.refundDays} days of buying. After that it is final, unless Pro stops working and we can't fix it.`] },
      { h: "Sponsor spots", p: ["If we turn down your sponsorship, you get all your money back. Once your name is live, the period you paid for is not refunded, unless we take it down early for a reason that isn't your fault. Then we refund the unused part."] },
      { h: "How to ask for a refund", p: [`Email ${mail} from the address you paid with, and include the payment ID from your receipt. You don't have to give a reason, though it helps us improve. We reply within 3 working days.`, `Refunds go back to the way you paid, through ${dodo}. After we approve one, your bank usually takes 5 to 10 working days to show it.`] },
      { h: "How to cancel", p: [`Use the link to manage your subscription in your ${dodo} receipt email, or write to ${mail} and we will cancel it for you. Cancelling stops the next payment.`] },
      { h: "What happens to your key and files", p: ["When you get a refund, or your paid month ends, your licence key stops working and Pro turns off. If you cancelled, you can keep using what you already exported. If you were refunded, please stop using the Pro letters and exports."] },
      { h: "Your legal rights", p: ["This policy is on top of any refund rights the law gives you where you live. It doesn't replace them."] },
    ],
  },
  {
    path: "/privacy/", title: "Privacy policy", about: "What Typefling collects, which is very little, and who else is involved.",
    sections: [
      { h: "The short version", ul: [
        "No accounts, no ads, and nothing that follows you between websites.",
        "What you type and make in the library and studio stays on your device.",
        "We count visits without cookies, so we know which pages people use.",
        "We set no cookies. We keep a few settings in your browser so the site works.",
        "We never sell your data.",
      ] },
      { h: "Who is responsible", p: [`${LEGAL.seller}, based in ${LEGAL.place}, runs Typefling. For anything about privacy, write to ${mail}.`] },
      { h: "What is kept in your browser", p: ["These stay on your device and you can clear them at any time in your browser settings."], ul: [
        "Whether you chose light or dark mode.",
        "When you started a free trial.",
        "Your licence key, if you added one, with its activation ID and when it was last checked.",
        "Whether you stopped the seasonal animation, and the last GitHub star count, until you close the tab.",
      ] },
      { h: "What leaves your browser", ul: [
        "Visiting the site: like every website, our host receives your IP address, browser type and the page you asked for, and may keep them in logs for security and to run the service.",
        "Visit counts: Vercel Web Analytics records which page was opened, the site you came from, and your country, browser and device type. It uses no cookies and doesn't build a profile of you. We leave out anything after the page address, so your words, share links and licence keys are never included.",
        "Your last design: your browser remembers the word, style and settings you used, so they are there when you come back. This stays on your device and is never sent to us. Clearing your browser's data for this site removes it.",
        "The visitor number on this site: your browser keeps a small note that it has been here, so it is counted once. We store only totals. To stop fake visits, we also keep a scrambled form of your IP address for up to a day, then it is deleted.",
        "The email list: if you sign up for news, we keep your email address and the day you joined, and use them only to write about Typefling. To leave the list and have your address deleted, write to us or use the link in any email we send.",
        "Sponsor bookings: we keep the company, website, tagline, logo link, name and email you enter, so we can check the booking and contact you. The company details appear on the site if you become a sponsor. Your name and email don't.",
        "Using our code on another site: when a page loads the Typefling script or an image link, our host receives the same details for that page's visitors.",
        "Image links: the word or name is part of the address, so it can appear in those logs. Don't put private names in them. The tags and React package draw names in the browser or on your own server instead.",
        "Share links: your phrase and settings are part of the address, so anyone with the link can see them.",
        "Licence keys: your key is sent to Dodo Payments when you activate or remove it, and about once a day while you use the site, to check that it still works.",
        "Coming back from checkout: Dodo Payments adds your key and email to the page address. We use the key to turn Pro on and remove both from the address straight away.",
      ] },
      { h: "When you buy or write to us", p: [`${dodo} collects your name, email, billing details and payment details to take the payment. We can see your name, email, country and what you bought, so we can help you and keep accounts. We can't see your full card number.`, "If you email us, we keep the conversation so we can answer you. If you write on GitHub instead, your message is public."] },
      { h: "Other companies involved", ul: [
        "Vercel hosts the site and counts visits. Upstash stores the visitor totals, the email list and sponsor bookings.",
        "Google Fonts supplies the typefaces, so Google receives your IP address when they load.",
        "GitHub supplies the star count in the header and hosts our code and public messages.",
        "Dodo Payments handles payments and licence keys.",
        "Google's Gmail carries our support email.",
        "Links to ChatGPT, X and sponsors only share something when you click them. The ChatGPT links open with a question already written, which you can read before you send it.",
      ] },
      { h: "Why we are allowed to use it", p: ["We use purchase details to give you what you paid for and to meet tax and accounting rules. We use server logs because we have a fair reason to keep the site safe and running. Some of these companies process data outside your country, including in the United States."] },
      { h: "How long we keep it", p: ["Purchase records are kept for as long as tax law requires. Support emails are kept for up to 2 years. Server logs are kept by our host for a short time under its own policy."] },
      { h: "Your choices", p: [`You can ask for a copy of what we hold about you, or ask us to correct or delete it, by writing to ${mail}. We reply within 30 days. We may have to keep some purchase records by law. If you are unhappy with our answer, you can complain to the data protection authority where you live.`] },
      { h: "Children", p: ["Anyone can play with Typefling, but purchases are for adults. We don't knowingly collect children's details. If you think a child has sent us some, tell us and we will delete them."] },
      { h: "Changes", p: ["If this policy changes, we will update the date at the top. If we ever collect more than this page describes, we will say so here first."] },
    ],
  },
];
