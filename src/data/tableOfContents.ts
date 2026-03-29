export interface TocSection {
  title: string;
  subtitle?: string;
  page: number;
  category: "feature" | "article" | "ad" | "culture";
}

export const tableOfContents: TocSection[] = [
  // Front matter & featured partners
  { title: "Cover", page: 1, category: "feature" },
  { title: "Explore Cannabis Wellness", subtitle: "CannaMart.co.za", page: 3, category: "ad" },
  { title: "Baked & Toasted", subtitle: "Coffee, Toasties & Good Vibes", page: 4, category: "ad" },
  { title: "White Shark Diving Co.", subtitle: "Dyer Island", page: 6, category: "ad" },
  { title: "Cannapure Plus", subtitle: "Your Ultimate Cannabis Club", page: 8, category: "ad" },
  { title: "Spliff Cafe", subtitle: "Traditional Doctors, High Vibrations", page: 10, category: "ad" },
  { title: "Mars Growers Club", subtitle: "Premium Cannabis Culture Meets Cosmic Energy", page: 12, category: "ad" },
  { title: "Tree of Life", subtitle: "Intentional Wellness", page: 15, category: "ad" },
  { title: "Feel Good with Green Gorilla", page: 18, category: "ad" },
  { title: "CannaVital", subtitle: "Breaking the Stigma, Creating Access", page: 22, category: "feature" },

  // Contents page
  { title: "Contents", page: 24, category: "feature" },

  // Crossroads Lounge
  { title: "Crossroads Lounge", page: 48, category: "ad" },

  // Rolling Stoner Authenticated
  { title: "Rolling Stoner Authenticated", subtitle: "Raising the Standard in a Rapidly Expanding Industry", page: 29, category: "feature" },

  // Huachuma article
  { title: "Huachuma — The San Pedro Mystery Cactus", subtitle: "A Rolling Stone That Gathers No Moss", page: 36, category: "article" },

  // Natures Cure
  { title: "Natures Cure", subtitle: "CBD Wellness for Humans & Animals", page: 40, category: "ad" },

  // Movement as Medicine
  { title: "Movement as Medicine", subtitle: "Reclaiming Balance in Cannabis Culture", page: 44, category: "article" },

  // Articles from the CONTENTS page (page 24)
  { title: "The Placebo Effect", subtitle: "When Belief Becomes Medicine", page: 100, category: "article" },
  { title: "We Are What We Watch, Read, and Wear", page: 105, category: "article" },
  { title: "When Cannabis Isn't the Answer", subtitle: "Listen to Your Body", page: 108, category: "article" },
  { title: "No Longer Alternative", subtitle: "Reclaiming Traditional Health and Healing Wisdom", page: 112, category: "article" },
  { title: "Health Information Overload", subtitle: "When Is It Too Much?", page: 116, category: "article" },
  { title: "Traditional Wisdom, Modern Lives", subtitle: "What Indigenous and Ancestral Health Practices Can Teach Us", page: 121, category: "article" },
  { title: "Emotional Resilience in Uncertain Times", page: 126, category: "article" },
  { title: "Preventive Wellness", subtitle: "Caring for the Body Before It Breaks", page: 131, category: "article" },
  { title: "Medical Cannabis Research Today", subtitle: "The Next Chapter", page: 134, category: "article" },
  { title: "The Green Sisterhood", subtitle: "Reclaiming Cannabis, One Morning at a Time", page: 138, category: "article" },
  { title: "Behind the Counter", subtitle: "When Your Business Isn't Yours Anymore", page: 142, category: "article" },
];

// Sort by page number for display
export const sortedToc = [...tableOfContents].sort((a, b) => a.page - b.page);
