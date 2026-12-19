/**
 * Homepage content. Each block points at a real product id so prices and links
 * stay in sync with the catalogue.
 *
 * Images: these are placeholders from the current catalogue photos. When the
 * clean studio shots (plain white/grey backdrop, no hands) are ready, drop them
 * in /public/images/home/ and change `image.src` here. Set `fit: 'contain'` for
 * cut-out style shots so the whole device shows on the panel background.
 */

export interface HomeImage {
  src: string;
  /** 'cover' crops to fill (current photos); 'contain' shows the whole device (clean shots). */
  fit: 'cover' | 'contain';
}

export interface HeroSlide {
  src: string;
  alt: string;
}

export interface HomeBlock {
  productId: string;
  title: string;
  line: string;
  collection: { href: string; label: string };
  image: HomeImage;
  /** When set, the hero shows these as a slider instead of `image`. */
  slides?: HeroSlide[];
}

export const HOME_HERO: HomeBlock = {
  productId: 'bn-iphone-18-promax-1tb-phy',
  title: 'iPhone 18 Pro Max',
  line: 'Brand new and sealed. In stock now in Ikeja.',
  collection: { href: '/collections/iphone', label: 'See all iPhone' },
  image: { src: '/images/iphone-18-pro-finish-select-202609-6-9inch-burgundy.webp', fit: 'cover' },
  slides: [
    { src: '/images/iphone-18-pro-finish-select-202609-6-9inch-burgundy.webp', alt: 'iPhone 18 Pro Max in burgundy, back and front' },
    { src: '/images/iphone-18-pro-finish-select-202609-6-9inch-burgundy_AV1.webp', alt: 'iPhone 18 Pro Max in burgundy, back and side' },
    { src: '/images/iphone-18-pro-finish-select-202609-6-9inch-burgundy_AV2.webp', alt: 'iPhone 18 Pro Max in burgundy, camera close-up' },
  ],
};

/** Shown two per row under the swap block, in this order. */
export const HOME_TILES: HomeBlock[] = [
  {
    productId: 'sam-s25-ultra-256',
    title: 'Galaxy S25 Ultra',
    line: 'Titanium frame, Snapdragon 8 Elite and Galaxy AI.',
    collection: { href: '/collections/samsung', label: 'See all Samsung' },
    image: { src: '/images/samsung_galaxy_s25U.avif', fit: 'contain' },
  },
  {
    productId: 'px-10-pro-256-esim',
    title: 'Pixel 10 Pro',
    line: 'Periscope zoom camera and Google AI, on eSIM.',
    collection: { href: '/collections/pixel', label: 'See all Pixel' },
    image: { src: '/images/Google_Pixel_9_-_Backside.jpg', fit: 'cover' },
  },
  {
    productId: 'macbook-air-m3-8-256',
    title: 'MacBook Air M3',
    line: 'Thin, light and silent, with room for two external displays.',
    collection: { href: '/collections/mac', label: 'See all Mac' },
    image: { src: '/images/macbook_air_m3.jpg', fit: 'cover' },
  },
  {
    productId: 'uk-iphone-16-pro-256-phy',
    title: 'iPhone 16 Pro',
    line: 'Same iPhone, lower price. Clean UK used, with warranty.',
    collection: { href: '/collections/iphone', label: 'See all iPhone' },
    image: { src: '/images/Back_view_of_iPhone_16_Pro_White_Titanium.jpg', fit: 'cover' },
  },
];

export const STORE_INFO = {
  photo: '/images/Imart-image2.jpeg',
  address: ['41B Adejoke Plaza', 'Computer Village, Ikeja', 'Lagos'],
  hours: 'Monday to Saturday, 9:00 AM to 6:30 PM',
  phone: '08136344061',
  whatsappUrl:
    'https://wa.me/2349091735644?text=Hello%20iMart%20Devices%2C%20I%20would%20like%20to%20visit%20the%20store.',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Adejoke%20Plaza%20Computer%20Village%20Ikeja%20Lagos',
};
