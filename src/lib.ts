export const LINKS = {
  table: "https://wa.me/6281139417899?text=Hi%20Ulu%20Cliffhouse!%20I%27d%20like%20to%20make%20a%20reservation.",
  stay: "https://hotels.cloudbeds.com/en/reservation/QIQ421?currency=idr",
  stayWa: "https://wa.me/6281237133297",
  classes: "https://megatix.co.id/events/oceanfront-pilates-and-yoga-at-ulu-cliffhouse",
  tour: "https://my.mpskin.com/tour/51mqxdnr8",
  map: "https://share.google/sRfyL5hYnRocnjwHr",
};

export const NAV = [
  ["pool-club", "Pool Club"],
  ["dining", "Dining"],
  ["stays", "Stays"],
  ["wellness", "Wellness"],
  ["whats-on", "What’s On"],
  ["private-events", "Private Events"],
  ["contact", "Contact"],
] as const;

export const MOMENTS = [
  { at: 7.5, title: "Wake above the ocean", tone: "dawn" },
  { at: 10, title: "Come for a dip", tone: "noon" },
  { at: 16, title: "Gather around the fire", tone: "gold" },
  { at: 18.25, title: "Stay for the sunset", tone: "dusk" },
  { at: 21, title: "Let the night unfold", tone: "night" },
] as const;

export const SPOTS = [
  { name: "Cabanas", cap: "Up to 6 guests", img: "cabanas", w: 1192, h: 1116, alt: "Two draped private cabanas at the edge of the pool" },
  { name: "Daybeds", cap: "Up to 4 guests", img: "daybeds", w: 1200, h: 1797, alt: "Yellow parasols and daybeds either side of the pool" },
  { name: "Cliffside Daybeds", cap: "Up to 12 guests", img: "cliffbeds", w: 1186, h: 1114, alt: "Long yellow daybed under parasols on the cliff edge above the ocean" },
  { name: "Hex Bar", cap: "Up to 12 guests", img: "hexbar", w: 1200, h: 1797, alt: "Hex Bar beside the pool, surrounded by palms" },
  { name: "Pool Pass", cap: "Per person", img: "poolpass", w: 1200, h: 1797, alt: "Yellow parasols reflected in the infinity pool" },
];

export const SUITES = [
  { name: "Lakeys", has: ["Sea view", "Separate living area"], img: "lakeys", w: 1800, h: 1200, wall: "#a5d2e6", ink: "#14325f", alt: "Lakeys suite living room in pale blue with curved rattan seating and ocean view" },
  { name: "The Peak", has: ["Sea view", "Freestanding outdoor shower"], img: "peak", w: 1800, h: 1201, wall: "#20437c", ink: "#fbf8f2", alt: "The Peak suite, navy walls and a dark four-poster bed beneath a timber ceiling" },
  { name: "Racetracks", has: ["Pool view", "Outdoor shower"], img: "racetracks", w: 1024, h: 683, wall: "#12666b", ink: "#fbf8f2", alt: "Racetracks suite, teal walls with a pale timber four-poster bed" },
  { name: "Dreamlands", has: ["Garden terrace", "Private balcony", "Outdoor shower"], img: "dreamlands", w: 1800, h: 1200, wall: "#c9c0c9", ink: "#2c2838", alt: "Dreamlands suite with soft lilac-grey walls and a carved timber bed" },
  { name: "Playgrounds", has: ["Sea view", "Private balcony", "Outdoor shower"], img: "playgrounds", w: 1800, h: 1200, wall: "#0c5f49", ink: "#fbf8f2", alt: "Playgrounds suite with emerald walls opening onto a wide timber balcony" },
  { name: "Impossibles", has: ["Garden terrace", "Outdoor shower"], img: "impossibles", w: 1800, h: 1200, wall: "#55525f", ink: "#fbf8f2", alt: "Impossibles suite, charcoal walls with a bright abstract painting above the bed" },
  { name: "Yoyos", has: ["Garden terrace"], img: "yoyos", w: 1800, h: 1200, wall: "#b4cbb3", ink: "#1d3a2c", alt: "Yoyos suite with sage green curved walls" },
];

export const EVENTS = [
  { name: "Off The Record", when: "Every Saturday", where: "Pool Club", cta: "Tickets", href: "https://megatix.co.id/events/off-the-record-ulus-saturday-brunch-day-party?aid=WEB-OTR", img: "otr", w: 1100, h: 1375, alt: "Guests dancing under disco balls at the Pool Club" },
  { name: "Showcase Saturdays", when: "Saturdays", where: "Ocean Deck", cta: "Tickets", href: "https://megatix.co.id/events/amour-in-paradise-showcase-saturday-at-the-ocean-deck-1?aid=WEB-19DEC", img: "deck", w: 1281, h: 854, alt: "A DJ playing to the crowd against an orange sunset" },
  { name: "New Year’s Eve", when: "31 December 2026", where: "Ulu Cliffhouse", cta: "Tickets", href: "https://megatix.co.id/events/nye-ulu-cliffhouse-2027?aid=WEB-31DEC", img: "nye", w: 1100, h: 1100, alt: "New Year’s Eve poster, 31.12, featuring KINDER (AU)", solo: true },
];
