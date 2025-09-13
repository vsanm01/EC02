// product-display.js
// Product display and management functionality

window.ProductDisplay = {
    // Configuration
    config: {
        itemsPerPageDesktop: 5,
        itemsPerPageTablet: 4,
        itemsPerPageMobile: 3,
        lazyLoadOffset: 100,
        animationDuration: 300
    },
    
    // State
    currentPage: 1,
    currentCategory: 'all',
    currentSearch: '',
    isLoading: false,
    
    // Initialize product display
    init: function() {
        this.setupResponsiveGrid();
        this.setupLazyLoading();
        this.setupEventListeners();
        this.setupInfiniteScroll();
    },
    
    // Setup responsive grid
    setupResponsiveGrid: function() {
        const style = document.createElement('style');
        style.textContent = `
            @media (min-width: 1024px) {
                .products-grid {
                    grid-template-columns: repeat(${this.config.itemsPerPageDesktop}, 1fr) !important;
                }
            }
            @media (min-width: 768px) and (max-width: 1023px) {
                .products-grid {
                    grid-template-columns: repeat(${this.config.itemsPerPageTablet}, 1fr) !important;
                }
            }
            @media (max-width: 767px) {
                .products-grid {
                    grid-template-columns: repeat(${this.config.itemsPerPageMobile}, 1fr) !important;
                }
            }
        `;
        document.head.appendChild(style);
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        // Product card hover effects
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest('.product-card')) {
                this.handleProductHover(e.target.closest('.product-card'), true);
            }
        });
        
        document.addEventListener('mouseout', (e) => {
            if (e.target.closest('.product-card')) {
                this.handleProductHover(e.target.closest('.product-card'), false);
            }
        });
        
        // Product click for details
        document.addEventListener('click', (e) => {
            const productCard = e.target.closest('.product-card');
            if (productCard && !e.target.closest('button')) {
                this.showProductDetails(productCard.dataset.productId);
            }
        });
    },
    
    // Setup lazy loading for images
    setupLazyLoading: function() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        observer.unobserve(img);
                    }
                });
            });
            
            // Observe all lazy images
            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    },
    
    // Setup infinite scroll
    setupInfiniteScroll: function() {
        if ('IntersectionObserver' in window) {
            const loadMoreObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !this.isLoading) {
                        this.loadMoreProducts();
                    }
                });
            }, {
                rootMargin: `${this.config.lazyLoadOffset}px`
            });
            
            // Create load more trigger element
            const loadMoreTrigger = document.createElement('div');
            loadMoreTrigger.id = 'loadMoreTrigger';
            loadMoreTrigger.style.height = '10px';
            
            const productsGrid = document.getElementById('productsGrid');
            if (productsGrid && productsGrid.parentNode) {
                productsGrid.parentNode.insertBefore(loadMoreTrigger, productsGrid.nextSibling);
                loadMoreObserver.observe(loadMoreTrigger);
            }
        }
    },
    
    // Handle product hover effects
    handleProductHover: function(productCard, isHovering) {
        const img = productCard.querySelector('.product-image');
        const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
        
        if (isHovering) {
            productCard.style.transform = 'translateY(-5px)';
            productCard.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
            if (img) {
                img.style.transform = 'scale(1.05)';
            }
            if (addToCartBtn) {
                addToCartBtn.style.transform = 'scale(1.05)';
            }
        } else {
            productCard.style.transform = '';
            productCard.style.boxShadow = '';
            if (img) {
                img.style.transform = '';
            }
            if (addToCartBtn) {
                addToCartBtn.style.transform = '';
            }
        }
    },
    
    // Show product details modal
    showProductDetails: function(productId) {
        if (!window.ECommerceCore) return;
        
        const product = window.ECommerceCore.products.find(p => p.id == productId);
        if (!product) return;
        
        // Create modal if it doesn't exist
        let modal = document.getElementById('productModal');
        if (!modal) {
            modal = this.createProductModal();
        }
        
        // Update modal content
        this.updateProductModal(modal, product);
        
        // Show modal
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    },
    
    // Create product details modal
    createProductModal: function() {
        const modal = document.createElement('div');
        modal.id = 'productModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h3 id="modalProductTitle">Product Details</h3>
                    <button class="modal-close" onclick="ProductDisplay.closeProductModal()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
                </div>
                <div class="modal-body">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                        <div>
                            <img id="modalProductImage" style="width: 100%; border-radius: 8px;" alt="Product Image">
                        </div>
                        <div>
                            <div id="modalProductPrice" style="font-size: 1.5rem; font-weight: bold; color: var(--keyColor); margin-bottom: 1rem;"></div>
                            <div id="modalProductCategory" style="background: #f8f9fa; padding: 0.5rem 1rem; border-radius: 20px; display: inline-block; margin-bottom: 1rem; font-size: 0.9rem;"></div>
                            <div id="modalProductDescription" style="margin-bottom: 2rem; line-height: 1.6;"></div>
                            <div style="display: flex; gap: 1rem;">
                                <button id="modalAddToCart" class="add-to-cart-btn" style="flex: 1;">Add to Cart</button>
                                <button id="modalWhatsAppInquiry" style="background: #25d366; color: white; border: none; padding: 0.75rem 1rem; border-radius: 5px; cursor: pointer;">💬 Ask</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeProductModal();
            }
        });
        
        return modal;
    },
    
    // Update product modal content
    updateProductModal: function(modal, product) {
        const title = modal.querySelector('#modalProductTitle');
        const image = modal.querySelector('#modalProductImage');
        const price = modal.querySelector('#modalProductPrice');
        const category = modal.querySelector('#modalProductCategory');
        const description = modal.querySelector('#modalProductDescription');
        const addToCartBtn = modal.querySelector('#modalAddToCart');
        const whatsappBtn = modal.querySelector('#modalWhatsAppInquiry');
        
        if (title) title.textContent = product.name;
        if (image) {
            image.src = product.image;
            image.alt = product.name;
        }
        if (price) price.textContent = window.ECommerceCore.formatCurrency(product.price);
        if (category) category.textContent = product.category.charAt(0).toUpperCase() + product.category.slice(1);
        if (description) description.textContent = product.description || 'No description available.';
        
        if (addToCartBtn) {
            addToCartBtn.onclick = () => {
                window.ECommerceCore.addToCart(product.id);
                this.closeProductModal();
                if (window.CartManager) {
                    window.CartManager.showMessage('Product added to cart!', 'success');
                }
            };
        }
        
        if (whatsappBtn && window.WhatsAppIntegration) {
            whatsappBtn.onclick = () => {
                window.WhatsAppIntegration.sendInquiry(product.id);
            };
        }
    },
    
    // Close product modal
    closeProductModal: function() {
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
        }
    },
    
    // Load more products (for infinite scroll)
    loadMoreProducts: function() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.currentPage++;
        
        // Simulate loading delay
        setTimeout(() => {
            // In a real implementation, this would fetch more products from an API
            this.isLoading = false;
        }, 1000);
    },
    
    // Filter products with animation
    filterProductsWithAnimation: function(filterFn) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;
        
        const productCards = productsGrid.querySelectorAll('.product-card');
        
        // Fade out current products
        productCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9)';
            }, index * 50);
        });
        
        // Wait for fade out animation, then update products
        setTimeout(() => {
            if (window.ECommerceCore) {
                const filteredProducts = window.ECommerceCore.products.filter(filterFn);
                window.ECommerceCore.displayProducts(filteredProducts);
            }
            
            // Fade in new products
            const newCards = productsGrid.querySelectorAll('.product-card');
            newCards.forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, index * 100);
            });
        }, productCards.length * 50 + 200);
    },
    
    // Add product with animation
    addProductWithAnimation: function(product) {
        if (!window.ECommerceCore) return;
        
        window.ECommerceCore.products.push(product);
        
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;
        
        // Create new product card
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.dataset.productId = product.id;
        productCard.style.opacity = '0';
        productCard.style.transform = 'scale(0.8)';
        
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">${window.ECommerceCore.formatCurrency(product.price)}</div>
                <button class="add-to-cart-btn" onclick="ECommerceCore.addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
        
        // Animate in
        setTimeout(() => {
            productCard.style.opacity = '1';
            productCard.style.transform = 'scale(1)';
        }, 100);
    },
    
    // Sort products
    sortProducts: function(sortBy) {
        if (!window.ECommerceCore) return;
        
        let sortedProducts = [...window.ECommerceCore.products];
        
        switch (sortBy) {
            case 'price-low':
                sortedProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                sortedProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'newest':
                sortedProducts.sort((a, b) => b.id - a.id);
                break;
            default:
                sortedProducts = window.ECommerceCore.products;
        }
        
        this.filterProductsWithAnimation(() => true);
        setTimeout(() => {
            window.ECommerceCore.displayProducts(sortedProducts);
        }, 500);
    },
    
    // Create sort dropdown
    createSortDropdown: function() {
        const sortContainer = document.createElement('div');
        sortContainer.className = 'sort-container';
        sortContainer.style.cssText = `
            margin-bottom: 2rem;
            text-align: right;
        `;
        
        sortContainer.innerHTML = `
            <select id="sortSelect" style="padding: 0.5rem; border: 1px solid #ddd; border-radius: 5px;">
                <option value="default">Sort by</option>
                <option value="name">Name (A-Z)</option>
                <option value="price-low">Price (Low to High)</option>
                <option value="price-high">Price (High to Low)</option>
                <option value="newest">Newest First</option>
            </select>
        `;
        
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.insertBefore(sortContainer, mainContent.firstChild);
        }
        
        // Add event listener
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortProducts(e.target.value);
            });
        }
    },
    
    // Get current viewport products count
    getCurrentViewportCount: function() {
        const width = window.innerWidth;
        if (width >= 1024) return this.config.itemsPerPageDesktop;
        if (width >= 768) return this.config.itemsPerPageTablet;
        return this.config.itemsPerPageMobile;
    },
    
    // Update configuration
    updateConfig: function(newConfig) {
        this.config = { ...this.config, ...newConfig };
        this.setupResponsiveGrid();
    }
};

// Function to load products from Blogger posts
function loadBlogProducts() {
    // This function would be called to load products from Blogger post data
    // Implementation depends on your Blogger setup
    if (window.ECommerceCore) {
        // Example of adding a product from blog post
        // window.ECommerceCore.addProductFromBlogPost(postData);
    }
}

// Initialize product display when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        ProductDisplay.init();
    });
} else {
    ProductDisplay.init();
}