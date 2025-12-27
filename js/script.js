/* ===== SCRIPT PRINCIPAL DE KIRA'S APPLE ===== */
/* ===== FONCTIONS GÉNÉRALES ET COMMUNES ===== */

// Configuration globale
const APP_CONFIG = {
    siteName: "KIRA'S APPLE 🍎",
    whatsappNumber: "221772824635",
    whatsappMessage: "Bonjour KIRA'S APPLE 🍎 je suis intéressé par vos produits",
    currency: "FCFA",
    contactEmail: "contact@kirasapple.sn"
};

// Données des produits (simulées - dans un vrai site, viendrait d'une API)
const PRODUCTS_DATA = [
    // iPhones
    { id: 1, name: "iPhone 11", price: 350000, category: "iphone", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=iPhone+11", description: "128 Go, État excellent" },
    { id: 2, name: "iPhone 12", price: 450000, category: "iphone", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=iPhone+12", description: "128 Go, Neuf sous blister" },
    { id: 3, name: "iPhone 13", price: 550000, category: "iphone", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=iPhone+13", description: "256 Go, Garantie 6 mois" },
    { id: 4, name: "iPhone 14", price: 650000, category: "iphone", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=iPhone+14", description: "128 Go, Dernier modèle" },
    { id: 5, name: "iPhone 14 Pro", price: 750000, category: "iphone", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=iPhone+14+Pro", description: "256 Go, Dynamic Island" },
    
    // Accessoires
    { id: 6, name: "AirPods Pro", price: 150000, category: "accessoire", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=AirPods+Pro", description: "Réduction de bruit active" },
    { id: 7, name: "Chargeur 20W", price: 25000, category: "accessoire", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=Chargeur+20W", description: "Charge rapide officiel Apple" },
    { id: 8, name: "Coque iPhone", price: 15000, category: "accessoire", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=Coque+iPhone", description: "Silicone officielle Apple" },
    { id: 9, name: "Watch Series 8", price: 300000, category: "accessoire", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=Watch+Series+8", description: "GPS, 41mm, Écran Retina" },
    { id: 10, name: "Câble USB-C", price: 12000, category: "accessoire", image: "https://placehold.co/400x300/1a1a1a/ffffff?text=Câble+USB-C", description: "Câble officiel 2m" }
];

// Fonction d'initialisation
function init() {
    console.log(`${APP_CONFIG.siteName} - Initialisation...`);
    
    // Gestion du menu mobile
    setupMobileMenu();
    
    // Mettre à jour le compteur du panier
    updateCartCount();
    
    // Charger les produits si la page les nécessite
    if (document.getElementById('productsContainer')) {
        loadProducts();
    }
    
    // Afficher l'année en cours dans le footer
    updateCurrentYear();
    
    console.log(`${APP_CONFIG.siteName} - Prêt !`);
}

// Configuration du menu mobile
function setupMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            // Changer l'icône
            const icon = this.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Fermer le menu en cliquant sur un lien
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.querySelector('i').classList.remove('fa-times');
                menuToggle.querySelector('i').classList.add('fa-bars');
            });
        });
    }
}

// Formater les prix (ajouter des espaces pour milliers)
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Charger les produits dans la page boutique
function loadProducts() {
    const container = document.getElementById('productsContainer');
    if (!container) return;
    
    // Filtrer par catégorie si demandé
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    
    let productsToShow = PRODUCTS_DATA;
    if (category) {
        productsToShow = PRODUCTS_DATA.filter(product => product.category === category);
    }
    
    // Vider le conteneur
    container.innerHTML = '';
    
    if (productsToShow.length === 0) {
        container.innerHTML = `
            <div class="no-products">
                <i class="fas fa-box-open"></i>
                <h3>Aucun produit disponible</h3>
                <p>Veuillez vérifier ultérieurement.</p>
            </div>
        `;
        return;
    }
    
    // Créer les cartes produits
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });
}

// Créer une carte produit
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-id', product.id);
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-category">${product.category === 'iphone' ? 'iPhone' : 'Accessoire'}</div>
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">${formatPrice(product.price)} ${APP_CONFIG.currency}</div>
            <button class="btn btn-add-to-cart" onclick="addToCart(${product.id}, '${product.name}', ${product.price}, '${product.image}')">
                <i class="fas fa-cart-plus"></i> Ajouter au panier
            </button>
        </div>
    `;
    
    return card;
}

// Mettre à jour le compteur du panier
function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Mettre à jour tous les compteurs
    const counters = document.querySelectorAll('.cart-count, #cartCount, #floatingCartCount');
    counters.forEach(counter => {
        if (counter) counter.textContent = count;
    });
    
    // Afficher/masquer le badge
    const badges = document.querySelectorAll('.cart-count');
    badges.forEach(badge => {
        if (count > 0) {
            badge.style.display = 'inline-flex';
        } else {
            badge.style.display = 'none';
        }
    });
    
    return count;
}

// Mettre à jour l'année en cours dans le footer
function updateCurrentYear() {
    const yearElements = document.querySelectorAll('.current-year');
    const currentYear = new Date().getFullYear();
    
    yearElements.forEach(element => {
        element.textContent = currentYear;
    });
}

// Afficher une notification
function showNotification(message, type = 'success') {
    // Créer la notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Ajouter au DOM
    document.body.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Fermer au clic
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    });
    
    // Fermer automatiquement après 3 secondes
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 3000);
}

// Fonction pour ajouter un produit au panier (appelée depuis HTML)
function addToCart(productId, productName, productPrice, productImage) {
    const cart = getCart();
    
    // Vérifier si le produit est déjà dans le panier
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
    }
    
    // Sauvegarder le panier
    saveCart(cart);
    
    // Mettre à jour le compteur
    updateCartCount();
    
    // Afficher une notification
    showNotification(`${productName} ajouté au panier !`);
    
    // Animation sur le bouton
    const button = event.target;
    button.innerHTML = '<i class="fas fa-check"></i> Ajouté !';
    button.style.backgroundColor = '#2db54d';
    
    setTimeout(() => {
        button.innerHTML = '<i class="fas fa-cart-plus"></i> Ajouter au panier';
        button.style.backgroundColor = '';
    }, 1500);
}

// Obtenir le panier depuis localStorage
function getCart() {
    const cart = localStorage.getItem('kiraAppleCart');
    return cart ? JSON.parse(cart) : [];
}

// Sauvegarder le panier dans localStorage
function saveCart(cart) {
    localStorage.setItem('kiraAppleCart', JSON.stringify(cart));
}

// Vider le panier
function clearCart() {
    localStorage.removeItem('kiraAppleCart');
    updateCartCount();
}

// Initialiser quand le DOM est chargé
document.addEventListener('DOMContentLoaded', init);

// Exposer les fonctions globales nécessaires
window.addToCart = addToCart;
window.clearCart = clearCart;
window.formatPrice = formatPrice;

// Ajouter du CSS pour les notifications
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        transform: translateX(150%);
        transition: transform 0.3s ease;
        max-width: 350px;
        border-left: 4px solid #34c759;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-warning {
        border-left-color: #ff9500;
    }
    
    .notification i {
        font-size: 1.2rem;
    }
    
    .notification-success i {
        color: #34c759;
    }
    
    .notification-warning i {
        color: #ff9500;
    }
    
    .notification span {
        flex: 1;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: #666;
        cursor: pointer;
        padding: 0;
        font-size: 0.9rem;
    }
`;

// Injecter les styles des notifications
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);
