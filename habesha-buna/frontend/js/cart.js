// ============================================================
// 🛒 CART + CHECKOUT
// Depends on `menuItems` (declared in main.js) and #menuGrid
// being rendered before this file runs.
// ============================================================
(function () {
  const menuGrid = document.getElementById('menuGrid');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const modal = document.getElementById('orderModal');
  const modalClose = document.getElementById('orderModalClose');
  const checkoutForm = document.getElementById('checkoutForm');
  const orderFeedback = document.getElementById('order-feedback');

  if (!menuGrid || !cartItemsEl) return;

  let cart = []; // { id, name, price, qty }

  function formatETB(n) {
    return 'ETB ' + n.toLocaleString();
  }

  function findItem(id) {
    return (window.menuItems || []).find((m) => String(m.id) === String(id));
  }

  function addToCart(id) {
    const item = findItem(id);
    if (!item) return;
    const existing = cart.find((c) => c.id === item.id);
    if (existing) existing.qty += 1;
    else cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter((c) => c.id !== id);
    renderCart();
  }

  function cartTotal() {
    return cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  }

  function renderCart() {
    if (!cart.length) {
      cartItemsEl.innerHTML = '<div class="cart-empty">Your cart is empty — add something delicious.</div>';
      checkoutBtn.disabled = true;
    } else {
      cartItemsEl.innerHTML = cart.map((c) => `
        <div class="cart-item">
          <span>${c.qty} × ${c.name}</span>
          <span>${formatETB(c.price * c.qty)}
            <button class="cart-item-remove" data-remove="${c.id}" aria-label="Remove ${c.name}">&times;</button>
          </span>
        </div>
      `).join('');
      checkoutBtn.disabled = false;
    }
    cartTotalEl.textContent = 'Total: ' + formatETB(cartTotal());
  }

  // Inject "Add to cart" buttons into rendered menu items, and
  // re-run whenever the menu tabs re-render the grid.
  function injectAddButtons() {
    menuGrid.querySelectorAll('.menu-item').forEach((card) => {
      if (card.querySelector('.add-to-cart')) return;
      const name = card.querySelector('h3')?.textContent;
      const item = (window.menuItems || []).find((m) => m.name === name);
      if (!item) return;
      const btn = document.createElement('button');
      btn.className = 'add-to-cart';
      btn.textContent = 'Add to Cart';
      btn.addEventListener('click', () => addToCart(item.id));
      card.querySelector('.info')?.appendChild(btn);
    });
  }

  const gridObserver = new MutationObserver(injectAddButtons);
  gridObserver.observe(menuGrid, { childList: true });
  injectAddButtons();

  cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (btn) removeFromCart(isNaN(+btn.dataset.remove) ? btn.dataset.remove : +btn.dataset.remove);
  });

  // ----- Checkout modal -----
  function openModal() {
    if (!cart.length) return;
    modal.classList.add('active');
    orderFeedback.textContent = '';
  }
  function closeModal() {
    modal.classList.remove('active');
  }

  checkoutBtn?.addEventListener('click', openModal);
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  checkoutForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      items: cart.map((c) => ({ id: c.id, name: c.name, price: c.price, qty: c.qty })),
      total: cartTotal(),
      customer: {
        name: document.getElementById('orderName').value.trim(),
        email: document.getElementById('orderEmail').value.trim(),
        phone: document.getElementById('orderPhone').value.trim(),
      },
      deliveryAddress: document.getElementById('orderAddress').value.trim(),
      paymentMethod: document.getElementById('orderPayment').value,
    };

    if (!payload.customer.name || !payload.customer.email) {
      orderFeedback.innerHTML = '<span style="color:var(--red);">Please fill in your name and email.</span>';
      return;
    }

    orderFeedback.textContent = '⏳ Placing your order...';

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (res.ok) {
        orderFeedback.innerHTML = `✅ Order placed! Ref: ${result.id || result.reference || ''}. Check your email.`;
        cart = [];
        renderCart();
        checkoutForm.reset();
        setTimeout(closeModal, 2200);
      } else {
        orderFeedback.innerHTML = `❌ ${result.error || 'Something went wrong. Please try again.'}`;
      }
    } catch (err) {
      orderFeedback.innerHTML = '❌ Network error. Please check your connection.';
      console.error(err);
    }
  });

  renderCart();
})();
