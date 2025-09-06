// Autofill service for handling card data autofill

// Handle autofill for a specific card
async function handleCardAutofill(cardData) {
    try {
        // Get the current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (!tab) {
            showNotification('Error: No active tab found');
            return;
        }

        // Check if the page is accessible
        if (!isPageAccessible(tab.url)) {
            showNotification('Cannot autofill on this page. Try a payment form on a website.');
            return;
        }
        
        // Check if content script is already loaded
        let response;
        let contentScriptReady = false;
        
        try {
            const pingResponse = await chrome.tabs.sendMessage(tab.id, { action: 'ping' });
            if (pingResponse && pingResponse.status === 'ready') {
                contentScriptReady = true;
            }
        } catch (pingError) {
            console.log('Content script not ready, will inject...');
        }
        
        // If content script is not ready, inject it
        if (!contentScriptReady) {
            try {
                console.log('Injecting content script...');
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ['content.js']
                });
                
                // Wait for the script to load and verify it's ready
                await new Promise(resolve => setTimeout(resolve, 300));
                
                // Verify injection was successful
                try {
                    const verifyResponse = await chrome.tabs.sendMessage(tab.id, { action: 'ping' });
                    if (!verifyResponse || verifyResponse.status !== 'ready') {
                        throw new Error('Content script not responding after injection');
                    }
                } catch (verifyError) {
                    throw new Error('Content script failed to load');
                }
                
            } catch (injectionError) {
                console.error('Script injection error:', injectionError);
                
                // Provide specific error messages based on the error
                if (injectionError.message.includes('Cannot access')) {
                    showNotification('Cannot access this page. Try on a regular website with a payment form.');
                } else if (injectionError.message.includes('Unchecked runtime.lastError')) {
                    showNotification('This page doesn\'t allow extensions. Try a different website.');
                } else if (injectionError.message.includes('scripting')) {
                    showNotification('Script injection blocked. Please reload the page and try again.');
                } else {
                    showNotification('Unable to access this page. Make sure you\'re on a website with a payment form.');
                }
                return;
            }
        }
        
        // Now try to autofill
        try {
            response = await chrome.tabs.sendMessage(tab.id, {
                action: 'autofillCard',
                cardData: cardData
            });
        } catch (autofillError) {
            console.error('Autofill message error:', autofillError);
            showNotification('Failed to communicate with the page. Please try again.');
            return;
        }
        
        // Handle the response
        if (response && response.success) {
            showNotification(`✅ Autofilled ${response.fieldsFilled} fields with ${cardData.brand} (${cardData.response})`);
        } else if (response && response.fieldsFound === 0) {
            showNotification('No payment form fields detected on this page');
        } else {
            showNotification('Found form fields but unable to fill them. The form might use special security measures.');
        }
        
    } catch (error) {
        console.error('Autofill error:', error);
        showNotification('An unexpected error occurred. Please try again.');
    }
}

// Check if a page is accessible for the extension
function isPageAccessible(url) {
    if (!url) return false;
    
    // List of restricted URL patterns
    const restrictedPatterns = [
        'chrome://',
        'chrome-extension://',
        'moz-extension://',
        'edge://',
        'about:',
        'file://',
        'data:',
        'blob:'
    ];
    
    // Check if URL starts with any restricted pattern
    return !restrictedPatterns.some(pattern => url.startsWith(pattern));
}
