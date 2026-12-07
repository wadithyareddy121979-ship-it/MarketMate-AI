"use strict";

// ========================================
// MARKETMATE AI - MAIN JAVASCRIPT
// ========================================

const STORAGE_KEY = "marketMateData";

// Default application data
const defaultData = {
    business: null,
    products: [],
    campaigns: [],
    captions: []
};

let appData = loadData();


// ========================================
// 1. STORAGE FUNCTIONS
// ========================================

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return structuredClone(defaultData);
        }

        const parsed = JSON.parse(saved);

        return {
            business: parsed.business || null,
            products: Array.isArray(parsed.products) ? parsed.products : [],
            campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
            captions: Array.isArray(parsed.captions) ? parsed.captions : []
        };

    } catch (error) {
        console.error("Unable to load saved data:", error);
        return structuredClone(defaultData);
    }
}


function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
        return true;

    } catch (error) {
        console.error("Unable to save data:", error);
        alert("Storage error. Please check your browser storage.");
        return false;
    }
}


// ========================================
// 2. SAFE DISPLAY FUNCTION
// ========================================

function createTextElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = String(text);

    if (className) {
        element.className = className;
    }

    return element;
}


// ========================================
// 3. BUSINESS PROFILE
// ========================================

function saveBusiness() {

    const name = document.getElementById("businessName").value.trim();
    const type = document.getElementById("businessType").value;
    const product = document.getElementById("product").value.trim();
    const audience = document.getElementById("businessAudience").value.trim();

    const message = document.getElementById("profileMessage");

    if (!name || !type || !product) {
        message.textContent = "Please fill in all required fields.";
        message.style.color = "#c0392b";
        return;
    }

    appData.business = {
        name: name,
        type: type,
        product: product,
        audience: audience
    };

    if (!saveData()) {
        return;
    }

    message.textContent = "Business profile saved successfully!";
    message.style.color = "#087f73";

    displayBusiness();
    updateDashboard();
}


function displayBusiness() {

    const result = document.getElementById("profileResult");

    if (!result) return;

    result.replaceChildren();

    if (!appData.business) {
        result.hidden = true;
        return;
    }

    const title = createTextElement("h3", "Saved Business Profile");
    const name = createTextElement("p", "Business Name: " + appData.business.name);
    const type = createTextElement("p", "Business Type: " + appData.business.type);
    const product = createTextElement("p", "Products: " + appData.business.product);
    const audience = createTextElement("p", "Target Audience: " + (appData.business.audience || "Not specified"));

    result.append(title, name, type, product, audience);
    result.hidden = false;

    document.getElementById("businessName").value = appData.business.name;
    document.getElementById("businessType").value = appData.business.type;
    document.getElementById("product").value = appData.business.product;
    document.getElementById("businessAudience").value = appData.business.audience || "";
}


// ========================================
// 4. PRODUCT MANAGEMENT
// ========================================

function addProduct() {

    const name = document.getElementById("productName").value.trim();
    const price = document.getElementById("productPrice").value;
    const message = document.getElementById("productMessage");

    if (!name || price === "" || !Number.isFinite(Number(price)) || Number(price) < 0) {
        message.textContent = "Enter a valid product name and price.";
        message.style.color = "#c0392b";
        return;
    }

    appData.products.push({
        id: Date.now() + Math.random(),
        name: name,
        price: Number(price)
    });

    if (!saveData()) return;

    document.getElementById("productName").value = "";
    document.getElementById("productPrice").value = "";

    message.textContent = "Product added successfully!";
    message.style.color = "#087f73";

    displayProducts();
    updateDashboard();
}


function displayProducts() {

    const list = document.getElementById("productList");

    list.replaceChildren();

    if (appData.products.length === 0) {
        list.textContent = "No products added yet.";
        return;
    }

    appData.products.forEach(function(item) {

        const card = document.createElement("div");
        card.className = "list-item";

        card.append(
            createTextElement("strong", item.name),
            createTextElement("p", "Price: ₹" + item.price.toFixed(2))
        );

        list.appendChild(card);
    });
}


// ========================================
// 5. PROMOTIONAL CAPTION GENERATOR
// ========================================

function generateCaption() {

    const product = document.getElementById("contentProduct").value.trim();
    const style = document.getElementById("contentStyle").value;
    const platform = document.getElementById("contentPlatform").value;

    const result = document.getElementById("captionResult");

    if (!product) {
        alert("Please enter a product name.");
        return;
    }

    const styles = {

        attractive:
            "Discover our amazing " + product +
            "! Enjoy great quality and an exciting experience. Visit us today!",

        professional:
            "Introducing " + product +
            ". Experience quality, value and reliable service. Contact us today!",

        friendly:
            "Looking for something special? Try our " + product +
            "! We would love to serve you. Visit us soon!",

        festive:
            "Celebrate special moments with our " + product +
            "! Make your celebrations even more memorable."
    };

    const caption =
        styles[style] +
        "\n\n#ShopLocal #SmallBusiness #MarketMateAI";

    appData.captions.push({
        product: product,
        platform: platform,
        caption: caption,
        date: new Date().toLocaleDateString()
    });

    if (!saveData()) return;

    result.replaceChildren();

    result.append(
        createTextElement("h3", "Your Promotional Caption"),
        createTextElement("p", caption),
        createTextElement("p", "Platform: " + platform)
    );

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.textContent = "Copy Caption";

    copyButton.addEventListener("click", async function() {
        try {
            await navigator.clipboard.writeText(caption);
            alert("Caption copied successfully!");
        } catch (error) {
            alert("Copy unavailable. Please select and copy the caption manually.");
        }
    });

    result.appendChild(copyButton);
    result.hidden = false;

    updateDashboard();
}


// ========================================
// 6. CAMPAIGN PLANNER
// ========================================

function createCampaign() {

    const name = document.getElementById("campaignName").value.trim();
    const goal = document.getElementById("campaignGoal").value;
    const platform = document.getElementById("campaignPlatform").value;

    const message = document.getElementById("campaignMessage");

    if (!name) {
        message.textContent = "Please enter a campaign name.";
        message.style.color = "#c0392b";
        return;
    }

    appData.campaigns.push({
        name: name,
        goal: goal,
        platform: platform,
        date: new Date().toLocaleDateString()
    });

    if (!saveData()) return;

    document.getElementById("campaignName").value = "";

    message.textContent = "Campaign created successfully!";
    message.style.color = "#087f73";

    displayCampaigns();
    updateDashboard();
}


function displayCampaigns() {

    const list = document.getElementById("campaignList");

    list.replaceChildren();

    if (appData.campaigns.length === 0) {
        list.textContent = "No campaigns created yet.";
        return;
    }

    appData.campaigns.forEach(function(campaign) {

        const card = document.createElement("div");
        card.className = "list-item";

        card.append(
            createTextElement("strong", campaign.name),
            createTextElement("p", "Goal: " + campaign.goal),
            createTextElement("p", "Platform: " + campaign.platform),
            createTextElement("small", "Created: " + campaign.date)
        );

        list.appendChild(card);
    });
}


// ========================================
// 7. DASHBOARD AND ANALYTICS
// ========================================

function updateDashboard() {

    document.getElementById("businessStatus").textContent =
        appData.business ? "Completed" : "Not Added";

    document.getElementById("productCount").textContent =
        appData.products.length;

    document.getElementById("campaignCount").textContent =
        appData.campaigns.length;

    document.getElementById("captionCount").textContent =
        appData.captions.length;

    document.getElementById("analyticsProducts").textContent =
        appData.products.length;

    document.getElementById("analyticsCampaigns").textContent =
        appData.campaigns.length;

    document.getElementById("analyticsCaptions").textContent =
        appData.captions.length;

    const improvement = document.getElementById("improvementMessage");

    if (appData.campaigns.length === 0) {
        improvement.textContent =
            "Start by creating a marketing campaign for your business.";

    } else if (appData.products.length === 0) {
        improvement.textContent =
            "Add your products to organize your marketing activities.";

    } else {
        improvement.textContent =
            "Your prototype contains " + appData.products.length +
            " products, " + appData.campaigns.length +
            " campaigns and " + appData.captions.length +
            " generated captions. Add actual campaign performance data to evaluate results.";
    }
}


// ========================================
// 8. INITIALIZE WEBSITE
// ========================================

document.addEventListener("DOMContentLoaded", function() {

    console.log("MarketMate AI loaded successfully.");

    // Connect buttons
    document.getElementById("saveProfileBtn")
        .addEventListener("click", saveBusiness);

    document.getElementById("addProductBtn")
        .addEventListener("click", addProduct);

    document.getElementById("generateCaptionBtn")
        .addEventListener("click", generateCaption);

    document.getElementById("createCampaignBtn")
        .addEventListener("click", createCampaign);

    // Display saved information
    displayBusiness();
    displayProducts();
    displayCampaigns();
    updateDashboard();

});