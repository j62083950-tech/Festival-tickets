// ==================== USER AUTHENTICATION SYSTEM ====================
let users = [];
let currentUser = null;

// Load users from localStorage - FIXED
function loadUsers() {
    const savedUsers = localStorage.getItem("tm_users");
    if (savedUsers) {
        users = JSON.parse(savedUsers);
        console.log("Users loaded from localStorage:", users.length);
    } else {
        // Default users
        users = [
            { id: 1, username: "john_raver", email: "john@example.com", password: "password123", createdAt: "2025-01-15", orders: [] },
            { id: 2, username: "edm_fan", email: "edm@festival.com", password: "music2026", createdAt: "2025-02-20", orders: [] }
        ];
        saveUsers();
    }
}

function saveUsers() {
    localStorage.setItem("tm_users", JSON.stringify(users));
    console.log("Users saved to localStorage:", users.length);
}

// Register new user - FIXED with immediate save and refresh
function registerUser(username, email, password) {
    // Check if username exists
    if (users.find(u => u.username === username)) {
        return { success: false, message: "Username already exists!" };
    }
    // Check if email exists
    if (users.find(u => u.email === email)) {
        return { success: false, message: "Email already registered!" };
    }
    
    const newUser = {
        id: Date.now(),
        username: username,
        email: email,
        password: password,
        createdAt: new Date().toISOString(),
        orders: []
    };
    users.push(newUser);
    saveUsers(); // Save immediately
    
    console.log("New user registered:", username);
    console.log("Total users now:", users.length);
    
    return { success: true, message: "Registration successful! Please login." };
}

// Login user
function loginUser(usernameOrEmail, password) {
    const user = users.find(u => (u.username === usernameOrEmail || u.email === usernameOrEmail) && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        return { success: true, message: `Welcome back, ${user.username}!` };
    }
    return { success: false, message: "Invalid credentials!" };
}

// Logout user
function logoutUser() {
    currentUser = null;
    localStorage.removeItem("currentUser");
    return { success: true, message: "Logged out successfully!" };
}

// Load current user from localStorage
function loadCurrentUser() {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log("Current user loaded:", currentUser?.username);
    }
}

// ==================== DATA MODELS ====================
let ticketsData = [
    { id: 1, type: "General Pass", price: 199, features: ["3 Days Festival Access", "Main Stage Access", "Food Court Access"], color: "blue" },
    { id: 2, type: "Comfort Pass", price: 399, features: ["Comfort Zone Access", "Dedicated Entrance", "Free Locker"], color: "gold" },
    { id: 3, type: "Magnificent Pass", price: 899, features: ["Luxury Deck Access", "VIP Area", "Exclusive Toilets"], color: "purple" }
];

let cart = {};
let allCarts = {};
let subscribers = ["rave@tomorrowland.com", "paradise@festival.com", "edmfan@thailand.com"];
let artists = [
    { id: 101, name: "Tiësto", image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&auto=format" },
    { id: 102, name: "Martin Garrix", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format" },
    { id: 103, name: "Alan Walker", image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&auto=format" },
    { id: 104, name: "Armin Van Buuren", image: "https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2?w=800&auto=format" }
];
let simulatedSales = 5842;

let currentCartId = localStorage.getItem("currentCartId");
if (!currentCartId) {
    currentCartId = "cart_" + Date.now() + "_" + Math.random().toString(36).substr(2, 8);
    localStorage.setItem("currentCartId", currentCartId);
}

// Admin auth
let adminAuthenticated = false;
const ADMIN_CRED = { username: "admin", password: "T2026magic" };

// ==================== LOCAL STORAGE FUNCTIONS ====================
function saveToLocal() {
    localStorage.setItem("tm_tickets_data", JSON.stringify(ticketsData));
    localStorage.setItem("tm_cart_" + currentCartId, JSON.stringify(cart));
    localStorage.setItem("tm_subs_list", JSON.stringify(subscribers));
    localStorage.setItem("tm_artists_full", JSON.stringify(artists));
    localStorage.setItem("tm_sales_count", simulatedSales);
    localStorage.setItem("tm_all_carts", JSON.stringify(allCarts));
    saveUsers();
}

function loadFromLocal() {
    const savedTix = localStorage.getItem("tm_tickets_data");
    if(savedTix) ticketsData = JSON.parse(savedTix);
    
    const savedUserCart = localStorage.getItem("tm_cart_" + currentCartId);
    if(savedUserCart) cart = JSON.parse(savedUserCart);
    else cart = {};
    
    const savedSubs = localStorage.getItem("tm_subs_list");
    if(savedSubs) subscribers = JSON.parse(savedSubs);
    
    const savedArts = localStorage.getItem("tm_artists_full");
    if(savedArts) artists = JSON.parse(savedArts);
    
    const savedSales = localStorage.getItem("tm_sales_count");
    if(savedSales) simulatedSales = parseInt(savedSales);
    
    const savedAllCarts = localStorage.getItem("tm_all_carts");
    if(savedAllCarts) allCarts = JSON.parse(savedAllCarts);
    else allCarts = {};
    
    if (!allCarts[currentCartId]) {
        allCarts[currentCartId] = {
            id: currentCartId,
            createdAt: new Date().toISOString(),
            items: cart
        };
    }
    saveToLocal();
}

// Initialize data
loadFromLocal();
loadUsers();
loadCurrentUser();

function syncCartToAllCarts() {
    allCarts[currentCartId] = {
        id: currentCartId,
        createdAt: allCarts[currentCartId]?.createdAt || new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        items: JSON.parse(JSON.stringify(cart))
    };
    saveToLocal();
}

// ==================== HELPER FUNCTIONS ====================
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, function(m) {
        if(m === '&') return '&amp;';
        if(m === '<') return '&lt;';
        if(m === '>') return '&gt;';
        return m;
    });
}

function showToast(msg) {
    let toast = document.getElementById("toastMsg");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toastMsg";
        toast.className = "toast-msg";
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.display = "block";
    setTimeout(() => toast.style.display = "none", 2200);
}

// ==================== MODAL FUNCTIONS ====================
function createUserRegisterModalIfMissing() {
    if (document.getElementById("userRegisterModal")) return;

    const modal = document.createElement("div");
    modal.id = "userRegisterModal";
    modal.className = "nexus-modal";
    modal.style.display = "none";
    modal.innerHTML = `
        <div class="nexus-card">
            <h1><i class="fas fa-user-plus"></i> REGISTER</h1>
            <p>Create your account</p>
            <form id="userRegisterForm">
                <input type="text" id="regUsername" class="nexus-input" placeholder="Username" required>
                <input type="email" id="regEmail" class="nexus-input" placeholder="Email" required>
                <input type="password" id="regPassword" class="nexus-input" placeholder="Password" required>
                <input type="password" id="regConfirmPassword" class="nexus-input" placeholder="Confirm Password" required>
                <button type="submit" class="nexus-btn"><i class="fas fa-check-circle"></i> Register</button>
                <div id="userRegisterErrorMsg" class="error-msg"></div>
            </form>
            <a href="#" id="closeUserRegisterModal" class="return-link">← Cancel</a>
        </div>`;
    document.body.appendChild(modal);

    const close = modal.querySelector("#closeUserRegisterModal");
    if (close) close.onclick = (e) => { e.preventDefault(); hideUserRegisterModal(); };
}

function createUserLoginModalIfMissing() {
    if (document.getElementById("userLoginModal")) return;

    const modal = document.createElement("div");
    modal.id = "userLoginModal";
    modal.className = "nexus-modal";
    modal.style.display = "none";
    modal.innerHTML = `
        <div class="nexus-card">
            <h1><i class="fas fa-user"></i> USER LOGIN</h1>
            <p>Login to access your tickets and exclusive content</p>
            <form id="userLoginForm">
                <input type="text" id="loginUsernameOrEmail" class="nexus-input" placeholder="Username or Email" required>
                <input type="password" id="loginUserPassword" class="nexus-input" placeholder="Password" required>
                <button type="submit" class="nexus-btn"><i class="fas fa-sign-in-alt"></i> Login</button>
                <div id="userLoginErrorMsg" class="error-msg"></div>
            </form>
            <a href="#" id="closeUserLoginModal" class="return-link">← Cancel</a>
        </div>`;
    document.body.appendChild(modal);

    const close = modal.querySelector("#closeUserLoginModal");
    if (close) close.onclick = (e) => { e.preventDefault(); hideUserLoginModal(); };
}

function showUserLoginModal() {
    createUserLoginModalIfMissing();
    const modal = document.getElementById("userLoginModal");
    if (modal) {
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }
}

function hideUserLoginModal() {
    const modal = document.getElementById("userLoginModal");
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
        // Clear error message
        const errorMsg = document.getElementById("userLoginErrorMsg");
        if (errorMsg) errorMsg.innerText = "";
    }
}

function showUserRegisterModal() {
    createUserRegisterModalIfMissing();
    hideUserLoginModal();
    const modal = document.getElementById("userRegisterModal");
    if (modal) {
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
        // Clear form
        document.getElementById("regUsername").value = "";
        document.getElementById("regEmail").value = "";
        document.getElementById("regPassword").value = "";
        document.getElementById("regConfirmPassword").value = "";
        const errorMsg = document.getElementById("userRegisterErrorMsg");
        if (errorMsg) errorMsg.innerText = "";
    }
}

function hideUserRegisterModal() {
    const modal = document.getElementById("userRegisterModal");
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

function showNexusModal() {
    const modal = document.getElementById("nexusModal");
    if (modal) {
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }
}

function hideNexusModal() {
    const modal = document.getElementById("nexusModal");
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

function loginAdmin(username, password) {
    if (username === ADMIN_CRED.username && password === ADMIN_CRED.password) {
        adminAuthenticated = true;
        localStorage.setItem("admin_auth", "true");
        hideNexusModal();
        showToast("✨ Admin access granted!");
        renderAdminUI();
        const adminPanel = document.getElementById("adminPanel");
        if (adminPanel) {
            adminPanel.style.display = "block";
            document.body.style.overflow = "hidden";
        }
        return true;
    } else {
        const errorMsg = document.getElementById("loginErrorMsg");
        if (errorMsg) errorMsg.innerText = "❌ Access denied!";
        return false;
    }
}

function logoutAdmin() {
    adminAuthenticated = false;
    localStorage.removeItem("admin_auth");
    const adminPanel = document.getElementById("adminPanel");
    if (adminPanel) {
        adminPanel.style.display = "none";
        document.body.style.overflow = "auto";
    }
    hideNexusModal();
    showToast("🔒 Admin logged out.");
}

// ==================== UPDATE USER UI ====================
function updateUserUI() {
    const userInfoSpan = document.getElementById("userInfoSpan");
    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const logoutLink = document.getElementById("logoutLink");
    
    if (currentUser) {
        if (userInfoSpan) {
            userInfoSpan.innerHTML = `<i class="fas fa-user-circle"></i> ${currentUser.username}`;
            userInfoSpan.style.display = "inline-block";
            userInfoSpan.style.color = "#0dbb7a";
        }
        if (loginLink) loginLink.style.display = "none";
        if (registerLink) registerLink.style.display = "none";
        if (logoutLink) {
            logoutLink.style.display = "inline-block";
        }
    } else {
        if (userInfoSpan) userInfoSpan.style.display = "none";
        if (loginLink) loginLink.style.display = "inline-block";
        if (registerLink) registerLink.style.display = "inline-block";
        if (logoutLink) {
            logoutLink.style.display = "none";
        }
    }
}

// ==================== LOGOUT HANDLER ====================
function handleLogoutClick(e) {
    if (e) e.preventDefault();
    console.log("Logout triggered!");
    
    currentUser = null;
    localStorage.removeItem("currentUser");
    
    cart = {};
    syncCartToAllCarts();
    
    updateUserUI();
    updateCartUIAndBadge();
    
    showToast("👋 Logged out successfully!");
    
    setTimeout(() => {
        window.location.href = "index.html";
    }, 300);
}

// ==================== CART FUNCTIONS ====================
function updateNavBadge() {
    let totalQty = Object.values(cart).reduce((a, b) => a + b, 0);
    let badge = document.getElementById("navCartBadge");
    if (badge) {
        if(totalQty > 0) {
            badge.innerText = totalQty;
            badge.style.display = "inline-block";
        } else {
            badge.style.display = "none";
        }
    }
}

function getCartTotal() {
    let total = 0;
    for(let idStr in cart) {
        let ticket = ticketsData.find(t => t.id == idStr);
        if(ticket) total += ticket.price * cart[idStr];
    }
    return total;
}

function renderCartVisual() {
    const container = document.getElementById("cartItemsContainer");
    const summaryItemsSpan = document.getElementById("summaryItemCount");
    const summaryTotalSpan = document.getElementById("summaryTotalPrice");
    
    if (!container) return;
    
    let totalItems = 0;
    let totalPrice = 0;
    let cartEntries = [];
    
    for(let idStr in cart) {
        let qty = cart[idStr];
        if(qty <= 0) {
            delete cart[idStr];
        } else {
            let ticket = ticketsData.find(t => t.id == idStr);
            if(ticket) {
                totalItems += qty;
                totalPrice += ticket.price * qty;
                cartEntries.push({ ticket, quantity: qty });
            } else {
                delete cart[idStr];
            }
        }
    }
    
    if(cartEntries.length === 0) {
        container.innerHTML = `<div class="empty-cart-message">
            <i class="fas fa-ticket-alt"></i>
            <h3>Your cart is empty</h3>
            <p>Add magical tickets from the Tickets page 🌟</p>
            <button onclick="window.location.href='tickets.html'" class="main-btn" style="margin-top: 18px;">Browse Tickets</button>
        </div>`;
        if (summaryItemsSpan) summaryItemsSpan.innerText = "0";
        if (summaryTotalSpan) summaryTotalSpan.innerText = "$0.00";
        return;
    }
    
    let html = '';
    for(let item of cartEntries) {
        let ticket = item.ticket;
        let qty = item.quantity;
        let subtotal = ticket.price * qty;
        html += `
            <div class="cart-item" data-tid="${ticket.id}">
                <div class="item-info">
                    <h3>${escapeHtml(ticket.type)}</h3>
                    <div class="item-features">${ticket.features.slice(0, 2).join(' • ')}</div>
                </div>
                <div class="item-price">$${ticket.price}</div>
                <div class="item-quantity">
                    <button class="qty-btn" data-op="dec" data-id="${ticket.id}">−</button>
                    <span class="item-qty-num">${qty}</span>
                    <button class="qty-btn" data-op="inc" data-id="${ticket.id}">+</button>
                </div>
                <div class="item-subtotal">$${subtotal.toFixed(2)}</div>
                <button class="remove-item" data-id="${ticket.id}"><i class="fas fa-trash"></i> Remove</button>
            </div>
        `;
    }
    container.innerHTML = html;
    if (summaryItemsSpan) summaryItemsSpan.innerText = totalItems;
    if (summaryTotalSpan) summaryTotalSpan.innerText = `$${totalPrice.toFixed(2)}`;
    
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            let tid = parseInt(btn.dataset.id);
            let op = btn.dataset.op;
            if(op === 'inc') {
                cart[tid] = (cart[tid] || 0) + 1;
            } else {
                if(cart[tid] && cart[tid] > 1) cart[tid]--;
                else delete cart[tid];
            }
            syncCartToAllCarts();
            updateCartUIAndBadge();
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
            let tid = parseInt(btn.dataset.id);
            delete cart[tid];
            syncCartToAllCarts();
            updateCartUIAndBadge();
            showToast("🗑️ Removed from cart");
        });
    });
}

function addToCart(ticketId) {
    if (!currentUser) {
        showToast("⚠️ Please login to add items to cart!");
        showUserLoginModal();
        return;
    }
    cart[ticketId] = (cart[ticketId] || 0) + 1;
    syncCartToAllCarts();
    updateCartUIAndBadge();
    let ticket = ticketsData.find(t => t.id === ticketId);
    showToast(`✨ Added to cart! (${ticket?.type})`);
    simulatedSales += 1;
    saveToLocal();
}

function updateCartUIAndBadge() {
    renderCartVisual();
    updateNavBadge();
    saveToLocal();
}

// ==================== RENDER FUNCTIONS ====================
function renderTickets() {
    const container = document.getElementById("ticketContainer");
    if(!container) return;
    
    container.innerHTML = ticketsData.map(t => `
        <div class="ticket-card" style="border-top: 4px solid ${t.color === 'blue' ? '#3b82f6' : (t.color === 'gold' ? '#facc15' : '#e879f9')}">
            <h3>${escapeHtml(t.type)}</h3>
            <h1>$${t.price}</h1>
            <ul>${t.features.map(f => `<li>✓ ${escapeHtml(f)}</li>`).join('')}</ul>
            <button class="addToCartBtn" data-id="${t.id}"><i class="fas fa-cart-plus"></i> Add to Cart</button>
        </div>
    `).join('');
    
    document.querySelectorAll('.addToCartBtn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            let tid = parseInt(btn.dataset.id);
            addToCart(tid);
        });
    });
}

function renderLineup() {
    const container = document.getElementById("artistContainer");
    if(container) {
        container.innerHTML = artists.map(a => `
            <div class="artist-card">
                <img src="${a.image}" onerror="this.src='https://placehold.co/400x300?text=Artist'">
                <h3>${escapeHtml(a.name)}</h3>
                <button onclick="alert('🎧 ${escapeHtml(a.name)} set times coming soon!')">View Set</button>
            </div>
        `).join('');
    }
}

// FIXED: Render all users in admin panel
function renderAllUsersInAdmin() {
    const container = document.getElementById("allUsersContainer");
    if (!container) {
        console.log("allUsersContainer not found");
        return;
    }
    
    // Reload users from localStorage to ensure fresh data
    loadUsers();
    
    const userCountElem = document.getElementById("userCount");
    if (userCountElem) userCountElem.innerText = users.length;
    
    console.log("Rendering users in admin. Total users:", users.length);
    
    if (users.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 30px;">👤 No registered users yet</p>';
        return;
    }
    
    let html = '';
    for (let user of users) {
        html += `
            <div class="user-admin-card" style="background: rgba(0,0,0,0.4); border-radius: 20px; padding: 15px; margin-bottom: 12px; border-left: 3px solid #0dbb7a;">
                <div class="user-admin-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;">
                    <div>
                        <strong><i class="fas fa-user-circle"></i> ${escapeHtml(user.username)}</strong>
                        <span style="margin-left: 15px; font-size: 12px; opacity: 0.8;">${escapeHtml(user.email)}</span>
                    </div>
                    <div>
                        <button class="delete-user-btn" data-user-id="${user.id}" style="background:#ff4466; border:none; padding:5px 12px; border-radius:20px; color:white; cursor:pointer;">
                            <i class="fas fa-trash"></i> Delete User
                        </button>
                    </div>
                </div>
                <div class="user-details" style="margin-top: 10px; padding-left: 20px; font-size: 13px; opacity: 0.7;">
                    📅 Joined: ${new Date(user.createdAt).toLocaleDateString()} | 🛒 Orders: ${user.orders.length}
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
    
    // Add delete handlers
    document.querySelectorAll('.delete-user-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = parseInt(btn.dataset.userId);
            if (confirm("Delete this user permanently?")) {
                users = users.filter(u => u.id !== userId);
                saveUsers();
                
                // If deleted user is currently logged in, log them out
                if (currentUser && currentUser.id === userId) {
                    currentUser = null;
                    localStorage.removeItem("currentUser");
                    updateUserUI();
                    showToast("Your account has been deleted.");
                }
                
                renderAllUsersInAdmin();
                showToast("User deleted successfully");
            }
        });
    });
}

function renderAllCartsInAdmin() {
    const container = document.getElementById("allCartsContainer");
    if (!container) return;
    
    const cartCount = Object.keys(allCarts).length;
    const cartCountElem = document.getElementById("cartCount");
    if (cartCountElem) cartCountElem.innerText = cartCount;
    
    if (cartCount === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 30px;">📭 No active carts found</p>';
        return;
    }
    
    let html = '';
    for (let cartId in allCarts) {
        const cartData = allCarts[cartId];
        const items = cartData.items || {};
        let itemCount = 0;
        let cartTotal = 0;
        let itemsHtml = '';
        
        for (let ticketId in items) {
            const qty = items[ticketId];
            const ticket = ticketsData.find(t => t.id == ticketId);
            if (ticket) {
                itemCount += qty;
                cartTotal += ticket.price * qty;
                itemsHtml += `<div>🎟️ ${escapeHtml(ticket.type)} x${qty} = $${(ticket.price * qty).toFixed(2)}</div>`;
            }
        }
        
        const isCurrentCart = (cartId === currentCartId);
        html += `
            <div class="cart-admin-card" style="background: rgba(0,0,0,0.4); border-radius: 20px; padding: 15px; margin-bottom: 12px; border-left: 3px solid #ff66ff;">
                <div class="cart-admin-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-bottom: 10px;">
                    <div>
                        <strong><i class="fas fa-shopping-cart"></i> ${cartId.substring(0, 20)}...</strong>
                        ${isCurrentCart ? '<span style="background:#ff66ff; padding:2px 8px; border-radius:20px; font-size:11px; margin-left:10px;">YOUR CART</span>' : ''}
                    </div>
                    <div class="cart-total" style="color: #ffdd88; font-weight: bold;">💰 Total: $${cartTotal.toFixed(2)} (${itemCount} items)</div>
                </div>
                <div class="cart-items-list" style="font-size: 0.85rem; margin-top: 8px; padding-left: 15px;">
                    ${itemsHtml || '<em>Empty cart</em>'}
                </div>
                <div style="margin-top: 10px;">
                    <small style="opacity:0.6;">Created: ${new Date(cartData.createdAt).toLocaleString()}</small>
                    <button class="delete-cart-btn" data-cart-id="${cartId}" style="float: right; background:#ff4466; border:none; padding:5px 12px; border-radius:20px; color:white; cursor:pointer;">
                        <i class="fas fa-trash"></i> Delete Cart
                    </button>
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
    
    document.querySelectorAll('.delete-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cartId = btn.dataset.cartId;
            if (cartId === currentCartId) {
                if (confirm("Clear your cart?")) {
                    cart = {};
                    allCarts[currentCartId] = { id: currentCartId, createdAt: new Date().toISOString(), items: {} };
                    syncCartToAllCarts();
                    updateCartUIAndBadge();
                    renderAllCartsInAdmin();
                    showToast("Cart cleared");
                }
            } else {
                if (confirm(`Delete this cart?`)) {
                    delete allCarts[cartId];
                    saveToLocal();
                    renderAllCartsInAdmin();
                    showToast("Cart deleted");
                }
            }
        });
    });
}

function renderAdminUI() {
    if (!adminAuthenticated) return;
    
    // Subscribers
    const subTbody = document.getElementById("subscriberList");
    if(subTbody) {
        subTbody.innerHTML = subscribers.map((email, idx) => `
            <tr><td>${escapeHtml(email)}</td><td><button class="delete-btn" onclick="deleteSubscriber(${idx})">Delete</button></td></tr>
        `).join('');
    }
    
    const subCountElem = document.getElementById("subCount");
    if (subCountElem) subCountElem.innerText = subscribers.length;
    
    const soldCountElem = document.getElementById("soldCount");
    if (soldCountElem) soldCountElem.innerText = simulatedSales;
    
    const artistCountElem = document.getElementById("artistCount");
    if (artistCountElem) artistCountElem.innerText = artists.length;
    
    const artistAdminBody = document.getElementById("artistListAdmin");
    if(artistAdminBody) {
        artistAdminBody.innerHTML = artists.map(art => `
            <tr><td>${art.id}</td><td>${escapeHtml(art.name)}</td><td><img width="40" height="40" src="${art.image}" style="border-radius:30px; object-fit:cover;"></td><td><button class="delete-btn" onclick="deleteArtistById(${art.id})">Remove</button></td></tr>
        `).join('');
    }
    
    const ticketDiv = document.getElementById("ticketAdminControls");
    if(ticketDiv) {
        ticketDiv.innerHTML = ticketsData.map(t => `
            <div style="background:#231b48; padding:15px; margin-bottom:12px; border-radius:24px;">
                <div>
                    <strong>${escapeHtml(t.type)}</strong> $<span id="priceSpan_${t.id}">${t.price}</span>
                    <input type="number" id="priceInput_${t.id}" value="${t.price}" style="width:100px; margin-left:10px; border-radius:20px; padding:5px;">
                    <button onclick="updateTicketPrice(${t.id})" class="admin-submit">Update</button>
                    <button onclick="editTicketFeatures(${t.id})" style="background:#f97316; border:none; border-radius:40px; padding:5px 15px; color:white;">Edit Features</button>
                </div>
                <small>${t.features.join(" • ")}</small>
            </div>
        `).join('');
    }
    
    // Render users and carts
    renderAllUsersInAdmin();
    renderAllCartsInAdmin();
}

// ==================== ADMIN ACTIONS ====================
window.deleteSubscriber = function(idx) {
    subscribers.splice(idx, 1);
    saveToLocal();
    renderAdminUI();
    showToast("Subscriber removed");
};

window.deleteArtistById = function(id) {
    artists = artists.filter(a => a.id !== id);
    saveToLocal();
    renderLineup();
    renderAdminUI();
    showToast("Artist deleted");
};

window.updateTicketPrice = function(tid) {
    let inputElem = document.getElementById(`priceInput_${tid}`);
    if (!inputElem) return;
    let newPrice = parseInt(inputElem.value);
    let t = ticketsData.find(t => t.id === tid);
    if(t && !isNaN(newPrice) && newPrice > 0) {
        t.price = newPrice;
        saveToLocal();
        renderTickets();
        renderAdminUI();
        updateCartUIAndBadge();
        showToast(`💰 ${t.type} price updated to $${newPrice}`);
    }
};

window.editTicketFeatures = function(tid) {
    let t = ticketsData.find(t => t.id === tid);
    if(t) {
        let newFeat = prompt("Edit features (comma separated)", t.features.join(", "));
        if(newFeat && newFeat.trim()) {
            t.features = newFeat.split(",").map(s => s.trim());
            saveToLocal();
            renderTickets();
            renderAdminUI();
            showToast("✨ Features updated");
        }
    }
};

// ==================== COUNTDOWN ====================
function startCountdown() {
    let target = new Date("December 10, 2026 00:00:00").getTime();
    setInterval(() => {
        let now = Date.now();
        let diff = target - now;
        if(diff <= 0) return;
        const daysElem = document.getElementById("days");
        const hoursElem = document.getElementById("hours");
        const minsElem = document.getElementById("minutes");
        const secsElem = document.getElementById("seconds");
        if (daysElem) daysElem.innerHTML = Math.floor(diff / 86400000);
        if (hoursElem) hoursElem.innerHTML = Math.floor((diff % 86400000) / 3600000);
        if (minsElem) minsElem.innerHTML = Math.floor((diff % 3600000) / 60000);
        if (secsElem) secsElem.innerHTML = Math.floor((diff % 60000) / 1000);
    }, 1000);
}

function updateAttendees() {
    let base = 178000;
    let total = base + Math.floor(simulatedSales / 2.2);
    const attendeesElem = document.getElementById("totalAttendees");
    if (attendeesElem) {
        attendeesElem.innerHTML = total.toLocaleString() + "+";
    }
}

// ==================== EVENT LISTENERS ====================
document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM fully loaded");

    // Create authentication modals on every page before attaching events
    // This fixes Login/Register working only on index.html
    createUserLoginModalIfMissing();
    createUserRegisterModalIfMissing();
    
    // LOGOUT BUTTON - DIRECT EVENT
    const logoutBtn = document.getElementById("logoutLink");
    if (logoutBtn) {
        logoutBtn.onclick = function(e) {
            e.preventDefault();
            handleLogoutClick(e);
        };
    }
    
    // Login form
    const userLoginForm = document.getElementById("userLoginForm");
    if (userLoginForm) {
        userLoginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const usernameOrEmail = document.getElementById("loginUsernameOrEmail").value.trim();
            const password = document.getElementById("loginUserPassword").value;
            const result = loginUser(usernameOrEmail, password);
            if (result.success) {
                hideUserLoginModal();
                showToast(result.message);
                updateUserUI();
                document.getElementById("loginUsernameOrEmail").value = "";
                document.getElementById("loginUserPassword").value = "";
                setTimeout(() => window.location.reload(), 300);
            } else {
                document.getElementById("userLoginErrorMsg").innerText = result.message;
            }
        });
    }
    
    // Register form - FIXED with admin panel refresh
    const userRegisterForm = document.getElementById("userRegisterForm");
    if (userRegisterForm) {
        userRegisterForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const username = document.getElementById("regUsername").value.trim();
            const email = document.getElementById("regEmail").value.trim();
            const password = document.getElementById("regPassword").value;
            const confirmPassword = document.getElementById("regConfirmPassword").value;
            
            if (password !== confirmPassword) {
                document.getElementById("userRegisterErrorMsg").innerText = "Passwords do not match!";
                return;
            }
            
            const result = registerUser(username, email, password);
            if (result.success) {
                hideUserRegisterModal();
                showToast(result.message);
                showUserLoginModal();
                
                // Clear form
                document.getElementById("regUsername").value = "";
                document.getElementById("regEmail").value = "";
                document.getElementById("regPassword").value = "";
                document.getElementById("regConfirmPassword").value = "";
                
                // Refresh admin panel if open
                if (adminAuthenticated) {
                    setTimeout(() => {
                        renderAllUsersInAdmin();
                    }, 500);
                }
            } else {
                document.getElementById("userRegisterErrorMsg").innerText = result.message;
            }
        });
    }
    
    // Modal triggers
    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const switchToRegister = document.getElementById("switchToRegister");
    const switchToLogin = document.getElementById("switchToLogin");
    const closeUserLoginModal = document.getElementById("closeUserLoginModal");
    const closeUserRegisterModal = document.getElementById("closeUserRegisterModal");
    const openAdminBtn = document.getElementById("openAdminBtn");
    const closeAdminBtn = document.getElementById("closeAdminBtn");
    const adminLogoutBtn = document.getElementById("adminLogoutBtn");
    const nexusLoginBtn = document.getElementById("nexusLoginBtn");
    const closeNexusBtn = document.getElementById("closeNexusBtn");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const addArtistBtn = document.getElementById("addArtistBtn");
    const subscribeForm = document.getElementById("subscribeForm");
    const subscribeForm2 = document.getElementById("subscribeForm2");
    const clearAllCartsBtn = document.getElementById("clearAllCartsBtn");
    const refreshCartsBtn = document.getElementById("refreshCartsBtn");
    
    if (loginLink) loginLink.onclick = (e) => { e.preventDefault(); showUserLoginModal(); };
    if (registerLink) registerLink.onclick = (e) => { e.preventDefault(); showUserRegisterModal(); };
    if (switchToRegister) switchToRegister.onclick = (e) => { e.preventDefault(); hideUserLoginModal(); showUserRegisterModal(); };
    if (switchToLogin) switchToLogin.onclick = (e) => { e.preventDefault(); hideUserRegisterModal(); showUserLoginModal(); };
    if (closeUserLoginModal) closeUserLoginModal.onclick = (e) => { e.preventDefault(); hideUserLoginModal(); };
    if (closeUserRegisterModal) closeUserRegisterModal.onclick = (e) => { e.preventDefault(); hideUserRegisterModal(); };
    
    if (openAdminBtn) openAdminBtn.onclick = (e) => {
        e.preventDefault();
        if (adminAuthenticated) {
            renderAdminUI();
            document.getElementById("adminPanel").style.display = "block";
            document.body.style.overflow = "hidden";
        } else {
            showNexusModal();
        }
    };
    if (closeAdminBtn) closeAdminBtn.onclick = () => {
        document.getElementById("adminPanel").style.display = "none";
        document.body.style.overflow = "auto";
    };
    if (adminLogoutBtn) adminLogoutBtn.onclick = () => logoutAdmin();
    if (nexusLoginBtn) nexusLoginBtn.onclick = () => {
        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value;
        loginAdmin(username, password);
    };
    if (closeNexusBtn) closeNexusBtn.onclick = (e) => { e.preventDefault(); hideNexusModal(); };
    
    if (clearCartBtn) clearCartBtn.onclick = () => {
        if (confirm("Empty your cart?")) {
            cart = {};
            syncCartToAllCarts();
            updateCartUIAndBadge();
            showToast("Cart emptied");
        }
    };
    
    if (checkoutBtn) checkoutBtn.onclick = () => {
        if (Object.keys(cart).length === 0) {
            alert("Your cart is empty!");
        } else if (!currentUser) {
            alert("Please login to complete your purchase!");
            showUserLoginModal();
        } else {
            let total = getCartTotal();
            alert(`🎉 CHECKOUT\nTotal: $${total.toFixed(2)}\nThank you ${currentUser.username}!`);
            cart = {};
            syncCartToAllCarts();
            updateCartUIAndBadge();
        }
    };
    
    if (addArtistBtn) addArtistBtn.onclick = () => {
        let name = document.getElementById("newArtistName").value.trim();
        let img = document.getElementById("newArtistImg").value.trim();
        if (name && img) {
            artists.push({ id: Date.now(), name: name, image: img });
            saveToLocal();
            renderLineup();
            renderAdminUI();
            showToast(`🎤 ${name} added`);
            document.getElementById("newArtistName").value = "";
            document.getElementById("newArtistImg").value = "";
        } else {
            alert("Enter both name and image URL");
        }
    };
    
    if (subscribeForm) subscribeForm.onsubmit = (e) => {
        e.preventDefault();
        let email = document.getElementById("subEmail").value.trim();
        if (email && !subscribers.includes(email)) {
            subscribers.push(email);
            saveToLocal();
            if (adminAuthenticated) renderAdminUI();
            showToast("✨ Subscribed!");
            document.getElementById("subEmail").value = "";
        } else if (subscribers.includes(email)) {
            alert("Already subscribed!");
        }
    };
    
    if (subscribeForm2) subscribeForm2.onsubmit = (e) => {
        e.preventDefault();
        let email = document.getElementById("subEmail2").value.trim();
        if (email && !subscribers.includes(email)) {
            subscribers.push(email);
            saveToLocal();
            if (adminAuthenticated) renderAdminUI();
            showToast("✨ Subscribed!");
            document.getElementById("subEmail2").value = "";
        }
    };
    
    if (clearAllCartsBtn) clearAllCartsBtn.onclick = () => {
        if (confirm("Delete ALL carts?")) {
            allCarts = {};
            cart = {};
            allCarts[currentCartId] = { id: currentCartId, createdAt: new Date().toISOString(), items: {} };
            syncCartToAllCarts();
            updateCartUIAndBadge();
            if (adminAuthenticated) renderAllCartsInAdmin();
            showToast("All carts cleared");
        }
    };
    
    if (refreshCartsBtn) refreshCartsBtn.onclick = () => {
        loadFromLocal();
        if (adminAuthenticated) renderAllCartsInAdmin();
        showToast("Carts refreshed");
    };
    
    // Initial renders
    renderTickets();
    renderLineup();
    updateCartUIAndBadge();
    updateUserUI();
    startCountdown();
    updateAttendees();
    
    setInterval(() => {
        updateAttendees();
        saveToLocal();
    }, 3000);
    
    if (localStorage.getItem("admin_auth") === "true") {
        adminAuthenticated = true;
    }
    
    console.log("Initialization complete. Users in system:", users.length);
});

// FIXED: Render all users in admin panel
function renderAllUsersInAdmin() {
    const container = document.getElementById("allUsersContainer");
    if (!container) {
        console.log("allUsersContainer not found in DOM");
        return;
    }
    
    // Reload users from localStorage to ensure fresh data
    loadUsers();
    
    // Update user count displays
    const userCountElem = document.getElementById("userCount");
    const userTotalDisplay = document.getElementById("userTotalDisplay");
    
    if (userCountElem) userCountElem.innerText = users.length;
    if (userTotalDisplay) userTotalDisplay.innerText = users.length;
    
    console.log("Rendering users in admin. Total users:", users.length);
    
    if (users.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 30px;">👤 No registered users yet. Users will appear here when they register.</p>';
        return;
    }
    
    let html = '';
    for (let user of users) {
        // Check if this user is the currently logged in user
        const isCurrentUser = (currentUser && currentUser.id === user.id);
        
        html += `
            <div class="user-card" style="background: rgba(0,0,0,0.4); border-radius: 20px; padding: 15px; margin-bottom: 12px; border-left: 3px solid ${isCurrentUser ? '#ff66ff' : '#0dbb7a'};">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;">
                    <div>
                        <strong><i class="fas fa-user-circle"></i> ${escapeHtml(user.username)}</strong>
                        <span style="margin-left: 15px; font-size: 12px; opacity: 0.8;">📧 ${escapeHtml(user.email)}</span>
                        ${isCurrentUser ? '<span style="background:#ff66ff; padding:2px 8px; border-radius:20px; font-size:11px; margin-left:10px;">YOU</span>' : ''}
                    </div>
                    <div>
                        <button class="delete-user-btn" data-user-id="${user.id}" style="background:#ff4466; border:none; padding:5px 12px; border-radius:20px; color:white; cursor:pointer;">
                            <i class="fas fa-trash"></i> Delete User
                        </button>
                    </div>
                </div>
                <div style="margin-top: 10px; padding-left: 20px; font-size: 13px; opacity: 0.7;">
                    📅 Joined: ${new Date(user.createdAt).toLocaleDateString()} | 🛒 Orders: ${user.orders.length}
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
    
    // Add delete handlers
    document.querySelectorAll('.delete-user-btn').forEach(btn => {
        btn.removeEventListener('click', handleUserDelete);
        btn.addEventListener('click', handleUserDelete);
    });
}

function handleUserDelete(e) {
    const userId = parseInt(e.currentTarget.dataset.userId);
    if (confirm("⚠️ Delete this user permanently? This action cannot be undone!")) {
        users = users.filter(u => u.id !== userId);
        saveUsers();
        
        // If deleted user is currently logged in, log them out
        if (currentUser && currentUser.id === userId) {
            currentUser = null;
            localStorage.removeItem("currentUser");
            updateUserUI();
            showToast("Your account has been deleted and you have been logged out.");
            setTimeout(() => window.location.reload(), 500);
        }
        
        renderAllUsersInAdmin();
        showToast("✅ User deleted successfully");
    }
}

// FIXED: Render all carts in admin panel
function renderAllCartsInAdmin() {
    const container = document.getElementById("allCartsContainer");
    if (!container) return;
    
    const cartCount = Object.keys(allCarts).length;
    const cartCountElem = document.getElementById("cartCount");
    if (cartCountElem) cartCountElem.innerText = cartCount;
    
    if (cartCount === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 30px;">📭 No active carts found. Carts appear when users add items.</p>';
        return;
    }
    
    let html = '';
    for (let cartId in allCarts) {
        const cartData = allCarts[cartId];
        const items = cartData.items || {};
        let itemCount = 0;
        let cartTotal = 0;
        let itemsHtml = '';
        
        for (let ticketId in items) {
            const qty = items[ticketId];
            const ticket = ticketsData.find(t => t.id == ticketId);
            if (ticket) {
                itemCount += qty;
                cartTotal += ticket.price * qty;
                itemsHtml += `<div>🎟️ ${escapeHtml(ticket.type)} x${qty} = $${(ticket.price * qty).toFixed(2)}</div>`;
            }
        }
        
        const isCurrentCart = (cartId === currentCartId);
        html += `
            <div class="cart-card" style="background: rgba(0,0,0,0.4); border-radius: 20px; padding: 15px; margin-bottom: 12px; border-left: 3px solid #ff66ff;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-bottom: 10px;">
                    <div>
                        <strong><i class="fas fa-shopping-cart"></i> Cart ID: ${cartId.substring(0, 25)}...</strong>
                        ${isCurrentCart ? '<span style="background:#ff66ff; padding:2px 8px; border-radius:20px; font-size:11px; margin-left:10px;">YOUR CURRENT CART</span>' : ''}
                    </div>
                    <div style="color: #ffdd88; font-weight: bold;">💰 Total: $${cartTotal.toFixed(2)} (${itemCount} items)</div>
                </div>
                <div class="cart-items-list" style="font-size: 0.85rem; margin-top: 8px; padding-left: 15px;">
                    ${itemsHtml || '<em>Empty cart - no items</em>'}
                </div>
                <div style="margin-top: 10px;">
                    <small style="opacity:0.6;">Created: ${new Date(cartData.createdAt).toLocaleString()}</small>
                    <button class="delete-cart-btn" data-cart-id="${cartId}" style="float: right; background:#ff4466; border:none; padding:5px 12px; border-radius:20px; color:white; cursor:pointer;">
                        <i class="fas fa-trash"></i> Delete Cart
                    </button>
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
    
    document.querySelectorAll('.delete-cart-btn').forEach(btn => {
        btn.removeEventListener('click', handleCartDelete);
        btn.addEventListener('click', handleCartDelete);
    });
}

function handleCartDelete(e) {
    const cartId = e.currentTarget.dataset.cartId;
    if (cartId === currentCartId) {
        if (confirm("⚠️ This is YOUR current cart! Clearing it will remove all items from your shopping cart. Continue?")) {
            cart = {};
            allCarts[currentCartId] = { id: currentCartId, createdAt: new Date().toISOString(), items: {} };
            syncCartToAllCarts();
            updateCartUIAndBadge();
            renderAllCartsInAdmin();
            showToast("Your cart has been cleared");
        }
    } else {
        if (confirm(`Delete this cart? This action cannot be undone.`)) {
            delete allCarts[cartId];
            saveToLocal();
            renderAllCartsInAdmin();
            showToast("Cart deleted successfully");
        }
    }
}