import { defaults, embedUrl } from './doc';
import { KITS } from './kits.generated';
import { kitCss } from './kit-css';
import { WIDGET_MAP } from './registry';

export type Block =
  | { k: 'hero'; eyebrow?: string; title: string; copy: string; cta?: string; cta2?: string; art?: string }
  | { k: 'features'; title?: string; copy?: string; items: { h: string; p: string }[] }
  | { k: 'split'; title: string; copy: string; bullets?: string[]; art?: string; flip?: boolean }
  | { k: 'stats'; items: { v: string; l: string }[] }
  | { k: 'pricing'; title?: string; copy?: string; plans: { name: string; price: string; per?: string; points: string[]; cta: string; featured?: boolean }[] }
  | { k: 'faq'; title?: string; items: { q: string; a: string }[] }
  | { k: 'quote'; text: string; who: string; role?: string }
  | { k: 'gallery'; title?: string; copy?: string; items: { h: string; p: string; meta?: string }[] }
  | { k: 'list'; title?: string; copy?: string; items: { h: string; p: string; meta?: string }[] }
  | { k: 'prose'; title: string; paras: string[] }
  | { k: 'widget'; id: string; title?: string; copy?: string }
  | { k: 'cta'; title: string; copy?: string; button: string }
  | { k: 'contact'; title: string; copy?: string; fields: string[] };

export interface SitePage {
  id: string;
  name: string;
  title: string;
  description: string;
  blocks: Block[];
}

export interface Site {
  id: string;
  name: string;
  blurb: string;
  kit: string;
  kind: string;
  pages: SitePage[];
}

export const SITES: Site[] = [
  {
    id: 'studio-north',
    name: 'Studio North',
    kind: 'Design studio',
    blurb: 'A four-page studio site: work index, single project, about and a contact page.',
    kit: 'figma',
    pages: [
      {
        id: 'home',
        name: 'Home',
        title: 'Studio North — brand, product, motion',
        description: 'An independent studio of six, working on brand systems and product interfaces.',
        blocks: [
          { k: 'hero', eyebrow: 'Independent studio', title: 'Brand, product, motion', copy: 'Six people, twelve years, no account managers. We build the identity and the interface that carries it.', cta: 'Start a project', cta2: 'See the work', art: 'kin-split-reveal' },
          { k: 'stats', items: [{ v: '12', l: 'years' }, { v: '64', l: 'projects shipped' }, { v: '6', l: 'people' }, { v: '3', l: 'continents' }] },
          { k: 'gallery', title: 'Selected work', copy: 'Four of the last eight.', items: [
            { h: 'Kestrel Bank', p: 'A retail bank rebuilt around one account screen.', meta: 'Brand · Product' },
            { h: 'Harbour Health', p: 'Booking that a 70-year-old can finish in under a minute.', meta: 'Product · Research' },
            { h: 'Fold Paper', p: 'A stationery label with a type system that prints.', meta: 'Brand · Type' },
            { h: 'Meridian', p: 'A mapping tool for surveyors who work offline.', meta: 'Product · Motion' },
          ] },
          { k: 'quote', text: 'They rewrote our navigation in a week and the support queue halved. Nobody else even noticed it was broken.', who: 'Dana Whitlock', role: 'Head of Product, Kestrel Bank' },
          { k: 'cta', title: 'Tell us what is broken', copy: 'One call, no deck.', button: 'Book a call' },
        ],
      },
      {
        id: 'work',
        name: 'Work',
        title: 'Work — Studio North',
        description: 'Case studies from twelve years of brand and product work.',
        blocks: [
          { k: 'hero', eyebrow: 'Index', title: 'Work', copy: 'Eight projects we can talk about in detail.' },
          { k: 'list', items: [
            { h: 'Kestrel Bank', p: 'Retail banking, rebuilt around a single account screen. 40 screens became 12.', meta: '2025 · Brand, Product' },
            { h: 'Harbour Health', p: 'Appointment booking for a public hospital network, tested with 70-year-olds first.', meta: '2025 · Product, Research' },
            { h: 'Fold Paper', p: 'A stationery label: type system, packaging, a shop that loads in 400 ms.', meta: '2024 · Brand, Web' },
            { h: 'Meridian', p: 'Offline-first mapping for surveyors, with a field mode that survives gloves.', meta: '2024 · Product' },
            { h: 'Northwind Coffee', p: 'Menu, packaging and a subscription flow that pays for itself.', meta: '2023 · Brand, Commerce' },
            { h: 'Fieldnotes', p: 'An editorial platform for a research lab. 900 articles, one template.', meta: '2023 · Product, Editorial' },
          ] },
          { k: 'widget', id: 'b3-holo-foil', title: 'How the work looks in motion', copy: 'One of the card treatments from the Fold Paper case.' },
          { k: 'cta', title: 'Your project could be next', button: 'Start a project' },
        ],
      },
      {
        id: 'about',
        name: 'About',
        title: 'About — Studio North',
        description: 'Who we are, how we work, and what we charge.',
        blocks: [
          { k: 'hero', eyebrow: 'About', title: 'Six people, one room, no account managers', copy: 'We started in 2013 doing print for a bakery. The bakery is still a client.' },
          { k: 'prose', title: 'How we work', paras: [
            'Every project starts with the thing that is actually broken, not the thing on the brief. We spend the first week reading support tickets, watching people use the product, and arguing about the one screen that matters.',
            'We work in two-week blocks. You get a working build at the end of each one, not a status deck. If the build is wrong, we throw it away in front of you — that is cheaper than discovering it in month four.',
            'We do not subcontract. The people you meet in week one are the people who ship.',
          ] },
          { k: 'features', title: 'What we are good at', items: [
            { h: 'Brand systems', p: 'Identity, type, colour, and the rules that keep them intact after we leave.' },
            { h: 'Product interfaces', p: 'Screens that survive real data: empty states, long names, slow networks.' },
            { h: 'Motion', p: 'Transition and interaction design that explains rather than decorates.' },
            { h: 'Front-end build', p: 'Semantic HTML, design tokens, no framework churn.' },
          ] },
          { k: 'faq', title: 'Practical questions', items: [
            { q: 'What does a project cost?', a: 'Brand work starts at $28k. Product work is a two-week block at $14k, and most projects run three blocks.' },
            { q: 'How long is the wait?', a: 'Six to eight weeks for a start date. We only run two projects at once.' },
            { q: 'Do you work with in-house teams?', a: 'Yes. About half our work is pairing with a product team that needs a second pair of hands and a point of view.' },
          ] },
          { k: 'cta', title: 'Say hello', button: 'Get in touch' },
        ],
      },
      {
        id: 'contact',
        name: 'Contact',
        title: 'Contact — Studio North',
        description: 'Start a project with Studio North.',
        blocks: [
          { k: 'hero', eyebrow: 'Contact', title: 'Start a project', copy: 'Tell us the problem in a paragraph. We answer within two working days.' },
          { k: 'contact', title: 'What we need to know', copy: 'No deck required.', fields: ['Your name', 'Email', 'Company', 'What is broken?'] },
          { k: 'stats', items: [{ v: '2 days', l: 'to a reply' }, { v: '6 weeks', l: 'to a start date' }, { v: '$14k', l: 'per two-week block' }] },
        ],
      },
    ],
  },
  {
    id: 'ledgerly',
    name: 'Ledgerly',
    kind: 'SaaS product',
    blurb: 'A SaaS site with a pricing page, docs landing and a changelog — the four pages a launch needs.',
    kit: 'shadcn-zinc',
    pages: [
      {
        id: 'home',
        name: 'Home',
        title: 'Ledgerly — bookkeeping that closes itself',
        description: 'Bank feeds, rules and a month-end close that takes an afternoon, not a week.',
        blocks: [
          { k: 'hero', eyebrow: 'Bookkeeping', title: 'Close the month in an afternoon', copy: 'Ledgerly reconciles your bank feed, applies your rules, and shows you the three transactions that need a human.', cta: 'Start free', cta2: 'See pricing', art: 'b3-kpi-strip' },
          { k: 'features', title: 'What it does', items: [
            { h: 'Reconciles while you sleep', p: 'Every bank feed is matched nightly against invoices and receipts.' },
            { h: 'Rules that learn', p: 'Correct a category twice and Ledgerly stops asking.' },
            { h: 'A close checklist', p: 'Month end is a list of six items, not a memory exercise.' },
            { h: 'Exports your accountant likes', p: 'Trial balance, P&L, and a CSV that opens in anything.' },
          ] },
          { k: 'split', title: 'Built for the person who also does the invoices', copy: 'Most tools assume a finance team. Ledgerly assumes you are the finance team, and it is 9pm.', bullets: ['No onboarding call', 'Import from Xero, QuickBooks or a spreadsheet', 'Your data exports in one click, always'], art: 'b3-reveal-stack', flip: true },
          { k: 'stats', items: [{ v: '4 hrs', l: 'average close' }, { v: '11k', l: 'businesses' }, { v: '99.98%', l: 'uptime' }] },
          { k: 'quote', text: 'We moved from a spreadsheet and a shoebox. The first close took two hours and I did not cry once.', who: 'Priya Raman', role: 'Founder, Two Rivers Studio' },
          { k: 'cta', title: 'Try it on last month', copy: 'Free for 30 days, no card.', button: 'Start free' },
        ],
      },
      {
        id: 'pricing',
        name: 'Pricing',
        title: 'Pricing — Ledgerly',
        description: 'Three plans, monthly or yearly, cancel whenever.',
        blocks: [
          { k: 'hero', eyebrow: 'Pricing', title: 'Pay for the books you keep', copy: 'Every plan includes bank feeds, rules and exports. The difference is volume and who can log in.' },
          { k: 'pricing', plans: [
            { name: 'Solo', price: '$12', per: '/month', points: ['1 bank account', 'Unlimited rules', 'CSV export', 'Email support'], cta: 'Start free' },
            { name: 'Studio', price: '$29', per: '/month', points: ['5 bank accounts', '3 seats', 'Close checklist', 'Priority support'], cta: 'Start free', featured: true },
            { name: 'Firm', price: '$79', per: '/month', points: ['Unlimited accounts', '10 seats', 'Client switcher', 'API access'], cta: 'Talk to us' },
          ] },
          { k: 'faq', title: 'Billing questions', items: [
            { q: 'Can I change plan later?', a: 'Yes, up or down, and the difference is prorated to the day.' },
            { q: 'Is there a yearly discount?', a: 'Two months free if you pay yearly.' },
            { q: 'What happens if I stop paying?', a: 'Your data stays readable and exportable for a year.' },
          ] },
          { k: 'widget', id: 'bs-pricing', title: 'Prefer a table?', copy: 'This is the same plan data as a comparison table.' },
        ],
      },
      {
        id: 'docs',
        name: 'Docs',
        title: 'Docs — Ledgerly',
        description: 'Install, connect a bank, write your first rule.',
        blocks: [
          { k: 'hero', eyebrow: 'Documentation', title: 'Three steps to a closed month', copy: 'Ten minutes, no call.' },
          { k: 'list', items: [
            { h: '1. Connect a bank', p: 'Choose your bank, log in through the provider, pick the accounts to import.', meta: '2 min' },
            { h: '2. Write one rule', p: 'Pick a merchant, pick a category. The next match applies itself.', meta: '3 min' },
            { h: '3. Run the close', p: 'Open the checklist, work through six items, export the pack.', meta: '5 min' },
          ] },
          { k: 'split', title: 'The API is one endpoint', copy: 'If you need your numbers elsewhere, GET /v1/transactions returns JSON with cursor paging.', bullets: ['Bearer token auth', 'Cursor pagination', 'Webhooks for new transactions'], art: 'b3-command-menu' },
          { k: 'cta', title: 'Stuck?', copy: 'Support answers in under four hours on weekdays.', button: 'Email support' },
        ],
      },
      {
        id: 'changelog',
        name: 'Changelog',
        title: 'Changelog — Ledgerly',
        description: 'Every release, in the order it shipped.',
        blocks: [
          { k: 'hero', eyebrow: 'Changelog', title: 'What shipped', copy: 'Small releases, most weeks.' },
          { k: 'list', items: [
            { h: 'v2.4 — Rules that learn', p: 'Correcting a category twice now teaches the rule. Also: faster import for 10k-row statements.', meta: 'This week' },
            { h: 'v2.3 — Close checklist', p: 'Month end became a six-item list with owners and due dates.', meta: '3 weeks ago' },
            { h: 'v2.2 — Multi-currency', p: 'Accounts in EUR and GBP, converted at the transaction date.', meta: 'Last month' },
            { h: 'v2.1 — CSV export', p: 'One click, same columns as the accountant asked for.', meta: 'Two months ago' },
          ] },
          { k: 'widget', id: 'dai-timeline', title: 'The same releases as a timeline', copy: 'Generated from the same data.' },
        ],
      },
    ],
  },
  {
    id: 'cafe-luna',
    name: 'Café Luna',
    kind: 'Restaurant',
    blurb: 'A three-page café site: menu, opening hours and a booking block that works on a phone.',
    kit: 'daisy-cupcake',
    pages: [
      {
        id: 'home',
        name: 'Home',
        title: 'Café Luna — coffee and a table by the window',
        description: 'A neighbourhood café on Rue Lamarck. Open from 7:30, kitchen until 15:00.',
        blocks: [
          { k: 'hero', eyebrow: 'Rue Lamarck, since 2016', title: 'Coffee, and a table by the window', copy: 'We roast on Tuesdays, bake at five, and keep the corner table free until ten.', cta: 'See the menu', cta2: 'Book a table', art: 'gen-quote' },
          { k: 'features', title: 'What is on', items: [
            { h: 'Filter, three ways', p: 'A rotating single origin on V60, batch brew all day, and a cold brew in summer.' },
            { h: 'Bread at eight', p: 'Sourdough from the bakery two doors down, still warm for the first hour.' },
            { h: 'Lunch, not brunch', p: 'One plate, changes weekly, always a vegetarian option.' },
          ] },
          { k: 'stats', items: [{ v: '7:30', l: 'open weekdays' }, { v: '9:00', l: 'weekends' }, { v: '23', l: 'seats' }, { v: '1', l: 'corner table' }] },
          { k: 'quote', text: 'I have written two books at that corner table. Nobody has ever asked me to leave.', who: 'A regular' },
          { k: 'cta', title: 'Find us', copy: '14 Rue Lamarck, 75018 Paris. Two minutes from Lamarck–Caulaincourt.', button: 'Open in maps' },
        ],
      },
      {
        id: 'menu',
        name: 'Menu',
        title: 'Menu — Café Luna',
        description: 'Coffee, bread, and one lunch plate that changes weekly.',
        blocks: [
          { k: 'hero', eyebrow: 'Menu', title: 'Short, and it changes', copy: 'Everything is made here except the bread, which is made two doors down.' },
          { k: 'list', title: 'Coffee', items: [
            { h: 'Batch brew', p: 'Today: a washed Ethiopian, blueberry and black tea.', meta: '€3' },
            { h: 'V60', p: 'Same bean, brewed to order. Takes four minutes, worth it.', meta: '€4.5' },
            { h: 'Flat white', p: 'Our house blend: chocolate, hazelnut, no sourness.', meta: '€4' },
            { h: 'Cold brew', p: 'Eighteen hours, served over one big cube.', meta: '€4.5' },
          ] },
          { k: 'list', title: 'Kitchen', items: [
            { h: 'Sourdough, butter, jam', p: 'Until it runs out, usually eleven.', meta: '€5' },
            { h: 'The plate', p: 'This week: roast squash, lentils, tahini, pickled onion.', meta: '€14' },
            { h: 'Cheese toastie', p: 'Comté, mustard, too much butter.', meta: '€9' },
          ] },
          { k: 'cta', title: 'Book the corner table', button: 'Reserve' },
        ],
      },
      {
        id: 'visit',
        name: 'Visit',
        title: 'Visit — Café Luna',
        description: 'Opening hours, address and how to book.',
        blocks: [
          { k: 'hero', eyebrow: 'Visit', title: '14 Rue Lamarck, Paris', copy: 'Two minutes from Lamarck–Caulaincourt. Step-free entrance, one step to the bathroom.' },
          { k: 'stats', items: [{ v: 'Mon–Fri', l: '7:30 – 18:00' }, { v: 'Sat', l: '9:00 – 19:00' }, { v: 'Sun', l: '9:00 – 15:00' }, { v: 'Kitchen', l: 'until 15:00' }] },
          { k: 'contact', title: 'Book a table', copy: 'Groups over six, call us.', fields: ['Name', 'Email', 'Date', 'How many?'] },
          { k: 'faq', title: 'Good to know', items: [
            { q: 'Do you take reservations?', a: 'For four or more, yes. Smaller groups, just come in.' },
            { q: 'Is there wifi?', a: 'Yes, and no password. Laptops are welcome before noon.' },
            { q: 'Dogs?', a: 'Always.' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'orbit',
    name: 'Orbit',
    kind: 'Mobile app',
    blurb: 'An app site: device-led hero, feature list, store badges and a two-plan pricing page.',
    kit: 'ionic',
    pages: [
      {
        id: 'home',
        name: 'Home',
        title: 'Orbit — your day, in one screen',
        description: 'Calendar, tasks and messages in a single timeline. iOS and Android.',
        blocks: [
          { k: 'hero', eyebrow: 'iOS · Android', title: 'Your day, in one screen', copy: 'Orbit puts the next thing first: one timeline, three taps to anything else.', cta: 'Download free', cta2: 'See features', art: 'fx-three-orb' },
          { k: 'features', title: 'Why people stay', items: [
            { h: 'One timeline', p: 'Events, tasks and messages merged by time, not by app.' },
            { h: 'Offline first', p: 'Everything works on the train. It syncs when you surface.' },
            { h: 'No notifications after 8pm', p: 'On by default, and we mean it.' },
            { h: 'Widgets that tell the truth', p: 'Home screen and lock screen, refreshed on the minute.' },
          ] },
          { k: 'split', title: 'Built by two people who kept missing trains', copy: 'Orbit started as a spreadsheet and a shared calendar. It is still, at heart, a way to see what is next.', bullets: ['No account needed to try', 'Export everything as ICS', 'Works with Google, iCloud and Outlook'], art: 'b3-stepper-vertical', flip: true },
          { k: 'stats', items: [{ v: '4.8', l: 'App Store' }, { v: '120k', l: 'installs' }, { v: '0', l: 'trackers' }] },
          { k: 'cta', title: 'Get Orbit', copy: 'Free, with an optional Pro plan.', button: 'Download' },
        ],
      },
      {
        id: 'features',
        name: 'Features',
        title: 'Features — Orbit',
        description: 'Timeline, offline mode, widgets and privacy.',
        blocks: [
          { k: 'hero', eyebrow: 'Features', title: 'Everything, in the order it happens', copy: 'No dashboards. No tabs you never open.' },
          { k: 'gallery', items: [
            { h: 'Timeline', p: 'The next eight hours, then the rest of the week, in one scroll.', meta: 'Core' },
            { h: 'Quick capture', p: 'One gesture adds a task with a time, from any screen.', meta: 'Core' },
            { h: 'Widgets', p: 'Home and lock screen, with a countdown to the next thing.', meta: 'Pro' },
            { h: 'Focus blocks', p: 'Two hours, notifications held, one tap to end early.', meta: 'Pro' },
          ] },
          { k: 'faq', title: 'Questions', items: [
            { q: 'Does it work without an account?', a: 'Yes. Everything is local until you choose to sync.' },
            { q: 'What does Pro add?', a: 'Widgets, focus blocks, and sync across devices. $2.50 a month.' },
            { q: 'Do you sell data?', a: 'No. There are no trackers in the app and no ads.' },
          ] },
          { k: 'widget', id: 'b3-plan-switcher', title: 'Pro, monthly or yearly', copy: 'Same switch you see in the app.' },
        ],
      },
      {
        id: 'pricing',
        name: 'Pricing',
        title: 'Pricing — Orbit',
        description: 'Free forever, Pro for two and a half dollars.',
        blocks: [
          { k: 'hero', eyebrow: 'Pricing', title: 'Free, or $2.50', copy: 'No trial timer, no card for the free plan.' },
          { k: 'pricing', plans: [
            { name: 'Free', price: '$0', points: ['Timeline', 'Quick capture', 'Offline', 'Local only'], cta: 'Download' },
            { name: 'Pro', price: '$2.50', per: '/month', points: ['Sync across devices', 'Widgets', 'Focus blocks', 'ICS import'], cta: 'Start Pro', featured: true },
          ] },
          { k: 'cta', title: 'Two devices, one timeline', button: 'Get Pro' },
        ],
      },
    ],
  },
  {
    id: 'northwind',
    name: 'Northwind Supply',
    kind: 'Store',
    blurb: 'A shop front: product grid, a single product page with options, and a cart block.',
    kit: 'polaris',
    pages: [
      {
        id: 'home',
        name: 'Home',
        title: 'Northwind Supply — tools that outlive the trend',
        description: 'Hand tools, canvas bags and workshop aprons, made to be repaired.',
        blocks: [
          { k: 'hero', eyebrow: 'Est. 2014', title: 'Tools that outlive the trend', copy: 'Twelve products, all repairable, all in stock. Free shipping over $80.', cta: 'Shop all', cta2: 'Our repair promise', art: 'b3-holo-foil' },
          { k: 'gallery', title: 'Bestsellers', items: [
            { h: 'Canvas field bag', p: 'Waxed 18oz canvas, brass hardware, replaceable strap.', meta: '$148' },
            { h: 'Workshop apron', p: 'Double-stitched, four pockets, one that holds a square.', meta: '$96' },
            { h: 'Bench chisel set', p: 'Four sizes, ash handles, shipped sharp.', meta: '$210' },
            { h: 'Repair kit', p: 'Thread, patch canvas, spare rivets. Free with any bag.', meta: '$18' },
          ] },
          { k: 'split', title: 'Repair, not replace', copy: 'Send anything back and we fix it for the cost of postage. We have repaired 3,400 items since 2014.', bullets: ['Lifetime hardware warranty', 'Spare parts always in stock', 'Free repairs on bags'], art: 'b3-noise-card', flip: true },
          { k: 'cta', title: 'Free shipping over $80', button: 'Shop all' },
        ],
      },
      {
        id: 'shop',
        name: 'Shop',
        title: 'Shop — Northwind Supply',
        description: 'Every product, in stock.',
        blocks: [
          { k: 'hero', eyebrow: 'Shop', title: 'Everything we make', copy: 'Twelve products. If it is on this page, it ships today.' },
          { k: 'gallery', items: [
            { h: 'Canvas field bag', p: 'Waxed canvas, brass, replaceable strap.', meta: '$148' },
            { h: 'Workshop apron', p: 'Double-stitched, four pockets.', meta: '$96' },
            { h: 'Bench chisel set', p: 'Four sizes, ash handles.', meta: '$210' },
            { h: 'Leather belt', p: 'Full grain, solid brass buckle.', meta: '$78' },
            { h: 'Repair kit', p: 'Thread, patch canvas, rivets.', meta: '$18' },
            { h: 'Tool roll', p: 'Eight slots, waxed canvas.', meta: '$64' },
          ] },
          { k: 'widget', id: 'b3-filter-chips', title: 'Filter by category', copy: 'The same control the shop uses.' },
        ],
      },
      {
        id: 'product',
        name: 'Product',
        title: 'Canvas field bag — Northwind Supply',
        description: 'Waxed 18oz canvas, brass hardware, replaceable strap. $148.',
        blocks: [
          { k: 'hero', eyebrow: 'Bags', title: 'Canvas field bag', copy: 'Waxed 18oz canvas, solid brass, a strap you can replace in a minute. $148.', cta: 'Add to cart', art: 'b3-spotlight-border' },
          { k: 'split', title: 'Made to be mended', copy: 'The canvas is waxed by hand, so it darkens where you carry it. The strap is a single piece of leather held by two brass screws — undo them and fit a new one.', bullets: ['18oz waxed canvas', 'Solid brass hardware', 'Replaceable leather strap', 'Lifetime hardware warranty'], art: 'b3-reveal-stack', flip: true },
          { k: 'faq', title: 'Details', items: [
            { q: 'How big is it?', a: '38 × 28 × 12 cm. Fits a 15-inch laptop, a notebook and lunch.' },
            { q: 'Will the wax rub off?', a: 'A little, at first, on light clothing. It settles after a week.' },
            { q: 'Shipping?', a: 'Free over $80, otherwise $6. Two to four days in the US.' },
          ] },
          { k: 'cta', title: 'In stock, ships today', button: 'Add to cart' },
        ],
      },
    ],
  },
  {
    id: 'fieldnotes',
    name: 'Fieldnotes',
    kind: 'Blog',
    blurb: 'A reading site: article index, a long-form post with pull quotes, and an about page.',
    kit: 'notion',
    pages: [
      {
        id: 'home',
        name: 'Home',
        title: 'Fieldnotes — writing about interfaces',
        description: 'Essays on interface design, published when there is something to say.',
        blocks: [
          { k: 'hero', eyebrow: 'Essays', title: 'The interface is the argument', copy: 'Notes on software, type and the things we stop noticing. Roughly monthly.', art: 'kin-stroke-fill' },
          { k: 'list', title: 'Latest', items: [
            { h: 'The interface is the argument', p: 'What a screen claims about the people using it, before a word of copy.', meta: '12 min · November' },
            { h: 'Empty states are the product', p: 'Every empty state is a sentence about who you expect to show up.', meta: '8 min · October' },
            { h: 'Against the dashboard', p: 'Why the first screen of most tools is a museum of numbers nobody reads.', meta: '10 min · September' },
          ] },
          { k: 'widget', id: 'gen-newsletter', title: 'One letter a month', copy: 'No growth hacks.' },
        ],
      },
      {
        id: 'post',
        name: 'Post',
        title: 'The interface is the argument — Fieldnotes',
        description: 'What a screen claims about the people using it.',
        blocks: [
          { k: 'hero', eyebrow: 'Essay · 12 min', title: 'The interface is the argument', copy: 'Before a single word of copy, the layout has already taken a position.' },
          { k: 'prose', title: 'The claim comes first', paras: [
            'A dense table of numbers says: you are the kind of person who reads tables. A single large number says: we have decided what matters. Neither is neutral, and neither is wrong — but only one of them is true about your user at nine in the morning.',
            'Most interface arguments are not won in reviews. They are won in the empty state, the error message, and the third time someone opens the same screen and finds the same nothing.',
            'The useful question is not “is this clean?” It is “what does this screen assume about me?” A form that asks for a company name before a person can try the product has assumed the person is already sold. Often they are not.',
          ] },
          { k: 'quote', text: 'A screen is a sentence about its reader. Most of ours were written for somebody who was not there.', who: 'From the essay' },
          { k: 'prose', title: 'What to do on Monday', paras: [
            'Open the first screen a new user sees, and read it as a sentence. If the sentence is “we have already decided you are a customer”, change one thing: let them do the thing before they tell you who they are.',
          ] },
          { k: 'widget', id: 'gen-quote', title: 'Pull quote', copy: 'The same block, styled by the kit.' },
        ],
      },
      {
        id: 'about',
        name: 'About',
        title: 'About — Fieldnotes',
        description: 'Who writes this, and why.',
        blocks: [
          { k: 'hero', eyebrow: 'About', title: 'Written by one person, slowly', copy: 'I design interfaces for a living and write about them when a pattern starts to annoy me.' },
          { k: 'prose', title: 'Why this exists', paras: [
            'Fieldnotes started as a folder of screenshots with rude annotations. It became a monthly essay because the annotations kept being the same three complaints.',
            'There is no sponsor, no course and no newsletter funnel. If an essay helps, send it to one person.',
          ] },
          { k: 'widget', id: 'gen-newsletter', title: 'Subscribe', copy: 'One letter a month, unsubscribe in one click.' },
        ],
      },
    ],
  },
];

export const siteById = (id: string) => SITES.find((s) => s.id === id);

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function art(id: string | undefined, origin: string): string {
  if (!id) return '';
  const w = WIDGET_MAP.get(id);
  if (!w) return '';
  return `<div class="s-art"><iframe src="${embedUrl(w, defaults(w), origin)}" title="${esc(w.name)}" height="${w.height ?? 320}" loading="lazy" style="border:0;width:100%"></iframe></div>`;
}

function block(b: Block, origin: string): string {
  switch (b.k) {
    case 'hero':
      return `<section class="s-hero${b.art ? ' s-hero--split' : ''}">
  <div class="s-hero-copy">
    ${b.eyebrow ? `<p class="s-eyebrow">${esc(b.eyebrow)}</p>` : ''}
    <h1>${esc(b.title)}</h1>
    <p class="s-lede">${esc(b.copy)}</p>
    <div class="s-actions">
      ${b.cta ? `<a class="s-btn" href="#start">${esc(b.cta)}</a>` : ''}
      ${b.cta2 ? `<a class="s-btn s-btn--ghost" href="#more">${esc(b.cta2)}</a>` : ''}
    </div>
  </div>
  ${art(b.art, origin)}
</section>`;
    case 'features':
      return `<section class="s-sec">
  ${b.title ? `<h2>${esc(b.title)}</h2>` : ''}
  ${b.copy ? `<p class="s-sub">${esc(b.copy)}</p>` : ''}
  <div class="s-grid s-grid--2">
    ${b.items.map((i) => `<article class="s-card"><h3>${esc(i.h)}</h3><p>${esc(i.p)}</p></article>`).join('\n    ')}
  </div>
</section>`;
    case 'split':
      return `<section class="s-sec s-split${b.flip ? ' s-split--flip' : ''}">
  <div>
    <h2>${esc(b.title)}</h2>
    <p class="s-sub">${esc(b.copy)}</p>
    ${b.bullets?.length ? `<ul class="s-list">${b.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  </div>
  ${art(b.art, origin)}
</section>`;
    case 'stats':
      return `<section class="s-stats">
    ${b.items.map((i) => `<div><b>${esc(i.v)}</b><span>${esc(i.l)}</span></div>`).join('\n    ')}
</section>`;
    case 'pricing':
      return `<section class="s-sec">
  ${b.title ? `<h2>${esc(b.title)}</h2>` : ''}
  ${b.copy ? `<p class="s-sub">${esc(b.copy)}</p>` : ''}
  <div class="s-grid s-grid--3">
    ${b.plans
      .map(
        (p) => `<article class="s-card s-plan${p.featured ? ' is-featured' : ''}">
      <h3>${esc(p.name)}</h3>
      <p class="s-price">${esc(p.price)}<span>${esc(p.per ?? '')}</span></p>
      <ul class="s-list">${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="s-btn" href="#plan">${esc(p.cta)}</a>
    </article>`,
      )
      .join('\n    ')}
  </div>
</section>`;
    case 'faq':
      return `<section class="s-sec">
  ${b.title ? `<h2>${esc(b.title)}</h2>` : ''}
  <div class="s-faq">
    ${b.items.map((i) => `<details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join('\n    ')}
  </div>
</section>`;
    case 'quote':
      return `<section class="s-quote"><blockquote>${esc(b.text)}</blockquote><p>${esc(b.who)}${b.role ? ` · ${esc(b.role)}` : ''}</p></section>`;
    case 'gallery':
      return `<section class="s-sec">
  ${b.title ? `<h2>${esc(b.title)}</h2>` : ''}
  ${b.copy ? `<p class="s-sub">${esc(b.copy)}</p>` : ''}
  <div class="s-grid s-grid--2">
    ${b.items
      .map(
        (i) => `<article class="s-card s-tile"><span class="s-tile-art" aria-hidden="true"></span><h3>${esc(i.h)}</h3><p>${esc(i.p)}</p>${i.meta ? `<em>${esc(i.meta)}</em>` : ''}</article>`,
      )
      .join('\n    ')}
  </div>
</section>`;
    case 'list':
      return `<section class="s-sec">
  ${b.title ? `<h2>${esc(b.title)}</h2>` : ''}
  ${b.copy ? `<p class="s-sub">${esc(b.copy)}</p>` : ''}
  <ul class="s-rows">
    ${b.items
      .map(
        (i) => `<li><div><h3>${esc(i.h)}</h3><p>${esc(i.p)}</p></div>${i.meta ? `<em>${esc(i.meta)}</em>` : ''}</li>`,
      )
      .join('\n    ')}
  </ul>
</section>`;
    case 'prose':
      return `<section class="s-sec s-prose"><h2>${esc(b.title)}</h2>${b.paras.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`;
    case 'widget':
      return `<section class="s-sec">
  ${b.title ? `<h2>${esc(b.title)}</h2>` : ''}
  ${b.copy ? `<p class="s-sub">${esc(b.copy)}</p>` : ''}
  ${art(b.id, origin)}
</section>`;
    case 'cta':
      return `<section class="s-cta" id="start"><h2>${esc(b.title)}</h2>${b.copy ? `<p>${esc(b.copy)}</p>` : ''}<a class="s-btn" href="#start">${esc(b.button)}</a></section>`;
    case 'contact':
      return `<section class="s-sec" id="start">
  <h2>${esc(b.title)}</h2>
  ${b.copy ? `<p class="s-sub">${esc(b.copy)}</p>` : ''}
  <form class="s-form" onsubmit="event.preventDefault();this.innerHTML='<p>Thanks — we will be in touch.</p>'">
    ${b.fields
      .map((f, i) =>
        i === b.fields.length - 1 && f.length > 20
          ? `<label>${esc(f)}<textarea rows="4" required></textarea></label>`
          : `<label>${esc(f)}<input ${i === 1 ? 'type="email"' : 'type="text"'} required /></label>`,
      )
      .join('\n    ')}
    <button class="s-btn" type="submit">Send</button>
  </form>
</section>`;
  }
}

export function siteDoc(site: Site, pageId: string, origin: string): string {
  const kit = KITS.find((k) => k.id === site.kit) ?? KITS[0];
  const page = site.pages.find((p) => p.id === pageId) ?? site.pages[0];
  const nav = site.pages
    .map((p) => `<a href="${p.id}.html"${p.id === page.id ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`)
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}" />
<style>
${kitCss(kit)}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--wk-bg);color:var(--wk-ink);font-family:var(--wk-font);font-size:var(--wk-body);line-height:1.65}
a{color:inherit}
img,iframe{max-width:100%}
.wrap{width:min(100%,1120px);margin:0 auto;padding:0 20px}
.s-nav{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:18px 0;border-bottom:1px solid var(--wk-border);position:sticky;top:0;background:var(--wk-bg);z-index:5}
.s-brand{font-weight:800;letter-spacing:var(--wk-tracking);text-decoration:none;font-size:calc(var(--wk-h3,20px))}
.s-nav nav{display:flex;gap:18px;flex-wrap:wrap}
.s-nav nav a{text-decoration:none;color:var(--wk-muted);font-size:calc(var(--wk-body) * .95)}
.s-nav nav a[aria-current]{color:var(--wk-ink);text-decoration:underline;text-underline-offset:6px}
.s-btn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:var(--wk-radius);background:var(--wk-primary);color:var(--wk-on-primary, #fff);text-decoration:none;font-weight:600;border:1px solid transparent}
.s-btn--ghost{background:transparent;color:var(--wk-ink);border-color:var(--wk-border)}
main{padding:clamp(24px,4vw,48px) 0 0}
.s-hero{padding:clamp(32px,6vw,72px) 0 clamp(20px,3vw,36px);display:grid;gap:32px}
.s-hero--split{grid-template-columns:1.05fr .95fr;align-items:center}
.s-hero h1{font-size:var(--wk-h1);line-height:1.05;letter-spacing:var(--wk-tracking);margin:0 0 14px;max-width:18ch}
.s-eyebrow{font:600 11px ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--wk-muted);margin:0 0 12px}
.s-lede{color:var(--wk-muted);font-size:calc(var(--wk-body) * 1.12);max-width:56ch;margin:0 0 22px}
.s-actions{display:flex;gap:10px;flex-wrap:wrap}
.s-sec{padding:clamp(28px,4vw,52px) 0;border-top:1px solid var(--wk-border)}
.s-sec h2{font-size:var(--wk-h2);letter-spacing:var(--wk-tracking);margin:0 0 10px;max-width:24ch}
.s-sub{color:var(--wk-muted);margin:0 0 24px;max-width:62ch}
.s-grid{display:grid;gap:16px}
.s-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}
.s-grid--3{grid-template-columns:repeat(3,minmax(0,1fr))}
.s-card{border:1px solid var(--wk-border);border-radius:var(--wk-radius);padding:18px;background:var(--wk-surface)}
.s-card h3{margin:0 0 6px;font-size:calc(var(--wk-body) * 1.08)}
.s-card p{margin:0;color:var(--wk-muted);font-size:calc(var(--wk-body) * .95)}
.s-tile-art{display:block;height:104px;border-radius:calc(var(--wk-radius) * .7);margin-bottom:14px;background:linear-gradient(135deg,var(--wk-primary),transparent 70%),var(--wk-surface)}
.s-tile em,.s-rows em{display:block;margin-top:10px;font:600 11px ui-monospace,monospace;letter-spacing:.08em;color:var(--wk-muted);text-transform:uppercase}
.s-plan{display:flex;flex-direction:column;gap:12px}
.s-plan.is-featured{outline:2px solid var(--wk-primary);outline-offset:-2px}
.s-price{font-size:calc(var(--wk-h2) * .9);font-weight:700;margin:0}
.s-price span{font-size:12px;font-weight:400;color:var(--wk-muted)}
.s-list{margin:0;padding-left:18px;color:var(--wk-muted)}
.s-list li{margin:4px 0}
.s-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;padding:clamp(20px,3vw,32px) 0;border-top:1px solid var(--wk-border)}
.s-stats b{display:block;font-size:calc(var(--wk-h2) * .85);letter-spacing:var(--wk-tracking)}
.s-stats span{color:var(--wk-muted);font-size:12px}
.s-faq details{border-bottom:1px solid var(--wk-border);padding:14px 0}
.s-faq summary{cursor:pointer;font-weight:600}
.s-faq p{color:var(--wk-muted);margin:10px 0 0;max-width:70ch}
.s-quote{padding:clamp(28px,5vw,56px) 0;border-top:1px solid var(--wk-border);max-width:56ch}
.s-quote blockquote{margin:0 0 12px;font-size:calc(var(--wk-h3,22px) * 1.1);line-height:1.35}
.s-quote p{color:var(--wk-muted);font-size:12px;text-transform:uppercase;letter-spacing:.12em}
.s-rows{list-style:none;margin:0;padding:0}
.s-rows li{display:flex;justify-content:space-between;gap:20px;align-items:baseline;padding:18px 0;border-bottom:1px solid var(--wk-border)}
.s-rows h3{margin:0 0 4px;font-size:calc(var(--wk-body) * 1.08)}
.s-rows p{margin:0;color:var(--wk-muted);font-size:calc(var(--wk-body) * .95)}
.s-prose p{max-width:68ch;color:var(--wk-muted);font-size:calc(var(--wk-body) * 1.05)}
.s-prose p:first-of-type{color:var(--wk-ink)}
.s-cta{margin:clamp(28px,5vw,56px) 0;padding:clamp(24px,4vw,44px);border-radius:var(--wk-radius);background:var(--wk-surface);border:1px solid var(--wk-border);display:flex;flex-direction:column;gap:10px;align-items:flex-start}
.s-cta h2{margin:0;font-size:var(--wk-h2);letter-spacing:var(--wk-tracking)}
.s-cta p{margin:0;color:var(--wk-muted)}
.s-form{display:grid;gap:14px;max-width:520px}
.s-form label{display:flex;flex-direction:column;gap:6px;font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--wk-muted)}
.s-form input,.s-form textarea{font:inherit;padding:10px 12px;border-radius:calc(var(--wk-radius) * .6);border:1px solid var(--wk-border);background:var(--wk-bg);color:var(--wk-ink)}
.s-form button{align-self:flex-start;cursor:pointer;font:inherit}
.s-art iframe{display:block}
footer{border-top:1px solid var(--wk-border);margin-top:clamp(32px,6vw,64px);padding:28px 0 44px;color:var(--wk-muted);font-size:12px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
footer a{color:var(--wk-primary)}
@media (max-width:860px){
  .s-hero--split{grid-template-columns:1fr}
  .s-grid--2,.s-grid--3{grid-template-columns:1fr}
  .s-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .s-hero h1{max-width:none}
  .s-nav nav{display:none}
}
</style>
</head>
<body>
<div class="wrap">
  <header class="s-nav">
    <a class="s-brand" href="home.html">${esc(site.name)}</a>
    <nav>${nav}</nav>
    <a class="s-btn" href="${site.pages[0].id}.html#start">${esc(page.blocks[0].k === 'cta' ? 'Get started' : 'Get started')}</a>
  </header>
  <main>
${page.blocks.map((b) => block(b, origin)).join('\n')}
  </main>
  <footer>
    <span>${esc(site.name)} — built with <a href="${origin}">wowdgits</a>.</span>
    <span>Design system: ${esc(kit.name)}</span>
  </footer>
</div>
</body>
</html>`;
}
