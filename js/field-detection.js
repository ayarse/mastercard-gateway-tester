// Field detection utilities for finding payment form fields

// Field selector configurations
const FIELD_SELECTORS = {
    cardNumber: [
        'input[data-testid="paymentCardNumber"]',
        'input[name="cardNumber"]',
        'input[id="pp-payment-card-number"]',
        'input[autocomplete="cc-number"]',
        'input[type="numeric"][maxlength="24"]'
    ],
    expiry: [
        'input[data-testid="paymentCardExpiry"]',
        'input[name="cardExpiry"]',
        'input[id="pp-payment-card-expiry"]',
        'input[placeholder*="mm/yy" i]',
        'input[pattern*="dd/dd"]'
    ],
    cvv: [
        'input[data-testid="paymentCardCvv"]',
        'input[name="cardCvv"]',
        'input[id="pp-payment-card-cvv"]',
        'input[placeholder*="cvv" i]',
        'input[type="tel"][maxlength="4"]'
    ],
    name: [
        'input[data-testid="paymentCardName"]',
        'input[name="cardName"]',
        'input[id="pp-payment-card-name"]',
        'input[autocomplete="cc-name"]',
        'input[placeholder*="name on card" i]'
    ]
};

// Generic field finder function
function findFieldByType(fieldType) {
    const selectors = FIELD_SELECTORS[fieldType];
    if (!selectors) {
        console.error(`Unknown field type: ${fieldType}`);
        return null;
    }
    
    for (const selector of selectors) {
        const element = findInAllDOMs(selector);
        if (element && isVisible(element)) {
            console.log(`Found ${fieldType} field with selector:`, selector);
            return element;
        }
    }
    
    return null;
}

// Find all payment fields at once (more efficient for bulk operations)
function findAllPaymentFields() {
    const fields = {};
    const fieldTypes = Object.keys(FIELD_SELECTORS);
    
    for (const fieldType of fieldTypes) {
        fields[fieldType] = findFieldByType(fieldType);
    }
    
    return fields;
}

// Specific field finder functions (for backward compatibility)
function findCardNumberField() {
    return findFieldByType('cardNumber');
}

function findExpiryField() {
    return findFieldByType('expiry');
}

function findCVVField() {
    return findFieldByType('cvv');
}

function findNameField() {
    return findFieldByType('name');
}

// Check if element is visible
function isVisible(element) {
    if (!element) return false;
    
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    
    return style.display !== 'none' && 
           style.visibility !== 'hidden' && 
           style.opacity !== '0' &&
           rect.width > 0 && 
           rect.height > 0;
}

// Fill a form field with value and trigger events
function fillField(field, value) {
    if (!field || !value) return false;
    
    try {
        // Clear the field first
        field.value = '';
        
        // Trigger focus event
        field.focus();
        
        // Set the value
        field.value = value;
        
        // Trigger various events that forms might listen to
        const events = ['input', 'change', 'keydown', 'keyup', 'blur'];
        events.forEach(eventType => {
            const event = new Event(eventType, { bubbles: true, cancelable: true });
            field.dispatchEvent(event);
        });
        
        // Also trigger a more specific input event with data
        const inputEvent = new InputEvent('input', {
            bubbles: true,
            cancelable: true,
            inputType: 'insertText',
            data: value
        });
        field.dispatchEvent(inputEvent);
        
        console.log(`Successfully filled field with value: ${value}`);
        return true;
        
    } catch (error) {
        console.error('Error filling field:', error);
        return false;
    }
}

// Cache shadow roots to avoid repeated traversal
let cachedShadowRoots = null;
let lastShadowRootScan = 0;
const SHADOW_ROOT_CACHE_DURATION = 5000; // 5 seconds

// Shadow DOM helper functions
function getAllShadowRoots(root = document, useCache = true) {
    const now = Date.now();
    
    // Use cached shadow roots if available and recent
    if (useCache && cachedShadowRoots && (now - lastShadowRootScan) < SHADOW_ROOT_CACHE_DURATION) {
        return cachedShadowRoots;
    }
    
    const shadowRoots = [];
    
    function traverse(node) {
        if (node.shadowRoot) {
            shadowRoots.push(node.shadowRoot);
            traverse(node.shadowRoot);
        }
        
        for (const child of node.children || []) {
            traverse(child);
        }
    }
    
    traverse(root);
    
    // Cache the results
    if (useCache) {
        cachedShadowRoots = shadowRoots;
        lastShadowRootScan = now;
    }
    
    return shadowRoots;
}

// Find element in regular DOM and shadow DOMs
function findInAllDOMs(selector) {
    // First try regular DOM
    const regularElement = document.querySelector(selector);
    if (regularElement) {
        return regularElement;
    }
    
    // Then try all shadow roots (using cache)
    const shadowRoots = getAllShadowRoots();
    for (const shadowRoot of shadowRoots) {
        const shadowElement = shadowRoot.querySelector(selector);
        if (shadowElement) {
            return shadowElement;
        }
    }
    
    return null;
}

// Helper function to count inputs in DOM and shadow DOM
function countAllInputs() {
    const regularInputs = document.querySelectorAll('input').length;
    const shadowRoots = getAllShadowRoots();
    const shadowInputCount = shadowRoots.reduce((count, root) => {
        return count + root.querySelectorAll('input').length;
    }, 0);
    
    return {
        regular: regularInputs,
        shadow: shadowInputCount,
        total: regularInputs + shadowInputCount,
        shadowRoots: shadowRoots.length
    };
}

// Wait for forms to load on the page
function waitForFormsToLoad() {
    return new Promise((resolve) => {
        let attempts = 0;
        const maxAttempts = 20; // 2 seconds max
        
        const checkForForms = () => {
            attempts++;
            console.log(`Checking for forms, attempt ${attempts}...`);
            
            const inputStats = countAllInputs();
            console.log(`Regular inputs: ${inputStats.regular}, Shadow roots: ${inputStats.shadowRoots}, Shadow inputs: ${inputStats.shadow}`);
            
            if (inputStats.total > 0 || attempts >= maxAttempts) {
                console.log(`Forms ready! Total inputs found: ${inputStats.total}`);
                resolve();
            } else {
                setTimeout(checkForForms, 100);
            }
        };
        
        // Start checking immediately
        checkForForms();
    });
}

// Debug function to log all form inputs
function debugLogFormInputs() {
    console.log('=== DEBUG: All form inputs on page (including Shadow DOM) ===');
    
    const inputStats = countAllInputs();
    const shadowRoots = getAllShadowRoots();
    
    // Regular DOM inputs
    console.log(`Regular DOM inputs: ${inputStats.regular}`);
    console.log(`Shadow DOM inputs: ${inputStats.shadow}`);
    
    // Log shadow root structure
    console.log(`Shadow roots found: ${inputStats.shadowRoots}`);
    shadowRoots.forEach((shadowRoot, index) => {
        console.log(`Shadow root ${index}:`, {
            host: shadowRoot.host.tagName,
            inputCount: shadowRoot.querySelectorAll('input').length
        });
    });
    
    console.log('=== END DEBUG ===');
}
