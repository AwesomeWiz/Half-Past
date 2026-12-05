export const routes = {
  home: {
    title: "HALF PAST. — Coffee House & All-Day Kitchen",
    description:
      "Thoughtfully brewed coffee, honest food and a little room to breathe. A specialty coffee house and all-day kitchen inspired by Fort Kochi.",
    image: "/art/hero-1672.webp",
  },
  find: {
    title: "Find Us — HALF PAST.",
    description:
      "Find your way to HALF PAST., a coffee house and all-day kitchen inspired by the little lanes of Fort Kochi.",
    image: "/art/exterior-1448.webp",
  },
};
export const nav = [
  ["The Story", "/#story"],
  ["The Menu", "/#menu"],
  ["Our Space", "/#space"],
  ["Find Us", "/find-us"],
] as const;
export const site = {
  address: {
    street: "Bastian Street",
    area: "Fort Kochi",
    city: "Kochi",
    state: "Kerala",
    postcode: "682001",
  },
  days: "Monday - Saturday",
  hours: "9:00 AM - 11:00 PM",
  closed: "Closed on Sunday.",
  telephone: "+91 12345 67890",
  telephoneHref: "" as string,
  directions:
    "https://www.google.com/maps/search/?api=1&query=Bastian+Street%2C+Fort+Kochi%2C+Kerala+682001",
  social: [
    { name: "Facebook", url: "" },
    { name: "YouTube", url: "" },
    { name: "Instagram", url: "" },
  ],
};
