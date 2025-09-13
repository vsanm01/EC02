// whatsapp-integration.js
// WhatsApp chat and order integration

window.WhatsAppIntegration = {
    // Configuration
    config: {
        phoneNumber: '+1234567890', // Change this to your WhatsApp number
        storeName: 'My Store',
        welcomeMessage: 'Hello! I am interested in your products.',
        orderPrefix: '🛒 *NEW ORDER*\n\n'
    },
    
    // Initialize WhatsApp integration
    init: function() {
        this.setupEventListeners();
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        // Add click listeners to WhatsApp buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('whatsapp-chat') || 
                e.target.classList.contains('whatsapp-float')) {
                e.preventDefault();
                this.openChat();
            }
        });
    },
    
    // Open WhatsApp chat
    openChat: function() {
        const message = this.config.welcomeMessage;
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Send order to WhatsApp
    sendOrderToWhatsApp: function(orderData) {
        const message = this.formatOrderMessage(orderData);
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Generate WhatsApp URL
    generateWhatsAppURL: function(message) {
        const encodedMessage = encodeURIComponent(message);
        const phoneNumber = this.config.phoneNumber.replace(/[^\d]/g, '');
        
        // Check if mobile device
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isMobile) {
            return `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`;
        } else {
            return `https://web.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`;
        }
    },
    
    // Format order message for WhatsApp
    formatOrderMessage: function(orderData) {
        if (!window.ECommerceCore || !window.ECommerceCore.cart.length) {
            return 'Hello! I would like to place an order.';
        }
        
        let message = this.config.orderPrefix;
        message += `📋 *Order Details*\n`;
        message += `━━━━━━━━━━━━━━━━\n\n`;
        
        // Add customer information
        if (orderData.customerName) {
            message += `👤 *Customer:* ${orderData.customerName}\n`;
        }
        if (orderData.customerPhone) {
            message += `📱 *Phone:* ${orderData.customerPhone}\n`;
        }
        if (orderData.customerAddress) {
            message += `📍 *Address:* ${orderData.customerAddress}\n`;
        }
        if (orderData.deliveryOption) {
            message += `🚚 *Delivery:* ${orderData.deliveryOption === 'home' ? 'Home Delivery' : 'Store Pickup'}\n`;
        }
        
        message += `\n📦 *Items Ordered:*\n`;
        message += `━━━━━━━━━━━━━━━━\n`;
        
        // Add cart items
        let itemTotal = 0;
        window.ECommerceCore.cart.forEach((item, index) => {
            const itemPrice = item.price * item.quantity;
            itemTotal += itemPrice;
            
            message += `\n${index + 1}. *${item.name}*\n`;
            message += `   💰 Price: ${window.ECommerceCore.config.currency}${item.price.toFixed(2)}\n`;
            message += `   📊 Qty: ${item.quantity}\n`;
            message += `   💵 Subtotal: ${window.ECommerceCore.config.currency}${itemPrice.toFixed(2)}\n`;
        });
        
        message += `\n━━━━━━━━━━━━━━━━\n`;
        message += `💳 *TOTAL: ${window.ECommerceCore.config.currency}${itemTotal.toFixed(2)}*\n`;
        message += `━━━━━━━━━━━━━━━━\n\n`;
        
        message += `📅 *Order Date:* ${new Date().toLocaleDateString()}\n`;
        message += `⏰ *Order Time:* ${new Date().toLocaleTimeString()}\n\n`;
        
        message += `✅ Please confirm this order and let me know the payment method and delivery time.\n\n`;
        message += `Thank you for choosing ${this.config.storeName}! 🙏`;
        
        return message;
    },
    
    // Send quick inquiry message
    sendInquiry: function(productId) {
        if (!window.ECommerceCore) return;
        
        const product = window.ECommerceCore.products.find(p => p.id === productId);
        if (!product) return;
        
        const message = `Hello! I'm interested in:\n\n📱 *${product.name}*\n💰 Price: ${window.ECommerceCore.config.currency}${product.price.toFixed(2)}\n\nCould you please provide more details about this product?`;
        
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Send cart summary without order
    sendCartSummary: function() {
        if (!window.ECommerceCore || !window.ECommerceCore.cart.length) {
            this.openChat();
            return;
        }
        
        let message = `🛒 *My Cart Summary*\n\n`;
        
        window.ECommerceCore.cart.forEach((item, index) => {
            const itemPrice = item.price * item.quantity;
            message += `${index + 1}. ${item.name}\n`;
            message += `   Qty: ${item.quantity} × ${window.ECommerceCore.config.currency}${item.price.toFixed(2)} = ${window.ECommerceCore.config.currency}${itemPrice.toFixed(2)}\n\n`;
        });
        
        const total = window.ECommerceCore.getCartTotal();
        message += `*Total: ${window.ECommerceCore.config.currency}${total.toFixed(2)}*\n\n`;
        message += `I would like to know more about these products or place an order.`;
        
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Send custom message
    sendCustomMessage: function(message) {
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Get support
    getSupport: function() {
        const message = `Hello! I need support regarding:\n\n• Product information\n• Order status\n• Payment methods\n• Delivery options\n• Returns/Exchanges\n\nCould you please help me?`;
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Track order
    trackOrder: function(orderNumber) {
        const message = `Hello! I would like to track my order.\n\nOrder Number: ${orderNumber || '[Please provide order number]'}\n\nCould you please update me on the status?`;
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Request callback
    requestCallback: function(phoneNumber, preferredTime) {
        let message = `📞 *Callback Request*\n\n`;
        if (phoneNumber) {
            message += `📱 Phone: ${phoneNumber}\n`;
        }
        if (preferredTime) {
            message += `⏰ Preferred Time: ${preferredTime}\n`;
        }
        message += `\nPlease call me back at your earliest convenience. Thank you!`;
        
        const url = this.generateWhatsAppURL(message);
        window.open(url, '_blank');
    },
    
    // Set configuration
    setConfig: function(config) {
        this.config = { ...this.config, ...config };
    },
    
    // Update phone number
    setPhoneNumber: function(phoneNumber) {
        this.config.phoneNumber = phoneNumber;
    },
    
    // Update store name
    setStoreName: function(storeName) {
        this.config.storeName = storeName;
    },
    
    // Validate phone number format
    isValidPhoneNumber: function(phoneNumber) {
        const cleaned = phoneNumber.replace(/[^\d]/g, '');
        return cleaned.length >= 10 && cleaned.length <= 15;
    },
    
    // Show WhatsApp floating button
    showFloatingButton: function(show = true) {
        const floatingBtn = document.querySelector('.whatsapp-float');
        if (floatingBtn) {
            floatingBtn.style.display = show ? 'flex' : 'none';
        }
    },
    
    // Add WhatsApp button to product cards
    addProductWhatsAppButtons: function() {
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach(card => {
            const productId = card.dataset.productId;
            if (productId && !card.querySelector('.whatsapp-inquiry-btn')) {
                const whatsappBtn = document.createElement('button');
                whatsappBtn.className = 'whatsapp-inquiry-btn';
                whatsappBtn.style.cssText = `
                    background: #25d366;
                    color: white;
                    border: none;
                    padding: 0.5rem;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 0.5rem;
                    width: 100%;
                    font-size: 0.9rem;
                `;
                whatsappBtn.textContent = '💬 Ask about this';
                whatsappBtn.onclick = () => this.sendInquiry(parseInt(productId));
                
                const productInfo = card.querySelector('.product-info');
                if (productInfo) {
                    productInfo.appendChild(whatsappBtn);
                }
            }
        });
    }
};

// Initialize WhatsApp integration when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        WhatsAppIntegration.init();
    });
} else {
    WhatsAppIntegration.init();
}