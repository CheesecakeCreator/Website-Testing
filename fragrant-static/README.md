# Fragrant (Fragrant Vagrants) - static version for GitHub Pages

GitHub Pages cannot run PHP, so this version is plain HTML, CSS and JavaScript.

## Put it on GitHub Pages
1. Copy ALL of these files and folders into the root of the repo (replace the old index.html):
   index.html, shop.html, product.html, subscribe.html, cart.html, checkout.html, orders.html, css/, js/
2. Commit and push. The site updates in a minute or two.

## Test it on your own computer
Just double-click index.html, or in this folder run `python -m http.server 8000` and open http://localhost:8000.

## How it maps to the capstone requirements
- Database: js/products.js holds the product and plan tables. Orders and customers are saved to the browser's localStorage (see orders.html).
- Search: header search box plus category filter and sorting on shop.html.
- Shopping cart: add, change quantity, remove (cart.html), with shipping and NJ tax.
- Subscriptions: Basic $14.99/mo and Premium $19.99/mo.
- Checkout: shipping and card checks (card type, Luhn number check, expiry, security code), the order is saved, then the payment gateway step fails on purpose with an error. No card is charged and card numbers are never stored.
- Demo shortcut: on checkout click "Fill in example info" (test card 4242 4242 4242 4242, 12/30, 123).

## Limits to know about
localStorage lives in each visitor's own browser, so orders are not shared between computers. If the professor needs a real server-side database, use the PHP version of this project on a PHP host.
