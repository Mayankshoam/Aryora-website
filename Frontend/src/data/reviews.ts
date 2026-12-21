/**
 * Customer Reviews & Customer Photo Strip Data Source.
 * Sample entries carry `isSample: true` and are strictly excluded from production builds.
 */

export interface ProductReview {
  id: string;
  productSlug?: string;
  category?: string;
  rating: number;
  author: string;
  city: string;
  date: string;
  text: string;
  photoUrl?: string;
  verified: boolean;
  isSample: boolean;
}

export interface CustomerPhotoItem {
  id: string;
  caption: string;
  city: string;
  imageUrl: string;
  productSlug?: string;
  verified: boolean;
  isSample: boolean;
}

// Development preview dataset only — excluded automatically when NODE_ENV === "production".
export const STORE_REVIEWS: ProductReview[] = [
  {
    id: "dev-rev-1",
    category: "Rings",
    rating: 5,
    author: "Sample Patron R.",
    city: "Lucknow",
    date: "Dev Sample",
    text: "Laser girdle inscription matched the physical IGI report cleanly. Comfortable band balance and responsive concierge support on WhatsApp.",
    photoUrl: "/site/cat-rings.jpg",
    verified: false,
    isSample: true,
  },
  {
    id: "dev-rev-2",
    category: "Solitaires",
    rating: 5,
    author: "Sample Patron K.",
    city: "Bengaluru",
    date: "Dev Sample",
    text: "Transparent gold, stone, and making charge breakdown made comparing carat weights straightforward without hidden markups.",
    photoUrl: "/site/cat-solitaires.jpg",
    verified: false,
    isSample: true,
  },
  {
    id: "dev-rev-3",
    rating: 5,
    author: "Sample Patron M.",
    city: "Delhi NCR",
    date: "Dev Sample",
    text: "Tamper-evident sealed box arrived in 4 days with hallmark card intact.",
    verified: false,
    isSample: true,
  },
];

export const CUSTOMER_PHOTOS: CustomerPhotoItem[] = [
  {
    id: "dev-photo-1",
    caption: "Solitaire Ring Moment (Dev Sample)",
    city: "Lucknow",
    imageUrl: "/site/cat-rings.jpg",
    verified: false,
    isSample: true,
  },
  {
    id: "dev-photo-2",
    caption: "Stud Earrings Showcase (Dev Sample)",
    city: "Jaipur",
    imageUrl: "/site/cat-earrings.jpg",
    verified: false,
    isSample: true,
  },
  {
    id: "dev-photo-3",
    caption: "Bridal Suite Styling (Dev Sample)",
    city: "Mumbai",
    imageUrl: "/site/cat-bridal.jpg",
    verified: false,
    isSample: true,
  },
  {
    id: "dev-photo-4",
    caption: "Tennis Bracelet Stack (Dev Sample)",
    city: "Delhi",
    imageUrl: "/site/cat-bracelets.jpg",
    verified: false,
    isSample: true,
  },
];

export function getVisibleProductReviews(
  productSlug: string,
  category?: string,
  isDev: boolean = process.env.NODE_ENV === "development"
): ProductReview[] {
  const pool = isDev
    ? STORE_REVIEWS
    : STORE_REVIEWS.filter((r) => !r.isSample && r.verified);

  const exactSlug = pool.filter((r) => r.productSlug && r.productSlug === productSlug);
  if (exactSlug.length > 0) return exactSlug;

  if (category) {
    const byCat = pool.filter(
      (r) => !r.productSlug && (!r.category || r.category.toLowerCase() === category.toLowerCase())
    );
    if (byCat.length > 0) return byCat;
  }

  return pool;
}

export function getVisibleCustomerPhotos(
  isDev: boolean = process.env.NODE_ENV === "development"
): CustomerPhotoItem[] {
  if (isDev) {
    return CUSTOMER_PHOTOS;
  }
  return CUSTOMER_PHOTOS.filter((item) => !item.isSample && item.verified);
}
