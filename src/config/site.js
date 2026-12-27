/**
 * Site Configuration for BuddhaHome
 * Centralized business details and contact parameters.
 */

export const siteConfig = {
  brandName: "BuddhaHome",
  tagline: "Rooted in Nature & Artisanal Living",

  subTagline:
    "Handcrafted wooden tableware, sculptural pedestals, and natural stone decor made for mindful living.",

  currency: "INR",
  currencySymbol: "₹",

  // Contact details
  contactPhone: "+91 90574 75757",
  whatsappNumber: "919057475757",
  contactEmail: "info@buddhahome.in",

  workshopAddress:
    "Plot No. 72, Jankivihar, Chirota Road, Bagru, Jaipur, Rajasthan - 303007, India",

  businessHours: "10:00 AM – 6:30 PM IST",

  // Social links
  social: {
    instagram: "https://instagram.com/buddhahome",
    pinterest: "https://pinterest.com/buddhahome",
    facebook: "https://facebook.com/buddhahome",
  },

  // Announcement banner text
  announcement:
    "BuddhaHome Artisanal Wood & Stone Collections. Direct Workshop Commissions Available.",
};

/**
 * Generate a WhatsApp enquiry URL with encoded prefilled message.
 *
 * @param {string} productName
 * @param {string} productUrl
 * @returns {string} WhatsApp URL
 */

export const getWhatsAppEnquiryUrl = (
  productName = "",
  productUrl = ""
) => {
  const phoneNumber =
    siteConfig.whatsappNumber || siteConfig.contactPhone;

  const cleanNumber = phoneNumber.replace(/\D/g, "");

  const fullUrl =
    productUrl ||
    (typeof window !== "undefined"
      ? window.location.href
      : "");

  const message = productName
    ? `Hi BuddhaHome team,

I am interested in "${productName}".

Product Link: ${fullUrl}

Could you please share the pricing, available finishes, and delivery timeline?

Thank you!`
    : `Hi BuddhaHome team,

I would like to enquire about your handcrafted products and collections.

Could you please share more details?

Thank you!`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    message
  )}`;
};