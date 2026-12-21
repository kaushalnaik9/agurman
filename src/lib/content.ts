import cityRooftop from "@/assets/city-rooftop.jpg.asset.json";
import alexander from "@/assets/alexander-gurman.jpg.asset.json";
import eveningPortrait from "@/assets/evening-portrait.jpg.asset.json";
import goldCouture from "@/assets/gold-couture.jpg.asset.json";
import gardenGown from "@/assets/garden-gown.jpg.asset.json";
import bridalVeil from "@/assets/bridal-veil.jpg.asset.json";
import loungeService from "@/assets/lounge-service.jpg.asset.json";
import timesSquareScreen from "@/assets/times-square-screen.jpg.asset.json";
import galaDinner from "@/assets/gala-dinner.jpg.asset.json";
import beautyProfile from "@/assets/beauty-profile.jpg.asset.json";
import paintedFace from "@/assets/painted-face.jpg.asset.json";
import logo from "@/assets/agurman-logo.webp.asset.json";
import photographer from "@/assets/photographer-canon.webp.asset.json";
import openingFirst from "@/assets/fashion-gold-orange.png.asset.json";
import openingSecond from "@/assets/portrait-veil.png.asset.json";
import openingThird from "@/assets/swimwear-floral.jpg.asset.json";
import openingFourth from "@/assets/swimwear-portrait.jpg.asset.json";
import openingThirdFrame from "@/assets/swimwear-floral-frame.webp.asset.json";
import openingFourthFrame from "@/assets/swimwear-portrait-frame.webp.asset.json";

import portfolioNight from "@/assets/portfolio-night-portrait.png.asset.json";
import portfolioCloister from "@/assets/portfolio-cloister-gown.png.asset.json";
import portfolioVeil from "@/assets/portfolio-veil-light.png.asset.json";
import portfolioGuests from "@/assets/portfolio-gallery-guests.jpg.asset.json";
import portfolioSwimStudio from "@/assets/portfolio-swim-studio.jpg.asset.json";
import portfolioSwimLight from "@/assets/portfolio-swim-light.jpg.asset.json";
import portfolioPrint from "@/assets/portfolio-print-trousers.jpg.asset.json";
import portfolioLace from "@/assets/portfolio-lace-portrait.jpg.asset.json";
import portfolioFair from "@/assets/portfolio-fair-look.jpg.asset.json";

export const LOGO_URL = logo.url;
export const PHOTOGRAPHER_URL = photographer.url;
export const PORTRAIT_URL = alexander.url;
export const HERO_POSTER_URL = timesSquareScreen.url;
export const INTRO_IMAGE_URL = bridalVeil.url;
export const SHOWREEL_YOUTUBE_ID = "dOJLvqPteKE";

export const CONTACT = {
  booking: "https://calendly.com/khalidsoftvence/30min?month=2026-12",
  phone: "917 825 8225",
  phoneHref: "tel:+19178258225",
  email: "support@agurman.com",
  instagram: "https://www.instagram.com/alexandergurman/",
  youtube: "https://www.youtube.com/alexandergurman1",
  tiktok: "https://www.tiktok.com/@alexandergurman1",
  linkedin: "https://www.linkedin.com/in/alexandergurman/",
} as const;

/** `frame`: optional 2:3 crop for the hero print frames, when the full photo has another shape. */
export type Photo = { src: string; frame?: string; title: string; category: string; alt: string };

export const PHOTOS: Photo[] = [
  { src: goldCouture.url, title: "Gold Couture", category: "Fashion", alt: "Two models in gold and orange couture at a glowing onyx bar" },
  { src: bridalVeil.url, title: "Behind the Veil", category: "Fashion", alt: "Model under a sheer veil with lace gloves" },
  { src: eveningPortrait.url, title: "After Hours", category: "Portrait", alt: "Evening portrait of a woman in a black dress in warm light" },
  { src: timesSquareScreen.url, title: "Times Square", category: "Advertising", alt: "A portrait shown on a Times Square billboard at night" },
  { src: paintedFace.url, title: "Ink", category: "Beauty", alt: "Beauty portrait with black paint across the face" },
  { src: gardenGown.url, title: "The Garden Gown", category: "Fashion", alt: "Woman in a brown evening gown in a stone courtyard" },
  { src: loungeService.url, title: "House Special", category: "Hospitality", alt: "Woman carrying cocktails on a tray in a lounge" },
  { src: cityRooftop.url, title: "Rooftop", category: "Editorial", alt: "Model seated on a rooftop ledge between city towers" },
  { src: beautyProfile.url, title: "Profile", category: "Beauty", alt: "Beauty portrait of a woman with long curled hair" },
  { src: galaDinner.url, title: "The Long Table", category: "Events", alt: "Guests laughing at a candle-lit gala dinner" },
];

/** Keep the first two frames and append the two latest supplied photos. */
export const INTRO_SHOTS: Photo[] = [
  { src: openingFirst.url, title: "Fashion in Gold", category: "Fashion", alt: "Two models wearing gold and orange beside an illuminated bar" },
  { src: openingSecond.url, title: "Behind the Veil", category: "Portrait", alt: "Portrait of a woman under a sheer veil with lace gloves" },
  { src: openingThird.url, frame: openingThirdFrame.url, title: "Floral Swimwear", category: "Fashion", alt: "Model wearing pink-trimmed blue floral swimwear" },
  { src: openingFourth.url, frame: openingFourthFrame.url, title: "Swimwear Portrait", category: "Fashion", alt: "Smiling curly-haired model wearing pink and blue swimwear" },
];

export type PortfolioPhoto = Photo & { width: number; height: number };

/** The nine photographs supplied for the circular portfolio, in upload order. */
export const PORTFOLIO: PortfolioPhoto[] = [
  { src: portfolioNight.url, width: 1000, height: 1500, title: "After Dark", category: "Portrait", alt: "Woman with long curled hair in a black halter top under warm evening light" },
  { src: portfolioCloister.url, width: 1000, height: 1500, title: "Cloister Gown", category: "Fashion", alt: "Woman in a brown sequined gown and gold scarf in a stone courtyard" },
  { src: portfolioVeil.url, width: 1000, height: 1500, title: "Soft Veil", category: "Bridal", alt: "Woman under a sheer veil wearing lace gloves in soft daylight" },
  { src: portfolioGuests.url, width: 1080, height: 1920, title: "Gallery Guests", category: "Events", alt: "Two women standing together at a gallery event" },
  { src: portfolioSwimStudio.url, width: 1080, height: 1920, title: "Studio Swim", category: "Swimwear", alt: "Model in a patterned bikini posing in a studio" },
  { src: portfolioSwimLight.url, width: 1080, height: 1920, title: "Studio Light", category: "Swimwear", alt: "Model in a black bikini posing beside a studio light" },
  { src: portfolioPrint.url, width: 1080, height: 1920, title: "Print Story", category: "Fashion", alt: "Model with curly hair in a white top and printed trousers" },
  { src: portfolioLace.url, width: 1080, height: 1920, title: "Lace Portrait", category: "Portrait", alt: "Woman with long blond hair in a black lace top" },
  { src: portfolioFair.url, width: 1080, height: 1920, title: "Fair Look", category: "Fashion", alt: "Model in a printed tie top and black trousers at an exhibition" },
];

export const PHOTOGRAPHY_SERVICES = [
  "Fashion Photography",
  "Advertising Photography",
  "Event Photography",
  "Corporate Photography",
  "Product Photography",
  "Model Photography",
  "Commercial Photography",
  "Times Square Photography",
];

export const VIDEO_SERVICES = [
  "Commercial Video Production",
  "Fashion Show Video Production",
  "Event Video Production",
  "Corporate Video Production",
  "Live Stream Production",
  "Advertising Video Production",
  "Times Square Billboard Filming",
  "Film Crews for Hire",
];

export const REVIEWS = [
  { name: "Vika Marich", text: "Very professional! Absolutely loved the services provided. Would recommend to everyone!" },
  { name: "Katerina Kautska", text: "I worked with Gurman multiple times he is great photographer and producer" },
  { name: "Sabrina", text: "Excellent quality work and guarantee of expected results with confidence and dedication, MFSW26" },
];
