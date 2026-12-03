// --- Enterprise Solutions Catalog ---
const SOLUTIONS = [
    { id: 1, name: "Nexus Autoshop Gateway", category: "automation", price: 149.00, latency: "Instant Sync", icon: "fa-server", desc: "Automated multi-tenant webhook architecture for 24/7 digital fulfillment." },
    { id: 2, name: "Pro Gaming UC Engine", category: "gaming", price: 29.99, latency: "5s Provision", icon: "fa-gamepad", desc: "Automated ID verification and balance top-up protocol." },
    { id: 3, name: "LLM Conversational Token", category: "api", price: 89.00, latency: "API Ready", icon: "fa-microchip", desc: "500,000 localized conversational tokens optimized for customer ops." },
    { id: 4, name: "High-Frequency Arbitrage Bot", category: "automation", price: 299.00, latency: "Instant Sync", icon: "fa-chart-line", desc: "Algorithmic market monitoring with automated risk mitigation." },
    { id: 5, name: "Elite Pass Instant Node", category: "gaming", price: 49.99, latency: "10s Provision", icon: "fa-shield-halved", desc: "Direct server-side entitlement distribution for live digital events." },
    { id: 6, name: "Secure Payment REST API", category: "api", price: 199.00, latency: "API Ready", icon: "fa-code", desc: "Encrypted webhook framework for static and dynamic storefronts." }
];

let queue = [];
let currentFilter = "all";
let searchKeyword = "";
let pendingDeployment = null;
let cloudApiConfig = { endpoint: "", secret: "" };

// --- DOM References ---
const productGrid = document.getElementById("productGrid");
const inventoryCount = document.getElementById("inventoryCount");
const searchInput = document.getElementById("searchInput");
const filterGroup = document.getElementById("filterGroup");
const orderCounter = document.getElementById("orderCounter");
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const drawerBody = document.getElementById("drawerBody");
const drawerTotal = document.getElementById("drawerTotal");
const systemToast = document.getElementById("systemToast");

function triggerToast(message) {
    systemToast.textContent = message;
    systemToast.classList.add("show");
    setTimeout(() => systemToast.classList.remove("show"), 2800);
}

// --- Render Catalog Grid ---
function renderCatalog() {
    const filtered = SOLUTIONS.filter(item => {
        const matchesCategory = currentFilter === "all" || item.category === currentFilter;
        const matchesSearch = item.name.toLowerCase().includes(searchKeyword) || item.desc.toLowerCase().includes(searchKeyword);
        return matchesCategory && matchesSearch;
    });

    inventoryCount.textContent = `Showing ${filtered.length} solution${filtered.length !== 1 ? "s" : ""}`;

    if (filtered.length === 0) {
        productGrid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1; text-align: center; padding: 50px;">No enterprise solutions match your criteria.</p>`;
        return;
    }

    productGrid.innerHTML = filtered.map(item => `
        <article class="solution-card">
            <div>
                <div class="card-top-meta">
                    <span class="category-pill">${item.category}</span>
                    <span class="latency-tag"><i class="fa-solid fa-bolt"></i> ${item.latency}</span>
                </div>
                <div class="icon-container">
                    <i class="fa-solid ${item.icon}"></i>
                </div>
                <h3>${item.name}</h3>
                <p>${item.desc}</p>
            </div>
            <div class="card-bottom-bar">
                <span class="solution-price">$${item.price.toFixed(2)}</span>
                <button class="deploy-btn" onclick="initiateDeployment(${item.id})">
                    <i class="fa-solid fa-robot"></i> Deploy Asset
                </button>
            </div>
        </article>
    `).join("");
}

// --- Filter & Search Handlers ---
filterGroup.addEventListener("click", (e) => {
    if (!e.target.classList.contains("filter-btn")) return;
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    e.target.classList.add("active");
    currentFilter = e.target.dataset.filter;
    renderCatalog();
});

searchInput.addEventListener("input", (e) => {
    searchKeyword = e.target.value.trim().toLowerCase();
    renderCatalog();
});

// --- Operations Bot Interaction ---
const chatViewport = document.getElementById("chatViewport");
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");

function appendBotMessage(html, sender) {
    const bubble = document.createElement("div");
    bubble.className = `msg ${sender}`;
    bubble.innerHTML = html;
    chatViewport.appendChild(bubble);
    chatViewport.scrollTop = chatViewport.scrollHeight;
}

function initiateDeployment(id) {
    const solution = SOLUTIONS.find(s => s.id === id);
    if (!solution) return;

    pendingDeployment = solution;
    appendBotMessage(`Requesting deployment for: <strong>${solution.name}</strong>`, "user");

    setTimeout(() => {
        appendBotMessage(
            `Provisioning sequence initialized for <strong>${solution.name}</strong> ($${solution.price.toFixed(2)}).<br><br>` +
            `Please type <strong>"confirm"</strong> or enter your Target Node / Account ID to push this into your queue.`,
            "bot"
        );
    }, 450);
}

async function handleTerminalQuery(query) {
    const text = query.trim();
    const lower = text.toLowerCase();

    if (pendingDeployment) {
        if (lower === "cancel" || lower === "abort") {
            appendBotMessage(`Deployment for <strong>${pendingDeployment.name}</strong> cancelled.`, "bot");
            pendingDeployment = null;
            return;
        }

        const deployedItem = {
            ...pendingDeployment,
            targetNode: lower === "confirm" ? "Primary-Cluster-01" : text
        };
        queue.push(deployedItem);
        updateQueueDrawer();
        appendBotMessage(
            `✅ Provisioned successfully! Added <strong>${deployedItem.name}</strong> (Node: ${deployedItem.targetNode}) to your queue. Open <strong>Queue</strong> in the top menu to execute.`,
            "bot"
        );
        triggerToast(`Queued: ${deployedItem.name}`);
        pendingDeployment = null;
        return;
    }

    // External API Forwarding if configured
    if (cloudApiConfig.endpoint && cloudApiConfig.secret) {
        try {
            const res = await fetch(cloudApiConfig.endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${cloudApiConfig.secret}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [
                        { role: "system", content: "You are an enterprise operations bot for Nexus Enterprise." },
                        { role: "user", content: text }
                    ]
                })
            });
            const data = await res.json();
            if (data.choices && data.choices[0]) {
                appendBotMessage(data.choices[0].message.content, "bot");
                return;
            }
        } catch (err) {
            appendBotMessage("Gateway timeout. Falling back to localized enterprise assistant...", "bot");
        }
    }

    // Local Assistant Fallback Engine
    if (lower.includes("deploy") || lower.includes("how") || lower.includes("buy")) {
        appendBotMessage("Click <strong>Deploy Asset</strong> on any catalog solution. The bot will prompt you for a target node or confirmation to automate provisioning.", "bot");
    } else if (lower.includes("top") || lower.includes("best") || lower.includes("seller")) {
        appendBotMessage("Top enterprise solutions include the <strong>Nexus Autoshop Gateway ($149.00)</strong> and <strong>High-Frequency Arbitrage Bot ($299.00)</strong>.", "bot");
    } else if (lower.includes("api") || lower.includes("gateway")) {
        appendBotMessage("Click the <strong>API Gateway</strong> button in the navigation header to connect external LLM endpoints or webhooks.", "bot");
    } else if (lower.includes("hello") || lower.includes("hi")) {
        appendBotMessage("Greetings, executive. How can I assist with your automated cloud infrastructure today?", "bot");
    } else {
        appendBotMessage(`Query processed: "${text}". Select an asset from the grid or type <strong>"deployment guide"</strong> for steps.`, "bot");
    }
}

terminalForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = terminalInput.value.trim();
    if (!val) return;
    appendBotMessage(val, "user");
    terminalInput.value = "";
    await handleTerminalQuery(val);
});

document.querySelectorAll(".chip-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        terminalInput.value = btn.dataset.query;
        terminalForm.dispatchEvent(new Event("submit"));
    });
});

document.getElementById("resetTerminalBtn").onclick = () => {
    pendingDeployment = null;
    chatViewport.innerHTML = `<div class="msg bot">Session reinitialized. Click <strong>"Deploy Asset"</strong> on any solution to begin.</div>`;
};

// --- Queue Drawer & Execution ---
function updateQueueDrawer() {
    orderCounter.textContent = queue.length;
    const totalVal = queue.reduce((sum, item) => sum + item.price, 0);
    drawerTotal.textContent = `$${totalVal.toFixed(2)}`;

    if (queue.length === 0) {
        drawerBody.innerHTML = `<p class="empty-state">No solutions queued for provisioning.</p>`;
        return;
    }

    drawerBody.innerHTML = queue.map((item, idx) => `
        <div class="queue-row">
            <div class="queue-info">
                <h4>${item.name}</h4>
                <span>$${item.price.toFixed(2)} • Node: ${item.targetNode}</span>
            </div>
            <button class="remove-queue-btn" onclick="removeFromQueue(${idx})">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join("");
}

function removeFromQueue(index) {
    queue.splice(index, 1);
    updateQueueDrawer();
}

document.getElementById("openCartDrawerBtn").onclick = () => {
    cartDrawer.classList.add("open");
    drawerBackdrop.style.display = "block";
};

function closeDrawer() {
    cartDrawer.classList.remove("open");
    drawerBackdrop.style.display = "none";
}
document.getElementById("closeDrawerBtn").onclick = closeDrawer;
drawerBackdrop.onclick = closeDrawer;

document.getElementById("executeAllBtn").onclick = () => {
    if (queue.length === 0) {
        triggerToast("Provisioning queue is empty.");
        return;
    }
    const count = queue.length;
    queue = [];
    updateQueueDrawer();
    closeDrawer();
    appendBotMessage(`⚡ Successfully deployed ${count} enterprise asset(s) across target clusters!`, "bot");
    triggerToast("Bulk enterprise provisioning completed!");
};

// --- Corporate Modals ---
const loginModal = document.getElementById("loginModal");
const apiModal = document.getElementById("apiModal");

document.getElementById("openLoginModalBtn").onclick = () => loginModal.style.display = "flex";
document.getElementById("closeLoginModal").onclick = () => loginModal.style.display = "none";

document.getElementById("openApiModalBtn").onclick = () => apiModal.style.display = "flex";
document.getElementById("closeApiModal").onclick = () => apiModal.style.display = "none";

document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const handle = document.getElementById("loginEmail").value.split("@")[0];
    document.getElementById("authLabel").textContent = handle;
    loginModal.style.display = "none";
    triggerToast(`Authenticated: ${handle}@enterprise`);
    e.target.reset();
});

document.getElementById("apiForm").addEventListener("submit", (e) => {
    e.preventDefault();
    cloudApiConfig.endpoint = document.getElementById("apiEndpointUrl").value.trim();
    cloudApiConfig.secret = document.getElementById("apiKeySecret").value.trim();
    document.getElementById("botEngineStatus").textContent = cloudApiConfig.endpoint ? "Cloud Webhook Linked" : "Secure English Automation";
    apiModal.style.display = "none";
    triggerToast("API gateway configuration updated!");
});

// Initialize Catalog View
renderCatalog();