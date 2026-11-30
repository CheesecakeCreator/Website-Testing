// app.js - everything the site does: header/footer, search, cart, checkout.
// Each page's <body> has data-page="..." and we run the matching function at the bottom.

const CART_KEY = 'fv_cart';      // { productId: quantity }
const PLAN_KEY = 'fv_plan';      // plan id or null
const ORDERS_KEY = 'fv_orders';  // list of order attempts (our "orders table")

// ---------- small helpers ----------
function load(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
    } catch (e) {
        return fallback;
    }
}
function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
}
function money(n) { return '$' + n.toFixed(2); }
function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}
function $(id) { return document.getElementById(id); }
function findProduct(id) { return PRODUCTS.find(function (p) { return p.id === Number(id); }); }
function findPlan(id) { return PLANS.find(function (p) { return p.id === Number(id); }); }

// ---------- cart ----------
function getCart() { return load(CART_KEY, {}); }
function cartCount() {
    let n = 0;
    const cart = getCart();
    for (const id in cart) n += cart[id];
    if (load(PLAN_KEY, null)) n += 1;
    return n;
}
function addToCart(id, qty) {
    const p = findProduct(id);
    if (!p) return;
    const cart = getCart();
    cart[id] = Math.min((cart[id] || 0) + (qty || 1), p.stock); // can't go over stock
    save(CART_KEY, cart);
}
function cartTotals() {
    const cart = getCart();
    const items = [];
    let subtotal = 0;
    for (const id in cart) {
        const p = findProduct(id);
        if (p) {
            items.push({ product: p, qty: cart[id], line: p.price * cart[id] });
            subtotal += p.price * cart[id];
        }
    }
    const plan = findPlan(load(PLAN_KEY, 0)) || null;
    const planPrice = plan ? plan.price : 0;
    const shipping = (items.length > 0 && subtotal < 50) ? 5.99 : 0;   // $5.99 under $50
    const tax = Math.round((subtotal + planPrice) * 0.06625 * 100) / 100; // NJ sales tax
    return { items: items, plan: plan, subtotal: subtotal, shipping: shipping, tax: tax,
             total: subtotal + planPrice + shipping + tax };
}

// ---------- header and footer (same on every page) ----------
function renderHeader() {
    const q = new URLSearchParams(location.search).get('q') || '';
    $('site-header').innerHTML =
        '<div class="header-row wide">' +
            '<a class="site-title" href="index.html">Fragrant</a>' +
            '<nav><a href="index.html">Home</a><a href="shop.html">Shop</a><a href="subscribe.html">Subscribe</a>' +
            '<a href="cart.html">Cart (<span id="cart-count">' + cartCount() + '</span>)</a></nav>' +
            '<form class="search" action="shop.html" method="get" role="search">' +
                '<label class="visually-hidden" for="q">Search</label>' +
                '<input id="q" type="search" name="q" placeholder="Search for perfumes" value="' + esc(q) + '">' +
                '<button type="submit">Search</button>' +
            '</form>' +
        '</div>';
}
function renderFooter() {
    $('site-footer').innerHTML =
        '<div class="footer-cols wide">' +
            '<div><h3>Shipping</h3><p>Flat $5.99 under $50</p><p>Free over $50</p></div>' +
            '<div><h3>About</h3><p>Fragrant Vagrants</p><p>Student project, E-Commerce Technology</p></div>' +
            '<div><h3>Note</h3><p>Products are made up.</p><p>No cards are ever charged.</p></div>' +
        '</div>';
}
function updateCartCount() {
    const el = $('cart-count');
    if (el) el.textContent = cartCount();
}

// ---------- product card (CSS bottle instead of an image file) ----------
function bottle(p, big) {
    return '<div class="bottle' + (big ? ' big' : '') + '" style="--bottle:' + esc(p.color) + '"><span class="cap"></span><span class="body"></span></div>';
}
function productCard(p) {
    return '<div class="product">' +
        '<a href="product.html?id=' + p.id + '">' + bottle(p) + '</a>' +
        '<p class="brand">' + esc(p.brand) + '</p>' +
        '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
        '<p class="meta">' + esc(p.category) + '</p>' +
        '<p class="price">' + money(p.price) + '</p>' +
        (p.stock > 0
            ? '<button type="button" data-add="' + p.id + '">Add to cart</button>'
            : '<p class="sold-out">Sold out</p>') +
        '</div>';
}

// one click handler for every "Add to cart" button on the page
document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    addToCart(btn.getAttribute('data-add'), 1);
    updateCartCount();
    const old = btn.textContent;
    btn.textContent = 'Added!';
    setTimeout(function () { btn.textContent = old; }, 900);
});

// ---------- pages ----------
function pageHome() {
    $('featured').innerHTML = PRODUCTS.filter(function (p) { return p.stock > 0; })
        .sort(function (a, b) { return b.price - a.price; })
        .slice(0, 6).map(productCard).join('');
    $('plans').innerHTML = PLANS.map(function (pl) {
        return '<div class="product plan"><h3>' + esc(pl.name) + '</h3><p class="price">' + money(pl.price) +
               ' / month</p><p>' + esc(pl.description) + '</p></div>';
    }).join('');
}

function pageShop() {
    const params = new URLSearchParams(location.search);
    const q = (params.get('q') || '').trim().toLowerCase();
    const cat = params.get('category') || '';
    const sort = params.get('sort') || 'name';

    // fill in the filter form
    const cats = Array.from(new Set(PRODUCTS.map(function (p) { return p.category; }))).sort();
    $('f-q').value = params.get('q') || '';
    $('f-category').innerHTML = '<option value="">All categories</option>' + cats.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === cat ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
    $('f-sort').value = sort;

    // search looks at name, brand, category, notes and description
    let results = PRODUCTS.filter(function (p) {
        const text = (p.name + ' ' + p.brand + ' ' + p.category + ' ' + p.notes + ' ' + p.description).toLowerCase();
        return (q === '' || text.indexOf(q) !== -1) && (cat === '' || p.category === cat);
    });
    if (sort === 'low') results.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'high') results.sort(function (a, b) { return b.price - a.price; });
    else results.sort(function (a, b) { return a.name.localeCompare(b.name); });

    $('count').textContent = results.length + ' product' + (results.length === 1 ? '' : 's') + ' found' +
        (q ? ' for "' + params.get('q').trim() + '"' : '') + '.';
    $('results').innerHTML = results.length
        ? results.map(productCard).join('')
        : '<p>Nothing matched. Try a word like "cedar", "rose" or "candle", or <a href="shop.html">see everything</a>.</p>';
}

function pageProduct() {
    const p = findProduct(new URLSearchParams(location.search).get('id'));
    if (!p) {
        $('detail').innerHTML = '<h1>Product not found</h1><p><a href="shop.html">Back to the shop</a></p>';
        return;
    }
    document.title = p.name + ' | Fragrant';
    $('detail').innerHTML =
        '<p><a href="shop.html">&larr; Back to shop</a></p>' +
        '<div class="detail-grid">' + bottle(p, true) + '<div>' +
            '<p class="brand">' + esc(p.brand) + '</p><h1>' + esc(p.name) + '</h1>' +
            '<p class="meta">' + esc(p.category) + '</p>' +
            '<p class="price big-price">' + money(p.price) + '</p>' +
            '<p>' + esc(p.description) + '</p><p><strong>Notes:</strong> ' + esc(p.notes) + '</p>' +
            (p.stock > 0
                ? '<p class="stock">' + (p.stock <= 10 ? 'Only ' + p.stock + ' left' : 'In stock') + '</p>' +
                  '<label>Quantity <input id="qty" type="number" value="1" min="1" max="' + p.stock + '"></label> ' +
                  '<button type="button" id="add-btn">Add to cart</button>'
                : '<p class="sold-out">Sold out</p>') +
        '</div></div>';
    const btn = $('add-btn');
    if (btn) {
        btn.addEventListener('click', function () {
            const qty = Math.max(1, parseInt($('qty').value, 10) || 1);
            addToCart(p.id, qty);
            updateCartCount();
            btn.textContent = 'Added!';
            setTimeout(function () { btn.textContent = 'Add to cart'; }, 900);
        });
    }
    const related = PRODUCTS.filter(function (r) { return r.category === p.category && r.id !== p.id; }).slice(0, 3);
    if (related.length) {
        $('related').innerHTML = '<h2>More ' + esc(p.category.toLowerCase()) + ' products</h2><div class="grid">' +
            related.map(productCard).join('') + '</div>';
    }
}

function pageSubscribe() {
    function draw() {
        const chosen = load(PLAN_KEY, 0);
        $('plan-list').innerHTML = PLANS.map(function (pl) {
            return '<div class="product plan"><h2>' + esc(pl.name) + '</h2>' +
                '<p class="price big-price">' + money(pl.price) + ' <small>/ month</small></p>' +
                '<p>' + esc(pl.description) + '</p>' +
                '<button type="button" data-plan="' + pl.id + '">' +
                (chosen === pl.id ? 'Selected' : 'Choose ' + esc(pl.name)) + '</button></div>';
        }).join('');
    }
    $('plan-list').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-plan]');
        if (!btn) return;
        save(PLAN_KEY, Number(btn.getAttribute('data-plan')));
        updateCartCount();
        draw();
    });
    draw();
}

function pageCart() {
    function draw() {
        const c = cartTotals();
        if (c.items.length === 0 && !c.plan) {
            $('cart').innerHTML = '<p>Your cart is empty. <a href="shop.html">Browse the shop</a> or <a href="subscribe.html">pick a subscription</a>.</p>';
            updateCartCount();
            return;
        }
        let html = '';
        if (c.items.length) {
            html += '<table class="table"><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr>';
            c.items.forEach(function (it) {
                html += '<tr><td><a href="product.html?id=' + it.product.id + '">' + esc(it.product.name) + '</a><br><small>' + esc(it.product.brand) + '</small></td>' +
                    '<td>' + money(it.product.price) + '</td>' +
                    '<td><input type="number" min="1" max="' + it.product.stock + '" value="' + it.qty + '" data-qty="' + it.product.id + '"></td>' +
                    '<td>' + money(it.line) + '</td>' +
                    '<td><button type="button" class="link" data-remove="' + it.product.id + '">Remove</button></td></tr>';
            });
            html += '</table>';
        }
        if (c.plan) {
            html += '<div class="product plan-line"><span><strong>' + esc(c.plan.name) + '</strong> - ' + money(c.plan.price) +
                    ' per month</span><button type="button" class="link" id="remove-plan">Remove plan</button></div>';
        }
        html += '<table class="table totals">' +
            '<tr><td>Products</td><td>' + money(c.subtotal) + '</td></tr>' +
            (c.plan ? '<tr><td>Subscription (first month)</td><td>' + money(c.plan.price) + '</td></tr>' : '') +
            '<tr><td>Shipping' + (c.items.length && c.shipping === 0 ? ' (free over $50)' : '') + '</td><td>' + money(c.shipping) + '</td></tr>' +
            '<tr><td>Tax (6.625%)</td><td>' + money(c.tax) + '</td></tr>' +
            '<tr class="grand"><td>Total</td><td>' + money(c.total) + '</td></tr></table>' +
            '<a class="button" href="checkout.html">Go to checkout</a>';
        $('cart').innerHTML = html;
        updateCartCount();
    }
    $('cart').addEventListener('change', function (e) {
        const input = e.target.closest('[data-qty]');
        if (!input) return;
        const p = findProduct(input.getAttribute('data-qty'));
        const cart = getCart();
        cart[p.id] = Math.min(Math.max(1, parseInt(input.value, 10) || 1), p.stock);
        save(CART_KEY, cart);
        draw();
    });
    $('cart').addEventListener('click', function (e) {
        const rm = e.target.closest('[data-remove]');
        if (rm) {
            const cart = getCart();
            delete cart[rm.getAttribute('data-remove')];
            save(CART_KEY, cart);
            draw();
        }
        if (e.target.id === 'remove-plan') {
            save(PLAN_KEY, null);
            draw();
        }
    });
    draw();
}

// ---------- card helper functions (same logic as the PHP version) ----------
function luhnOk(num) {
    let sum = 0, alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
        let n = parseInt(num[i], 10);
        if (alt) { n *= 2; if (n > 9) n -= 9; }
        sum += n;
        alt = !alt;
    }
    return sum % 10 === 0;
}
function cardBrand(num) {
    if (/^4/.test(num)) return 'Visa';
    if (/^(5[1-5]|2[2-7])/.test(num)) return 'Mastercard';
    if (/^3[47]/.test(num)) return 'American Express';
    if (/^(6011|65)/.test(num)) return 'Discover';
    return null;
}
// The payment gateway step. Everything before this works normally.
// For the class demo this step always fails on purpose, so no card is ever charged.
function chargeCard(amount, brand, last4) {
    // a real site would send the card to PayPal / Stripe / Shopify Payments here
    return { ok: false, message: 'Error 5021: the payment gateway is unavailable.' };
}

function pageCheckout() {
    const c = cartTotals();
    if (c.items.length === 0 && !c.plan) {
        location.href = 'cart.html';
        return;
    }

    // order summary on the right
    let sum = '';
    c.items.forEach(function (it) {
        sum += '<li>' + esc(it.product.name) + ' x ' + it.qty + '<span>' + money(it.line) + '</span></li>';
    });
    if (c.plan) sum += '<li>' + esc(c.plan.name) + ' (monthly)<span>' + money(c.plan.price) + '</span></li>';
    sum += '<li>Shipping<span>' + money(c.shipping) + '</span></li><li>Tax<span>' + money(c.tax) + '</span></li>' +
           '<li class="grand">Total<span>' + money(c.total) + '</span></li>';
    $('summary-list').innerHTML = sum;
    $('pay-btn').textContent = 'Pay ' + money(c.total);

    // "Fill in example info" link for the demo (standard test card number)
    $('demo-link').addEventListener('click', function (e) {
        e.preventDefault();
        const demo = { name: 'Alex Student', email: 'alex@example.com', address: '123 Main Street', city: 'Newark',
                       state: 'NJ', zip: '07102', card: '4242 4242 4242 4242', exp: '12/30', cvv: '123' };
        for (const k in demo) $('c-' + k).value = demo[k];
    });

    $('checkout-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const f = {};
        ['name', 'email', 'address', 'city', 'state', 'zip', 'card', 'exp', 'cvv'].forEach(function (k) {
            f[k] = $('c-' + k).value.trim();
        });
        const errors = [];

        // ---- shipping checks ----
        if (f.name === '') errors.push('Please enter your full name.');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) errors.push('Please enter a valid email address.');
        if (f.address === '') errors.push('Please enter your street address.');
        if (f.city === '') errors.push('Please enter your city.');
        if (!/^[A-Za-z]{2}$/.test(f.state)) errors.push('Please enter your 2 letter state, like NJ.');
        if (!/^\d{5}$/.test(f.zip)) errors.push('ZIP code must be 5 digits.');

        // ---- card checks ----
        const digits = f.card.replace(/\D/g, '');
        const brand = cardBrand(digits);
        const cvvLength = brand === 'American Express' ? 4 : 3;
        if (brand === null) errors.push('We could not recognize that card type. We accept Visa, Mastercard, American Express and Discover.');
        else if (digits.length !== (brand === 'American Express' ? 15 : 16)) errors.push('That ' + brand + ' card number has the wrong number of digits.');
        else if (!luhnOk(digits)) errors.push('That card number is not valid. Please check it for typos.');

        const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(f.exp);
        if (!m) errors.push('Expiration date should look like MM/YY.');
        else if (new Date(2000 + Number(m[2]), Number(m[1]), 1) <= new Date()) errors.push('That card has expired.');

        if (!new RegExp('^\\d{' + cvvLength + '}$').test(f.cvv)) {
            errors.push('Security code must be ' + cvvLength + ' digits' + (brand ? ' for ' + brand : '') + '.');
        }

        const box = $('messages');
        if (errors.length) {
            box.innerHTML = '<div class="alert" role="alert"><strong>Please fix these problems:</strong><ul>' +
                errors.map(function (er) { return '<li>' + esc(er) + '</li>'; }).join('') + '</ul></div>';
            box.scrollIntoView();
            return;
        }

        // ---- everything passed: save the order (never the card number) ----
        const last4 = digits.slice(-4);
        const steps = [['ok', 'Shipping details checked'], ['ok', brand + ' card ending in ' + last4 + ' checked']];

        const orders = load(ORDERS_KEY, []);
        const orderId = orders.length ? orders[orders.length - 1].id + 1 : 1001;
        const order = {
            id: orderId,
            date: new Date().toLocaleString(),
            customer: { name: f.name, email: f.email, address: f.address, city: f.city, state: f.state.toUpperCase(), zip: f.zip },
            items: c.items.map(function (it) { return { name: it.product.name, qty: it.qty, price: it.product.price }; }),
            plan: c.plan ? c.plan.name : null,
            total: c.total,
            status: 'pending'
        };
        orders.push(order);
        steps.push(['ok', 'Order #' + orderId + ' saved']);

        // ---- now try to take the payment ----
        const result = chargeCard(c.total, brand, last4);
        order.status = result.ok ? 'paid' : 'payment_failed';
        save(ORDERS_KEY, orders);

        if (!result.ok) {
            steps.push(['fail', 'Payment gateway: ' + result.message]);
            box.innerHTML = '<div class="alert" role="alert"><strong>Payment failed.</strong> ' +
                'We could not process your payment, so your order was not completed. Your card was not charged. ' +
                'Please try again later or use a different payment method.<ul class="steps">' +
                steps.map(function (s) {
                    return '<li class="' + s[0] + '">' + (s[0] === 'ok' ? '&#10003;' : '&#10007;') + ' ' + esc(s[1]) + '</li>';
                }).join('') + '</ul></div>';
            box.scrollIntoView();
        }
    });
}

// ---------- saved orders page (for the demo: shows the "database") ----------
function pageOrders() {
    function draw() {
        const orders = load(ORDERS_KEY, []);
        if (orders.length === 0) {
            $('orders').innerHTML = '<p>No orders yet. Try the checkout with the example info.</p>';
            return;
        }
        $('orders').innerHTML = '<table class="table"><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>' +
            orders.slice().reverse().map(function (o) {
                const items = o.items.map(function (i) { return esc(i.name) + ' x' + i.qty; }).concat(o.plan ? [esc(o.plan)] : []).join(', ');
                return '<tr><td>#' + o.id + '</td><td>' + esc(o.date) + '</td><td>' + esc(o.customer.name) + '<br><small>' + esc(o.customer.email) + '</small></td>' +
                    '<td>' + items + '</td><td>' + money(o.total) + '</td><td>' + esc(o.status) + '</td></tr>';
            }).join('') + '</table>' +
            '<button type="button" id="clear-orders">Clear saved orders</button>';
        $('clear-orders').addEventListener('click', function () {
            save(ORDERS_KEY, []);
            draw();
        });
    }
    draw();
}

// ---------- start ----------
renderHeader();
renderFooter();
const pages = { home: pageHome, shop: pageShop, product: pageProduct, subscribe: pageSubscribe,
                cart: pageCart, checkout: pageCheckout, orders: pageOrders };
const run = pages[document.body.getAttribute('data-page')];
if (run) run();
