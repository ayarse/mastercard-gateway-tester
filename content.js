// Content script for autofilling card data
console.log('BML Gateway Tester content script v2.0 loaded on:', window.location.href);

// Add a test function to window for debugging
window.bmgTestAutofill = function() {
    console.log('=== Manual Test Function ===');
    debugLogFormInputs();
    
    const cardData = {
        name: 'John Doe',
        number: '5123450000000008',
        expiry: '01/39',
        cvv: '100'
    };
    
    autofillCardFields(cardData).then(result => {
        console.log('Test result:', result);
    });
};

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'ping') {
        sendResponse({ status: 'ready' });
        return true;
    }
    
    if (request.action === 'autofillCard') {
        // Handle async autofill
        handleAutofillRequest(request.cardData, sendResponse);
        return true; // Keep the message channel open for async response
    }
    
    return true;
});

async function handleAutofillRequest(cardData, sendResponse) {
    try {
        const result = await autofillCardFields(cardData);
        sendResponse(result);
    } catch (error) {
        console.error('Error in content script:', error);
        sendResponse({
            success: false,
            error: error.message,
            fieldsFound: 0,
            fieldsFilled: 0,
            results: []
        });
    }
}

async function autofillCardFields(cardData) {
    console.log('Attempting to autofill card data:', cardData);
    
    // Wait for dynamic forms to load
    await waitForFormsToLoad();
    
    // Debug: Log all form inputs found on the page
    debugLogFormInputs();
    
    const fields = {
        cardNumber: null,
        expiry: null,
        cvv: null,
        name: null
    };
    
    // Find card fields
    fields.cardNumber = findCardNumberField();
    fields.expiry = findExpiryField();
    fields.cvv = findCVVField();
    fields.name = findNameField();
    
    let filledFields = 0;
    const results = [];
    
    // Fill card number
    if (fields.cardNumber) {
        const success = fillField(fields.cardNumber, cardData.number);
        if (success) {
            filledFields++;
            results.push('Card number filled');
        }
    }
    
    // Fill expiry date
    if (fields.expiry) {
        const success = fillField(fields.expiry, cardData.expiry);
        if (success) {
            filledFields++;
            results.push('Expiry date filled');
        }
    }
    
    // Fill CVV
    if (fields.cvv) {
        const success = fillField(fields.cvv, cardData.cvv);
        if (success) {
            filledFields++;
            results.push('CVV filled');
        }
    }
    
    // Fill name
    if (fields.name) {
        const success = fillField(fields.name, cardData.name);
        if (success) {
            filledFields++;
            results.push('Name filled');
        }
    }
    
    const fieldsFound = Object.values(fields).filter(f => f !== null).length;
    
    console.log(`Fields found: ${fieldsFound}, Fields filled: ${filledFields}`);
    console.log('Field detection results:', {
        cardNumber: !!fields.cardNumber,
        expiry: !!fields.expiry,
        cvv: !!fields.cvv,
        name: !!fields.name
    });
    
    return {
        success: filledFields > 0,
        fieldsFound: fieldsFound,
        fieldsFilled: filledFields,
        results: results
    };
}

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
