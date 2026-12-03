/* ============================================================
   booking.js — логика формы бронирования
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('bookingForm');
  if (!form) return;

  /* ---------- Цены номеров ---------- */
  const PRICES = {
    standard: 9500,
    deluxe: 14000,
    suite: 22000
  };

  const ROOM_NAMES = {
    standard: 'Standard',
    deluxe: 'Deluxe',
    suite: 'Suite'
  };

  /* ---------- Элементы ---------- */
  const nameInput = document.getElementById('name');
  const phoneInput = document.getElementById('phone');
  const checkinInput = document.getElementById('checkin');
  const checkoutInput = document.getElementById('checkout');
  const roomSelect = document.getElementById('room');
  const guestsInput = document.getElementById('guests');

  const sumRoom = document.getElementById('sumRoom');
  const sumIn = document.getElementById('sumIn');
  const sumOut = document.getElementById('sumOut');
  const sumNights = document.getElementById('sumNights');
  const sumTotal = document.getElementById('sumTotal');

  const modal = document.getElementById('modal');
  const modalClose = document.getElementById('modalClose');

  /* ---------- Утилиты ---------- */
  const showError = (fieldName, message) => {
    const el = document.querySelector(`.error[data-for="${fieldName}"]`);
    if (el) el.textContent = message;
  };
  const clearError = (fieldName) => {
    const el = document.querySelector(`.error[data-for="${fieldName}"]`);
    if (el) el.textContent = '';
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const nightsBetween = (inStr, outStr) => {
    if (!inStr || !outStr) return 0;
    const diff = (new Date(outStr) - new Date(inStr)) / (1000 * 60 * 60 * 24);
    return diff > 0 ? Math.round(diff) : 0;
  };

  const formatMoney = (n) => n.toLocaleString('ru-RU') + ' ₽';

  /* ---------- Установка минимальных дат ---------- */
  const today = new Date().toISOString().split('T')[0];
  checkinInput.min = today;
  checkoutInput.min = today;

  /* ---------- Синхронизация дат ---------- */
  checkinInput.addEventListener('change', () => {
    if (checkinInput.value) {
      const next = new Date(checkinInput.value);
      next.setDate(next.getDate() + 1);
      checkoutInput.min = next.toISOString().split('T')[0];
      if (checkoutInput.value && checkoutInput.value <= checkinInput.value) {
        checkoutInput.value = '';
      }
    }
    updateSummary();
    validateDates();
  });
  checkoutInput.addEventListener('change', () => {
    validateDates();
    updateSummary();
  });

  /* ---------- Обновление сводки ---------- */
  const updateSummary = () => {
    const room = roomSelect.value;
    const inDate = checkinInput.value;
    const outDate = checkoutInput.value;
    const nights = nightsBetween(inDate, outDate);

    sumRoom.textContent = room ? ROOM_NAMES[room] : '—';
    sumIn.textContent = formatDate(inDate);
    sumOut.textContent = formatDate(outDate);
    sumNights.textContent = nights ? nights : '—';

    if (room && nights > 0) {
      sumTotal.textContent = formatMoney(PRICES[room] * nights);
    } else {
      sumTotal.textContent = '—';
    }
  };

  roomSelect.addEventListener('change', updateSummary);

  /* ---------- Валидация ---------- */
  const validateDates = () => {
    const inVal = checkinInput.value;
    const outVal = checkoutInput.value;
    clearError('checkin');
    clearError('checkout');

    if (!inVal) {
      showError('checkin', 'Укажите дату заезда');
      checkinInput.classList.add('invalid');
      return false;
    }
    checkinInput.classList.remove('invalid');

    if (!outVal) {
      showError('checkout', 'Укажите дату выезда');
      checkoutInput.classList.add('invalid');
      return false;
    }

    if (outVal <= inVal) {
      showError('checkout', 'Дата выезда должна быть позже заезда');
      checkoutInput.classList.add('invalid');
      return false;
    }
    checkoutInput.classList.remove('invalid');
    return true;
  };

  const validateName = () => {
    const val = nameInput.value.trim();
    clearError('name');
    if (val.length < 2) {
      showError('name', 'Введите имя (мин. 2 символа)');
      nameInput.classList.add('invalid');
      return false;
    }
    nameInput.classList.remove('invalid');
    return true;
  };

  const validatePhone = () => {
    const val = phoneInput.value.trim();
    clearError('phone');
    const digits = val.replace(/\D/g, '');
    if (digits.length < 10) {
      showError('phone', 'Введите корректный номер телефона');
      phoneInput.classList.add('invalid');
      return false;
    }
    phoneInput.classList.remove('invalid');
    return true;
  };

  const validateRoom = () => {
    clearError('room');
    if (!roomSelect.value) {
      showError('room', 'Выберите тип номера');
      roomSelect.classList.add('invalid');
      return false;
    }
    roomSelect.classList.remove('invalid');
    return true;
  };

  const validateGuests = () => {
    clearError('guests');
    const val = parseInt(guestsInput.value, 10);
    if (!val || val < 1 || val > 4) {
      showError('guests', 'От 1 до 4 гостей');
      guestsInput.classList.add('invalid');
      return false;
    }
    guestsInput.classList.remove('invalid');
    return true;
  };

  /* ---------- Маска телефона (простая) ---------- */
  phoneInput.addEventListener('input', () => {
    let digits = phoneInput.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!digits.startsWith('7') && digits.length > 0) digits = '7' + digits;
    digits = digits.slice(0, 11);

    let formatted = '';
    if (digits.length > 0) formatted = '+7';
    if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
    if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
    if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);

    phoneInput.value = formatted;
  });

  /* ---------- Отправка формы ---------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const ok =
      validateName() &&
      validatePhone() &&
      validateDates() &&
      validateRoom() &&
      validateGuests();

    if (!ok) {
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Имитация отправки
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка…';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Отправить заявку';
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      form.reset();
      updateSummary();
    }, 800);
  });

  /* ---------- Модалка ---------- */
  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* ---------- Инициализация ---------- */
  updateSummary();
});