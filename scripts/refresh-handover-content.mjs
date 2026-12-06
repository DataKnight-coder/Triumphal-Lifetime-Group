import { readFile, writeFile } from "node:fs/promises";

const file = "content/pages/pages.json";
const pages = JSON.parse(await readFile(file, "utf8"));
const page = (slug) => {
  const found = pages.find((item) => item.slug === slug);
  if (!found) throw new Error(`Missing page: ${slug}`);
  return found.fields;
};
Object.assign(page("digital-products"), {
  hero_eyebrow: "Online Store",
  hero_description: "Triumphal Lifetime Store provides customers with convenient access to a growing selection of physical and digital products through a dedicated online shopping platform.",
  hero_image_alt: "Digital shopping and online products",
  intro_heading: "Shop Triumphal Lifetime Store",
  intro_body: "Explore available products, discover new arrivals and shop directly through our online store.",
  services_heading: "",
  services_intro: "",
  services_items: "",
  cta_heading: "Explore the Store",
  cta_body: "Visit the dedicated Triumphal Lifetime Store to see current products and shopping information.",
  cta_text: "Visit Our Store",
  cta_url: "https://triumphallifetimestore.com",
  secondary_cta_text: "Shop Now",
  secondary_cta_url: "https://triumphallifetimestore.com",
  disclaimer_heading: "",
  disclaimer_body: "",
  seo_title: "Digital Products & E-commerce | Triumphal Lifetime Group",
  seo_description: "Explore Triumphal Lifetime Store for current physical and digital products on its dedicated online shopping platform.",
});
Object.assign(page("real-estate"), {
  hero_title: "Triumphal Lifetime Real Estate",
  hero_description: "Triumphal Lifetime Real Estate connects prospective buyers, investors and businesses with property opportunities across the United Arab Emirates.",
  intro_heading: "Explore Property Opportunities",
  intro_body: "Explore residential and commercial developments, discover available property opportunities and connect with our property team for personalised assistance.",
  services_heading: "Explore Real Estate",
  services_items: "Residential opportunities | Explore homes and developments on our dedicated property website.\nCommercial opportunities | Discover commercial and retail property information.\nProperty enquiries | Speak with the property team about your requirements and current availability.",
  cta_heading: "Discover property opportunities.",
  cta_body: "Visit the dedicated real estate website for current listings and property enquiries.",
  cta_text: "Explore Properties",
  cta_url: "https://triumphallifetimerealestate.com",
  secondary_cta_text: "Visit Our Real Estate Website",
  secondary_cta_url: "https://triumphallifetimerealestate.com",
  seo_title: "Triumphal Lifetime Real Estate | Triumphal Lifetime Group",
  seo_description: "Explore residential and commercial property opportunities in the United Arab Emirates on the dedicated Triumphal Lifetime Real Estate website.",
});
page("about").services_items = page("about").services_items.replace("Digital resources currently in development.", "Shop physical and digital products through our dedicated online Store.");
for (const slug of ["terms", "refund-policy"]) {
  const item = pages.find((entry) => entry.slug === slug);
  item.body = item.body.replace("Digital Products are not yet available for purchase; terms will be provided when products launch.", "Purchases through the dedicated Triumphal Lifetime Store are subject to the terms shown on that website before checkout.").replace("Digital-product sales are not currently active. Product-specific delivery and refund rules will be published only when products and the store phase are approved.", "For purchases through the dedicated Triumphal Lifetime Store, review the product-specific delivery and refund terms shown on that website before checkout.");
}
page("privacy");
const privacy = pages.find((entry) => entry.slug === "privacy");
privacy.body = privacy.body.replace(
  "We may receive information you provide through enquiries, consultation requests and future recruitment forms, including contact details, service interests and messages. Do not send sensitive documents through the general enquiry form.",
  "We may receive information you provide through enquiries, consultation requests, Foundation assistance requests and future recruitment forms, including contact details, service interests and messages. Foundation requests are used to review and respond to requests for assistance. Do not send identity documents, medical or financial records, passwords or other sensitive information through website forms. Submitting a Foundation request does not guarantee assistance."
);
await writeFile(file, JSON.stringify(pages, null, 2) + "\n");

const markdownChanges = {
  "content/services/digital-products-learning.md": [
    ["Our digital resources and online products are currently in development. They are being designed to support individuals, entrepreneurs and businesses with practical tools, knowledge and resources.", "Triumphal Lifetime Store provides access to physical and digital products through its dedicated online shopping platform. Explore the current selection at https://triumphallifetimestore.com."],
    ["Digital resources and online products are currently in development.", "Shop physical and digital products through Triumphal Lifetime Store."],
    ["cta_url: \"/digital-products-ecommerce\"", "cta_url: \"https://triumphallifetimestore.com\""],
    ["cta_text: \"Learn More\"", "cta_text: \"Visit Our Store\""],
  ],
  "content/services/real-estate-advisory.md": [
    ["Supporting clients with residential and commercial property sourcing and transaction coordination.", "Explore residential and commercial property opportunities through our dedicated UAE real estate website."],
    ["cta_url: \"/real-estate-advisory\"", "cta_url: \"https://triumphallifetimerealestate.com\""],
    ["cta_text: \"Learn More\"", "cta_text: \"Explore Properties\""],
  ],
  "content/leadership/adekemi-arike-adedayo.md": [
    ["Adekemi Arike Adedayo", "Arike Adedayo"],
  ],
};
const faqChanges = {
  "digital-learning-when-will-products-launch": ["Is the Triumphal Lifetime Store open?", "Yes. Browse the current selection of physical and digital products at https://triumphallifetimestore.com. Product availability is shown on the Store."],
  "digital-learning-what-products-will-be-available": ["What products can I find in the Store?", "The Store shows its current physical and digital products. Visit https://triumphallifetimestore.com for product descriptions, availability and prices."],
  "digital-learning-how-will-customers-purchase": ["How can I purchase products?", "Visit https://triumphallifetimestore.com, choose an available product and follow the checkout instructions displayed there."],
  "digital-learning-what-payment-options-will-be-available": ["What payment options are accepted?", "The available payment methods and currencies are shown during checkout on the Store. Review them before placing an order."],
  "digital-learning-how-will-download-access-work": ["How are digital products delivered?", "Review the delivery and access details on the relevant product page and at checkout on the Store before purchasing."],
  "digital-learning-what-refund-terms-will-apply": ["What refund terms apply?", "Review the applicable refund and cancellation terms on the Store before purchasing. Terms may depend on the product."],
  "digital-learning-will-support-be-available": ["How can I get help with an order?", "Use the contact information provided by Triumphal Lifetime Store for questions about a product or an order."],
  "real-estate-how-do-i-invest-in-dubai-property-from-nigeria": ["Can I enquire about UAE property from abroad?", "Yes. Explore current opportunities at https://triumphallifetimerealestate.com and contact the property team to discuss your requirements. Transaction steps depend on the property and applicable rules."],
  "real-estate-what-does-fractional-ownership-mean": ["Where can I see available property opportunities?", "Visit https://triumphallifetimerealestate.com to explore current residential and commercial property information. Ask the property team to confirm availability and terms."],
  "real-estate-what-is-the-minimum-investment-to-start": ["How can I check current property prices?", "Property prices and availability can change. Check the dedicated real estate website and contact the property team for current information before making a decision."],
  "real-estate-are-there-taxes-on-dubai-property-gains": ["Where can I get tax and legal advice on a property purchase?", "Tax and legal obligations depend on your circumstances and the transaction. Consult appropriately qualified advisers before committing to a purchase."],
  "real-estate-what-is-the-holiday-homes-short-let-service": ["Can I enquire about rental properties?", "Visit the dedicated real estate website to explore rental information and contact the property team to confirm current options and terms."],
};
for (const [slug, [question, answer]] of Object.entries(faqChanges)) {
  const name = Object.keys(markdownChanges).find((key) => key.includes(slug)) || `content/faqs/${slug}.md`;
  let text = await readFile(name, "utf8");
  text = text.replace(/^question:.*$/m, `question: ${JSON.stringify(question)}`);
  text = text.replace(/^(---\r?\n[\s\S]*?---\r?\n)[\s\S]*$/, `$1\n${answer}\n`);
  await writeFile(name, text);
}
for (const [name, changes] of Object.entries(markdownChanges)) {
  let text = await readFile(name, "utf8");
  for (const [before, after] of changes) text = text.replaceAll(before, after);
  await writeFile(name, text);
}
