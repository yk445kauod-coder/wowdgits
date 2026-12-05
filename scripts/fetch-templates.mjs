/**
 * Vendors open-source pages as single self-contained HTML files.
 *
 *   node scripts/fetch-templates.mjs [--only=slug,slug]
 *
 * Every source is a permissively licensed repository (MIT or Apache-2.0, checked by hand and
 * recorded per template). Local CSS and JS are inlined; local images and fonts are rewritten to
 * jsDelivr so one file renders on its own. Licence and source stay attached in
 * src/lib/templates.generated.ts — nothing here is ours.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const OUT_DIR = 'public/templates';
const OUT_TS = 'src/lib/templates.generated.ts';

/**
 * One entry per page. `dir` is where index.html lives inside the repo; `id` becomes the URL.
 * Licence is copied from the repository's own LICENSE file — only MIT and Apache-2.0 are here.
 */
const SOURCES = [
  // PaulleDemon/awesome-landing-pages — MIT, one folder per page.
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/apps/AISales', id: 'apps-aisales', name: 'AI Sales', category: 'App', license: 'MIT', blurb: 'An AI sales tool: dark hero, product shots, logo row and a pricing block.', tags: ['saas', 'dark', 'pricing'], keywords: ['ai', 'sales', 'crm', 'b2b', 'dashboard', 'pitch'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/apps/chatorigin', id: 'apps-chatorigin', name: 'Chat Origin', category: 'App', license: 'MIT', blurb: 'A support-chat product page with a phone mock and a feature grid.', tags: ['app', 'chat', 'light'], keywords: ['chat', 'support', 'messaging', 'helpdesk', 'saas', 'customers'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/apps/navigator', id: 'apps-navigator', name: 'Navigator', category: 'App', license: 'MIT', blurb: 'A navigation app landing page: map art, three steps, store badges.', tags: ['app', 'map', 'mobile'], keywords: ['navigation', 'maps', 'gps', 'driving', 'travel', 'mobile'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/apps/traveler', id: 'apps-traveler', name: 'Traveler', category: 'App', license: 'MIT', blurb: 'A travel app page with a full-bleed photo hero and a testimonial row.', tags: ['app', 'travel', 'photo'], keywords: ['travel', 'trips', 'booking', 'holiday', 'tourism'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/law/lawfire', id: 'law-lawfire', name: 'Lawfire', category: 'Professional', license: 'MIT', blurb: 'A law firm site: serif headings, practice areas, attorney cards.', tags: ['law', 'serif', 'corporate'], keywords: ['law', 'lawyer', 'attorney', 'legal', 'firm', 'consulting'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/law/lawgroup', id: 'law-lawgroup', name: 'Law Group', category: 'Professional', license: 'MIT', blurb: 'A corporate law practice page with a consultation form and case results.', tags: ['law', 'corporate', 'form'], keywords: ['law', 'lawyer', 'attorney', 'legal', 'firm', 'consulting', 'vegas'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/ngo/project-africa', id: 'ngo-project-africa', name: 'Project Africa', category: 'Non-profit', license: 'MIT', blurb: 'A charity page: donation tiers, impact numbers and a story section.', tags: ['ngo', 'donation', 'impact'], keywords: ['charity', 'ngo', 'nonprofit', 'donation', 'cause', 'volunteer'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/others/carwash', id: 'others-carwash', name: 'Carwash', category: 'Local business', license: 'MIT', blurb: 'A local service page: booking form, price list and a photo strip.', tags: ['local', 'booking', 'services'], keywords: ['carwash', 'car', 'wash', 'detailing', 'local', 'service', 'booking'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/portfolio/Jamie-portfolio', id: 'portfolio-jamie-portfolio', name: 'Jamie', category: 'Portfolio', license: 'MIT', blurb: 'A designer portfolio: big type, project index, contact block.', tags: ['portfolio', 'type', 'minimal'], keywords: ['portfolio', 'designer', 'personal', 'freelance', 'resume', 'cv'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/portfolio/bella', id: 'portfolio-bella', name: 'Bella', category: 'Portfolio', license: 'MIT', blurb: 'A photographer portfolio: full-bleed gallery and a booking link.', tags: ['portfolio', 'photo', 'gallery'], keywords: ['portfolio', 'photographer', 'photos', 'personal', 'gallery'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/portfolio/jrdev', id: 'portfolio-jrdev', name: 'JR Dev', category: 'Portfolio', license: 'MIT', blurb: 'A developer portfolio: code-flavoured layout, stack list, project cards.', tags: ['portfolio', 'developer', 'dark'], keywords: ['portfolio', 'developer', 'engineer', 'resume', 'cv', 'personal'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/portfolio/notion', id: 'portfolio-notion', name: 'Notion Portfolio', category: 'Portfolio', license: 'MIT', blurb: 'A Notion-style personal site: projects and blog as separate pages.', tags: ['portfolio', 'editorial', 'multi-page'], keywords: ['portfolio', 'blog', 'notes', 'personal', 'writing', 'projects'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/products/scooter', id: 'products-scooter', name: 'Scooter', category: 'Product', license: 'MIT', blurb: 'A product page for a scooter: spec table, colour switch, buy bar.', tags: ['product', 'ecommerce', 'specs'], keywords: ['product', 'scooter', 'ecommerce', 'shop', 'store', 'specs', 'buy'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/realestate/brickproperty', id: 'realestate-brickproperty', name: 'Brick Property', category: 'Real estate', license: 'MIT', blurb: 'A real-estate agency page: listing cards, search bar, agent contact.', tags: ['realestate', 'listings', 'search'], keywords: ['realestate', 'property', 'houses', 'apartments', 'listings', 'agent'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/restaurant/bistro', id: 'restaurant-bistro', name: 'Bistro', category: 'Restaurant', license: 'MIT', blurb: 'A restaurant page: menu, gallery, opening hours and a reservation block.', tags: ['restaurant', 'menu', 'booking'], keywords: ['restaurant', 'cafe', 'coffee', 'bistro', 'food', 'menu', 'reservation', 'bar', 'bakery'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/restaurant/nutrio', id: 'restaurant-nutrio', name: 'Nutrio', category: 'Restaurant', license: 'MIT', blurb: 'A healthy-food delivery page with a plan chooser and a nutrition strip.', tags: ['restaurant', 'delivery', 'plans'], keywords: ['restaurant', 'food', 'delivery', 'healthy', 'menu', 'diet', 'meal'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/saas/CelestialSaaS', id: 'saas-celestialsaas', name: 'Celestial', category: 'SaaS', license: 'MIT', blurb: 'A SaaS page with a gradient hero, feature grid and a three-plan table.', tags: ['saas', 'gradient', 'pricing'], keywords: ['saas', 'startup', 'software', 'gradient', 'pricing', 'landing'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/saas/SaaS-AI', id: 'saas-saas-ai', name: 'SaaS AI', category: 'SaaS', license: 'MIT', blurb: 'An AI product page: prompt demo, integrations row, FAQ.', tags: ['saas', 'ai', 'faq'], keywords: ['saas', 'ai', 'startup', 'software', 'automation', 'faq'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/saas/SaaSyDark', id: 'saas-saasydark', name: 'SaaSy Dark', category: 'SaaS', license: 'MIT', blurb: 'A dark SaaS template: dashboard mock, brand logos, testimonial.', tags: ['saas', 'dark', 'dashboard'], keywords: ['saas', 'dark', 'startup', 'software', 'dashboard', 'analytics'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/saas/finance', id: 'saas-finance', name: 'Finance', category: 'SaaS', license: 'MIT', blurb: 'A fintech page: numbers strip, security section, plan comparison.', tags: ['saas', 'finance', 'trust'], keywords: ['saas', 'fintech', 'finance', 'banking', 'money', 'security', 'payments'] },
  { repo: 'PaulleDemon/awesome-landing-pages', dir: 'src/saas/pixaai', id: 'saas-pixaai', name: 'Pixa AI', category: 'SaaS', license: 'MIT', blurb: 'An image-AI page: gallery of outputs, credits pricing, CTA.', tags: ['saas', 'ai', 'gallery'], keywords: ['saas', 'ai', 'images', 'generator', 'design', 'creative'] },

  // Start Bootstrap — MIT, compiled pages in dist/.
  { repo: 'StartBootstrap/startbootstrap-agency', dir: 'dist', id: 'sb-agency', name: 'Agency', category: 'Agency', license: 'MIT', blurb: 'The classic one-page agency site: services grid, portfolio modals, team and contact.', tags: ['agency', 'bootstrap', 'one-page', 'portfolio'], keywords: ['agency', 'studio', 'services', 'team', 'portfolio', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-creative', dir: 'dist', id: 'sb-creative', name: 'Creative', category: 'Agency', license: 'MIT', blurb: 'A creative studio page with a full-screen header, portfolio grid and lightbox.', tags: ['creative', 'bootstrap', 'gallery'], keywords: ['creative', 'studio', 'design', 'portfolio', 'gallery', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-freelancer', dir: 'dist', id: 'sb-freelancer', name: 'Freelancer', category: 'Portfolio', license: 'MIT', blurb: 'A freelancer portfolio: teal hero, about block, project grid with modals.', tags: ['freelancer', 'portfolio', 'bootstrap'], keywords: ['freelancer', 'portfolio', 'personal', 'designer', 'developer', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-grayscale', dir: 'dist', id: 'sb-grayscale', name: 'Grayscale', category: 'Agency', license: 'MIT', blurb: 'A photo-led one-pager: dark header image, about, project cards and a map.', tags: ['photo', 'bootstrap', 'dark'], keywords: ['photography', 'grayscale', 'agency', 'portfolio', 'bootstrap', 'one-page'] },
  { repo: 'StartBootstrap/startbootstrap-landing-page', dir: 'dist', id: 'sb-landing-page', name: 'Landing Page', category: 'SaaS', license: 'MIT', blurb: 'A signup-focused landing page: email capture, feature rows and a footer CTA.', tags: ['landing', 'bootstrap', 'signup'], keywords: ['landing page', 'signup', 'newsletter', 'email capture', 'bootstrap', 'startup'] },
  { repo: 'StartBootstrap/startbootstrap-one-page-wonder', dir: 'dist', id: 'sb-one-page-wonder', name: 'One Page Wonder', category: 'SaaS', license: 'MIT', blurb: 'A bright single-page product site: full-width header, alternating feature rows.', tags: ['one-page', 'bootstrap', 'product'], keywords: ['product', 'one page', 'feature rows', 'bootstrap', 'landing'] },
  { repo: 'StartBootstrap/startbootstrap-stylish-portfolio', dir: 'dist', id: 'sb-stylish-portfolio', name: 'Stylish Portfolio', category: 'Portfolio', license: 'MIT', blurb: 'A minimal portfolio: centred hero, services row, callout and contact strip.', tags: ['portfolio', 'minimal', 'bootstrap'], keywords: ['portfolio', 'personal', 'minimal', 'services', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-resume', dir: 'dist', id: 'sb-resume', name: 'Resume', category: 'Professional', license: 'MIT', blurb: 'A CV as a web page: sidebar contact, experience timeline, skills and awards.', tags: ['resume', 'cv', 'bootstrap'], keywords: ['resume', 'cv', 'curriculum', 'job', 'hiring', 'professional', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-shop-homepage', dir: 'dist', id: 'sb-shop-homepage', name: 'Shop Homepage', category: 'E-commerce', license: 'MIT', blurb: 'A storefront home: carousel, product cards with ratings, and a cart nav.', tags: ['shop', 'ecommerce', 'bootstrap'], keywords: ['shop', 'store', 'ecommerce', 'products', 'cart', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-blog-home', dir: 'dist', id: 'sb-blog-home', name: 'Blog Home', category: 'Blog', license: 'MIT', blurb: 'A blog index: featured post, card grid, sidebar search and categories.', tags: ['blog', 'bootstrap', 'cards'], keywords: ['blog', 'magazine', 'articles', 'news', 'posts', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-heroic-features', dir: 'dist', id: 'sb-heroic-features', name: 'Heroic Features', category: 'SaaS', license: 'MIT', blurb: 'A features-first page: jumbotron, three feature cards and a footer callout.', tags: ['features', 'bootstrap', 'cards'], keywords: ['features', 'product', 'saas', 'cards', 'bootstrap', 'landing'] },
  { repo: 'StartBootstrap/startbootstrap-small-business', dir: 'dist', id: 'sb-small-business', name: 'Small Business', category: 'Local business', license: 'MIT', blurb: 'A local business page: hero image, three services, testimonials and a CTA.', tags: ['local', 'services', 'bootstrap'], keywords: ['small business', 'local', 'services', 'testimonials', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-simple-sidebar', dir: 'dist', id: 'sb-simple-sidebar', name: 'Simple Sidebar', category: 'App', license: 'MIT', blurb: 'An app shell with a collapsible sidebar and a content area — a docs layout.', tags: ['app', 'sidebar', 'bootstrap'], keywords: ['sidebar', 'dashboard', 'app', 'docs', 'layout', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-scrolling-nav', dir: 'dist', id: 'sb-scrolling-nav', name: 'Scrolling Nav', category: 'SaaS', license: 'MIT', blurb: 'A long-scroll page with a sticky nav that highlights the section in view.', tags: ['scroll', 'nav', 'bootstrap'], keywords: ['scroll', 'navigation', 'one page', 'sticky', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-modern-business', dir: 'dist', id: 'sb-modern-business', name: 'Modern Business', category: 'Local business', license: 'MIT', blurb: 'A business home page: carousel, feature trio, portfolio thumbnails, FAQ.', tags: ['business', 'bootstrap', 'carousel'], keywords: ['business', 'corporate', 'services', 'portfolio', 'bootstrap'] },
  { repo: 'StartBootstrap/startbootstrap-business-frontpage', dir: 'dist', id: 'sb-business-frontpage', name: 'Business Frontpage', category: 'Local business', license: 'MIT', blurb: 'A compact business front page: hero image, three-column services, footer.', tags: ['business', 'bootstrap', 'compact'], keywords: ['business', 'services', 'frontpage', 'local', 'bootstrap'] },

  // codewithsadee — MIT.
  { repo: 'codewithsadee/grilli', dir: '', id: 'sadee-grilli', name: 'Grilli', category: 'Restaurant', license: 'MIT', blurb: 'A modern restaurant site: dark hero, dish menu cards, reservation form.', tags: ['restaurant', 'dark', 'menu'], keywords: ['restaurant', 'food', 'menu', 'reservation', 'dining', 'chef'] },
  { repo: 'codewithsadee/vcard-personal-portfolio', dir: '', id: 'sadee-vcard', name: 'vCard', category: 'Portfolio', license: 'MIT', blurb: 'A developer vCard: sidebar profile, about, resume tabs and contact form.', tags: ['portfolio', 'dark', 'resume'], keywords: ['vcard', 'portfolio', 'developer', 'resume', 'personal', 'profile'] },
  { repo: 'codewithsadee/youdemi', dir: '', id: 'sadee-youdemi', name: 'Youdemi', category: 'Education', license: 'MIT', blurb: 'An online-course site: category chips, course cards, instructor bios.', tags: ['education', 'courses', 'cards'], keywords: ['education', 'courses', 'elearning', 'school', 'learning', 'academy'] },
  { repo: 'codewithsadee/unigine', dir: '', id: 'sadee-unigine', name: 'Unigine', category: 'Agency', license: 'MIT', blurb: 'A digital agency page: bold type hero, service list, project marquee.', tags: ['agency', 'bold', 'type'], keywords: ['agency', 'digital', 'studio', 'services', 'design', 'marketing'] },
  { repo: 'codewithsadee/pfolio', dir: '', id: 'sadee-pfolio', name: 'pfolio', category: 'Portfolio', license: 'MIT', blurb: 'A single-page portfolio: sticky nav, project grid, about and contact.', tags: ['portfolio', 'minimal', 'light'], keywords: ['portfolio', 'designer', 'personal', 'projects', 'freelance'] },
  { repo: 'codewithsadee/shoppie', dir: '', id: 'sadee-shoppie', name: 'Shoppie', category: 'E-commerce', license: 'MIT', blurb: 'A fashion store front: hero slider, product grid, sale strip and newsletter.', tags: ['shop', 'fashion', 'ecommerce'], keywords: ['shop', 'ecommerce', 'fashion', 'store', 'products', 'sale'] },
  { repo: 'codewithsadee/wren', dir: '', id: 'sadee-wren', name: 'Wren', category: 'Agency', license: 'MIT', blurb: 'A creative agency page: oversized type, service accordion, project list.', tags: ['agency', 'editorial', 'type'], keywords: ['agency', 'creative', 'branding', 'studio', 'editorial'] },
  { repo: 'codewithsadee/doclab', dir: '', id: 'sadee-doclab', name: 'Doclab', category: 'Health', license: 'MIT', blurb: 'A clinic site: appointment form, department cards, doctor profiles.', tags: ['health', 'clinic', 'booking'], keywords: ['clinic', 'doctor', 'health', 'medical', 'hospital', 'appointment'] },
  { repo: 'codewithsadee/adex', dir: '', id: 'sadee-adex', name: 'Adex', category: 'Agency', license: 'MIT', blurb: 'A marketing agency page: gradient hero, stats row, service cards, FAQ.', tags: ['agency', 'gradient', 'marketing'], keywords: ['agency', 'marketing', 'seo', 'ads', 'growth', 'services'] },
  { repo: 'codewithsadee/julia-portfolio', dir: '', id: 'sadee-julia', name: 'Julia', category: 'Portfolio', license: 'MIT', blurb: 'A photographer portfolio: full-bleed imagery, services and a booking block.', tags: ['portfolio', 'photo', 'elegant'], keywords: ['portfolio', 'photographer', 'photo', 'personal', 'gallery'] },
  { repo: 'codewithsadee/drew-hays-personal-portfolio', dir: '', id: 'sadee-drew', name: 'Drew Hays', category: 'Portfolio', license: 'MIT', blurb: 'A personal site for a designer: split hero, about, work list, contact.', tags: ['portfolio', 'designer', 'split'], keywords: ['portfolio', 'designer', 'personal', 'work', 'freelance'] },
  { repo: 'codewithsadee/crafti', dir: '', id: 'sadee-crafti', name: 'Crafti', category: 'E-commerce', license: 'MIT', blurb: 'A handmade-goods shop: warm palette, product grid, story section.', tags: ['shop', 'handmade', 'warm'], keywords: ['shop', 'handmade', 'crafts', 'store', 'products', 'artisan'] },
  { repo: 'codewithsadee/cozynest', dir: '', id: 'sadee-cozynest', name: 'Cozynest', category: 'E-commerce', license: 'Apache-2.0', blurb: 'A furniture store: room photography, collection cards and a lookbook.', tags: ['shop', 'furniture', 'photo'], keywords: ['furniture', 'home', 'interior', 'shop', 'decor', 'store'] },
  { repo: 'codewithsadee/music-player', dir: '', id: 'sadee-music-player', name: 'Music Player', category: 'App', license: 'MIT', blurb: 'A music app landing with a working player card, playlist and artist row.', tags: ['app', 'audio', 'player'], keywords: ['music', 'player', 'audio', 'app', 'streaming', 'playlist'] },
  { repo: 'codewithsadee/annie', dir: '', id: 'sadee-annie', name: 'Annie', category: 'Portfolio', license: 'MIT', blurb: 'A soft, editorial personal page: portrait hero, services, testimonials.', tags: ['portfolio', 'editorial', 'soft'], keywords: ['portfolio', 'personal', 'editorial', 'services', 'testimonials'] },

  // bedimcode — MIT, small focused pages.
  { repo: 'bedimcode/animated-login-form', dir: '', id: 'bedim-login', name: 'Animated Login', category: 'Auth', license: 'MIT', blurb: 'A login card with animated gradient borders and floating labels.', tags: ['login', 'form', 'dark'], keywords: ['login', 'signin', 'form', 'auth', 'password', 'animated'] },
  { repo: 'bedimcode/beautiful-glass-login-form', dir: '', id: 'bedim-glass-login', name: 'Glass Login', category: 'Auth', license: 'MIT', blurb: 'A frosted-glass sign-in panel over a photographic background.', tags: ['login', 'glass', 'photo'], keywords: ['login', 'glass', 'frosted', 'form', 'auth', 'signin'] },
  { repo: 'bedimcode/responsive-404-page', dir: '', id: 'bedim-404', name: '404 Page', category: 'Utility', license: 'MIT', blurb: 'A friendly not-found page with an illustration and a route back home.', tags: ['404', 'error', 'illustration'], keywords: ['404', 'error', 'not found', 'page', 'illustration'] },
  { repo: 'bedimcode/responsive-navigation-bar', dir: '', id: 'bedim-navbar', name: 'Navigation Bar', category: 'Utility', license: 'MIT', blurb: 'A responsive navbar with a mobile drawer and scroll-aware styling.', tags: ['nav', 'responsive', 'menu'], keywords: ['navigation', 'navbar', 'menu', 'header', 'responsive'] },
  { repo: 'bedimcode/responsive-dropdown-menu-2', dir: '', id: 'bedim-dropdown', name: 'Dropdown Menu', category: 'Utility', license: 'MIT', blurb: 'A multi-level dropdown menu that works with touch and keyboard.', tags: ['nav', 'dropdown', 'menu'], keywords: ['dropdown', 'menu', 'navigation', 'submenu', 'responsive'] },
  { repo: 'bedimcode/modern-sidebar-menu', dir: '', id: 'bedim-sidebar', name: 'Sidebar Menu', category: 'Utility', license: 'MIT', blurb: 'A collapsible sidebar with icon rail and tooltips on hover.', tags: ['sidebar', 'app', 'nav'], keywords: ['sidebar', 'menu', 'dashboard', 'navigation', 'app'] },
  { repo: 'bedimcode/responsive-sidebar-with-tabbar', dir: '', id: 'bedim-tabbar', name: 'Sidebar + Tabbar', category: 'Utility', license: 'MIT', blurb: 'A dashboard shell: sidebar on desktop, bottom tab bar on phones.', tags: ['sidebar', 'mobile', 'app'], keywords: ['sidebar', 'tabbar', 'mobile', 'dashboard', 'navigation'] },
  { repo: 'bedimcode/profile-card-ui-design', dir: '', id: 'bedim-profile-card', name: 'Profile Card', category: 'Utility', license: 'MIT', blurb: 'A profile card with a photo, follow button and social row.', tags: ['card', 'profile', 'social'], keywords: ['profile', 'card', 'social', 'avatar', 'follow'] },
  { repo: 'bedimcode/retro-clock', dir: '', id: 'bedim-retro-clock', name: 'Retro Clock', category: 'Utility', license: 'MIT', blurb: 'A neon retro clock page with a working JS clock and glow.', tags: ['clock', 'neon', 'retro'], keywords: ['clock', 'time', 'retro', 'neon', 'digital'] },
  { repo: 'bedimcode/battery-level-indicator', dir: '', id: 'bedim-battery', name: 'Battery Indicator', category: 'Utility', license: 'MIT', blurb: 'A battery meter that reads the real Battery Status API and animates.', tags: ['battery', 'api', 'meter'], keywords: ['battery', 'indicator', 'device', 'api', 'meter'] },
  { repo: 'bedimcode/responsive-image-gallery-slider', dir: '', id: 'bedim-gallery-slider', name: 'Gallery Slider', category: 'Utility', license: 'MIT', blurb: 'An image gallery with a draggable slider and a lightbox.', tags: ['gallery', 'slider', 'photo'], keywords: ['gallery', 'slider', 'carousel', 'images', 'lightbox'] },
];

/** Branch is resolved per repo: main, or master on the older Start Bootstrap repositories. */
const BRANCHES = ['main', 'master'];
const only = process.argv
  .slice(2)
  .find((a) => a.startsWith('--only='))
  ?.slice(7)
  .split(',')
  .filter(Boolean);

const isLocal = (url) => !/^(https?:|\/\/|data:|#|mailto:|tel:|javascript:)/i.test(url);
const ASSET = /\.(png|jpe?g|svg|webp|gif|ico|mp4|webm|woff2?|ttf|eot)$/i;

const BRANCH_OF = new Map();
const cdn = (repo, p) => `https://cdn.jsdelivr.net/gh/${repo}@${BRANCH_OF.get(repo) ?? 'main'}/${p}`;

function rewriteAssets(html, repo, repoDir) {
  const rel = (p) => cdn(repo, repoDir ? `${repoDir}/${p.replace(/^\.?\//, '')}` : p.replace(/^\.?\//, ''));
  return html
    .replace(/(src|href)="([^"]+)"/gi, (m, attr, p) => (isLocal(p) && ASSET.test(p) ? `${attr}="${rel(p)}"` : m))
    .replace(/url\((['"]?)([^)'"]+?\.(?:png|jpe?g|svg|webp|gif|woff2?|ttf))\1\)/gi, (m, _q, p) =>
      isLocal(p) ? `url(${rel(p)})` : m,
    );
}

function inlineCss(html, dir, repo, repoDir) {
  // Attribute order is not fixed: <link href="…" rel="stylesheet"> is as common as the reverse.
  return html.replace(/<link\b[^>]*>/gi, (tag) => {
    if (!/rel=["']?stylesheet/i.test(tag)) return tag;
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (!href || !isLocal(href)) return tag;
    const file = join(dir, href.replace(/^\.?\//, ''));
    if (!existsSync(file)) return tag;
    const css = readFileSync(file, 'utf8').replace(/url\((['"]?)([^)'"]+?)\1\)/gi, (mm, _q, p) => {
      if (!isLocal(p) || p.startsWith('data:')) return mm;
      const abs = join(dirname(file), p.split('?')[0]);
      const relPath = relative(dir, abs).replace(/\\/g, '/');
      return `url(${cdn(repo, repoDir ? `${repoDir}/${relPath}` : relPath)})`;
    });
    return `<style>/* ${href} */\n${css}\n</style>`;
  });
}

function inlineJs(html, dir) {
  return html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/gi, (m, src) => {
    if (!isLocal(src)) return m;
    const file = join(dir, src.replace(/^\.?\//, ''));
    if (!existsSync(file)) return m;
    return `<script>/* ${src} */\n${readFileSync(file, 'utf8')}\n</script>`;
  });
}

/** Only the home page ships, so links to sibling pages go inert instead of 404. */
function neutraliseDeadLinks(html) {
  return html.replace(/href="([^":#?]+\.html)"/gi, (_m, p) =>
    /^index\.html?$/i.test(p) ? 'href="index.html"' : 'href="#" data-dead-link',
  );
}

const unzip = (repo) => {
  const name = repo.replace('/', '__');
  const dir = join(tmpdir(), 'tpl-src', name);
  const marker = join(dir, '.done');
  if (existsSync(marker)) {
    const root = readFileSync(marker, 'utf8').trim();
    // The extracted folder is named <repo>-<branch>; that is the branch jsDelivr must use.
    const guessed = root.endsWith('-master') ? 'master' : 'main';
    BRANCH_OF.set(repo, guessed);
    writeFileSync(join(dir, '.branch'), guessed);
    return join(dir, root);
  }
  const zip = join(tmpdir(), `${name}.zip`);
  if (!existsSync(zip) || statSync(zip).size < 4096) {
    console.log('  ↓', repo);
    for (const branch of BRANCHES) {
      const url = `https://codeload.github.com/${repo}/zip/refs/heads/${branch}`;
      const buf = execFileSync('curl', ['-sL', '--max-time', '300', url], { maxBuffer: 1 << 30 });
      if (buf.length > 4096) {
        writeFileSync(zip, buf);
        BRANCH_OF.set(repo, branch);
        break;
      }
    }
    if (!existsSync(zip) || statSync(zip).size < 4096) throw new Error(`download failed: ${repo}`);
  }
  BRANCH_OF.set(repo, BRANCH_OF.get(repo) ?? 'main');
  writeFileSync(join(dir, '.branch'), BRANCH_OF.get(repo));
  mkdirSync(dir, { recursive: true });
  execFileSync('python3', ['-m', 'zipfile', '-e', zip, dir]);
  const root = readdirSync(dir).find((d) => statSync(join(dir, d)).isDirectory());
  if (!root) throw new Error(`empty archive: ${repo}`);
  writeFileSync(marker, root);
  return join(dir, root);
};

const run = async () => {
  mkdirSync(OUT_DIR, { recursive: true });
  const out = [];
  let n = 0;
  let skipped = 0;

  for (const s of SOURCES) {
    if (only && !only.includes(s.id)) continue;
    const root = unzip(s.repo);
    let index = join(root, s.dir, 'index.html');
    if (!existsSync(index)) {
      const alt = ['dist/index.html', 'src/index.html', 'public/index.html']
        .map((p) => join(root, p))
        .find((p) => existsSync(p));
      if (!alt) {
        console.warn('  skip (no index.html)', s.repo, s.dir);
        skipped += 1;
        continue;
      }
      index = alt;
    }
    const pageDir = dirname(index);
    const repoDir = relative(root, pageDir).replace(/\\/g, '/');

    let html = readFileSync(index, 'utf8');
    html = inlineCss(html, pageDir, s.repo, repoDir);
    html = inlineJs(html, pageDir);
    html = rewriteAssets(html, s.repo, repoDir);
    html = neutraliseDeadLinks(html);

    writeFileSync(join(OUT_DIR, `${s.id}.html`), html);
    const kb = Math.round(Buffer.byteLength(html) / 1024);
    out.push(
      `  { id: '${s.id}', name: ${JSON.stringify(s.name)}, category: ${JSON.stringify(s.category)}, ` +
        `blurb: ${JSON.stringify(s.blurb)}, tags: ${JSON.stringify(s.tags)}, keywords: ${JSON.stringify(s.keywords)}, ` +
        `file: 'templates/${s.id}.html', kb: ${kb}, ` +
        `source: 'https://github.com/${s.repo}', license: '${s.license}' },`,
    );
    n += 1;
    console.log(`  ✓ ${s.id.padEnd(24)} ${String(kb).padStart(5)} kB`);
  }

  const ts = `// Generated by scripts/fetch-templates.mjs — do not edit by hand.
export interface Template {
  id: string;
  name: string;
  category: string;
  blurb: string;
  tags: string[];
  keywords: string[];
  file: string;
  kb: number;
  source: string;
  license: string;
}

export const TEMPLATES: Template[] = [
${out.join('\n')}
];

export const templateById = (id: string) => TEMPLATES.find((t: Template) => t.id === id);
`;
  writeFileSync(OUT_TS, ts);
  console.log(`\n${n} templates → ${OUT_DIR}${skipped ? `, ${skipped} skipped` : ''}, metadata → ${OUT_TS}`);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
