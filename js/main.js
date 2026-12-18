console.log('Файл main.js подключён');
console.log(product);
console.table(product);

function formatPrice(price) {
  return `${price} руб.`;
}

function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)}. Статус: ${status}.`;
}

console.log(formatPrice(product.price));
console.log(calculateDiscount(product.price, product.discountPercent));
console.log(calculateFinalPrice(product.price, product.discountPercent));
console.log(getProductStatus(product));
const productSummary = createProductSummary(product);
console.log(productSummary);

const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'JavaScript подключён корректно.';
}

if (productOutputElement) {
  productOutputElement.textContent = productSummary;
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
