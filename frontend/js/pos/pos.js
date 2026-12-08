// POS adaptado a las rutas /api/products y /api/sales de este proyecto
(function () {
  const PRODUCTS_API = `${API_URL}/products`;
  const SALES_API = `${API_URL}/sales`;
  const SEARCH_DELAY_MS = 250;

  const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

  let cart = new Map();
  let allProducts = null;
  let catalog = [];
  let searchTimer = null;
  let feedbackTimer = null;
  let sending = false;

  let el = {};

  function bindElements() {
    el = {
      search: document.getElementById('posSearch'),
      products: document.getElementById('posProducts'),
      cartItems: document.getElementById('posCartItems'),
      total: document.getElementById('posTotal'),
      payment: document.getElementById('posPaymentMethod'),
      cashBox: document.getElementById('posCashBox'),
      cashReceived: document.getElementById('posCashReceived'),
      change: document.getElementById('posChange'),
      feedback: document.getElementById('posFeedback'),
      btnCheckout: document.getElementById('posBtnCheckout'),
      btnClear: document.getElementById('posBtnClear'),
      ticketModal: document.getElementById('posTicketModal'),
      ticketBody: document.getElementById('posTicketBody'),
      btnNewSale: document.getElementById('posBtnNewSale')
    };
  }

  const toCents = (amount) => Math.round(Number(amount) * 100);
  const fromCents = (cents) => money.format(cents / 100);

  function cartTotalCents() {
    let total = 0;
    cart.forEach((item) => { total += toCents(item.price) * item.qty; });
    return total;
  }

  function showFeedback(text, type = 'info') {
    clearTimeout(feedbackTimer);
    el.feedback.style.display = 'block';
    el.feedback.className = `feedback-message feedback-${type}`;
    el.feedback.textContent = text;
    feedbackTimer = setTimeout(() => { el.feedback.style.display = 'none'; }, 4000);
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options
    });

    if (res.status === 401) {
      if (typeof showLogin === 'function') showLogin();
      throw new Error('Tu sesión expiró. Inicia sesión de nuevo.');
    }

    let data = null;
    try { data = await res.json(); } catch {}

    return { ok: res.ok, status: res.status, data };
  }

  function extractErrorMessage(data, fallback) {
    if (!data) return fallback;
    if (data.message) return data.message;
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map((e) => e.msg).join(', ');
    }
    return fallback;
  }

  async function ensureProductsLoaded(forceRefresh = false) {
    if (!forceRefresh && Array.isArray(allProducts)) {
      return allProducts;
    }

    const { ok, data } = await apiFetch(PRODUCTS_API);
    if (!ok) {
      throw new Error(extractErrorMessage(data, 'No se pudieron cargar los productos'));
    }

    allProducts = Array.isArray(data) ? data : [];
    return allProducts;
  }

  async function loadCatalog(query = '', forceRefresh = false) {
    if (!query && !forceRefresh) {
      catalog = [];
      renderCatalog();
      return;
    }

    try {
      const products = await ensureProductsLoaded(forceRefresh);
      if (!query) {
        catalog = [];
      } else {
        const term = query.toLowerCase();
        catalog = products.filter((p) => {
          const name = String(p.name || '').toLowerCase();
          const barcode = String(p.barcode || '').toLowerCase();
          return name.includes(term) || barcode.includes(term);
        });
      }
      renderCatalog();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  }

  function renderCatalog() {
    el.products.replaceChildren();

    if (catalog.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'pos-empty';
      empty.textContent = el.search.value.trim()
        ? 'No se encontraron productos.'
        : 'Busca un producto por nombre o escanea su código de barras.';
      el.products.appendChild(empty);
      return;
    }

    catalog.forEach((product) => {
      const row = document.createElement('div');
      row.className = 'pos-search-result';

      const info = document.createElement('div');
      info.className = 'pos-search-result-info';

      const name = document.createElement('span');
      name.className = 'pos-search-result-name';
      name.textContent = product.name;

      const details = document.createElement('span');
      details.className = 'pos-search-result-details';
      details.textContent = `${money.format(Number(product.price))} · ${Number(product.stock) > 0 ? `Stock: ${product.stock}` : 'Agotado'}`;
      info.append(name, details);

      const addButton = document.createElement('button');
      addButton.type = 'button';
      addButton.className = 'pos-search-add';
      addButton.textContent = 'Agregar';
      addButton.disabled = Number(product.stock) <= 0;
      addButton.addEventListener('click', () => addToCart(product));

      row.append(info, addButton);
      el.products.appendChild(row);
    });
  }

  function addToCart(product) {
    const stock = Number(product.stock);
    const current = cart.get(product.id);
    const nextQty = (current ? current.qty : 0) + 1;

    if (nextQty > stock) {
      showFeedback(`Solo hay ${stock} pieza(s) de "${product.name}".`, 'error');
      return;
    }

    cart.set(product.id, {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock,
      qty: nextQty
    });
    renderCart();
  }

  function changeQty(id, delta) {
    const item = cart.get(id);
    if (!item) return;

    const next = item.qty + delta;

    if (next <= 0) {
      cart.delete(id);
    } else if (next > item.stock) {
      showFeedback(`Solo hay ${item.stock} pieza(s) de "${item.name}".`, 'error');
      return;
    } else {
      item.qty = next;
    }
    renderCart();
  }

  function removeFromCart(id) {
    cart.delete(id);
    renderCart();
  }

  function makeButton(text, className, onClick, label) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.textContent = text;
    if (label) btn.setAttribute('aria-label', label);
    btn.addEventListener('click', onClick);
    return btn;
  }

  function renderCart() {
    el.cartItems.replaceChildren();

    if (cart.size === 0) {
      const empty = document.createElement('p');
      empty.className = 'pos-empty';
      empty.textContent = 'Agrega productos para iniciar la venta.';
      el.cartItems.appendChild(empty);
    }

    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'pos-cart-row';

      const info = document.createElement('div');
      info.className = 'pos-cart-info';
      const name = document.createElement('span');
      name.className = 'pos-cart-name';
      name.textContent = item.name;
      const unit = document.createElement('span');
      unit.className = 'pos-cart-unit';
      unit.textContent = `${money.format(item.price)} c/u`;
      info.append(name, unit);

      const qty = document.createElement('div');
      qty.className = 'pos-qty';
      const qtyValue = document.createElement('span');
      qtyValue.textContent = String(item.qty);
      qty.append(
        makeButton('−', 'pos-qty-btn', () => changeQty(item.id, -1), `Quitar una pieza de ${item.name}`),
        qtyValue,
        makeButton('+', 'pos-qty-btn', () => changeQty(item.id, 1), `Agregar una pieza de ${item.name}`)
      );

      const subtotal = document.createElement('span');
      subtotal.className = 'pos-cart-subtotal';
      subtotal.textContent = fromCents(toCents(item.price) * item.qty);

      row.append(info, qty, subtotal, makeButton('✕', 'pos-remove-btn', () => removeFromCart(item.id), `Quitar ${item.name}`));
      el.cartItems.appendChild(row);
    });

    updateTotals();
  }

  function updateTotals() {
    const total = cartTotalCents();
    el.total.textContent = fromCents(total);

    const isCash = el.payment.value === 'cash';
    el.cashBox.style.display = isCash ? '' : 'none';

    const received = toCents(el.cashReceived.value || 0);
    el.change.textContent = fromCents(Math.max(0, received - total));

    const canPay = cart.size > 0 && (!isCash || received >= total) && !sending;
    el.btnCheckout.disabled = !canPay;
  }

  function clearSale() {
    cart = new Map();
    el.cashReceived.value = '';
    renderCart();
  }

  async function updateSoldStock(items) {
    await Promise.all(
      items.map((item) => {
        const nextStock = Math.max(0, Number((item.stock - item.qty).toFixed(3)));
        return apiFetch(`${PRODUCTS_API}/${item.id}`, {
          method: 'PUT',
          body: JSON.stringify({ stock: nextStock })
        });
      })
    );
  }

  async function checkout() {
    if (sending || cart.size === 0) return;

    const cashierId = window.appState?.user?.id;
    if (!cashierId) {
      showFeedback('No se encontró el usuario en sesión.', 'error');
      return;
    }

    const totalCents = cartTotalCents();
    const isCash = el.payment.value === 'cash';
    const receivedCents = toCents(el.cashReceived.value || 0);
    const change = isCash ? Math.max(0, receivedCents - totalCents) / 100 : 0;

    const body = {
      folio: `V-${Date.now()}`,
      total: Number((totalCents / 100).toFixed(2)),
      date: new Date().toISOString(),
      cashier_id: cashierId
    };

    const soldItems = [...cart.values()];

    sending = true;
    el.btnCheckout.disabled = true;
    el.btnCheckout.textContent = 'Cobrando...';

    try {
      const { ok, status, data } = await apiFetch(SALES_API, {
        method: 'POST',
        body: JSON.stringify(body)
      });

      if (!ok) {
        const fallback = status === 403
          ? 'No tienes permisos para registrar ventas (requiere rol admin).'
          : 'No se pudo registrar la venta';
        showFeedback(extractErrorMessage(data, fallback), 'error');
        return;
      }

      await updateSoldStock(soldItems);
      showTicket(data.sale, change);
      clearSale();
      await loadCatalog(el.search.value.trim(), true);
    } catch (err) {
      showFeedback(err.message || 'No se pudo registrar la venta', 'error');
    } finally {
      sending = false;
      el.btnCheckout.textContent = 'Cobrar';
      updateTotals();
    }
  }

  function showTicket(sale, change) {
    el.ticketBody.replaceChildren();

    const rows = [
      ['Folio', sale.folio],
      ['Total', money.format(Number(sale.total))]
    ];
    if (el.payment.value === 'cash') rows.push(['Cambio', money.format(Number(change))]);

    rows.forEach(([label, value]) => {
      const line = document.createElement('div');
      line.className = 'pos-ticket-line';
      const l = document.createElement('span');
      l.textContent = label;
      const v = document.createElement('strong');
      v.textContent = String(value);
      line.append(l, v);
      el.ticketBody.appendChild(line);
    });

    el.ticketModal.style.display = 'flex';
    el.btnNewSale.focus();
  }

  function closeTicket() {
    el.ticketModal.style.display = 'none';
    el.search.focus();
  }

  function onSearchInput() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadCatalog(el.search.value.trim()), SEARCH_DELAY_MS);
  }

  async function onSearchEnter(event) {
    if (event.key !== 'Enter') return;
    event.preventDefault();

    const code = el.search.value.trim();
    if (!code) return;

    try {
      const products = await ensureProductsLoaded();
      const match = products.find((p) => String(p.barcode || '').trim() === code);

      if (match) {
        addToCart(match);
        el.search.value = '';
        loadCatalog();
      } else {
        showFeedback('No hay ningún producto con ese código de barras.', 'error');
      }
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  }

  function initPos() {
    bindElements();
    cart = new Map();
    allProducts = null;
    catalog = [];
    sending = false;

    el.search.addEventListener('input', onSearchInput);
    el.search.addEventListener('keydown', onSearchEnter);
    el.payment.addEventListener('change', updateTotals);
    el.cashReceived.addEventListener('input', updateTotals);
    el.btnCheckout.addEventListener('click', checkout);
    el.btnClear.addEventListener('click', clearSale);
    el.btnNewSale.addEventListener('click', closeTicket);

    renderCart();
    loadCatalog();
    el.search.focus();
  }

  window.initPos = initPos;
})();
