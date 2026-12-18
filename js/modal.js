// Модальное окно заявки на главной странице.
(() => {
  const orderDialog = document.getElementById('order-dialog');
  if (!orderDialog) {
    return;
  }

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
      if (selectedProductInput) {
        selectedProductInput.value = button.dataset.product;
      }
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

      const formData = new FormData(orderForm);
      const requestData = Object.fromEntries(formData.entries());
      console.log('Заявка из модального окна прошла учебную проверку; данные не отправлены.');
      console.table(requestData);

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
})();
