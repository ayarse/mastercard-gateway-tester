// Field detection utilities for finding payment form fields

// Find card number field
function findCardNumberField() {
    const selectors = [
        'input[data-testid="paymentCardNumber"]',
        'input[name="cardNumber"]',
        'input[id="pp-payment-card-number"]',
        'input[autocomplete="cc-number"]',
        'input[type="numeric"][maxlength="24"]'
    ];
    
    for (const selector of selectors) {
        const element = findInAllDOMs(selector);
        if (element && isVisible(element)) {
            console.log('Found card number field with selector:', selector);
            return element;
        }
    }
    
    return null;
}

// Find expiry date field
function findExpiryField() {
    const selectors = [
        'input[data-testid="paymentCardExpiry"]',
        'input[name="cardExpiry"]',
        'input[id="pp-payment-card-expiry"]',
        'input[placeholder*="mm/yy" i]',
        'input[pattern*="dd/dd"]'
    ];
    
    for (const selector of selectors) {
        const element = findInAllDOMs(selector);
        if (element && isVisible(element)) {
            console.log('Found expiry field with selector:', selector);
            return element;
        }
    }
    
    return null;
}

// Find CVV field
function findCVVField() {
    const selectors = [
        'input[data-testid="paymentCardCvv"]',
        'input[name="cardCvv"]',
        'input[id="pp-payment-card-cvv"]',
        'input[placeholder*="cvv" i]',
        'input[type="tel"][maxlength="4"]'
    ];
    
    for (const selector of selectors) {
        const element = findInAllDOMs(selector);
        if (element && isVisible(element)) {
            console.log('Found CVV field with selector:', selector);
            return element;
        }
    }
    
    return null;
}

// Find name field
function findNameField() {
    const selectors = [
        'input[data-testid="paymentCardName"]',
        'input[name="cardName"]',
        'input[id="pp-payment-card-name"]',
        'input[autocomplete="cc-name"]',
        'input[placeholder*="name on card" i]'
    ];
    
    for (const selector of selectors) {
        const element = findInAllDOMs(selector);
        if (element && isVisible(element)) {
            console.log('Found name field with selector:', selector);
            return element;
        }
    }
    
    return null;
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

// Shadow DOM helper functions
function getAllShadowRoots(root = document) {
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
    return shadowRoots;
}

// Find element in regular DOM and shadow DOMs
function findInAllDOMs(selector) {
    // First try regular DOM
    const regularElement = document.querySelector(selector);
    if (regularElement) {
        return regularElement;
    }
    
    // Then try all shadow roots
    const shadowRoots = getAllShadowRoots();
    for (const shadowRoot of shadowRoots) {
        const shadowElement = shadowRoot.querySelector(selector);
        if (shadowElement) {
            return shadowElement;
        }
    }
    
    return null;
}

// Wait for forms to load on the page
function waitForFormsToLoad() {
    return new Promise((resolve) => {
        let attempts = 0;
        const maxAttempts = 20; // 2 seconds max
        
        const checkForForms = () => {
            attempts++;
            console.log(`Checking for forms, attempt ${attempts}...`);
            
            const regularInputs = document.querySelectorAll('input').length;
            const shadowRoots = getAllShadowRoots();
            const shadowInputCount = shadowRoots.reduce((count, root) => {
                return count + root.querySelectorAll('input').length;
            }, 0);
            
            console.log(`Regular inputs: ${regularInputs}, Shadow roots: ${shadowRoots.length}, Shadow inputs: ${shadowInputCount}`);
            
            if (regularInputs > 0 || shadowInputCount > 0 || attempts >= maxAttempts) {
                console.log(`Forms ready! Total inputs found: ${regularInputs + shadowInputCount}`);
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
    
    // Regular DOM inputs
    const regularInputs = Array.from(document.querySelectorAll('input, select'));
    console.log(`Regular DOM inputs: ${regularInputs.length}`);
    
    // Shadow DOM inputs
    const shadowRoots = getAllShadowRoots();
    let shadowInputCount = 0;
    shadowRoots.forEach(root => {
        shadowInputCount += root.querySelectorAll('input').length;
    });
    console.log(`Shadow DOM inputs: ${shadowInputCount}`);
    
    // Log shadow root structure
    console.log(`Shadow roots found: ${shadowRoots.length}`);
    shadowRoots.forEach((shadowRoot, index) => {
        console.log(`Shadow root ${index}:`, {
            host: shadowRoot.host.tagName,
            inputCount: shadowRoot.querySelectorAll('input').length
        });
    });
    
    console.log('=== END DEBUG ===');
}
