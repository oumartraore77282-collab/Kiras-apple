/* ===== GESTION DU PANIER DE KIRA'S APPLE ===== */
/* ===== FONCTIONS SPÉCIFIQUES AU PANIER ===== */

// Configuration du panier
const CART_CONFIG = {
    shippingCost: 5000, // 5000 FCFA pour la livraison
    freeShippingThreshold: 200000, // Livraison gratuite à partir de 200 000 FCFA
    taxRate: 0 // Pas de TVA pour l'exemple
};

// Initialiser le panier
function initCart() {
    console.log("Initialisation du panier...");
    
    // Charger le panier si on est sur la page panier
    if (window.location.pathname.includes('panier.html') || 
        document.getElementById('cartItems')) {
        loadCartItems();
        setupCartEvents();
    }
    
    // Mettre à jour le total si l'élément existe
    updateCartTotal();
}

// Charger les articles du panier
function loadCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartNotEmpty = document.getElementById('cartNotEmpty');
    
    if (!cartItemsContainer) return;
    
    const cart = getCart();
    
    if (cart.length === 0) {
        // Panier vide
        if (cartEmpty) cartEmpty.classList.remove('hidden');
        if (cartNotEmpty) cartNotEmpty.classList.add('hidden');
        cartItemsContainer.innerHTML = '';
    } else {
        // Panier non vide
        if (cartEmpty) cartEmpty.classList.add('hidden');
        if (cartNotEmpty) cartNotEmpty.classList.remove('hidden');
        
        // Générer le HTML pour chaque article
        let cartHTML = '';
        let subtotal = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            cartHTML += `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">${formatPrice(item.price)} FCFA</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn minus" onclick="updateQuantity(${item.id}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" onclick="updateQuantity(${item.id}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="cart-item-total">
                        ${formatPrice(itemTotal)} FCFA
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        
        cartItemsContainer.innerHTML = cartHTML;
        
        // Mettre à jour les totaux
        updateCartTotals(subtotal);
    }
}

// Mettre à jour la quantité d'un article
function updateQuantity(productId, change) {
    const cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        
        // Supprimer si quantité = 0
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
            showNotification("Article supprimé du panier", "warning");
        } else {
            showNotification("Quantité mise à jour");
        }
        
        // Sauvegarder et recharger
        saveCart(cart);
        loadCartItems();
        updateCartCount();
        updateCartTotal();
    }
}

// Supprimer un article du panier
function removeFromCart(productId) {
    if (!confirm("Voulez-vous vraiment supprimer cet article du panier ?")) {
        return;
    }
    
    const cart = getCart();
    const updatedCart = cart.filter(item => item.id !== productId);
    
    saveCart(updatedCart);
    showNotification("Article supprimé du panier", "warning");
    loadCartItems();
    updateCartCount();
    updateCartTotal();
}

// Mettre à jour les totaux du panier
function updateCartTotals(subtotal) {
    // Calculer les frais de livraison
    let shipping = CART_CONFIG.shippingCost;
    if (subtotal >= CART_CONFIG.freeShippingThreshold) {
        shipping = 0;
    }
    
    // Calculer le total
    const total = subtotal + shipping;
    
    // Mettre à jour l'affichage
    const subtotalElement = document.getElementById('cartSubtotal');
    const shippingElement = document.getElementById('cartShipping');
    const totalElement = document.getElementById('cartTotal');
    
    if (subtotalElement) subtotalElement.textContent = `${formatPrice(subtotal)} FCFA`;
    if (shippingElement) {
        if (shipping === 0) {
            shippingElement.innerHTML = '<span style="color:#34c759;">Gratuite !</span>';
        } else {
            shippingElement.textContent = `${formatPrice(shipping)} FCFA`;
        }
    }
    if (totalElement) totalElement.textContent = `${formatPrice(total)} FCFA`;
    
    // Afficher/masquer le message de livraison gratuite
    const freeShippingMsg = document.getElementById('freeShippingMsg');
    if (freeShippingMsg) {
        if (subtotal >= CART_CONFIG.freeShippingThreshold) {
            freeShippingMsg.classList.add('hidden');
        } else {
            freeShippingMsg.classList.remove('hidden');
            const remaining = CART_CONFIG.freeShippingThreshold - subtotal;
            freeShippingMsg.innerHTML = `<i class="fas fa-shipping-fast"></i> Plus que ${formatPrice(remaining)} FCFA pour la livraison gratuite !`;
        }
    }
}

// Mettre à jour le total dans le header si présent
function updateCartTotal() {
    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    const cartTotalElement = document.getElementById('headerCartTotal');
    if (cartTotalElement) {
        if (subtotal > 0) {
            cartTotalElement.textContent = `Total : ${formatPrice(subtotal)} FCFA`;
            cartTotalElement.classList.remove('hidden');
        } else {
            cartTotalElement.classList.add('hidden');
        }
    }
}

// Configurer les événements du panier
function setupCartEvents() {
    // Bouton vider le panier
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', function() {
            if (confirm("Voulez-vous vraiment vider tout votre panier ?")) {
                clearCart();
                loadCartItems();
                showNotification("Panier vidé", "warning");
            }
        });
    }
    
    // Bouton commander
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            const cart = getCart();
            if (cart.length === 0) {
                alert("Votre panier est vide !");
                return;
            }
            
            // Préparer le message de commande
            let message = `*COMMANDE KIRA'S APPLE 🍎*\n\n`;
            message += `Date : ${new Date().toLocaleDateString('fr-FR')}\n`;
            message += `Heure : ${new Date().toLocaleTimeString('fr-FR')}\n\n`;
            message += `*Articles commandés :*\n`;
            
            let total = 0;
            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;
                message += `• ${item.name} x${item.quantity} : ${formatPrice(itemTotal)} FCFA\n`;
            });
            
            // Ajouter les frais de livraison
            let shipping = CART_CONFIG.shippingCost;
            if (total >= CART_CONFIG.freeShippingThreshold) {
                shipping = 0;
            }
            
            message += `\n*Détails de la commande :*\n`;
            message += `Sous-total : ${formatPrice(total)} FCFA\n`;
            message += `Livraison : ${shipping === 0 ? 'Gratuite' : formatPrice(shipping) + ' FCFA'}\n`;
            message += `*TOTAL : ${formatPrice(total + shipping)} FCFA*\n\n`;
            
            message += `*INSTRUCTIONS DE PAIEMENT :*\n`;
            message += `1. Wave : 77 282 46 35\n`;
            message += `2. Orange Money : 77 282 46 35\n`;
            message += `3. Free Money : 77 282 46 35\n\n`;
            message += `*Après paiement, envoyez la preuve sur WhatsApp*\n`;
            message += `Merci pour votre confiance ! 🍎`;
            
            // Ouvrir WhatsApp avec le message
            const whatsappUrl = `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        });
    }
    
    // Bouton continuer les achats
    const continueShoppingBtn = document.getElementById('continueShoppingBtn');
    if (continueShoppingBtn) {
        continueShoppingBtn.addEventListener('click', function() {
            window.location.href = 'boutique.html';
        });
    }
}

// Initialiser le panier quand le DOM est chargé
document.addEventListener('DOMContentLoaded', function() {
    initCart();
});

// Exposer les fonctions globales du panier
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
