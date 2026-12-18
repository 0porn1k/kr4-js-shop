// Корзина, избранное, промокод и уведомления. Состояние хранится в localStorage.
(() => {
  const CART_KEY = 'kr4-js-shop-cart';
  const FAVORITES_KEY = 'kr4-js-shop-favorites';
  const PROMO_KEY = 'kr4-js-shop-promo';
  const PROMO_CODES = {
    SHOP10: 10,
    SALE15: 15
  };

  let promoMessage = '';
  let toastTimer = null;

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.warn('Не удалось прочитать данные из localStorage:', key, error);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('Не удалось сохранить данные в localStorage:', key, error);
    }
  }

  function normalizeCart(value) {
    if (!Array.isArray(value)) {
      return [];
    }

    const normalized = [];
    value.forEach((item) => {
      if (!item || typeof item.id !== 'number' || typeof item.quantity !== 'number' || item.quantity < 1) {
        return;
      }
      if (!products.some((product) => product.id === item.id)) {
        return;
      }
      const existing = normalized.find((entry) => entry.id === item.id);
      if (existing) {
        existing.quantity += Math.floor(item.quantity);
      } else {
        normalized.push({ id: item.id, quantity: Math.floor(item.quantity) });
      }
    });
    return normalized;
  }

  let cart = normalizeCart(readStorage(CART_KEY, []));
  let favorites = readStorage(FAVORITES_KEY, []);
  if (!Array.isArray(favorites)) {
    favorites = [];
  }
  favorites = favorites.filter((id) => products.some((product) => product.id === id));
  let promoCode = String(readStorage(PROMO_KEY, '') || '').toUpperCase();
  if (!PROMO_CODES[promoCode]) {
    promoCode = '';
  }

  function getProduct(productId) {
    return products.find((product) => product.id === productId);
  }

  function formatPrice(value) {
    return `${Math.round(value).toLocaleString('ru-RU')} руб.`;
  }

  function calculateFinalPrice(product) {
    const discount = product.price * product.discountPercent / 100;
    return Math.round(product.price - discount);
  }

  function getCartCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function getCartSubtotal() {
    return cart.reduce((sum, item) => {
      const product = getProduct(item.id);
      if (!product) {
        return sum;
      }
      return sum + calculateFinalPrice(product) * item.quantity;
    }, 0);
  }

  function getPromoPercent() {
    return PROMO_CODES[promoCode] || 0;
  }

  function getCartTotal() {
    const subtotal = getCartSubtotal();
    const discount = Math.round(subtotal * getPromoPercent() / 100);
    return subtotal - discount;
  }

  function saveCart() {
    writeStorage(CART_KEY, cart);
  }

  function saveFavorites() {
    writeStorage(FAVORITES_KEY, favorites);
  }

  function savePromo() {
    writeStorage(PROMO_KEY, promoCode);
  }

  function showToast(message) {
    let toast = document.querySelector('[data-toast]');
    if (!toast) {
      toast = document.createElement('div');
      toast.classList.add('toast');
      toast.dataset.toast = '';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.append(toast);
    }

    toast.textContent = message;
    toast.hidden = false;

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function updateCartCounter() {
    const count = getCartCount();
    document.querySelectorAll('[data-cart-counter]').forEach((element) => {
      element.textContent = String(count);
    });
  }

  function addToCart(productId) {
    const product = getProduct(productId);
    if (!product) {
      console.warn('Товар не найден:', productId);
      return;
    }
    if (!product.isAvailable) {
      showToast(`Товар «${product.title}» временно недоступен.`);
      return;
    }

    const cartItem = cart.find((item) => item.id === productId);
    if (cartItem) {
      cartItem.quantity += 1;
    } else {
      cart.push({ id: productId, quantity: 1 });
    }

    saveCart();
    updateCartCounter();
    renderCartPage();
    console.log(`Товар добавлен в корзину: ${product.title}`);
    showToast(`Товар добавлен в корзину: ${product.title}`);
  }

  function changeQuantity(productId, delta) {
    const cartItem = cart.find((item) => item.id === productId);
    if (!cartItem) {
      return;
    }

    cartItem.quantity += delta;
    if (cartItem.quantity < 1) {
      cart = cart.filter((item) => item.id !== productId);
    }

    saveCart();
    updateCartCounter();
    renderCartPage();
  }

  function removeFromCart(productId) {
    const product = getProduct(productId);
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    updateCartCounter();
    renderCartPage();
    if (product) {
      showToast(`Товар удалён из корзины: ${product.title}`);
    }
  }

  function clearCart() {
    cart = [];
    promoCode = '';
    promoMessage = '';
    saveCart();
    savePromo();
    updateCartCounter();
    renderCartPage();
    showToast('Корзина очищена.');
  }

  function isFavorite(productId) {
    return favorites.includes(productId);
  }

  function toggleFavorite(productId) {
    const product = getProduct(productId);
    if (!product) {
      return false;
    }

    if (isFavorite(productId)) {
      favorites = favorites.filter((id) => id !== productId);
      showToast(`Товар удалён из избранного: ${product.title}`);
    } else {
      favorites.push(productId);
      showToast(`Товар добавлен в избранное: ${product.title}`);
    }

    saveFavorites();
    document.dispatchEvent(new CustomEvent('favorites:change'));
    return isFavorite(productId);
  }

  function applyPromo(rawCode) {
    const normalizedCode = rawCode.trim().toUpperCase();
    if (!PROMO_CODES[normalizedCode]) {
      promoCode = '';
      promoMessage = 'Промокод не найден. Проверьте написание.';
      savePromo();
      renderCartPage();
      return false;
    }

    promoCode = normalizedCode;
    promoMessage = `Промокод ${normalizedCode} применён: скидка ${PROMO_CODES[normalizedCode]}%.`;
    savePromo();
    renderCartPage();
    return true;
  }

  function createCartItem(product, quantity) {
    const item = document.createElement('article');
    item.classList.add('cart-item');

    const image = document.createElement('img');
    image.classList.add('cart-item__image');
    image.src = product.image;
    image.alt = product.title;
    image.width = 160;
    image.height = 120;

    const info = document.createElement('div');
    info.classList.add('cart-item__info');

    const title = document.createElement('h3');
    title.classList.add('cart-item__title');
    title.textContent = product.title;

    const price = document.createElement('p');
    price.classList.add('cart-item__meta');
    price.textContent = `Цена: ${formatPrice(calculateFinalPrice(product))}`;

    if (product.discountPercent > 0) {
      const discount = document.createElement('p');
      discount.classList.add('cart-item__meta', 'cart-item__meta--discount');
      discount.textContent = `Скидка товара: ${product.discountPercent}%`;
      info.append(title, price, discount);
    } else {
      info.append(title, price);
    }

    const quantityControls = document.createElement('div');
    quantityControls.classList.add('cart-item__quantity');

    const decreaseButton = document.createElement('button');
    decreaseButton.classList.add('quantity-button');
    decreaseButton.type = 'button';
    decreaseButton.textContent = '−';
    decreaseButton.dataset.action = 'cart-decrease';
    decreaseButton.dataset.productId = String(product.id);
    decreaseButton.setAttribute('aria-label', `Уменьшить количество товара «${product.title}»`);

    const count = document.createElement('span');
    count.classList.add('cart-item__count');
    count.textContent = String(quantity);

    const increaseButton = document.createElement('button');
    increaseButton.classList.add('quantity-button');
    increaseButton.type = 'button';
    increaseButton.textContent = '+';
    increaseButton.dataset.action = 'cart-increase';
    increaseButton.dataset.productId = String(product.id);
    increaseButton.setAttribute('aria-label', `Увеличить количество товара «${product.title}»`);

    quantityControls.append(decreaseButton, count, increaseButton);

    const sum = document.createElement('p');
    sum.classList.add('cart-item__sum');
    sum.textContent = formatPrice(calculateFinalPrice(product) * quantity);

    const removeButton = document.createElement('button');
    removeButton.classList.add('button', 'button--secondary', 'cart-item__remove');
    removeButton.type = 'button';
    removeButton.textContent = 'Удалить';
    removeButton.dataset.action = 'cart-remove';
    removeButton.dataset.productId = String(product.id);
    removeButton.setAttribute('aria-label', `Удалить товар «${product.title}» из корзины`);

    item.append(image, info, quantityControls, sum, removeButton);
    return item;
  }

  function renderCartPage() {
    const container = document.querySelector('[data-cart-container]');
    if (!container) {
      return;
    }

    const emptyState = document.querySelector('[data-cart-empty]');
    const summary = document.querySelector('[data-cart-summary]');
    const promoMessageElement = document.querySelector('.promo-message');

    container.textContent = '';

    if (cart.length === 0) {
      if (emptyState) {
        emptyState.hidden = false;
      }
      if (summary) {
        summary.hidden = true;
      }
      if (promoMessageElement) {
        promoMessageElement.textContent = '';
      }
      return;
    }

    if (emptyState) {
      emptyState.hidden = true;
    }
    if (summary) {
      summary.hidden = false;
    }

    cart.forEach((cartItem) => {
      const product = getProduct(cartItem.id);
      if (product) {
        container.append(createCartItem(product, cartItem.quantity));
      }
    });

    const subtotal = getCartSubtotal();
    const discount = Math.round(subtotal * getPromoPercent() / 100);
    const total = subtotal - discount;

    const subtotalElement = document.querySelector('[data-cart-subtotal]');
    const discountElement = document.querySelector('[data-cart-discount]');
    const totalElement = document.querySelector('[data-cart-total]');
    const promoCodeInput = document.querySelector('#promo-code');

    if (subtotalElement) {
      subtotalElement.textContent = formatPrice(subtotal);
    }
    if (discountElement) {
      discountElement.textContent = discount > 0 ? `−${formatPrice(discount)}` : '0 руб.';
    }
    if (totalElement) {
      totalElement.textContent = formatPrice(total);
    }
    if (promoCodeInput && promoCode) {
      promoCodeInput.value = promoCode;
    }

    if (promoMessageElement) {
      if (promoMessage) {
        promoMessageElement.textContent = promoMessage;
      } else if (promoCode) {
        promoMessageElement.textContent = `Промокод ${promoCode} применён: скидка ${getPromoPercent()}%.`;
      } else {
        promoMessageElement.textContent = '';
      }
    }
  }

  // Делегирование кликов по кнопкам действий на всех страницах.
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) {
      return;
    }

    const action = actionButton.dataset.action;
    const productId = Number(actionButton.dataset.productId);

    if (action === 'add-to-cart') {
      addToCart(productId);
    } else if (action === 'toggle-favorite') {
      toggleFavorite(productId);
    } else if (action === 'cart-increase') {
      changeQuantity(productId, 1);
    } else if (action === 'cart-decrease') {
      changeQuantity(productId, -1);
    } else if (action === 'cart-remove') {
      removeFromCart(productId);
    } else if (action === 'clear-cart') {
      clearCart();
    }
  });

  const promoForm = document.querySelector('#promo-form');
  if (promoForm) {
    const promoInput = promoForm.querySelector('#promo-code');
    promoForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!promoInput) {
        return;
      }
      const isApplied = applyPromo(promoInput.value);
      if (isApplied) {
        promoInput.value = promoCode;
      }
    });
  }

  // Синхронизация состояния между вкладками браузера.
  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY) {
      cart = normalizeCart(readStorage(CART_KEY, []));
      updateCartCounter();
      renderCartPage();
    } else if (event.key === FAVORITES_KEY) {
      favorites = readStorage(FAVORITES_KEY, []);
      if (!Array.isArray(favorites)) {
        favorites = [];
      }
      document.dispatchEvent(new CustomEvent('favorites:change'));
    } else if (event.key === PROMO_KEY) {
      promoCode = String(readStorage(PROMO_KEY, '') || '').toUpperCase();
      if (!PROMO_CODES[promoCode]) {
        promoCode = '';
      }
      renderCartPage();
    }
  });

  // Публичный интерфейс для catalog.js и product.js.
  window.shopCart = {
    formatPrice,
    calculateFinalPrice,
    getFavorites: () => [...favorites],
    isFavorite,
    toggleFavorite,
    addToCart,
    showToast,
    updateCartCounter,
    renderCartPage
  };

  updateCartCounter();
  renderCartPage();
})();
