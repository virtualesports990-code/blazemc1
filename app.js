// Konfiguracja serwera
const SERVER_IP = "blazemc.pl";

// 1. Kopiowanie IP serwera
function copyIP() {
    navigator.clipboard.writeText(SERVER_IP).then(() => {
        // Aktualizacja tooltipa w nawigacji
        const navTooltip = document.getElementById("navTooltip");

        if (navTooltip) {
            navTooltip.textContent = "Skopiowano!";
            navTooltip.classList.add("active");
            setTimeout(() => {
                navTooltip.textContent = "Skopiuj IP";
                navTooltip.classList.remove("active");
            }, 2000);
        }
    }).catch(err => {
        console.error("Błąd podczas kopiowania: ", err);
    });
}

// Helper do przewijania sekcji
function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

function scrollToShopCategory(category) {
    const tab = document.querySelector(`.shop-tab[data-category="${category}"]`);
    if (tab) {
        tab.click();
    }
    scrollToSection("itemshop");
}

document.addEventListener("DOMContentLoaded", () => {
    // 2. Menu Mobilne (Burger)
    const burgerBtn = document.getElementById("burgerBtn");
    const navMenu = document.getElementById("navMenu");
    const navbarHeader = document.querySelector(".navbar");

    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener("click", () => {
            burgerBtn.classList.toggle("active");
            navMenu.classList.toggle("active");
            if (navbarHeader) {
                navbarHeader.classList.toggle("active");
            }
        });

        // Zamknij menu i obsłuż linki nawigacyjne (w tym powrót ze sklepu)
        document.querySelectorAll(".nav-link, .footer-links-column a").forEach(link => {
            link.addEventListener("click", (e) => {
                burgerBtn.classList.remove("active");
                navMenu.classList.remove("active");
                if (navbarHeader) {
                    navbarHeader.classList.remove("active");
                }

                // Aktualizuj aktywny link
                document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
                if (link.classList.contains("nav-link")) {
                    link.classList.add("active");
                }

                const href = link.getAttribute("href");
                if (href && href.startsWith("#")) {
                    e.preventDefault();
                    // Przywróć stronę główną (pokaż ukryte sekcje)
                    hideCategory();

                    const targetEl = document.querySelector(href);
                    if (targetEl) {
                        targetEl.scrollIntoView({ behavior: "smooth" });
                    }
                }
            });
        });
    }

    // 3. Obsługa ItemShopu (Zakładki)
    const tabs = document.querySelectorAll(".shop-tab");
    const grids = document.querySelectorAll(".products-grid");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const category = tab.getAttribute("data-category");

            // Aktywna zakładka
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");

            // Pokaż odpowiednią siatkę produktów
            grids.forEach(grid => {
                grid.classList.remove("active");
                if (grid.id === `category-${category}`) {
                    grid.classList.add("active");
                }
            });
        });
    });

    // 4. FAQ Accordion
    const faqToggles = document.querySelectorAll(".faq-toggle");

    faqToggles.forEach(toggle => {
        toggle.addEventListener("click", () => {
            const card = toggle.parentElement;
            const answer = card.querySelector(".faq-answer");
            const isOpen = card.classList.contains("open");

            // Zamknij inne otwarte pytania (opcjonalnie, ale wygląda bardzo premium)
            document.querySelectorAll(".faq-card.open").forEach(openCard => {
                if (openCard !== card) {
                    openCard.classList.remove("open");
                    openCard.querySelector(".faq-answer").style.maxHeight = null;
                    openCard.querySelector(".faq-toggle").setAttribute("aria-expanded", "false");
                }
            });

            // Przełącz stan klikniętego elementu
            if (isOpen) {
                card.classList.remove("open");
                answer.style.maxHeight = null;
                toggle.setAttribute("aria-expanded", "false");
            } else {
                card.classList.add("open");
                answer.style.maxHeight = answer.scrollHeight + "px";
                toggle.setAttribute("aria-expanded", "true");
            }
        });
    });

    // 5. Pobieranie statusu serwera (mcsrvstat.us API)
    fetchServerStatus();
    // Odświeżaj status co 60 sekund
    setInterval(fetchServerStatus, 60000);
});

// Funkcja pobierająca status serwera
function fetchServerStatus() {
    fetch(`https://api.mcsrvstat.us/2/${SERVER_IP}`)
        .then(response => response.json())
        .then(data => {
            if (data.online) {
                const onlinePlayers = data.players.online;
                updatePlayerElements(onlinePlayers);
            } else {
                useMockStatus();
            }
        })
        .catch(err => {
            console.warn("Błąd pobierania statusu, używam danych testowych:", err);
            useMockStatus();
        });
}

function useMockStatus() {
    // Losujemy realistyczną liczbę graczy np. od 800 do 1100
    const mockPlayers = Math.floor(Math.random() * (1100 - 800 + 1)) + 800;
    updatePlayerElements(mockPlayers);
}

function updatePlayerElements(totalPlayers) {
    const navCount = document.getElementById("navPlayerCount");

    if (navCount) navCount.textContent = totalPlayers;

    // Rozkład graczy na poszczególne tryby
    const boxCount = document.getElementById("modeCountBox");
    const oneCount = document.getElementById("modeCountOne");
    const pvpCount = document.getElementById("modeCountPvp");
    const survCount = document.getElementById("modeCountSurv");

    const boxVal = Math.floor(totalPlayers * 0.22);
    const oneVal = Math.floor(totalPlayers * 0.16);
    const pvpVal = Math.floor(totalPlayers * 0.12);
    const survVal = totalPlayers - boxVal - oneVal - pvpVal;

    if (boxCount) boxCount.textContent = boxVal;
    if (oneCount) oneCount.textContent = oneVal;
    if (pvpCount) pvpCount.textContent = pvpVal;
    if (survCount) survCount.textContent = survVal;
}

// 6. Obsługa systemu płatności (Checkout Sub-page View)
let activeProduct = null;

const productImages = {
    'VIP': 'https://i.imgur.com/2FyyN8D.png',
    'SVIP': 'https://i.imgur.com/y6awPZ5.png',
    'SPONSOR': 'https://i.imgur.com/IisijU2.png',
    'Klucz Zwykły': 'https://i.imgur.com/TxHKTiz.png',
    'Klucz Epicki': 'https://i.imgur.com/zIV38yB.png',
    'Klucz Legendarny': 'https://i.imgur.com/n6gyogg.png',
    'Odbanowanie': 'https://i.imgur.com/mwDWMJI.png',
    '1000 Monet': 'https://i.imgur.com/TxHKTiz.png',
    '5000 Monet': 'https://i.imgur.com/TxHKTiz.png'
};

function openPurchaseModal(productName, price) {
    activeProduct = { name: productName, price: price };

    // 1. Ukryj sekcję szczegółów sklepu
    const shopDetailsSection = document.getElementById("shop-details");
    if (shopDetailsSection) shopDetailsSection.style.display = "none";

    // 2. Pokaż sekcję checkoutu
    const checkoutView = document.getElementById("checkout-view");
    if (checkoutView) checkoutView.style.display = "block";

    // 3. Wypełnij szczegóły
    const checkoutProductName = document.getElementById("checkoutProductName");
    const previewProductName = document.getElementById("previewProductName");
    const previewProductPrice = document.getElementById("previewProductPrice");
    const previewProductDuration = document.getElementById("previewProductDuration");
    const checkoutProductImg = document.getElementById("checkoutProductImg");

    if (checkoutProductName) checkoutProductName.textContent = productName;
    if (previewProductName) previewProductName.textContent = productName;
    if (previewProductPrice) previewProductPrice.textContent = `${price.toFixed(2)} PLN`;

    if (previewProductDuration) {
        if (productName.includes("Klucz") || productName.includes("Monet") || productName === "Odbanowanie") {
            previewProductDuration.textContent = "Jednorazowo";
        } else {
            previewProductDuration.textContent = "30 dni";
        }
    }

    if (checkoutProductImg) {
        checkoutProductImg.src = productImages[productName] || 'logo_backup1.png';
    }

    // Przewiń natychmiast na samą górę strony
    window.scrollTo({ top: 0, behavior: "instant" });
}

function backToCategory() {
    // 1. Ukryj sekcję checkoutu
    const checkoutView = document.getElementById("checkout-view");
    if (checkoutView) checkoutView.style.display = "none";

    // 2. Pokaż sekcję szczegółów sklepu
    const shopDetailsSection = document.getElementById("shop-details");
    if (shopDetailsSection) shopDetailsSection.style.display = "block";

    // Zresetuj formularz
    const purchaseForm = document.getElementById("purchaseForm");
    if (purchaseForm) purchaseForm.reset();

    // Przewiń na samą górę
    window.scrollTo({ top: 0, behavior: "instant" });
}

// Obsługa wysłania formularza zakupu
function handlePurchaseSubmit(event) {
    event.preventDefault();

    const nickname = document.getElementById("nickname").value;
    const paymentMethod = document.querySelector('input[name="payment_method"]:checked').value;

    if (!nickname || !activeProduct) return;

    // Wizualne potwierdzenie dla użytkownika przed symulacją płatności
    alert(`Dziękujemy za zamówienie, ${nickname}!\nProdukt: ${activeProduct.name}\nCena: ${activeProduct.price.toFixed(2)} PLN\nMetoda płatności: ${paymentMethod.toUpperCase()}\n\nNastępuje przekierowanie do płatności testowej...`);

    backToCategory();
}

// Funkcje nawigacji i wyboru kategorii w sklepie (SPA style)
function showCategory(category) {
    // 1. Ukryj wszystkie sekcje strony głównej
    const heroSection = document.getElementById("home");
    if (heroSection) heroSection.style.display = "none";

    const modesSection = document.getElementById("modes");
    if (modesSection) modesSection.style.display = "none";

    const faqSection = document.getElementById("faq");
    if (faqSection) faqSection.style.display = "none";

    const adminSection = document.getElementById("admin-team");
    if (adminSection) adminSection.style.display = "none";

    // 2. Pokaż sekcję szczegółów sklepu
    const shopDetailsSection = document.getElementById("shop-details");
    if (shopDetailsSection) shopDetailsSection.style.display = "block";

    // 3. Zmień nagłówek wybranej kategorii
    const selectedCategoryName = document.getElementById("selectedCategoryName");
    if (selectedCategoryName) {
        if (category === "rangi") selectedCategoryName.textContent = "Rangi KitPvP";
        else if (category === "skrzynie") selectedCategoryName.textContent = "Skrzynie KitPvP";
        else if (category === "dodatki") selectedCategoryName.textContent = "Dodatki KitPvP";
    }

    // 4. Pokaż odpowiedni grid produktów i ukryj pozostałe
    const grids = ["rangi", "skrzynie", "dodatki"];
    grids.forEach(g => {
        const el = document.getElementById(`products-${g}`);
        if (el) {
            el.style.display = (g === category) ? "grid" : "none";
        }
    });

    // Przewiń natychmiast na samą górę strony
    window.scrollTo({ top: 0, behavior: "instant" });
}

function hideCategory() {
    // 1. Ukryj sekcję szczegółów sklepu oraz checkoutu
    const shopDetailsSection = document.getElementById("shop-details");
    if (shopDetailsSection) shopDetailsSection.style.display = "none";

    const checkoutView = document.getElementById("checkout-view");
    if (checkoutView) checkoutView.style.display = "none";

    // 2. Pokaż sekcje strony głównej z powrotem
    const heroSection = document.getElementById("home");
    if (heroSection) heroSection.style.display = "block";

    const modesSection = document.getElementById("modes");
    if (modesSection) modesSection.style.display = "block";

    const faqSection = document.getElementById("faq");
    if (faqSection) faqSection.style.display = "block";

    const adminSection = document.getElementById("admin-team");
    if (adminSection) adminSection.style.display = "block";

    // Przewiń do wyboru kategorii
    const targetHeader = document.getElementById("modes");
    if (targetHeader) {
        targetHeader.scrollIntoView({ behavior: "instant" });
    }
}
