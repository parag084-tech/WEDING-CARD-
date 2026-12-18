/**
 * ============================================================================
 * GUJARATI WEDDING DIGITAL INVITATION — SINGLE EDITABLE CONFIGURATION
 * ============================================================================
 * Edit ONLY this file to customize every detail for a real couple/client.
 *
 * PHOTO CUSTOMIZATION:
 * 1. Drop real lowercase JPG or WebP files into the `images/` folder
 *    (example: `images/hero.jpg`, `images/moment-1.webp`).
 * 2. Set `src: "images/hero.jpg"` on the desired slot below.
 * 3. Leave `src: ""` (empty) to automatically show the built-in royal
 *    inline SVG + CSS art card with zero broken images.
 * ============================================================================
 */
window.WEDDING_CONFIG = {
  // Sacred opening blessing
  blessing: "|| Shree Ganeshay Namah ||",

  // Couple & celebration identity
  couple: {
    groom: "Aarav Patel",
    bride: "Diya Shah",
    groomFirst: "Aarav",
    brideFirst: "Diya",
    monogram: "A & D",
    hashtag: "#AaravWedsDiya",
    city: "Gandhidham, Gujarat",
    dateSummary: "Sunday, 14 February 2027",
  },

  // Hastamelap muhurat in ISO-8601 format with IST (+05:30) offset
  weddingDateISO: "2027-02-14T10:45:00+05:30",

  // Warm welcome & both families' blessing details
  welcome: {
    eyebrow: "With Divine Blessings & Joyful Hearts",
    title: "Together with our families, we invite you to celebrate our Shubh Vivah",
    message:
      "Your presence, warm wishes, and ashish mean the world to us as we begin this sacred new chapter together. Padharjo and grace our celebrations with your love.",
  },

  families: {
    groomSide: {
      heading: "Groom's Family",
      parents: "Mr. Rajeshbhai & Mrs. Bhavnaben Patel",
      grandparents: "Late Shri Haribhai & Smt. Shantaben Patel",
      hometown: "Gandhidham, Kutch",
    },
    brideSide: {
      heading: "Bride's Family",
      parents: "Mr. Ketanbhai & Mrs. Meenaben Shah",
      grandparents: "Shri Rameshbhai & Smt. Kokilaben Shah",
      hometown: "Ahmedabad, Gujarat",
    },
    snehadhin: "Snehadhin — The Patel & Shah Families",
  },

  // Events Timeline (Set `enabled: false` to hide an optional event such as Reception)
  events: [
    {
      id: "haldi",
      enabled: true,
      name: "Haldi",
      subtitle: "Pithi & Marigold Blessings",
      accent: "haldi", // Subtle marigold hue (#D49B27)
      date: "Friday, 12 February 2027",
      time: "10:00 AM",
      muhuratLabel: "10:00 AM Onwards",
      venue: "Heritage Courtyard Lawn",
      address: "Sector 8, Gandhidham, Gujarat (Demo)",
      dressCode: "Shades of Yellow",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Heritage+Courtyard+Lawn+Sector+8+Gandhidham+Gujarat",
      calendar: {
        title: "Haldi Ceremony — Aarav & Diya",
        startISO: "2027-02-12T10:00:00+05:30",
        endISO: "2027-02-12T13:00:00+05:30",
        location: "Heritage Courtyard Lawn, Sector 8, Gandhidham, Gujarat",
        description:
          "Haldi & Pithi Ceremony for Aarav Patel & Diya Shah. Dress Code: Shades of Yellow.",
      },
    },
    {
      id: "sangeet",
      enabled: true,
      name: "Sangeet",
      subtitle: "Garba, Music & Evening Gala",
      accent: "sangeet", // Subtle royal indigo hue (#1E3A5F)
      date: "Saturday, 13 February 2027",
      time: "7:30 PM",
      muhuratLabel: "7:30 PM Onwards",
      venue: "Grand Ballroom",
      address: "Oslo Road, Gandhidham, Gujarat (Demo)",
      dressCode: "Indo-Western Sparkle",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Grand+Ballroom+Oslo+Road+Gandhidham+Gujarat",
      calendar: {
        title: "Sangeet & Garba — Aarav & Diya",
        startISO: "2027-02-13T19:30:00+05:30",
        endISO: "2027-02-13T23:30:00+05:30",
        location: "Grand Ballroom, Oslo Road, Gandhidham, Gujarat",
        description:
          "Sangeet & Garba Night celebrating Aarav Patel & Diya Shah. Dress Code: Indo-Western Sparkle.",
      },
    },
    {
      id: "lagan",
      enabled: true,
      name: "Lagan / Hastamelap",
      subtitle: "Shubh Vivah Vidhi",
      accent: "lagan", // Subtle kumkum maroon hue (#7B1E2B)
      date: "Sunday, 14 February 2027",
      time: "9:30 AM",
      muhuratLabel: "9:30 AM · Hastamelap: 10:45 AM",
      venue: "Royal Heritage Party Plot",
      address: "Tagore Road, Gandhidham, Gujarat (Demo)",
      dressCode: "Traditional Royal",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Royal+Heritage+Party+Plot+Tagore+Road+Gandhidham+Gujarat",
      calendar: {
        title: "Lagan & Hastamelap — Aarav & Diya",
        startISO: "2027-02-14T09:30:00+05:30",
        endISO: "2027-02-14T14:00:00+05:30",
        location: "Royal Heritage Party Plot, Tagore Road, Gandhidham, Gujarat",
        description:
          "Shubh Lagan & Hastamelap Muhurat (10:45 AM) for Aarav Patel & Diya Shah. Dress Code: Traditional Royal.",
      },
    },
    {
      id: "reception",
      enabled: true,
      name: "Reception",
      subtitle: "Ashirwad & Grand Dinner",
      accent: "reception", // Subtle antique gold hue (#9A742B)
      date: "Sunday, 14 February 2027",
      time: "7:30 PM",
      muhuratLabel: "7:30 PM Onwards",
      venue: "Royal Heritage Party Plot",
      address: "Tagore Road, Gandhidham, Gujarat (Demo)",
      dressCode: "Evening Royal / Silk",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Royal+Heritage+Party+Plot+Tagore+Road+Gandhidham+Gujarat",
      calendar: {
        title: "Wedding Reception — Aarav & Diya",
        startISO: "2027-02-14T19:30:00+05:30",
        endISO: "2027-02-14T22:30:00+05:30",
        location: "Royal Heritage Party Plot, Tagore Road, Gandhidham, Gujarat",
        description:
          "Wedding Reception Dinner for Aarav Patel & Diya Shah. Dress Code: Evening Royal / Silk.",
      },
    },
  ],

  // Instant-preview photo slots (Leave `src: ""` for built-in royal art cards,
  // or drop JPG/WebP files into `images/` and set e.g. `src: "images/hero.jpg"`).
  photos: {
    hero: {
      src: "",
      alt: "Aarav Patel and Diya Shah Royal Wedding Crest",
      label: "Shubh Vivah",
      sublabel: "14 · 02 · 2027",
    },
    gallery: [
      {
        id: "moment-1",
        src: "",
        artTheme: "first-meet",
        title: "First Meet",
        subtitle: "Pehli Mulakat",
        alt: "First Meet — stylized royal arch illustration",
      },
      {
        id: "moment-2",
        src: "",
        artTheme: "ring-ceremony",
        title: "Ring Ceremony",
        subtitle: "Sagai & Vows",
        alt: "Ring Ceremony — golden bands and mandala art",
      },
      {
        id: "moment-3",
        src: "",
        artTheme: "sunset",
        title: "Pre-Wedding Sunset",
        subtitle: "Golden Hour",
        alt: "Pre-Wedding Sunset — twilight arch illustration",
      },
      {
        id: "moment-4",
        src: "",
        artTheme: "blessing",
        title: "Family Blessing",
        subtitle: "Vadilono Ashish",
        alt: "Family Blessing — sacred kalash and toran motif",
      },
      {
        id: "moment-5",
        src: "",
        artTheme: "mehndi",
        title: "Mehndi Moments",
        subtitle: "Henna & Folk Songs",
        alt: "Mehndi Moments — paisley and henna botanical art",
      },
      {
        id: "moment-6",
        src: "",
        artTheme: "save-date",
        title: "Save the Date",
        subtitle: "14 February 2027",
        alt: "Save the Date — royal monogram seal artwork",
      },
    ],
  },

  // RSVP configuration
  rsvp: {
    // DEMO WhatsApp number in international format without `+` or spaces (e.g., 9198XXXXXXXX)
    hostWhatsAppNumber: "919800000000",
    isDemoNumber: true,
    rsvpDeadline: "5 February 2027",
  },

  // Demo Family Contact Cards
  contacts: [
    {
      side: "Patel Family (Groom)",
      name: "Mr. Rajeshbhai Patel",
      relation: "Father of the Groom",
      phoneDisplay: "+91 98000 00001 (Demo)",
      phoneTel: "+919800000001",
    },
    {
      side: "Shah Family (Bride)",
      name: "Mr. Ketanbhai Shah",
      relation: "Father of the Bride",
      phoneDisplay: "+91 98000 00002 (Demo)",
      phoneTel: "+919800000002",
    },
  ],

  // Optional footer credit
  footerCredit: {
    enabled: true,
    text: "Sample Demo Invite — Built with Love",
    link: "#rsvp",
  },

  // Animation toggles (set any option to false to disable it cleanly)
  animations: {
    petals: true, // Gentle floating ambient petals background canvas
    doorReveal: true, // Royal split-door envelope opening reveal
    burstOnOpen: true, // Opening shimmer & petal celebration burst
  },
};
