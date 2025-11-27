document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------
    // 1. Управление Корзиной и Товарами
    // ----------------------------------------------------------------

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const products = [
        { id: 1, name: 'Тайный Бленд', price: 2600, description: 'Глубокий, шоколадный аромат...' },
        { id: 2, name: 'Безмятежный Закат', price: 1600, description: 'Травяной сбор, не содержащий кофеина...' },
        { id: 3, name: 'Солнечный Импульс', price: 1800, description: 'Чисто-арабика из Эфиопии...' },
        { id: 4, name: 'Утренний Чай "Zen"', price: 1300, description: 'Ваш идеальный проводник...' }
    ];
    const CURRENCY = ' тг'; 

    const isCartPage = window.location.pathname.includes('cart.html');

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function updateCartCount() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        const countElements = document.querySelectorAll('#cart-count-nav'); 
        countElements.forEach(el => el.textContent = count);
        return count;
    }

    function calculateTotal() {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    function renderCartItems() {
        if (!isCartPage) return;
        
        const cartItemsContainer = document.getElementById('cart-items-page');
        const cartTotalElement = document.getElementById('cart-total-page');

        if (!cartItemsContainer || !cartTotalElement) return;

        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Ваша корзина пуста.</p>';
        } else {
            cart.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                itemElement.innerHTML = `
                    <span>${item.name} (${item.quantity} шт.)</span>
                    <div>
                        <span>${(item.price * item.quantity).toFixed(0)}${CURRENCY}</span>
                        <button class="remove-from-cart-btn" data-id="${item.id}">
                            &times;
                        </button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemElement);
            });
        }
        
        cartTotalElement.textContent = `${calculateTotal().toFixed(0)}${CURRENCY}`;
    }

    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else if (product) {
            cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
        }
        
        saveCart();
        updateCartCount();
        if (isCartPage) renderCartItems(); 
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        updateCartCount();
        if (isCartPage) renderCartItems();
    }

    // Обработчик для всех кнопок Корзины (Добавление, Удаление, Оформление)
    document.body.addEventListener('click', (e) => {
        // --- Добавление товара (на index.html) ---
        if (e.target.classList.contains('add-to-cart-btn')) {
            const productId = parseInt(e.target.dataset.id);
            if (!isNaN(productId)) { 
                addToCart(productId);
                e.target.textContent = 'Добавлено!';
                e.target.disabled = true;
                setTimeout(() => {
                    e.target.textContent = 'В корзину';
                    e.target.disabled = false;
                }, 500);
            }
        }
        
        // --- Удаление товара (на cart.html) ---
        if (isCartPage) {
            const removeButton = e.target.closest('.remove-from-cart-btn');
            if (removeButton) {
                const productId = parseInt(removeButton.dataset.id);
                if (!isNaN(productId)) {
                    removeFromCart(productId);
                }
            }
        }
        
        // --- Оформление заказа (на cart.html) ---
        if (isCartPage && e.target.id === 'finalize-checkout-btn') {
            if (cart.length === 0) {
                alert('Ваша корзина пуста. Добавьте товары перед оформлением.');
                return;
            }
            alert('Заказ на сумму ' + calculateTotal().toFixed(0) + CURRENCY + ' оформлен! Спасибо за покупку.');
            cart = []; 
            saveCart();
            updateCartCount();
            renderCartItems();
        }
    });

    // ----------------------------------------------------------------
    // 2. Управление Темами и Временем (ИСПРАВЛЕНО)
    // ----------------------------------------------------------------
    
    const themeSelector = document.getElementById('theme-selector');
    const timeSwitcherBtn = document.getElementById('time-switcher-btn');
    const THEMES = ['theme-mystic', 'theme-calm', 'theme-energetic'];
    const TIMES = ['time-night', 'time-morning', 'time-day', 'time-evening'];

    function changeTheme(newTheme) {
        // Удаляем все темы и добавляем выбранную
        document.body.classList.remove(...THEMES);
        document.body.classList.add('theme-' + newTheme);
        localStorage.setItem('selectedTheme', 'theme-' + newTheme);
    }
    
    function updateThemeByTime() {
        const hours = new Date().getHours();
        let timeClass;
        
        if (hours >= 6 && hours < 12) {
            timeClass = 'time-morning';
        } else if (hours >= 12 && hours < 18) {
            timeClass = 'time-day';
        } else if (hours >= 18 && hours < 22) {
            timeClass = 'time-evening';
        } else {
            timeClass = 'time-night';
        }
        
        document.body.classList.remove(...TIMES);
        document.body.classList.add(timeClass);
    }
    
    // Функция для ПРИНУДИТЕЛЬНОЙ смены времени
    function forceTimeChange() {
        const currentClasses = Array.from(document.body.classList);
        let currentIndex = -1;
        
        // Находим текущее время
        for (let i = 0; i < TIMES.length; i++) {
            if (currentClasses.includes(TIMES[i])) {
                currentIndex = i;
                break;
            }
        }
        
        // Выбираем следующее время
        const nextIndex = (currentIndex + 1) % TIMES.length;
        const nextTimeClass = TIMES[nextIndex];

        // Меняем класс
        document.body.classList.remove(...TIMES);
        document.body.classList.add(nextTimeClass);
        // Тут можно было бы сохранить в localStorage, но для простоты не будем
    }

    // ОБРАБОТЧИКИ ДЛЯ ТЕМЫ И ВРЕМЕНИ
    if (themeSelector) {
        themeSelector.addEventListener('change', (e) => {
            changeTheme(e.target.value);
        });
    }

    if (timeSwitcherBtn) {
        timeSwitcherBtn.addEventListener('click', forceTimeChange);
    }

    // ----------------------------------------------------------------
    // 3. Навигация и Хедер
    // ----------------------------------------------------------------

    const header = document.querySelector('.header');
    const toggleBtn = document.querySelector('.menu-toggle-btn');
    const nav = document.querySelector('.main-nav');

    function toggleMenu() {
        if (nav) {
            nav.classList.toggle('is-open');
        }
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleMenu);
    }
    
    window.addEventListener('scroll', () => {
        if (header && window.scrollY > 50) {
            header.style.backgroundColor = 'rgba(0, 0, 0, 0.8)'; 
            header.style.backdropFilter = 'blur(10px)';
        } else if (header) {
            header.style.backgroundColor = 'transparent';
            header.style.backdropFilter = 'none';
        }
    });

    // ----------------------------------------------------------------
    // 4. Инициализация
    // ----------------------------------------------------------------
    
    // Проверяем, есть ли сохраненная тема, иначе mystic
    const savedTheme = localStorage.getItem('selectedTheme') || 'theme-mystic';
    document.body.classList.remove(...THEMES);
    document.body.classList.add(savedTheme);
    // Устанавливаем селектор в соответствии с сохраненной темой
    if (themeSelector) {
        themeSelector.value = savedTheme.replace('theme-', '');
    }

    updateThemeByTime();
    updateCartCount();
    
    if (isCartPage) {
        renderCartItems();
    }
});