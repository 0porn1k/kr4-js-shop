console.log('Файл main.js подключён');
console.table(products);

function getProductTitles(products) {
  return products.map((product) => product.title);
}

function getAvailableProducts(products) {
  return products.filter((product) => product.isAvailable);
}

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

function sortProductsByPrice(products, direction = 'asc') {
  const productsCopy = [...products];
  if (direction === 'desc') {
    return productsCopy.sort((a, b) => b.price - a.price);
  }
  return productsCopy.sort((a, b) => a.price - b.price);
}

function findProductById(products, id) {
  return products.find((product) => product.id === id);
}

function calculateTotalPrice(products) {
  return products.reduce((sum, product) => {
    return sum + product.price;
  }, 0);
}

function countAvailableProducts(products) {
  return products.filter((product) => product.isAvailable).length;
}

function calculateAveragePrice(products) {
  if (products.length === 0) {
    return 0;
  }
  const totalPrice = calculateTotalPrice(products);
  return Math.round(totalPrice / products.length);
}

function getPreparedProducts(products, query, category, sortDirection) {
  let result = [...products];
  result = searchProducts(result, query);
  result = filterProductsByCategory(result, category);
  result = sortProductsByPrice(result, sortDirection);
  return result;
}

// Проверка функций через консоль.
console.log(getProductTitles(products));
console.table(getAvailableProducts(products));
console.table(searchProducts(products, 'ко'));
console.table(filterProductsByCategory(products, 'kitchen'));
console.table(sortProductsByPrice(products, 'asc'));
console.table(sortProductsByPrice(products, 'desc'));

const selectedProduct = findProductById(products, 3);
if (selectedProduct) {
  console.log(`Найден товар: ${selectedProduct.title}`);
} else {
  console.log('Товар не найден');
}

console.log(calculateTotalPrice(products));
console.log(countAvailableProducts(products));
console.log(calculateAveragePrice(products));
console.table(getPreparedProducts(products, 'ко', 'kitchen', 'asc'));

const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'Массив товаров и функции обработки данных подключены.';
}

if (productOutputElement) {
  productOutputElement.textContent = [
    `Всего товаров: ${products.length}`,
    `Товаров в наличии: ${countAvailableProducts(products)}`,
    `Средняя цена: ${calculateAveragePrice(products)} руб.`,
    `Результатов поиска "ко": ${searchProducts(products, 'ко').length}`
  ].join('\n');
}

// Базовая логика модального окна заявки с главной страницы.
const orderDialog = document.getElementById('order-dialog');

if (orderDialog) {
  const orderForm = document.getElementById('order-form');
  const closeDialogButton = document.getElementById('close-order-dialog');
  const closeDialogIconButton = document.getElementById('close-order-dialog-icon');
  const selectedProductInput = document.getElementById('selected-product');
  const formError = document.getElementById('order-form-error');
  const successMessage = document.getElementById('success-message');
  const orderButtons = document.querySelectorAll('[data-product][aria-haspopup="dialog"]');
  let lastOpenButton = null;

  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectedProductInput.value = button.dataset.product;
      lastOpenButton = button;
      orderDialog.showModal();
    });
  });

  [closeDialogButton, closeDialogIconButton].forEach((button) => {
    if (button) {
      button.addEventListener('click', () => {
        orderDialog.close();
      });
    }
  });

  orderDialog.addEventListener('close', () => {
    if (formError) {
      formError.hidden = true;
    }
    if (lastOpenButton) {
      lastOpenButton.focus();
    }
  });

  if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formElements = Array.from(orderForm.elements);

      formElements.forEach((element) => {
        if (element.willValidate) {
          element.removeAttribute('aria-invalid');
        }
      });

      if (!orderForm.checkValidity()) {
        formElements.forEach((element) => {
          if (element.willValidate && !element.checkValidity()) {
            element.setAttribute('aria-invalid', 'true');
          }
        });
        if (formError) {
          formError.hidden = false;
        }
        orderForm.reportValidity();
        return;
      }

      if (formError) {
        formError.hidden = true;
      }
      if (successMessage) {
        successMessage.hidden = false;
      }
      orderForm.reset();
      orderDialog.close();
    });
  }
}
