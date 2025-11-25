document.addEventListener('DOMContentLoaded', () => {
    const body = document.getElementById('lumen-body');
    const themeSelector = document.getElementById('theme-selector');
    const timeSwitcherBtn = document.getElementById('time-switcher-btn');
    const heroTitle = document.getElementById('hero-title');
    const heroText = document.getElementById('hero-text');
    const menuToggleBtn = document.getElementById('menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    
    // Элементы для Корзины и Каталога
    const catalogButton = document.querySelector('.large-btn'); 
    const addToCartButtons = document.querySelectorAll('.product-card .small-btn'); 
    const cartIcon = document.querySelector('.cart-icon');
    const cartCounter = document.getElementById('cart-counter');
    const modal = document.getElementById('cart-modal'); 
    const closeModalBtn = document.querySelector('.close-btn');
    const cartContent = document.getElementById('cart-items'); 

    // --- Логика Смены Тем и Контента ---
    const TIME_STATES = ['time-morning', 'time-day', 'time-evening', 'time-night'];
    let currentTimeIndex = 3; 

    const CONTENT_MAP = {
        'calm-morning': { title: "Свежесть Умиротворения", text: "Начните день с медленных глотков и тишины. Наш лучший мятный бленд." },
        'calm-day': { title: "Дзен Посреди Дня", text: "Сбалансируйте суету с нашим мягким зеленым чаем." },
        'calm-evening': { title: "Время Сбавить Темп", text: "Глубокие синие оттенки. Выберите успокаивающий травяной сбор." },
        'calm-night': { title: "Полный Покой", text: "Максимальная темнота. Редкие травяные сборы для идеального сна." },
        
        'energetic-morning': { title: "Кофеин для Прорыва!", text: "Желтый импульс для старта! Наш самый крепкий утренний эспрессо." },
        'energetic-day': { title: "Взрыв Яркого Вкуса", text: "Насыщенный оранжевый. Держите ритм с нашим премиум-латте." },
        'energetic-evening': { title: "Тёплый Драйв", text: "Кофейный вечер. Уютные, но бодрящие напитки для поздней работы." },
        'energetic-night': { title: "Ночное Движение", text: "Тёмный фон, яркие идеи. Горячий шоколад с перцем для вдохновения." },

        'mystic-morning': { title: "Пастель Таинственности", text: "Лаванда и фиалка. Откройте загадочный мир с первыми лучами солнца." },
        'mystic-day': { title: "Насыщенный Аметист", text: "Время для элитных сортов. Ваш день, окрашенный тайной." },
        'mystic-evening': { title: "Сумеречный Индиго", text: "Глубокий фиолет. Редкие чаи и десерты для мистического вечера." },
        'mystic-night': { title: "Полночный Малиновый Неон", text: "Откройте наш эксклюзивный ночной бленд 'Тайный Клуб'. Только для сов." }
    };

    function updateTheme(manualTimeClass = null) {
        const selectedTheme = themeSelector.value; 
        let timeClass = manualTimeClass || TIME_STATES[currentTimeIndex];

        body.className = body.className.split(' ').filter(c => 
            !c.startsWith('theme-') && !c.startsWith('time-')
        ).join(' ');
        body.classList.add(`theme-${selectedTheme}`);
        body.classList.add(timeClass);

        const timeName = timeClass.replace('time-', '');
        timeSwitcherBtn.textContent = `Время: ${timeName.charAt(0).toUpperCase() + timeName.slice(1)} 🔄`;

        const key = `${selectedTheme}-${timeName}`;
        const content = CONTENT_MAP[key];
        if (content) {
            heroTitle.textContent = content.title;
            heroText.textContent = content.text;
        }
    }
    
    timeSwitcherBtn.addEventListener('click', () => {
        currentTimeIndex = (currentTimeIndex + 1) % TIME_STATES.length;
        updateTheme(TIME_STATES[currentTimeIndex]);
    });

    themeSelector.addEventListener('change', () => {
        updateTheme(TIME_STATES[currentTimeIndex]); 
    });

    menuToggleBtn.addEventListener('click', () => {
        mainNav.classList.toggle('is-open');
    });

    // --- Логика 1: Прокрутка к Каталогу ---
    catalogButton.addEventListener('click', () => {
        const catalogSection = document.getElementById('catalog');
        if (catalogSection) {
            catalogSection.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // --- Логика 2: Простая Корзина (восстановлена + удаление) ---
    // Корзина хранит простые объекты { name: '...', price: '1234 тг' }
    let cart = []; 

    function updateCartDisplay() {
        // Обновляем счетчик в хедере
        cartCounter.textContent = `(${cart.length})`;

        // Обновляем содержимое модального окна
        if (cart.length === 0) {
            cartContent.innerHTML = '<p>Ваша корзина пуста.</p>';
        } else {
            // Отображение товаров
            cartContent.innerHTML = cart.map((item, index) => {
                const itemPrice = item.price.replace(' тг', '').trim();
                return `
                    <div class="cart-item">
                        <span>${item.name}</span>
                        <span>${item.price}</span>
                        
                        <button class="cta-button remove-from-cart-btn" data-index="${index}">X</button>
                    </div>
                `;
            }).join('');
            
            // Расчет общей суммы
            const total = cart.reduce((sum, item) => {
                const priceValue = parseFloat(item.price.replace(' тг', '').replace(' ', '').trim());
                return sum + (isNaN(priceValue) ? 0 : priceValue);
            }, 0);
            
            // Добавляем общий итог
            cartContent.innerHTML += `<div class="cart-total"><strong>Итого: ${total.toFixed(0)} тг</strong></div>
                                     <button class="cta-button small-btn checkout-btn">Оформить заказ</button>`;
                                     
            // Назначаем обработчик для кнопки "Удалить"
            document.querySelectorAll('.remove-from-cart-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    const indexToRemove = parseInt(e.target.dataset.index);
                    cart.splice(indexToRemove, 1); // Удаляем элемент по индексу
                    updateCartDisplay(); // Перерисовываем корзину
                });
            });
            
            // Обработчик для кнопки "Оформить заказ"
            document.querySelector('.checkout-btn').addEventListener('click', () => {
                alert('Заказ оформлен! Спасибо за покупку.');
                cart = []; // Очистка корзины
                modal.style.display = 'none';
                updateCartDisplay();
            });
        }
    }

    // Добавление товара в корзину
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (card) {
                const name = card.querySelector('h4').textContent;
                const priceText = card.querySelector('.price').textContent;
                
                // Добавляем объект в корзину
                cart.push({ name, price: priceText }); 
                updateCartDisplay();
                alert(`"${name}" добавлен в корзину!`);
            }
        });
    });

    // Открытие модального окна
    cartIcon.addEventListener('click', () => {
        updateCartDisplay(); 
        modal.style.display = 'block';
    });

    // Закрытие модального окна
    closeModalBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Инициализация
    updateTheme(TIME_STATES[currentTimeIndex]);
    updateCartDisplay();
});