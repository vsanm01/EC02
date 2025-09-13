// cart-manager.js
// Shopping cart management functionality

window.CartManager = {
    // Initialize cart manager
    init: function() {
        this.setupEventListeners();
        this.createOverlay();
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        // Close cart when clicking overlay
        document.addEventListener('click', (e) => {
            if (e.target.id === 'cartOverlay') {
                this.closeCart();
            }
        });
        
        // Handle escape key to close cart
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeCart();
            }
        });
        
        // Prevent cart from closing when clicking inside
        const cartSidebar = document.getElementById('cartSidebar');
        if (cartSidebar) {
            cartSidebar.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }
    },
    
    // Create overlay element
    createOverlay: function() {
        if (!document.getElementById('cartOverlay')) {
            const overlay = document.createElement('div');
            overlay.id = 'cartOverlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 1999;
                display: none;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            document.body.appendChild(overlay);
        }
    },
    
    // Toggle cart visibility
    toggleCart: function() {
        const cartSidebar = document.getElementById('cartSidebar');
        if (!cartSidebar) return;
        
        if (cartSidebar.classList.contains('open')) {
            this.closeCart();
        } else {
            this.openCart();
        }
    },
    
    // Open cart
    openCart: function() {
        const cartSidebar = document.getElementById('cartSidebar');
        const overlay = document.getElementById('cartOverlay');
        
        if (cartSidebar) {
            cartSidebar.classList.add('open');
            document.body.style.overflow = 'hidden';
        }
        
        if (overlay) {
            overlay.style.display = 'block';
            setTimeout(() => {
                overlay.style.opacity = '1';
            }, 10);
        }
        
        // Update cart display
        if (window.ECommerceCore) {
            window.ECommerceCore.updateCartUI();
        }
    },
    
    // Close cart
    closeCart: function() {
        const cartSidebar = document.getElementById('cartSidebar');
        const overlay = document.getElementById('cartOverlay');
        
        if (cartSidebar) {
            cartSidebar.classList.remove('open');
            document.body.style.overflow = '';
        }
        
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
            }, 300);
        }
    },
    
    // Add item with animation
    addItemWithAnimation: function(productId) {
        if (window.ECommerceCore) {
            window.ECommerceCore.addToCart(productId);
            this.showAddToCartFeedback();
        }
    },
    
    // Show add to cart feedback
    showAddToCartFeedback: function() {
        // Create temporary notification
        const notification = document.createElement('div');
        notification.textContent = 'Item added to cart!';
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 12px 20px;
            border-radius: 5px;
            z-index: 9999;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Hide and remove notification
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 2000);
    },
    
    // Update cart item quantity with validation
    updateQuantity: function(productId, quantity) {
        if (quantity < 1) {
            this.confirmRemoveItem(productId);
            return;
        }
        
        if (quantity > 99) {
            this.showWarning('Maximum quantity is 99');
            return;
        }
        
        if (window.ECommerceCore) {
            window.ECommerceCore.updateCartQuantity(productId, quantity);
        }
    },
    
    // Confirm remove item
    confirmRemoveItem: function(productId) {
        if (confirm('Are you sure you want to remove this item from your cart?')) {
            if (window.ECommerceCore) {
                window.ECommerceCore.removeFromCart(productId);
            }
        }
    },
    
    // Show warning message
    showWarning: function(message) {
        const warning = document.createElement('div');
        warning.textContent = message;
        warning.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: #ffc107;
            color: #212529;
            padding: 12px 20px;
            border-radius: 5px;
            z-index: 9999;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(warning);
        
        setTimeout(() => {
            warning.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            warning.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (warning.parentNode) {
                    warning.parentNode.removeChild(warning);
                }
            }, 300);
        }, 3000);
    },
    
    // Clear entire cart with confirmation
    clearCart: function() {
        if (confirm('Are you sure you want to clear your entire cart?')) {
            if (window.ECommerceCore) {
                window.ECommerceCore.clearCart();
            }
        }
    },
    
    // Get formatted cart summary
    getCartSummary: function() {
        if (!window.ECommerceCore || !window.ECommerceCore.cart.length) {
            return 'Your cart is empty';
        }
        
        const items = window.ECommerceCore.cart.map(item => 
            `${item.name} x${item.quantity} - ${window.ECommerceCore.formatCurrency(item.price * item.quantity)}`
        );
        
        const total = window.ECommerceCore.getCartTotal();
        
        return items.join('\n') + `\n\nTotal: ${window.ECommerceCore.formatCurrency(total)}`;
    },
    
    // Save cart for later
    saveCartForLater: function() {
        if (window.ECommerceCore && window.ECommerceCore.cart.length > 0) {
            const cartData = JSON.stringify(window.ECommerceCore.cart);
            localStorage.setItem('saved_cart_' + Date.now(), cartData);
            this.showMessage('Cart saved for later!', 'success');
        }
    },
    
    // Show message helper
    showMessage: function(message, type = 'info') {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        
        const msgElement = document.createElement('div');
        msgElement.textContent = message;
        msgElement.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 12px 20px;
            border-radius: 5px;
            z-index: 9999;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(msgElement);
        
        setTimeout(() => {
            msgElement.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            msgElement.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (msgElement.parentNode) {
                    msgElement.parentNode.removeChild(msgElement);
                }
            }, 300);
        }, 3000);
    }
};

// Initialize cart manager when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        CartManager.init();
    });
} else {
    CartManager.init();
}