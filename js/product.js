// Динамическая страница товара: данные берутся по параметру id из адресной строки.
(() => {
  const details = document.querySelector('.product-details');
  if (!details) {
    return;
  }

  const CATEGORY_LABELS = {
    kitchen: 'Кухня',
    home: 'Дом',
    electronics: 'Электроника'
  };

  const params = new URLSearchParams(window.location.search);
  const rawId = params.get('id');
  const productId = rawId === null ? 1 : Number(rawId);
  const product = Number.isInteger(productId)
    ? products.find((item) => item.id === productId)
    : undefined;

  const image = details.querySelector('[data-product-image]');
  const badge = details.querySelector('[data-product-badge]');
  const title = details.querySelector('[data-product-title]');
  const description = details.querySelector('[data-product-description]');
  const price = details.querySelector('[data-product-price]');
  const oldPrice = details.querySelector('[data-product-old-price]');
  const rating = details.querySelector('[data-product-rating]');
  const status = details.querySelector('[data-product-status]');
  const addButton = details.querySelector('[data-product-add]');
  const orderLink = details.querySelector('[data-product-order-link]');
  const crumb = document.querySelector('[data-product-crumb]');
  const tableBody = document.querySelector('[data-product-table]');
  const tableWrapper = document.querySelector('.table-wrapper');

  function fillTableRow(label, value) {
    if (!tableBody) {
      return;
    }
    const row = document.createElement('tr');
    const th = document.createElement('th');
    th.classList.add('product-table__cell', 'product-table__cell--row');
    th.setAttribute('scope', 'row');
    th.textContent = label;
    const td = document.createElement('td');
    td.classList.add('product-table__cell');
    td.textContent = value;
    row.append(th, td);
    tableBody.append(row);
  }

  function formatPrice(value) {
    return `${Math.round(value).toLocaleString('ru-RU')} руб.`;
  }

  if (!product) {
    document.title = 'Товар не найден — Учебный интернет-магазин';
    if (crumb) {
      crumb.textContent = 'Товар не найден';
    }
    if (title) {
      title.textContent = 'Товар не найден';
    }
    if (description) {
      description.textContent = 'Товар с таким идентификатором не найден. Вернитесь в каталог и выберите другой товар.';
    }
    if (badge) {
      badge.hidden = true;
    }
    if (image) {
      image.hidden = true;
    }
    if (price) {
      price.hidden = true;
    }
    if (oldPrice) {
      oldPrice.hidden = true;
    }
    if (rating) {
      rating.hidden = true;
    }
    if (status) {
      status.hidden = true;
    }
    if (addButton) {
      addButton.hidden = true;
    }
    if (orderLink) {
      orderLink.textContent = 'Перейти в каталог';
      orderLink.href = 'catalog.html';
    }
    if (tableWrapper) {
      tableWrapper.hidden = true;
    }
    return;
  }

  const finalPrice = Math.round(product.price - product.price * product.discountPercent / 100);
  const categoryLabel = CATEGORY_LABELS[product.category] || product.category;

  document.title = `${product.title} — Учебный интернет-магазин`;

  if (image) {
    image.src = product.image;
    image.alt = `${product.title} — учебное изображение товара`;
  }
  if (badge) {
    if (product.discountPercent > 0) {
      badge.hidden = false;
      badge.textContent = `Скидка ${product.discountPercent}%`;
    } else {
      badge.hidden = true;
    }
  }
  if (title) {
    title.textContent = product.title;
  }
  if (description) {
    description.textContent = product.description;
  }
  if (price) {
    price.textContent = formatPrice(finalPrice);
  }
  if (oldPrice) {
    if (product.discountPercent > 0) {
      oldPrice.hidden = false;
      oldPrice.textContent = `Старая цена: ${formatPrice(product.price)}`;
    } else {
      oldPrice.hidden = true;
    }
  }
  if (rating) {
    rating.textContent = `Рейтинг: ★ ${product.rating}`;
  }
  if (status) {
    status.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
    status.classList.toggle('product-details__status--out', !product.isAvailable);
  }
  if (crumb) {
    crumb.textContent = product.title;
  }
  if (addButton) {
    addButton.dataset.productId = String(product.id);
    addButton.dataset.action = 'add-to-cart';
    if (product.isAvailable) {
      addButton.disabled = false;
      addButton.textContent = 'В корзину';
    } else {
      addButton.disabled = true;
      addButton.textContent = 'Недоступно';
    }
  }
  if (orderLink) {
    orderLink.href = `order.html?product=${product.id}`;
  }
  if (tableBody) {
    tableBody.textContent = '';
    fillTableRow('Категория', categoryLabel);
    fillTableRow('Цена', formatPrice(finalPrice));
    if (product.discountPercent > 0) {
      fillTableRow('Скидка', `${product.discountPercent}%`);
    }
    fillTableRow('Наличие', product.isAvailable ? 'В наличии' : 'Нет в наличии');
    fillTableRow('Рейтинг', String(product.rating));
    fillTableRow('Гарантия', '12 месяцев');
  }
})();
