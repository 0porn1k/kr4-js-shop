// Логика каталога: вывод карточек, поиск, фильтрация, сортировка, избранное и пагинация.
(() => {
  const PAGE_SIZE = 6;
  const CATEGORY_LABELS = {
    kitchen: 'Кухня',
    home: 'Дом',
    electronics: 'Электроника'
  };

  const productsContainer = document.querySelector('[data-products-container]');
  const searchInput = document.querySelector('#catalog-search');
  const categoryFilter = document.querySelector('#category-filter');
  const sortSelect = document.querySelector('#sort-select');
  const favoritesFilter = document.querySelector('#favorites-filter');
  const catalogCount = document.querySelector('.catalog-count');
  const catalogEmpty = document.querySelector('.catalog-empty');
  const pagination = document.querySelector('[data-pagination]');

  if (!productsContainer) {
    console.warn('Контейнер товаров не найден. Проверьте data-products-container.');
  }

  // Текущее состояние каталога.
  const catalogState = {
    query: '',
    category: 'all',
    sort: 'default',
    favoritesOnly: false,
    page: 1
  };

  function searchProducts(products, query) {
    const normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery === '') {
      return products;
    }
    return products.filter((product) => {
      return product.title.toLowerCase().includes(normalizedQuery);
    });
  }

  function filterProductsByCategory(products, category) {
    if (category === 'all') {
      return products;
    }
    return products.filter((product) => {
      return product.category === category;
    });
  }

  function filterFavorites(products, favoritesOnly) {
    if (!favoritesOnly) {
      return products;
    }
    const favorites = window.shopCart ? window.shopCart.getFavorites() : [];
    return products.filter((product) => favorites.includes(product.id));
  }

  function sortProducts(products, sortType) {
    const productsCopy = [...products];
    if (sortType === 'price-asc') {
      return productsCopy.sort((a, b) => a.price - b.price);
    }
    if (sortType === 'price-desc') {
      return productsCopy.sort((a, b) => b.price - a.price);
    }
    if (sortType === 'title-asc') {
      return productsCopy.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    }
    return productsCopy;
  }

  function getPreparedProducts(products, state) {
    let result = [...products];
    result = searchProducts(result, state.query);
    result = filterProductsByCategory(result, state.category);
    result = filterFavorites(result, state.favoritesOnly);
    result = sortProducts(result, state.sort);
    return result;
  }

  function formatPrice(price) {
    return `${Math.round(price).toLocaleString('ru-RU')} руб.`;
  }

  function calculateFinalPrice(product) {
    return Math.round(product.price - product.price * product.discountPercent / 100);
  }

  function createProductCard(product) {
    const card = document.createElement('article');
    card.classList.add('product-card');

    if (product.discountPercent > 0) {
      card.classList.add('product-card--discount');
      const badge = document.createElement('span');
      badge.classList.add('product-card__badge');
      badge.textContent = `−${product.discountPercent}%`;
      card.append(badge);
    } else if (product.rating >= 4.6) {
      const badge = document.createElement('span');
      badge.classList.add('product-card__badge');
      badge.textContent = 'Хит';
      card.append(badge);
    }

    const image = document.createElement('img');
    image.classList.add('product-card__image');
    image.src = product.image;
    image.alt = product.title;
    image.width = 640;
    image.height = 480;
    image.loading = 'lazy';

    const title = document.createElement('h3');
    title.classList.add('product-card__title');
    title.textContent = product.title;

    const rating = document.createElement('p');
    rating.classList.add('product-card__rating');
    const categoryLabel = CATEGORY_LABELS[product.category] || product.category;
    rating.textContent = `★ ${product.rating} · ${categoryLabel}`;

    const description = document.createElement('p');
    description.classList.add('product-card__description');
    description.textContent = product.description;

    const prices = document.createElement('div');
    prices.classList.add('product-card__prices');

    const price = document.createElement('p');
    price.classList.add('product-card__price');
    price.textContent = formatPrice(calculateFinalPrice(product));
    prices.append(price);

    if (product.discountPercent > 0) {
      const oldPrice = document.createElement('s');
      oldPrice.classList.add('product-card__old-price');
      oldPrice.textContent = formatPrice(product.price);
      oldPrice.setAttribute('aria-label', `Старая цена ${formatPrice(product.price)}`);
      prices.append(oldPrice);
    }

    const status = document.createElement('p');
    status.classList.add('product-card__status');
    if (product.isAvailable) {
      status.textContent = 'В наличии';
    } else {
      status.classList.add('product-card__status--out');
      status.textContent = 'Нет в наличии';
    }

    const actions = document.createElement('div');
    actions.classList.add('product-card__actions');

    const button = document.createElement('button');
    button.classList.add('button', 'button--primary', 'product-card__button');
    button.type = 'button';
    button.textContent = 'В корзину';
    button.dataset.action = 'add-to-cart';
    button.dataset.productId = String(product.id);
    if (!product.isAvailable) {
      button.disabled = true;
      button.textContent = 'Недоступно';
    }

    const detailsLink = document.createElement('a');
    detailsLink.classList.add('button', 'button--secondary');
    detailsLink.href = `product.html?id=${product.id}`;
    detailsLink.textContent = 'Подробнее';
    detailsLink.setAttribute('aria-label', `Подробнее о товаре «${product.title}»`);

    const favoriteButton = document.createElement('button');
    favoriteButton.classList.add('favorite-button');
    favoriteButton.type = 'button';
    favoriteButton.dataset.action = 'toggle-favorite';
    favoriteButton.dataset.productId = String(product.id);
    const isFavorite = window.shopCart ? window.shopCart.isFavorite(product.id) : false;
    favoriteButton.setAttribute('aria-pressed', String(isFavorite));
    favoriteButton.setAttribute('aria-label', `Добавить товар «${product.title}» в избранное`);
    favoriteButton.textContent = isFavorite ? '♥ В избранном' : '♡ В избранное';
    if (isFavorite) {
      favoriteButton.classList.add('favorite-button--active');
    }

    actions.append(button, detailsLink, favoriteButton);
    card.append(image, title, rating, description, prices, status, actions);
    return card;
  }

  function renderPagination(totalPages) {
    if (!pagination) {
      return;
    }

    pagination.textContent = '';

    if (totalPages <= 1) {
      pagination.hidden = true;
      return;
    }

    pagination.hidden = false;

    const prevButton = document.createElement('button');
    prevButton.classList.add('pagination__button');
    prevButton.type = 'button';
    prevButton.textContent = '← Назад';
    prevButton.dataset.page = String(catalogState.page - 1);
    prevButton.disabled = catalogState.page <= 1;
    pagination.append(prevButton);

    for (let page = 1; page <= totalPages; page += 1) {
      const pageButton = document.createElement('button');
      pageButton.classList.add('pagination__button');
      pageButton.type = 'button';
      pageButton.textContent = String(page);
      pageButton.dataset.page = String(page);
      if (page === catalogState.page) {
        pageButton.classList.add('pagination__button--active');
        pageButton.setAttribute('aria-current', 'page');
      }
      pagination.append(pageButton);
    }

    const nextButton = document.createElement('button');
    nextButton.classList.add('pagination__button');
    nextButton.type = 'button';
    nextButton.textContent = 'Вперёд →';
    nextButton.dataset.page = String(catalogState.page + 1);
    nextButton.disabled = catalogState.page >= totalPages;
    pagination.append(nextButton);
  }

  function renderProducts(productsToRender, totalCount) {
    productsContainer.textContent = '';

    if (catalogCount) {
      catalogCount.textContent = `Найдено товаров: ${totalCount}`;
    }

    if (catalogEmpty) {
      catalogEmpty.hidden = totalCount > 0;
    }

    productsToRender.forEach((product) => {
      const card = createProductCard(product);
      productsContainer.append(card);
    });
  }

  function updateCatalog(resetPage = false) {
    if (resetPage) {
      catalogState.page = 1;
    }

    const preparedProducts = getPreparedProducts(products, catalogState);
    const totalPages = Math.max(1, Math.ceil(preparedProducts.length / PAGE_SIZE));

    if (catalogState.page > totalPages) {
      catalogState.page = totalPages;
    }

    const startIndex = (catalogState.page - 1) * PAGE_SIZE;
    const pageProducts = preparedProducts.slice(startIndex, startIndex + PAGE_SIZE);

    renderProducts(pageProducts, preparedProducts.length);
    renderPagination(totalPages);
  }

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      catalogState.query = event.target.value;
      updateCatalog(true);
    });
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', (event) => {
      catalogState.category = event.target.value;
      updateCatalog(true);
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (event) => {
      catalogState.sort = event.target.value;
      updateCatalog(true);
    });
  }

  if (favoritesFilter) {
    favoritesFilter.addEventListener('change', (event) => {
      catalogState.favoritesOnly = event.target.checked;
      updateCatalog(true);
    });
  }

  if (pagination) {
    pagination.addEventListener('click', (event) => {
      const button = event.target.closest('[data-page]');
      if (!button || button.disabled) {
        return;
      }
      const page = Number(button.dataset.page);
      if (Number.isFinite(page) && page >= 1) {
        catalogState.page = page;
        updateCatalog(false);
      }
    });
  }

  // Обновляем карточки при изменении избранного.
  document.addEventListener('favorites:change', () => {
    updateCatalog(false);
  });

  if (productsContainer) {
    updateCatalog();
  }
})();
