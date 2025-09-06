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
    
    // Find card fields using the modular functions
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

