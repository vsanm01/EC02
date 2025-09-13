// ecommerce-core.js
// Core eCommerce functionality for Blogger theme

window.ECommerceCore = {
    // Configuration
    config: {
        whatsappNumber: '+1234567890', // Change this to your WhatsApp number
        currency: '$',
        storeName: 'My Store'
    },
    
    // Sample products data (replace with your actual products)
    products: [
        {
            id: 1,
            name: 'Smartphone Pro Max',
            price: 999.99,
            image: 'https://via.placeholder.com/300x200/007bff/ffffff?text=Phone',
            category: 'electronics'
        },
        {
            id: 2,
            name: 'Wireless Headphones',
            price: 199.99,
            image: 'https://via.placeholder.com/300x200/28a745/ffffff?text=Headphones',
            category: 'electronics'
        },
        {
            id: 3,
            name: 'Designer T-Shirt',
            price: 49.99,
            image: 'https://via.placeholder.com/300x200/dc3545/ffffff?text=T-Shirt',
            category: 'fashion'
        },
        {
            id: 4,
            name: 'Running Shoes',
            price: 129.99,
            image: 'https://via.placeholder.com/300x200/ffc107/ffffff?text=Shoes',
            category: 'fashion'
        },
        {
            id: 5,
            name: 'Coffee Maker',
            price: 89.99,
            image: 'https://via.placeholder.com/300x200/17a2b8/ffffff?text=Coffee+Maker',
            category: 'home'
        },
        {
            id: 6,
            name: 'Yoga Mat',
            price: 29.99,
            image: 'https://via.placeholder.com/300x200/6f42c1/ffffff?text=Yoga+Mat',
            category: 'sports'
        },
        {
            id: 7,
            name: 'Programming Book',
            price: 39.99,
            image: 'https://via.placeholder.com/300x200/fd7e14/ffffff?text=Book',
            category: 'books'
        },
        {
            id: 8,
            name: 'Smart Watch',
            price: 299.99,
            image: 'https://via.placeholder.com/300x200/e83e8c/ffffff?text=Watch',
            category: 'electronics'
        },
        {
            id: 9,
            name: 'Denim Jeans',
            price: 79.99,
            image: 'https://via.placeholder.com/300x200/20c997/ffffff?text=Jeans',
            category: 'fashion'
        },
        {
            id: 10,
            name: 'Plant Pot',
            price: 24.99,
            image: 'https://via.placeholder.com/300x200/6c757d/ffffff?text=Plant+Pot',
            category: 'home'
        }
    ],
    
    // Cart data
    cart: [],
    
    // Initialize the eCommerce system
    init: function() {
        this.loadCartFromStorage();
        this.displayProducts();
        this.setupCategoryFilter();
        this.updateCartUI();
        this.setupEventListeners();
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(this.searchProducts.bind(this), 300));
        }
        
        // Category filter
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('category-item')) {
                this.filterByCategory(e.target.dataset.category);
                
                // Update active category
                document.querySelectorAll('.category-item').forEach(item => item.classList.remove('active'));
                e.target.classList.add('active');
            }
        });
    },
    
    // Display products
    displayProducts: function(productsToShow = null) {
        const grid = document.getElementById('productsGrid');
        if (!grid) return;
        
        const products = productsToShow || this.products;
        
        grid.innerHTML = products.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-price">${this.config.currency}${product.price.toFixed(2)}</div>
                    <button class="add-to-cart-btn" onclick="ECommerceCore.addToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    },
    
    // Setup category filter
    setupCategoryFilter: function() {
        const categoryList = document.getElementById('categoryList');
        if (!categoryList) return;
        
        // Get unique categories from products
        const categories = [...new Set(this.products.map(p => p.category))];
        
        // Update category list if needed
        categoryList.innerHTML = `
            <div class="category-item active" data-category="all">All Products</div>
            ${categories.map(cat => `
                <div class="category-item" data-category="${cat}">
                    ${cat.charAt(0).toUpperCase() + cat.slice(1)}
                </div>
            `).join('')}
        `;
    },
    
    // Filter products by category
    filterByCategory: function(category) {
        if (category === 'all') {
            this.displayProducts();
        } else {
            const filtered = this.products.filter(p => p.category === category);
            this.displayProducts(filtered);
        }
    },
    
    // Search products
    searchProducts: function() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        
        if (!searchTerm) {
            this.displayProducts();
            return;
        }
        
        const filtered = this.products.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm)
        );
        
        this.displayProducts(filtered);
    },
    
    // Add product to cart
    addToCart: function(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...product,
                quantity: 1
            });
        }
        
        this.saveCartToStorage();
        this.updateCartUI();
        this.showCartAnimation();
    },
    
    // Remove item from cart
    removeFromCart: function(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCartToStorage();
        this.updateCartUI();
    },
    
    // Update cart quantity
    updateCartQuantity: function(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCartToStorage();
                this.updateCartUI();
            }
        }
    },
    
    // Update cart UI
    updateCartUI: function() {
        const cartCount = document.getElementById('cartCount');
        const cartItems = document.getElementById('cartItems');
        const totalPrice = document.getElementById('totalPrice');
        
        // Update cart count
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        // Update cart items
        if (cartItems) {
            if (this.cart.length === 0) {
                cartItems.innerHTML = '<div style="text-align: center; padding: 2rem; color: #666;">Your cart is empty</div>';
            } else {
                cartItems.innerHTML = this.cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                        <div class="cart-item-info">
                            <div class="cart-item-title">${item.name}</div>
                            <div class="cart-item-price">${this.config.currency}${item.price.toFixed(2)}</div>
                            <div class="quantity-controls">
                                <button class="qty-btn" onclick="ECommerceCore.updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                                <input type="number" class="qty-input" value="${item.quantity}" 
                                       onchange="ECommerceCore.updateCartQuantity(${item.id}, parseInt(this.value))">
                                <button class="qty-btn" onclick="ECommerceCore.updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                            </div>
                            <button class="remove-item" onclick="ECommerceCore.removeFromCart(${item.id})">Remove</button>
                        </div>
                    </div>
                `).join('');
            }
        }
        
        // Update total price
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (totalPrice) {
            totalPrice.textContent = `Total: ${this.config.currency}${total.toFixed(2)}`;
        }
    },
    
    // Show cart animation
    showCartAnimation: function() {
        const cartBtn = document.querySelector('.icon-btn');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1)';
            }, 200);
        }
    },
    
    // Save cart to localStorage
    saveCartToStorage: function() {
        localStorage.setItem('ecommerce_cart', JSON.stringify(this.cart));
    },
    
    // Load cart from localStorage
    loadCartFromStorage: function() {
        const savedCart = localStorage.getItem('ecommerce_cart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
    },
    
    // Clear cart
    clearCart: function() {
        this.cart = [];
        this.saveCartToStorage();
        this.updateCartUI();
    },
    
    // Get cart total
    getCartTotal: function() {
        return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    // Get cart items count
    getCartItemsCount: function() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    },
    
    // Utility function for debouncing
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Format currency
    formatCurrency: function(amount) {
        return `${this.config.currency}${amount.toFixed(2)}`;
    },
    
    // Add product from blog post data
    addProductFromBlogPost: function(postData) {
        const product = {
            id: Date.now() + Math.random(),
            name: postData.title,
            price: parseFloat(postData.price) || 0,
            image: postData.image || 'https://via.placeholder.com/300x200',
            category: postData.category || 'general',
            description: postData.description || ''
        };
        
        this.products.push(product);
        return product;
    }
};

// Global functions for HTML onclick events
function toggleCart() {
    if (window.CartManager) {
        window.CartManager.toggleCart();
    }
}

function openWhatsApp() {
    if (window.WhatsAppIntegration) {
        window.WhatsAppIntegration.openChat();
    }
}

function openCheckoutModal() {
    if (window.CheckoutHandler) {
        window.CheckoutHandler.openModal();
    }
}

function closeCheckoutModal() {
    if (window.CheckoutHandler) {
        window.CheckoutHandler.closeModal();
    }
}

function processOrder() {
    if (window.CheckoutHandler) {
        window.CheckoutHandler.processOrder();
    }
}

function searchProducts() {
    if (window.ECommerceCore) {
        window.ECommerceCore.searchProducts();
    }
}
    