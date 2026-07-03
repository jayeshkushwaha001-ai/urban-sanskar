document.addEventListener('DOMContentLoaded', () => {
    // --- EXISTING NAVBAR DRAWER ACTIONS CODE ---
    const openMenuBtn = document.getElementById('menu-open-btn');
    const closeMenuBtn = document.getElementById('menu-close-btn');
    const drawerOverlay = document.getElementById('mobile-drawer-overlay');
    const navDrawer = document.getElementById('mobile-nav-drawer');

    function openMobileDrawer() {
        navDrawer.classList.add('is-open');
        drawerOverlay.classList.add('is-visible');
        document.body.style.overflow = 'hidden';
        history.pushState({ mobileMenuState: 'activeOpen' }, '');
    }

    function closeMobileDrawer() {
        navDrawer.classList.remove('is-open');
        drawerOverlay.classList.remove('is-visible');
        document.body.style.overflow = '';
        if (history.state && history.state.mobileMenuState === 'activeOpen') {
            history.back();
        }
    }

    if (openMenuBtn && closeMenuBtn && drawerOverlay && navDrawer) {
        openMenuBtn.addEventListener('click', openMobileDrawer);
        closeMenuBtn.addEventListener('click', closeMobileDrawer);
        drawerOverlay.addEventListener('click', closeMobileDrawer);
    }

    window.addEventListener('popstate', (nativeEvent) => {
        if (navDrawer && navDrawer.classList.contains('is-open')) {
            navDrawer.classList.remove('is-open');
            if (drawerOverlay) drawerOverlay.classList.remove('is-visible');
            document.body.style.overflow = '';
        }
    });

    // --- NEW: CINEMATIC HERO REVEAL ENGINE ---
    const heroSection = document.getElementById('hero-section');

    if (heroSection) {
        // Micro-delay ensures the browser has rendered elements cleanly before executing the transition
        setTimeout(() => {
            heroSection.classList.add('is-activated');
        }, 150);
    }
});

// --- NEW: BEST SELLERS HORIZONTAL SCROLL ACTION ---
const sliderTrack = document.getElementById('product-slider-track');
const leftArrow = document.getElementById('slide-left-btn');
const rightArrow = document.getElementById('slide-right-btn');

if (sliderTrack && leftArrow && rightArrow) {
    // Calculates optimal slide jump width based on current card sizes layout dynamically
    const getScrollAmount = () => {
        const firstCard = sliderTrack.querySelector('.product-card');
        return firstCard ? firstCard.clientWidth + 30 : 320; // card width + gap value
    };

    rightArrow.addEventListener('click', () => {
        sliderTrack.scrollLeft += getScrollAmount();
    });

    leftArrow.addEventListener('click', () => {
        sliderTrack.scrollLeft -= getScrollAmount();
    });
}

// --- NEW: PRODUCT DETAIL PAGE GALLERY SWITCHER ---
const thumbnails = document.querySelectorAll('.thumb-img');
const stageDisplay = document.getElementById('stage-display-img');

if (thumbnails.length > 0 && stageDisplay) {
    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => {
            // Swap image resource source
            stageDisplay.src = thumb.src;
            stageDisplay.alt = thumb.alt;

            // Toggle active visualization indicators
            thumbnails.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });
}

// --- NEW: LOGICAL SIZE BUTTON PICKER MATRIX ---
const sizeChips = document.querySelectorAll('.size-chip-btn');
if (sizeChips.length > 0) {
    sizeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            sizeChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });
}



// 1. MASTER DATABASE OBJECT
const productsData = {
    "classic-ivory": {
        title: "Classic Ivory Co-ord Set",
        price: "₹4,250",
        category: "coord-sets",
        desc: "A sublime celebration of raw linen luxury. This co-ordinated ensemble features a structured drop-shoulder tunic paired with relaxed, tailored trousers.",
        images: ["image_dd7bc5.jpg", "image_dd7c47.jpg", "image_dd7c9b.jpg", "image_dab66d.jpg"]
    },
    "earthy-olive": {
        title: "Earthy Olive Linen Shirt",
        price: "₹2,890",
        category: "linen-shirts",
        desc: "Breathing life into slow-fashion staples. Hand-spun premium fibers curated painstakingly for unparalleled comfort and structured daily luxury.",
        images: ["image_dd7c47.jpg", "image_dd7bc5.jpg", "image_dd7c9b.jpg", "image_dab66d.jpg"]
    },
    "charcoal-kurta": {
        title: "Artisanal Charcoal Kurta",
        price: "₹3,400",
        category: "kurtas",
        desc: "Classic silhouettes redefined with a modern minimalist lexicon. Crafted with premium handloom cotton-linen blend that honors generational craftsmanship.",
        images: ["image_dd7c9b.jpg", "image_dd7bc5.jpg", "image_dd7c47.jpg", "image_dab66d.jpg"]
    },
    "terracotta-resort": {
        title: "Terracotta Resort Tunic",
        price: "₹3,150",
        category: "coord-sets",
        desc: "Fluid, unrestricted expressions of fine tailoring. Designed specifically for the discerning eye that thrives in raw organic luxury and beach getaways.",
        images: ["image_dab66d.jpg", "image_dd7bc5.jpg", "image_dd7c47.jpg", "image_dd7c9b.jpg"]
    }
};

// 2. MAIN FUNCTION: Jo poore page ka data instantly badal dega
function loadProductDetails(productId) {
    if (!productsData[productId]) return;
    const product = productsData[productId];

    // Check if we are on the product detail page elements
    const titleEl = document.getElementById('dyn-title');
    if (!titleEl) return; // If elements don't exist (like on homepage), stop execution

    // Dynamic Text Update
    titleEl.innerText = product.title;
    document.getElementById('dyn-price').innerText = product.price;
    document.getElementById('dyn-desc').innerText = product.desc;
    document.title = `${product.title} | Urban Sanskar`;

    // Main Stage Image Update
    const stageImg = document.getElementById('stage-display-img');
    if (stageImg) stageImg.src = product.images[0];

    // Thumbnails Update
    const thumbs = document.querySelectorAll('.thumb-img');
    thumbs.forEach((thumb, index) => {
        if (product.images[index]) {
            thumb.src = product.images[index];
            if (index === 0) thumb.classList.add('active');
            else thumb.classList.remove('active');
        }
    });

    // Browser ka URL status bar badalna bina page reload kiye
    const newUrl = `${window.location.pathname}?id=${productId}`;
    window.history.pushState({ id: productId }, '', newUrl);

    // Dynamic Recommendations Refresh karna
    generateRecommendations(product.category, productId);

    // Page ko scroll karke upar le jana taaki naya product top se dikhe
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 3. RECOMMENDATIONS GENERATOR
function generateRecommendations(currentCategory, currentProductId) {
    const recTrack = document.getElementById('rec-slider-track');
    if (!recTrack) return;

    recTrack.innerHTML = ""; // Purana data saaf krna

    let matchCount = 0;

    // Loop 1: Same category waale products dhoondna
    for (const key in productsData) {
        if (productsData[key].category === currentCategory && key !== currentProductId) {
            matchCount++;
            recTrack.innerHTML += createCardHTML(key, productsData[key]);
        }
    }

    // Loop 2: Backup Rule - Agar category me koi aur item nahi hai, toh baki items dikhao
    if (matchCount === 0) {
        for (const key in productsData) {
            if (key !== currentProductId) {
                recTrack.innerHTML += createCardHTML(key, productsData[key]);
            }
        }
    }
}

// Helper function to create HTML template for recommendation cards
function createCardHTML(key, item) {
    // Note: href me javascript:void(0) diya hai aur onclick par loadProductDetails trigger kiya hai instantly badalne ke liye
    return `
        <a href="javascript:void(0);" onclick="loadProductDetails('${key}')" class="product-card">
            <div class="prod-image-holder">
                <img src="${item.images[0]}" class="prod-main-img" alt="${item.title}">
            </div>
            <div class="prod-details-meta">
                <h4 class="prod-display-name">${item.title}</h4>
                <span class="prod-display-price">${item.price}</span>
            </div>
        </a>
    `;
}

// 4. INITIALIZATION ON PAGE LOAD
document.addEventListener("DOMContentLoaded", () => {
    // URL se product id uthana
    const urlParams = new URLSearchParams(window.location.search);
    let productId = urlParams.get('id');

    // Default fall back agar koi id na mile
    if (!productId) productId = 'classic-ivory';

    // Page load par product details render karna
    loadProductDetails(productId);

    // Standard Image Gallery Thumbnail Clicks
    const thumbnails = document.querySelectorAll('.thumb-img');
    const stageDisplay = document.getElementById('stage-display-img');

    if (thumbnails.length > 0 && stageDisplay) {
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', () => {
                stageDisplay.src = thumb.src;
                stageDisplay.alt = thumb.alt;
                thumbnails.forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
            });
        });
    }

    // Size Picker Logic
    const sizeChips = document.querySelectorAll('.size-chip-btn');
    if (sizeChips.length > 0) {
        sizeChips.forEach(chip => {
            chip.addEventListener('click', () => {
                sizeChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
            });
        });
    }
});