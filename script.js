
// ==========================================
// MARKETMATE AI - MAIN JAVASCRIPT
// ==========================================

const STORAGE_KEY = "marketmate_ai_workspace";

const defaultData = {
  business: {},
  products: [],
  campaigns: [],
  offers: [],
  contentCount: 0
};

let data = loadData();

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultData, ...JSON.parse(saved) } : structuredClone(defaultData);
  } catch (error) {
    console.warn("Could not load saved workspace.", error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    showToast("Unable to save. Browser storage may be full.");
    return false;
  }
}

// ==========================================
// SMALL HELPERS
// ==========================================

function $(id) {
  return document.getElementById(id);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

let toastTimer;

function showToast(message) {
  const toast = $("toast");
  $("toastMessage").textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// ==========================================
// PAGE NAVIGATION
// ==========================================

const pageNames = {
  home: "Home",
  dashboard: "Dashboard",
  business: "Business Profile",
  products: "Products & Services",
  generator: "AI Content Generator",
  campaigns: "Campaign Planner",
  customers: "Customer Groups",
  offers: "Offers & Discounts",
  analytics: "Analytics"
};

function showPage(pageId) {
  const page = $(pageId);

  if (!page || !page.classList.contains("page")) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  page.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });

  $("pageTitle").textContent = pageNames[pageId] || "Home";

  $("sidebar").classList.remove("open");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (pageId === "dashboard" || pageId === "analytics") {
    updateDashboard();
  }
}

document.addEventListener("click", event => {
  const navigationButton = event.target.closest("[data-page]");

  if (navigationButton) {
    event.preventDefault();
    showPage(navigationButton.dataset.page);
  }
});

$("mobileMenu").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});

document.addEventListener("click", event => {
  const sidebar = $("sidebar");
  const menu = $("mobileMenu");

  if (
    window.innerWidth <= 850 &&
    sidebar.classList.contains("open") &&
    !sidebar.contains(event.target) &&
    !menu.contains(event.target)
  ) {
    sidebar.classList.remove("open");
  }
});

// ==========================================
// BUSINESS PROFILE
// ==========================================

function loadBusinessProfile() {
  const business = data.business || {};

  $("businessName").value = business.name || "";
  $("businessCategory").value = business.category || "";
  $("businessLocation").value = business.location || "";
  $("businessDescription").value = business.description || "";
  $("businessAudience").value = business.audience || "";
  $("businessEmail").value = business.email || "";

  updateBusinessPreview();
}

function updateBusinessPreview() {
  const name = $("businessName").value.trim();
  const category = $("businessCategory").value;
  const description = $("businessDescription").value.trim();
  const location = $("businessLocation").value.trim();

  $("previewName").textContent = name || "Your business name";
  $("previewCategory").textContent = category || "Your category will appear here";
  $("previewDescription").textContent =
    description || "Add a short description to introduce your business to your audience.";
  $("previewLocation").textContent = location || "Your location";
}

[
  "businessName",
  "businessCategory",
  "businessLocation",
  "businessDescription"
].forEach(id => {
  $(id).addEventListener("input", updateBusinessPreview);
});

$("businessForm").addEventListener("submit", event => {
  event.preventDefault();

  data.business = {
    name: $("businessName").value.trim(),
    category: $("businessCategory").value,
    location: $("businessLocation").value.trim(),
    description: $("businessDescription").value.trim(),
    audience: $("businessAudience").value.trim(),
    email: $("businessEmail").value.trim()
  };

  if (saveData()) {
    showToast("Business profile saved successfully!");
  }
});

// ==========================================
// PRODUCTS AND SERVICES
// ==========================================

$("showProductForm").addEventListener("click", () => {
  $("productForm").classList.remove("hidden");
  $("productName").focus();
});

$("cancelProduct").addEventListener("click", () => {
  $("productForm").reset();
  $("productForm").classList.add("hidden");
});

$("productForm").addEventListener("submit", event => {
  event.preventDefault();

  const product = {
    id: Date.now(),
    name: $("productName").value.trim(),
    price: Number($("productPrice").value),
    description: $("productDescription").value.trim()
  };

  if (!product.name || product.price < 0 || !Number.isFinite(product.price)) {
    showToast("Please enter valid product details.");
    return;
  }

  data.products.push(product);

  if (saveData()) {
    $("productForm").reset();
    $("productForm").classList.add("hidden");
    renderProducts();
    updateDashboard();
    showToast("Product added successfully!");
  }
});

function renderProducts() {
  const container = $("productList");

  if (!data.products.length) {
    container.innerHTML = '<div class="empty-state">Your catalogue is empty. Add your first product or service.</div>';
    return;
  }

  container.innerHTML = data.products.map(product => `
    <article class="product-card">
      <div class="product-art"><i class="fa-solid fa-box-open"></i></div>
      <span class="soft-label">YOUR CATALOGUE</span>
      <h3>${escapeHTML(product.name)}</h3>
      <p>${escapeHTML(product.description || "No description added yet.")}</p>
      <div class="product-price">${formatCurrency(product.price)}</div>
      <button class="delete-button" data-delete-product="${product.id}">
        <i class="fa-solid fa-trash"></i> Remove
      </button>
    </article>
  `).join("");
}

$("productList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete-product]");
  if (!button) return;

  const id = Number(button.dataset.deleteProduct);
  data.products = data.products.filter(product => product.id !== id);

  if (saveData()) {
    renderProducts();
    updateDashboard();
    showToast("Product removed.");
  }
});

// ==========================================
// AI CONTENT GENERATOR - DEMO VERSION
// ==========================================

function generateContent(topic, type, tone, platform, details) {
  const businessName = data.business.name || "our business";
  const category = data.business.category || "our products and services";

  const openings = {
    Friendly: "Hey everyone! 👋",
    Professional: "Discover something special with us.",
    Exciting: "Something exciting is waiting for you! ✨",
    Creative: "A little inspiration can make your day brighter! 🌟"
  };

  const callsToAction = {
    Instagram: "Follow us and share this post with someone who would love it!",
    Facebook: "Like, comment and share this with your friends!",
    WhatsApp: "Message us today to know more!",
    General: "Get in touch with us to learn more!"
  };

  const intro = openings[tone] || openings.Friendly;
  const extra = details ? `\n\n${details}` : "";

  if (type === "Product description") {
    return `${topic}\n\nDiscover ${topic.toLowerCase()} at ${businessName}. We are passionate about ${category.toLowerCase()} and making every customer experience special.${extra}\n\nContact us to learn more.`;
  }

  if (type === "Campaign idea") {
    return `CAMPAIGN IDEA: ${topic}\n\nObjective: Create awareness and encourage customers to explore ${businessName}.\n\nSuggested activities:\n• Share engaging social media posts.\n• Highlight a product or service.\n• Encourage customers to share their experience.\n• Review feedback after the campaign.\n\nSuggested channel: ${platform}.${extra}`;
  }

  if (type === "Promotional message") {
    return `${intro}\n\nLooking for something special? Explore ${topic} with ${businessName}!\n\n${extra ? extra + "\n\n" : ""}${callsToAction[platform]}\n\nThank you for supporting our business! 💜`;
  }

  return `${intro}\n\nLooking for ${topic}? We've got something special for you at ${businessName}! 💜\n\nWe believe in bringing you quality and a great experience. Explore our ${category.toLowerCase()} and discover what makes us special.${extra}\n\n${callsToAction[platform]}\n\n#SmallBusiness #SupportLocal #${topic.replace(/[^a-zA-Z0-9]/g, "")}`;
}

$("contentForm").addEventListener("submit", event => {
  event.preventDefault();

  const topic = $("contentTopic").value.trim();

  if (!topic) {
    showToast("Please enter what you want to promote.");
    return;
  }

  const type = $("contentType").value;
  const tone = $("contentTone").value;
  const platform = $("contentPlatform").value;
  const details = $("contentDetails").value.trim();

  const output = generateContent(topic, type, tone, platform, details);

  $("contentOutput").innerHTML = "";

  const result = document.createElement("div");
  result.className = "generated-copy";

  const heading = document.createElement("strong");
  heading.textContent = `${type.toUpperCase()} • ${platform.toUpperCase()}`;

  const content = document.createElement("div");
  content.textContent = output;

  result.append(heading, content);
  $("contentOutput").appendChild(result);

  $("outputStatus").textContent = "DRAFT READY";
  $("copyContent").classList.remove("hidden");

  data.contentCount += 1;
  saveData();
  updateDashboard();

  showToast("Your content draft is ready!");
});

$("copyContent").addEventListener("click", async () => {
  const content = $("contentOutput").querySelector(".generated-copy");

  if (!content) return;

  const text = content.innerText;

  try {
    await navigator.clipboard.writeText(text);
    showToast("Content copied to clipboard!");
  } catch (error) {
    const temporary = document.createElement("textarea");
    temporary.value = text;
    document.body.appendChild(temporary);
    temporary.select();

    try {
      document.execCommand("copy");
      showToast("Content copied to clipboard!");
    } catch (copyError) {
      showToast("Copy is unavailable. Please select the text manually.");
    }

    temporary.remove();
  }
});

// ==========================================
// CAMPAIGN PLANNER
// ==========================================

$("campaignForm").addEventListener("submit", event => {
  event.preventDefault();

  const campaign = {
    id: Date.now(),
    name: $("campaignName").value.trim(),
    channel: $("campaignChannel").value,
    date: $("campaignDate").value,
    goal: $("campaignGoal").value.trim()
  };

  if (!campaign.name) {
    showToast("Please enter a campaign name.");
    return;
  }

  data.campaigns.push(campaign);

  if (saveData()) {
    $("campaignForm").reset();
    renderCampaigns();
    updateDashboard();
    showToast("Campaign added successfully!");
  }
});

function renderCampaigns() {
  const container = $("campaignList");

  if (!data.campaigns.length) {
    container.innerHTML = '<div class="empty-state">No campaigns planned yet. Add your first campaign above.</div>';
    return;
  }

  container.innerHTML = data.campaigns.map(campaign => `
    <article class="campaign-card">
      <div class="campaign-icon"><i class="fa-solid fa-bullhorn"></i></div>
      <div class="campaign-info">
        <h3>${escapeHTML(campaign.name)}</h3>
        <p>${escapeHTML(campaign.channel)} · ${escapeHTML(campaign.goal || "Marketing campaign")}</p>
      </div>
      <span class="campaign-date">${campaign.date ? escapeHTML(campaign.date) : "Date not set"}</span>
      <button class="delete-button" data-delete-campaign="${campaign.id}">Remove</button>
    </article>
  `).join("");
}

$("campaignList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete-campaign]");
  if (!button) return;

  const id = Number(button.dataset.deleteCampaign);
  data.campaigns = data.campaigns.filter(campaign => campaign.id !== id);

  if (saveData()) {
    renderCampaigns();
    updateDashboard();
    showToast("Campaign removed.");
  }
});

// ==========================================
// OFFERS AND DISCOUNTS
// ==========================================

$("offerForm").addEventListener("submit", event => {
  event.preventDefault();

  const offer = {
    id: Date.now(),
    name: $("offerName").value.trim(),
    discount: Number($("offerDiscount").value),
    date: $("offerDate").value,
    code: $("offerCode").value.trim(),
    details: $("offerDetails").value.trim()
  };

  if (
    !offer.name ||
    !Number.isFinite(offer.discount) ||
    offer.discount < 1 ||
    offer.discount > 100
  ) {
    showToast("Enter a valid offer and discount between 1 and 100.");
    return;
  }

  data.offers.push(offer);

  if (saveData()) {
    $("offerForm").reset();
    renderOffers();
    updateDashboard();
    showToast("Offer created successfully!");
  }
});

function renderOffers() {
  const container = $("offerList");

  if (!data.offers.length) {
    container.innerHTML = '<div class="empty-state">No offers created yet. Add your first offer above.</div>';
    return;
  }

  container.innerHTML = data.offers.map(offer => `
    <article class="offer-card">
      <span class="soft-label">PROMOTIONAL OFFER</span>
      <div class="offer-discount">${escapeHTML(offer.discount)}% OFF</div>
      <h3>${escapeHTML(offer.name)}</h3>
      <p>${escapeHTML(offer.details || "A special offer for your customers.")}</p>
      <p>Valid until: ${offer.date ? escapeHTML(offer.date) : "Not specified"}</p>
      ${offer.code ? `<span class="offer-code">${escapeHTML(offer.code)}</span>` : ""}
      <br>
      <button class="delete-button" data-delete-offer="${offer.id}">
        <i class="fa-solid fa-trash"></i> Remove
      </button>
    </article>
  `).join("");
}

$("offerList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete-offer]");
  if (!button) return;

  const id = Number(button.dataset.deleteOffer);
  data.offers = data.offers.filter(offer => offer.id !== id);

  if (saveData()) {
    renderOffers();
    updateDashboard();
    showToast("Offer removed.");
  }
});

// ==========================================
// DASHBOARD AND ANALYTICS
// ==========================================

function updateDashboard() {
  $("statProducts").textContent = data.products.length;
  $("statCampaigns").textContent = data.campaigns.length;
  $("statOffers").textContent = data.offers.length;
  $("statGroups").textContent = "3";

  $("analyticsContent").textContent = data.contentCount;
  $("analyticsCampaigns").textContent = data.campaigns.length;
  $("analyticsOffers").textContent = data.offers.length;

  const recent = $("recentCampaigns");

  if (!data.campaigns.length) {
    recent.className = "empty-state";
    recent.textContent = "No campaigns yet. Create your first campaign to see it here.";
    return;
  }

  recent.className = "campaign-list";

  recent.innerHTML = data.campaigns
    .slice(-3)
    .reverse()
    .map(campaign => `
      <article class="campaign-card">
        <div class="campaign-icon"><i class="fa-solid fa-bullhorn"></i></div>
        <div class="campaign-info">
          <h3>${escapeHTML(campaign.name)}</h3>
          <p>${escapeHTML(campaign.channel)}</p>
        </div>
        <span class="soft-label">PLANNED</span>
      </article>
    `).join("");
}

// ==========================================
// INITIALISE THE APPLICATION
// ==========================================

function initialiseApp() {
  loadBusinessProfile();
  renderProducts();
  renderCampaigns();
  renderOffers();
  updateDashboard();

  // Default page
  showPage("home");

  console.log("MarketMate AI is ready!");
}

document.addEventListener("DOMContentLoaded", initialiseApp);
