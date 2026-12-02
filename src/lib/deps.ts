import type { Dep } from './types';

/**
 * Every third-party dependency a widget can load, pinned to an exact version
 * and served from jsDelivr (free CDN). Licences verified against npm metadata.
 */
export const LIB = {
  gsap: {
    name: 'GSAP 3.15',
    url: 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js',
    kind: 'js',
    license: 'GSAP Standard (free)',
    repo: 'https://github.com/greensock/GSAP',
  },
  gsapDraggable: {
    name: 'GSAP Draggable',
    url: 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/Draggable.min.js',
    kind: 'js',
    license: 'GSAP Standard (free)',
    repo: 'https://github.com/greensock/GSAP',
  },
  splitType: {
    name: 'SplitType 0.3',
    url: 'https://cdn.jsdelivr.net/npm/split-type@0.3.4/umd/index.min.js',
    kind: 'js',
    license: 'ISC',
    repo: 'https://github.com/lukePeavey/SplitType',
  },
  css98: {
    name: '98.css 0.1',
    url: 'https://cdn.jsdelivr.net/npm/98.css@0.1.21/dist/98.css',
    kind: 'css',
    license: 'MIT',
    repo: 'https://github.com/jdan/98.css',
  },
  chartjs: {
    name: 'Chart.js 4.6',
    url: 'https://cdn.jsdelivr.net/npm/chart.js@4.6.2/dist/chart.umd.js',
    kind: 'js',
    license: 'MIT',
    repo: 'https://github.com/chartjs/Chart.js',
  },
  three: {
    name: 'three.js 0.152',
    url: 'https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js',
    kind: 'js',
    license: 'MIT',
    repo: 'https://github.com/mrdoob/three.js',
  },
  tsparticles: {
    name: 'tsParticles 2.12',
    url: 'https://cdn.jsdelivr.net/npm/tsparticles-slim@2.12.0/tsparticles.slim.bundle.min.js',
    kind: 'js',
    license: 'MIT',
    repo: 'https://github.com/tsparticles/tsparticles',
  },
  daisyui: {
    name: 'daisyUI 4.12',
    url: 'https://cdn.jsdelivr.net/npm/daisyui@4.12.24/dist/full.min.css',
    kind: 'css',
    license: 'MIT',
    repo: 'https://github.com/saadeghi/daisyui',
  },
  bootstrapCss: {
    name: 'Bootstrap 5.3',
    url: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css',
    kind: 'css',
    license: 'MIT',
    repo: 'https://github.com/twbs/bootstrap',
  },
  bootstrapJs: {
    name: 'Bootstrap 5.3',
    url: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/js/bootstrap.bundle.min.js',
    kind: 'js',
    license: 'MIT',
    repo: 'https://github.com/twbs/bootstrap',
  },
  swiperCss: {
    name: 'Swiper 14',
    url: 'https://cdn.jsdelivr.net/npm/swiper@14.5.0/swiper-bundle.min.css',
    kind: 'css',
    license: 'MIT',
    repo: 'https://github.com/nolimits4web/swiper',
  },
  swiperJs: {
    name: 'Swiper 14',
    url: 'https://cdn.jsdelivr.net/npm/swiper@14.5.0/swiper-bundle.min.js',
    kind: 'js',
    license: 'MIT',
    repo: 'https://github.com/nolimits4web/swiper',
  },
} satisfies Record<string, Dep>;

export const SERVICES = [
  {
    name: 'jsDelivr',
    url: 'https://www.jsdelivr.com/',
    note: 'Free CDN that serves every pinned library version in this library.',
  },
  {
    name: 'Google Fonts',
    url: 'https://fonts.google.com/',
    note: 'Instrument Serif, Instrument Sans and JetBrains Mono, served free.',
  },
  {
    name: 'Lorem Picsum',
    url: 'https://picsum.photos/',
    note: 'Free placeholder photography used by the gallery widgets.',
  },
  {
    name: 'Iconify',
    url: 'https://iconify.design/',
    note: 'Open icon sets (Lucide, Phosphor, Tabler) behind the icon pickers.',
  },
];
