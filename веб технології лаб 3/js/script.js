
// ====================
// ТОВАРИ
// ====================

let visibleCount = 3;
let currentCategory = "Усі";

function getProducts() {
    let arr = [...products];

    if (currentCategory !== "Усі") {
        arr = arr.filter(p => p.category === currentCategory);
    }

    let search = document.getElementById("productSearch")?.value.toLowerCase().trim() || "";
    if (search) {
        arr = arr.filter(p =>
            p.name.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search) ||
            (p.keywords && p.keywords.toLowerCase().includes(search))
        );
    }

    let minValue = document.getElementById("minPrice")?.value;
    let maxValue = document.getElementById("maxPrice")?.value;

    let min = Number(minValue);
    let max = Number(maxValue);

    if (minValue !== "") arr = arr.filter(p => p.price >= min);
    if (maxValue !== "") arr = arr.filter(p => p.price <= max);

    let sort = document.getElementById("sortSelect")?.value || "default";

    if (sort === "price-asc") arr.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") arr.sort((a, b) => b.price - a.price);
    if (sort === "name-asc") arr.sort((a, b) => a.name.localeCompare(b.name, "uk"));
    if (sort === "name-desc") arr.sort((a, b) => b.name.localeCompare(a.name, "uk"));

    return arr;
}

function renderProducts() {
    const container = document.getElementById("products-container");
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!container) return;

    const arr = getProducts();
    let html = "";

    for (let i = 0; i < visibleCount && i < arr.length; i++) {
        html += `
            <div class="card">
                ${arr[i].discount ? `<span class="card-badge">-${arr[i].discount}%</span>` : ""}
                <img src="${arr[i].image}" alt="${arr[i].name}" loading="lazy" onerror="this.src='images/no-image.png'">
                <h3>${arr[i].name}</h3>
                <p>${arr[i].description}</p>
                <span>${arr[i].price} грн</span>
               <button class="add-to-cart" data-id="${arr[i].id}">У кошик</button>
            </div>
        `;
    }

    container.innerHTML = html;

    if (loadMoreBtn) {
        loadMoreBtn.style.display = visibleCount >= arr.length ? "none" : "block";
    }
}

document.getElementById("loadMoreBtn")?.addEventListener("click", function () {
    visibleCount += 3;
    renderProducts();
    container.innerHTML = html;

        renderChart();
});

document.querySelectorAll("#filters li").forEach(el => {
    el.addEventListener("click", function () {
        document.querySelectorAll("#filters li").forEach(x => x.classList.remove("active"));
        this.classList.add("active");

        currentCategory = this.dataset.category;
        visibleCount = 3;
        renderProducts();
    });
});

["productSearch", "sortSelect", "minPrice", "maxPrice"].forEach(id => {
    const element = document.getElementById(id);
    if (!element) return;

    const eventName = id === "sortSelect" ? "change" : "input";

    element.addEventListener(eventName, function () {
        visibleCount = 3;
        renderProducts();
    });
});


// ====================
// КОШИК
// ====================

const wrapper = document.getElementById("products-container");
let cart = [];
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(p => p.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    renderCart();
}

const productsContainer = document.getElementById("products-container");

productsContainer.addEventListener("click", function (e) {
    const btn = e.target.closest(".add-to-cart");

    if (!btn) return;

    const id = Number(btn.dataset.id);
    addToCart(id);
});


function removeFromCart(index) {
    const itemEl = document.getElementById(`cart-item-${index}`);
    if (!itemEl) return;

    itemEl.classList.add("removing");

    setTimeout(() => {
        cart.splice(index, 1);
        renderCart();
    }, 400);
}

function renderCart() {
    const el = document.getElementById("cartItems");
    if (!el) return;

    if (cart.length === 0) {
        el.innerHTML = "<p>Кошик порожній</p>";
        return;
    }

    let html = "";
    let total = 0;

    cart.forEach((p, index) => {
       const sum = p.price * p.quantity;
        total += sum;

       html += `
    <div class="cart-item" id="cart-item-${index}">
        <p><strong>${p.name}</strong></p>

        <p>Ціна: ${p.price} грн</p>

        <input 
            type="number" 
            min="1" 
            value="${p.quantity}" 
            onchange="changeQty(${index}, this.value)"
        >

        <p>Сума: ${p.price * p.quantity} грн</p>

        <button onclick="removeFromCart(${index})">Видалити</button>
    </div>
`;
    });

    html += `<p><strong></strong></p>
    <p><strong>Разом: ${total} грн</strong></p>
    <button onclick="sendOrder()">Відправити замовлення</button>
`;

    el.innerHTML = html;

    
}

document.getElementById("openCartBtn")?.addEventListener("click", () => {
    document.getElementById("cartPanel")?.classList.add("open");
});

document.getElementById("closeCartBtn")?.addEventListener("click", () => {
    document.getElementById("cartPanel")?.classList.remove("open");
});
function sendOrder() {
    if (cart.length === 0) {
        alert("Кошик порожній");
        return;
    }

    alert("Замовлення відправлено!");
    cart = [];
    renderCart();
}
function changeQty(index, value) {
    const qty = Number(value);

    if (qty < 1) return;

    cart[index].quantity = qty;
    renderCart();
}

// ====================
// МОДАЛКА РЕЄСТРАЦІЇ
// ====================

document.getElementById("openAuthBtn")?.addEventListener("click", () => {
    document.getElementById("authModal")?.classList.add("show");
});

document.getElementById("closeAuthBtn")?.addEventListener("click", () => {
    document.getElementById("authModal")?.classList.remove("show");
});

document.getElementById("authModal")?.addEventListener("click", function (e) {
    if (e.target.id === "authModal") {
        this.classList.remove("show");
    }
});


// ====================
// РЕКЛАМНЕ МОДАЛЬНЕ ВІКНО
// ====================

const adModal = document.getElementById("adModal");
const closeAdBtn = document.getElementById("closeAdBtn");
const adTimer = document.getElementById("adTimer");

let adCountdown = 5;

window.addEventListener("load", function () {
    setTimeout(function () {
        if (!adModal || !closeAdBtn || !adTimer) return;

        adModal.classList.add("show");
        closeAdBtn.disabled = true;
        adCountdown = 5;
        adTimer.textContent = `Закрити через ${adCountdown}`;

        const interval = setInterval(function () {
            adCountdown--;
            adTimer.textContent = `Закрити через ${adCountdown}`;

            if (adCountdown <= 0) {
                clearInterval(interval);
                closeAdBtn.disabled = false;
                adTimer.textContent = "Можна закрити";
            }
        }, 1000);
    }, 7000);
});

closeAdBtn?.addEventListener("click", function () {
    if (!closeAdBtn.disabled) {
        adModal?.classList.remove("show");
    }
});


// ====================
// КНОПКА ВГОРУ
// ====================

const btn = document.getElementById("scrollTopBtn");

window.addEventListener("scroll", function () {
    if (!btn) return;

    if (window.scrollY > window.innerHeight * 2 / 3) {
        btn.style.display = "block";
    } else {
        btn.style.display = "none";
    }
});

btn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});


// ====================
// NAVBAR ПОШУК -> КАТАЛОГ
// ====================
document.getElementById("searchInput")?.addEventListener("input", function () {
    const catalogSearch = document.getElementById("productSearch");
    if (!catalogSearch) return;

    catalogSearch.value = this.value;
    visibleCount = 3;
    renderProducts();
});
document.getElementById("heroBtn")?.addEventListener("click", function () {
    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
});
//setInterval(function () {
   // adModal.classList.add("show");
//}, 30000);

renderProducts();

// ====================
// НОВИНИ
// ====================

let visibleNewsCount = 3;

function getSortedNews() {
    let sortedNews = [...news];

    sortedNews.sort(function (a, b) {
        let dateA = new Date(a.date + " " + a.time);
        let dateB = new Date(b.date + " " + b.time);

        return dateB - dateA;
    });

    return sortedNews;
}

function renderNews() {
    const newsList = document.getElementById("news-list");
    const newsContent = document.getElementById("news-content");

    if (!newsList || !newsContent) return;

    const sortedNews = getSortedNews();

    let html = "";

    for (let i = 0; i < visibleNewsCount && i < sortedNews.length; i++) {
        html += `
            <div class="news-item ${sortedNews[i].important ? "important" : ""}" data-index="${i}">
                <p>${sortedNews[i].date} ${sortedNews[i].time}</p>
                <h4>${sortedNews[i].title}</h4>
            </div>
        `;
    }

    newsList.innerHTML = html;

    if (sortedNews.length > 0) {
        showNews(0);
    }

    const btn = document.getElementById("loadMoreNewsBtn");

    if (btn) {
        btn.style.display = visibleNewsCount >= sortedNews.length ? "none" : "block";
    }
}

function showNews(index) {
    const newsContent = document.getElementById("news-content");
    const sortedNews = getSortedNews();

    const item = sortedNews[index];

    if (!item || !newsContent) return;

    newsContent.innerHTML = `
        <h3>${item.title}</h3>
        <p><strong>${item.date} ${item.time}</strong></p>
        <p>${item.text}</p>
    `;
}

document.getElementById("news-list")?.addEventListener("click", function (e) {
    const item = e.target.closest(".news-item");

    if (!item) return;

    const index = Number(item.dataset.index);

    document.querySelectorAll(".news-item").forEach(el => {
        el.classList.remove("active-news");
    });

    item.classList.add("active-news");

    showNews(index);
});

document.getElementById("loadMoreNewsBtn")?.addEventListener("click", function () {
    visibleNewsCount += 2;
    renderNews();
});

renderNews();

// ====================
// ГРАФІКИ CANVASJS
// ====================

let chartType = document.getElementById("chartType");

function getChartData() {
    let map = {};
    const arr = getProducts(); 

    for (let i = 0; i < arr.length; i++) {
        let category = arr[i].category;

        if (!map[category]) {
            map[category] = 0;
        }

        map[category]++;
    }

    let dataPoints = [];

    for (let key in map) {
        dataPoints.push({
            label: key,
            y: map[key]
        });
    }

    return dataPoints;
}

function renderChart() {
    const chartBlock = document.getElementById("chartContainer");

    if (!chartBlock) return;

    const dataPoints = getChartData();

    if (dataPoints.length === 0) {
        chartBlock.innerHTML = "<p>Додайте товари в кошик, щоб побачити графік</p>";
        return;
    }

    chartBlock.innerHTML = "";

    let chart = new CanvasJS.Chart("chartContainer", {
        animationEnabled: true,
        theme: "light2",
        title: {
            text: "Популярність товарів за категоріями"
        },
        axisY: {
            title: "Кількість",
            includeZero: true
        },
        data: [{
            type: chartType.value,
            showInLegend: true,
            legendText: "{label}",
            indexLabel: "{label}: {y}",
            dataPoints: dataPoints
        }]
    });

    chart.render();
}

chartType?.addEventListener("change", function () {
    renderChart();
});
renderChart();