// Валидация формы заявки на странице order.html.
(() => {
  const orderForm = document.querySelector('.order-form');
  if (!orderForm) {
    return;
  }

  const nameInput = orderForm.querySelector('#order-name');
  const emailInput = orderForm.querySelector('#order-email');
  const phoneInput = orderForm.querySelector('#order-phone');
  const nameError = orderForm.querySelector('#order-name-error');
  const emailError = orderForm.querySelector('#order-email-error');
  const phoneError = orderForm.querySelector('#order-phone-error');
  const productSelect = orderForm.querySelector('#order-product');
  const agreementInput = orderForm.querySelector('#order-agreement');
  const agreementError = orderForm.querySelector('#order-agreement-error');
  const formMessage = orderForm.querySelector('.form-message');

  function showError(input, errorElement, message) {
    if (!input || !errorElement) {
      return;
    }
    errorElement.textContent = message;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errorElement.id);
  }

  function clearError(input, errorElement) {
    if (!input || !errorElement) {
      return;
    }
    errorElement.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  function clearAllErrors(clearMessage = true) {
    clearError(nameInput, nameError);
    clearError(emailInput, emailError);
    clearError(phoneInput, phoneError);
    clearError(agreementInput, agreementError);
    if (phoneInput) {
      phoneInput.setAttribute('aria-describedby', 'order-phone-hint');
    }
    if (clearMessage && formMessage) {
      formMessage.textContent = '';
    }
  }

  function validateName() {
    const value = nameInput ? nameInput.value.trim() : '';
    if (value.length < 2) {
      showError(nameInput, nameError, 'Введите имя не короче 2 символов.');
      return false;
    }
    clearError(nameInput, nameError);
    return true;
  }

  function validateEmail() {
    const value = emailInput ? emailInput.value.trim() : '';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      showError(emailInput, emailError, 'Введите корректный e-mail.');
      return false;
    }
    clearError(emailInput, emailError);
    return true;
  }

  function validatePhone() {
    const value = phoneInput ? phoneInput.value.trim() : '';
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11 || !['7', '8'].includes(digits[0])) {
      showError(phoneInput, phoneError, 'Введите корректный номер телефона: 11 цифр, начинается с 7 или 8.');
      return false;
    }
    clearError(phoneInput, phoneError);
    if (phoneInput) {
      phoneInput.setAttribute('aria-describedby', 'order-phone-hint');
    }
    return true;
  }

  function validateAgreement() {
    if (!agreementInput) {
      return true;
    }
    if (!agreementInput.checked) {
      showError(agreementInput, agreementError, 'Подтвердите согласие на обработку данных.');
      return false;
    }
    clearError(agreementInput, agreementError);
    return true;
  }

  function fillProductSelect() {
    if (!productSelect || productSelect.options.length > 1) {
      return;
    }

    products.forEach((product) => {
      const option = document.createElement('option');
      option.value = String(product.id);
      const finalPrice = Math.round(product.price - product.price * product.discountPercent / 100);
      option.textContent = `${product.title} — ${finalPrice.toLocaleString('ru-RU')} руб.`;
      productSelect.append(option);
    });

    const params = new URLSearchParams(window.location.search);
    const productFromQuery = params.get('product');
    if (productFromQuery && products.some((product) => String(product.id) === productFromQuery)) {
      productSelect.value = productFromQuery;
    }
  }

  fillProductSelect();

  if (nameInput) {
    nameInput.addEventListener('input', validateName);
  }
  if (emailInput) {
    emailInput.addEventListener('input', validateEmail);
  }
  if (phoneInput) {
    phoneInput.addEventListener('input', validatePhone);
  }
  if (agreementInput) {
    agreementInput.addEventListener('change', validateAgreement);
  }

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isAgreementValid = validateAgreement();
    const isFormValid = isNameValid && isEmailValid && isPhoneValid && isAgreementValid;

    if (!isFormValid) {
      formMessage.textContent = 'Проверьте поля формы.';
      return;
    }

    const selectedProduct = productSelect && productSelect.value
      ? products.find((product) => String(product.id) === productSelect.value)
      : null;

    const requestData = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      product: selectedProduct ? selectedProduct.title : 'Не выбран',
      comment: orderForm.querySelector('#order-comment') ? orderForm.querySelector('#order-comment').value.trim() : ''
    };

    console.log('Форма прошла учебную проверку; данные не отправлены.');
    console.table(requestData);
    formMessage.textContent = 'Форма прошла учебную проверку. Данные не отправлены.';
    orderForm.reset();
    clearAllErrors(false);
  });

  orderForm.addEventListener('reset', () => {
    window.setTimeout(clearAllErrors, 0);
  });
})();
