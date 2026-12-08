// Amzonix / Amazon Clone - Interactive Features & State Management

(function () {
    const CART_KEY = 'amzonix_cart';
    const USER_KEY = 'amzonix_user';
    const LOC_KEY = 'amzonix_location';
    const LANG_KEY = 'amzonix_lang';

    // --- Storage Helpers ---
    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartBadge();
    }

    function getUser() {
        try {
            return JSON.parse(localStorage.getItem(USER_KEY));
        } catch {
            return null;
        }
    }

    function getLocation() {
        return localStorage.getItem(LOC_KEY) || 'India';
    }

    function getLang() {
        return localStorage.getItem(LANG_KEY) || 'EN';
    }

    // --- Toast Notification ---
    function showToast(message) {
        let toast = document.getElementById('amzonix-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'amzonix-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    // --- Cart Badge ---
    function updateCartBadge() {
        const cart = getCart();
        const totalQty = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
        const cartContainers = document.querySelectorAll('.nav-cart');
        cartContainers.forEach((container) => {
            const target = container.querySelector('a') || container;
            let badge = target.querySelector('.cart-badge');
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'cart-badge';
                target.appendChild(badge);
            }
            badge.textContent = totalQty;
        });
    }

    // --- Add to Cart ---
    function addToCart(product) {
        const cart = getCart();
        const existing = cart.find((item) => item.title === product.title);
        if (existing) {
            existing.qty = (existing.qty || 1) + 1;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        saveCart(cart);
        showToast(`Added "${product.title}" to Cart`);
    }

    // --- Enhance Product Cards Automatically ---
    function initProductCards() {
        const selectors = '.box, .product-card, .deal-card, .seller-card, .card';
        const cards = document.querySelectorAll(selectors);

        cards.forEach((card) => {
            if (card.dataset.enhanced) return;
            card.dataset.enhanced = 'true';

            const titleEl = card.querySelector('h2, h3, h4, .product-title, .card-title');
            const imgEl = card.querySelector('img');
            const priceEl = card.querySelector('.price, .product-price, p');

            const title = titleEl ? titleEl.textContent.trim() : 'Amzonix Product';
            const image = imgEl ? imgEl.getAttribute('src') : './images/logo-removebg-preview.png';

            let price = 499;
            if (priceEl) {
                const match = priceEl.textContent.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
                if (match) price = parseFloat(match[1]);
            }

            // If there's no Add to Cart button yet, add one
            const existingBtn = card.querySelector('.add-to-cart-btn, button');
            if (existingBtn) {
                existingBtn.addEventListener('click', (e) => {
                    if (existingBtn.type === 'submit') return;
                    e.preventDefault();
                    addToCart({ title, price, image });
                });
            } else {
                const btn = document.createElement('button');
                btn.className = 'add-to-cart-btn';
                btn.innerHTML = '<i class="fa-solid fa-cart-plus"></i> Add to Cart';
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addToCart({ title, price, image });
                });
                card.appendChild(btn);
            }
        });
    }

    // --- Search Functionality ---
    function initSearch() {
        const searchInput = document.querySelector('.search-input');
        const searchBtn = document.querySelector('.search-icon');
        const searchSelect = document.querySelector('.search-select');

        if (searchSelect && searchSelect.options.length <= 1) {
            const categories = [
                { label: 'All', value: 'all' },
                { label: 'Electronics', value: 'electronics.html' },
                { label: 'Fashion', value: 'fashion.html' },
                { label: 'Home & Kitchen', value: 'home.html' },
                { label: 'Beauty', value: 'beauty.html' },
                { label: 'Pet Care', value: 'pet.html' },
                { label: 'Deals', value: 'deals.html' }
            ];
            searchSelect.innerHTML = '';
            categories.forEach((c) => {
                const opt = document.createElement('option');
                opt.value = c.value;
                opt.textContent = c.label;
                searchSelect.appendChild(opt);
            });
            searchSelect.addEventListener('change', () => {
                if (searchSelect.value !== 'all') {
                    window.location.href = './' + searchSelect.value;
                }
            });
        }

        function performSearch() {
            if (!searchInput) return;
            const query = searchInput.value.trim().toLowerCase();
            const cards = document.querySelectorAll('.box, .product-card, .deal-card, .seller-card, .card');

            if (cards.length > 0) {
                let matchCount = 0;
                cards.forEach((card) => {
                    const text = card.textContent.toLowerCase();
                    if (!query || text.includes(query)) {
                        card.style.display = '';
                        matchCount++;
                    } else {
                        card.style.display = 'none';
                    }
                });
                if (query) {
                    showToast(`Found ${matchCount} result(s) for "${searchInput.value.trim()}"`);
                }
            } else if (query) {
                window.location.href = `./products.html?q=${encodeURIComponent(query)}`;
            }
        }

        if (searchBtn) searchBtn.addEventListener('click', performSearch);
        if (searchInput) {
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') performSearch();
            });
            // Apply ?q= query param if present
            const params = new URLSearchParams(window.location.search);
            const q = params.get('q');
            if (q) {
                searchInput.value = q;
                performSearch();
            }
        }
    }

    // --- Sidebar Drawer ("All" Menu) ---
    function initSidebar() {
        const panelAll = document.querySelector('.panel-all');
        if (!panelAll) return;

        let drawer = document.getElementById('amzonix-drawer');
        let overlay = document.getElementById('amzonix-overlay');

        if (!drawer) {
            overlay = document.createElement('div');
            overlay.id = 'amzonix-overlay';
            document.body.appendChild(overlay);

            drawer = document.createElement('aside');
            drawer.id = 'amzonix-drawer';
            const user = getUser();
            drawer.innerHTML = `
                <div class="drawer-header">
                    <i class="fa-solid fa-circle-user"></i>
                    <span>Hello, ${user ? user.name : 'Sign in'}</span>
                    <button class="drawer-close" aria-label="Close menu">&times;</button>
                </div>
                <div class="drawer-body">
                    <h4>Shop By Category</h4>
                    <a href="./deals.html">Today's Deals</a>
                    <a href="./sellers.html">Best Sellers</a>
                    <a href="./products.html">All Products</a>
                    <a href="./electronics.html">Electronics</a>
                    <a href="./fashion.html">Fashion</a>
                    <a href="./home.html">Home & Kitchens</a>
                    <a href="./beauty.html">Beauty</a>
                    <a href="./pet.html">Pet Care</a>
                    <a href="./health.html">Health & Personal Care</a>
                    <hr>
                    <h4>Your Account</h4>
                    <a href="./cart.html">Your Cart</a>
                    <a href="./address.html">Your Addresses</a>
                    <a href="./login.html">${user ? 'Switch Account' : 'Sign In'}</a>
                </div>
            `;
            document.body.appendChild(drawer);

            const close = () => {
                drawer.classList.remove('open');
                overlay.classList.remove('open');
            };
            drawer.querySelector('.drawer-close').addEventListener('click', close);
            overlay.addEventListener('click', close);
        }

        panelAll.addEventListener('click', () => {
            drawer.classList.add('open');
            overlay.classList.add('open');
        });
    }

    // --- Location Modal ---
    function initLocation() {
        const navAddr = document.querySelector('.nav-address');
        const addSecond = document.querySelector('.add-second');
        if (addSecond) addSecond.textContent = getLocation();

        if (!navAddr) return;
        navAddr.addEventListener('click', () => {
            const newLoc = prompt('Enter your delivery city or pincode:', getLocation());
            if (newLoc && newLoc.trim()) {
                localStorage.setItem(LOC_KEY, newLoc.trim());
                if (addSecond) addSecond.textContent = newLoc.trim();
                showToast(`Delivery location updated to ${newLoc.trim()}`);
            }
        });
    }

    // --- Language Switcher ---
    function initLanguage() {
        const navLang = document.querySelector('.nav-language');
        if (!navLang) return;
        const span = navLang.querySelector('span');
        if (span) span.textContent = getLang();

        const langs = ['EN', 'TA', 'HI'];
        navLang.addEventListener('click', () => {
            const current = getLang();
            const next = langs[(langs.indexOf(current) + 1) % langs.length];
            localStorage.setItem(LANG_KEY, next);
            if (span) span.textContent = next;
            showToast(`Language switched to ${next}`);
        });
    }

    // --- Auth State ---
    function initAuth() {
        const user = getUser();
        const signInEl = document.querySelector('.nav-signin span');
        if (user && signInEl) {
            signInEl.textContent = `Hello, ${user.name}`;
        }

        // Handle login/register forms if present
        const form = document.querySelector('form');
        const path = window.location.pathname.toLowerCase();
        if (form && (path.includes('login.html') || path.includes('register.html'))) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const nameInput = form.querySelector('input[type="text"], input[name*="name"]');
                const emailInput = form.querySelector('input[type="email"]');
                const name = (nameInput && nameInput.value.trim()) ||
                             (emailInput && emailInput.value.split('@')[0]) ||
                             'Customer';
                localStorage.setItem(USER_KEY, JSON.stringify({ name }));
                showToast(`Welcome, ${name}!`);
                setTimeout(() => {
                    window.location.href = './index.html';
                }, 800);
            });
        }
    }

    // --- Cart Page Renderer ---
    function initCartPage() {
        if (!window.location.pathname.toLowerCase().includes('cart.html')) return;

        let container = document.getElementById('cart-items-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'cart-items-container';
            const main = document.querySelector('main') || document.body;
            main.appendChild(container);
        }

        function renderCart() {
            const cart = getCart();
            if (cart.length === 0) {
                container.innerHTML = `
                    <div class="empty-cart">
                        <i class="fa-solid fa-cart-shopping"></i>
                        <h2>Your Amzonix Cart is empty</h2>
                        <p>Looks like you haven't added anything yet.</p>
                        <a href="./index.html" class="btn-primary">Continue Shopping</a>
                    </div>
                `;
                return;
            }

            const total = cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);
            container.innerHTML = `
                <div class="cart-layout">
                    <div class="cart-list">
                        <h2>Shopping Cart (${cart.reduce((s, i) => s + (i.qty || 1), 0)} items)</h2>
                        ${cart.map((item, idx) => `
                            <div class="cart-item">
                                <img src="${item.image}" alt="${item.title}">
                                <div class="cart-item-info">
                                    <h3>${item.title}</h3>
                                    <p class="cart-price">₹${item.price.toLocaleString('en-IN')}</p>
                                    <div class="qty-controls">
                                        <button class="qty-dec" data-idx="${idx}">-</button>
                                        <span>${item.qty || 1}</span>
                                        <button class="qty-inc" data-idx="${idx}">+</button>
                                        <button class="remove-btn" data-idx="${idx}">Remove</button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="cart-summary">
                        <h3>Order Summary</h3>
                        <p>Subtotal: <strong>₹${total.toLocaleString('en-IN')}</strong></p>
                        <p class="free-delivery"><i class="fa-solid fa-circle-check"></i> Eligible for FREE Delivery</p>
                        <a href="./checkout.html" class="btn-primary checkout-link">Proceed to Checkout</a>
                    </div>
                </div>
            `;

            container.querySelectorAll('.qty-inc').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const c = getCart();
                    c[btn.dataset.idx].qty = (c[btn.dataset.idx].qty || 1) + 1;
                    saveCart(c);
                    renderCart();
                });
            });

            container.querySelectorAll('.qty-dec').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const c = getCart();
                    const idx = btn.dataset.idx;
                    if ((c[idx].qty || 1) > 1) {
                        c[idx].qty -= 1;
                    } else {
                        c.splice(idx, 1);
                    }
                    saveCart(c);
                    renderCart();
                });
            });

            container.querySelectorAll('.remove-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const c = getCart();
                    c.splice(btn.dataset.idx, 1);
                    saveCart(c);
                    renderCart();
                });
            });
        }

        renderCart();
    }

    // --- Back to Top & Logo Home Link ---
    function initBackToTop() {
        const backTop = document.querySelector('.foot-panel1');
        if (backTop) {
            backTop.style.cursor = 'pointer';
            backTop.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        const navLogo = document.querySelector('.nav-logo');
        if (navLogo) {
            navLogo.style.cursor = 'pointer';
            navLogo.addEventListener('click', () => {
                window.location.href = './index.html';
            });
        }
    }

    // --- Initialize Everything ---
    document.addEventListener('DOMContentLoaded', () => {
        updateCartBadge();
        initProductCards();
        initSearch();
        initSidebar();
        initLocation();
        initLanguage();
        initAuth();
        initCartPage();
        initBackToTop();
    });
})();
