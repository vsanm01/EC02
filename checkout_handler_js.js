// checkout-handler.js
// Checkout process and order management

window.CheckoutHandler = {
    // Configuration
    config: {
        requiredFields: ['customerName', 'customerPhone', 'customerAddress'],
        phonePattern: /^[\+]?[0-9\s\-\(\)]+$/,
        minPhoneLength: 10,
        maxPhoneLength: 15,
        deliveryOptions: {
            pickup: 'Store Pickup',
            home: 'Home Delivery'
        }
    },
    
    // Current order data
    currentOrder: null,
    
    // Initialize checkout handler
    init: function() {
        this.setupEventListeners();
        this.setupFormValidation();
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
        
        // Form submission
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processOrder();
            });
        }
        
        // Real-time form validation
        const inputs = document.querySelectorAll('#checkoutForm input, #checkoutForm textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    },
    
    // Setup form validation
    setupFormValidation: function() {
        const style = document.createElement('style');
        style.textContent = `
            .form-group.error .form-input {
                border-color: #dc3545 !important;
                box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
            }
            .form-error {
                color: #dc3545;
                font-size: 0.875rem;
                margin-top: 0.25rem;
                display: block;
            }
            .form-success {
                border-color: #28a745 !important;
                box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25);
            }
        `;
        document.head.appendChild(style);
    },
    
    // Open checkout modal
    openModal: function() {
        if (!window.ECommerceCore || window.ECommerceCore.cart.length === 0) {
            this.showError('Your cart is empty. Please add some products before checkout.');
            return;
        }
        
        const modal = document.getElementById('checkoutModal');
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
            this.resetForm();
            this.updateOrderSummary();
        }
    },
    
    // Close checkout modal
    closeModal: function() {
        const modal = document.getElementById('checkoutModal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
            this.resetForm();
        }
    },
    
    // Reset form
    resetForm: function() {
        const form = document.getElementById('checkoutForm');
        if (form) {
            form.reset();
            this.clearAllErrors();
            
            // Set default delivery option
            const homeDelivery = document.getElementById('homeDelivery');
            if (homeDelivery) {
                homeDelivery.checked = true;
            }
        }
    },
    
    // Update order summary in modal
    updateOrderSummary: function() {
        if (!window.ECommerceCore) return;
        
        const modal = document.getElementById('checkoutModal');
        let summaryDiv = modal.querySelector('.order-summary');
        
        if (!summaryDiv) {
            summaryDiv = document.createElement('div');
            summaryDiv.className = 'order-summary';
            summaryDiv.style.cssText = `
                background: #f8f9fa;
                padding: 1rem;
                border-radius: 5px;
                margin-bottom: 1rem;
            `;
            
            const modalContent = modal.querySelector('.modal-content');
            const form = modal.querySelector('form');
            modalContent.insertBefore(summaryDiv, form);
        }
        
        let summaryHTML = '<h4>Order Summary</h4>';
        let totalAmount = 0;
        
        window.ECommerceCore.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalAmount += itemTotal;
            
            summaryHTML += `
                <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
                    <span>${item.name} x${item.quantity}</span>
                    <span>${window.ECommerceCore.formatCurrency(itemTotal)}</span>
                </div>
            `;
        });
        
        summaryHTML += `
            <hr style="margin: 1rem 0;">
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.1rem;">
                <span>Total:</span>
                <span>${window.ECommerceCore.formatCurrency(totalAmount)}</span>
            </div>
        `;
        
        summaryDiv.innerHTML = summaryHTML;
    },
    
    // Validate individual field
    validateField: function(field) {
        const value = field.value.trim();
        const fieldName = field.id;
        let isValid = true;
        let errorMessage = '';
        
        // Required field validation
        if (this.config.requiredFields.includes(fieldName) && !value) {
            isValid = false;
            errorMessage = 'This field is required.';
        }
        
        // Specific field validations
        switch (fieldName) {
            case 'customerPhone':
                if (value && !this.config.phonePattern.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid phone number.';
                } else if (value && (value.length < this.config.minPhoneLength || value.length > this.config.maxPhoneLength)) {
                    isValid = false;
                    errorMessage = `Phone number must be between ${this.config.minPhoneLength} and ${this.config.maxPhoneLength} characters.`;
                }
                break;
            
            case 'customerName':
                if (value && value.length < 2) {
                    isValid = false;
                    errorMessage = 'Name must be at least 2 characters long.';
                }
                break;
                
            case 'customerAddress':
                if (value && value.length < 10) {
                    isValid = false;
                    errorMessage = 'Please enter a complete address.';
                }
                break;
        }
        
        // Update field appearance
        if (isValid) {
            this.markFieldAsValid(field);
        } else {
            this.markFieldAsError(field, errorMessage);
        }
        
        return isValid;
    },
    
    // Mark field as valid
    markFieldAsValid: function(field) {
        const formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.remove('error');
            field.classList.add('form-success');
            this.removeErrorMessage(formGroup);
        }
    },
    
    // Mark field as error
    markFieldAsError: function(field, message) {
        const formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('error');
            field.classList.remove('form-success');
            this.showFieldError(formGroup, message);
        }
    },
    
    // Clear field error
    clearFieldError: function(field) {
        const formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.remove('error');
            field.classList.remove('form-success');
            this.removeErrorMessage(formGroup);
        }
    },
    
    // Show field error message
    showFieldError: function(formGroup, message) {
        this.removeErrorMessage(formGroup);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error';
        errorDiv.textContent = message;
        formGroup.appendChild(errorDiv);
    },
    
    // Remove error message
    removeErrorMessage: function(formGroup) {
        const existingError = formGroup.querySelector('.form-error');
        if (existingError) {
            existingError.remove();
        }
    },
    
    // Clear all errors
    clearAllErrors: function() {
        const formGroups = document.querySelectorAll('#checkoutForm .form-group');
        formGroups.forEach(group => {
            group.classList.remove('error');
            this.removeErrorMessage(group);
        });
        
        const inputs = document.querySelectorAll('#checkoutForm .form-input');
        inputs.forEach(input => {
            input.classList.remove('form-success');
        });
    },
    
    // Validate entire form
    validateForm: function() {
        const inputs = document.querySelectorAll('#checkoutForm input[required], #checkoutForm textarea[required]');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });
        
        // Validate delivery option
        const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
        const isDeliverySelected = Array.from(deliveryOptions).some(option => option.checked);
        
        if (!isDeliverySelected) {
            isFormValid = false;
            this.showError('Please select a delivery option.');
        }
        
        return isFormValid;
    },
    
    // Process order
    processOrder: function() {
        if (!this.validateForm()) {
            this.showError('Please correct the errors in the form.');
            return;
        }
        
        if (!window.ECommerceCore || window.ECommerceCore.cart.length === 0) {
            this.showError('Your cart is empty.');
            return;
        }
        
        // Collect form data
        const formData = this.collectFormData();
        
        // Create order object
        this.currentOrder = {
            id: this.generateOrderId(),
            customer: formData,
            items: [...window.ECommerceCore.cart],
            total: window.ECommerceCore.getCartTotal(),
            date: new Date().toISOString(),
            status: 'pending'
        };
        
        // Show processing state
        this.showProcessingState();
        
        // Simulate processing delay
        setTimeout(() => {
            this.completeOrder();
        }, 2000);
    },
    
    // Collect form data
    collectFormData: function() {
        return {
            name: document.getElementById('customerName').value.trim(),
            phone: document.getElementById('customerPhone').value.trim(),
            address: document.getElementById('customerAddress').value.trim(),
            deliveryOption: document.querySelector('input[name="delivery"]:checked').value
        };
    },
    
    // Generate order ID
    generateOrderId: function() {
        return 'ORDER-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
    },
    
    // Show processing state
    showProcessingState: function() {
        const orderBtn = document.querySelector('.order-btn');
        if (orderBtn) {
            orderBtn.disabled = true;
            orderBtn.textContent = 'Processing Order...';
            orderBtn.style.opacity = '0.7';
        }
    },
    
    // Complete order
    completeOrder: function() {
        // Send to WhatsApp
        if (window.WhatsAppIntegration) {
            window.WhatsAppIntegration.sendOrderToWhatsApp(this.currentOrder.customer);
        }
        
        // Clear cart
        if (window.ECommerceCore) {
            window.ECommerceCore.clearCart();
        }
        
        // Close modal
        this.closeModal();
        
        // Show success message
        this.showSuccessMessage();
        
        // Reset order button
        const orderBtn = document.querySelector('.order-btn');
        if (orderBtn) {
            orderBtn.disabled = false;
            orderBtn.textContent = 'Place Order';
            orderBtn.style.opacity = '1';
        }
    },
    
    // Show success message
    showSuccessMessage: function() {
        const successModal = document.createElement('div');
        successModal.className = 'modal show';
        successModal.innerHTML = `
            <div class="modal-content" style="max-width: 400px; text-align: center;">
                <div style="color: #28a745; font-size: 3rem; margin-bottom: 1rem;">✅</div>
                <h3 style="color: #28a745; margin-bottom: 1rem;">Order Placed Successfully!</h3>
                <p style="margin-bottom: 1rem;">Your order has been sent via WhatsApp.</p>
                <p style="margin-bottom: 2rem; font-size: 0.9rem; color: #666;">
                    Order ID: <strong>${this.currentOrder ? this.currentOrder.id : 'N/A'}</strong>
                </p>
                <button onclick="this.parentElement.parentElement.remove(); document.body.style.overflow = '';" 
                        class="order-btn" style="background: #28a745;">
                    Continue Shopping
                </button>
            </div>
        `;
        
        document.body.appendChild(successModal);
        
        // Auto close after 5 seconds
        setTimeout(() => {
            if (successModal.parentNode) {
                successModal.remove();
                document.body.style.overflow = '';
            }
        }, 5000);
    },
    
    // Show error message
    showError: function(message) {
        if (window.CartManager) {
            window.CartManager.showMessage(message, 'error');
        } else {
            alert(message);
        }
    },
    
    // Get order history (from localStorage)
    getOrderHistory: function() {
        const orders = localStorage.getItem('order_history');
        return orders ? JSON.parse(orders) : [];
    },
    
    // Save order to history
    saveOrderToHistory: function(order) {
        const orderHistory = this.getOrderHistory();
        orderHistory.push(order);
        
        // Keep only last 50 orders
        if (orderHistory.length > 50) {
            orderHistory.shift();
        }
        
        localStorage.setItem('order_history', JSON.stringify(orderHistory));
    },
    
    // Update configuration
    updateConfig: function(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }
};

// Initialize checkout handler when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        CheckoutHandler.init();
    });
} else {
    CheckoutHandler.init();
}