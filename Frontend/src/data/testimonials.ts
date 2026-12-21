export interface TestimonialItem {
  id: string;
  name: string;
  city: string;
  text: string;
  jewel: string;
  rating: number;
  verified: boolean;
  /** Development sample entries are hidden automatically from production builds */
  isSample: boolean;
}

export const PATRON_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "sample-1",
    name: "Sample Patron A.",
    city: "Lucknow",
    text: "Ordered a 1.5ct solitaire ring for my engagement. The IGI certificate was immediately verifiable, the gold finish is impeccable, and the team was wonderfully attentive on WhatsApp.",
    jewel: "Brilliant Round Shaped Solitaire Engagement Ring",
    rating: 5,
    verified: false,
    isSample: true,
  },
  {
    id: "sample-2",
    name: "Sample Patrons P. & R.",
    city: "Delhi NCR",
    text: "We wanted a sustainable wedding set without compromising on size or cut. The lab-grown diamonds possess remarkable fire, and transparent pricing gave us complete confidence.",
    jewel: "Brilliant Round Shaped Solitaire Tennis Necklace",
    rating: 5,
    verified: false,
    isSample: true,
  },
  {
    id: "sample-3",
    name: "Sample Patron V.",
    city: "Mumbai",
    text: "The signet ring arrived within days in a velvet chest with BIS hallmark documentation and comfortable everyday weight.",
    jewel: "Oval Shaped Solitaire Wedding Bands",
    rating: 5,
    verified: false,
    isSample: true,
  },
];

export function getVisibleTestimonials(
  isDev: boolean = process.env.NODE_ENV === "development"
): TestimonialItem[] {
  if (isDev) {
    return PATRON_TESTIMONIALS;
  }
  return PATRON_TESTIMONIALS.filter((t) => !t.isSample && t.verified);
}
