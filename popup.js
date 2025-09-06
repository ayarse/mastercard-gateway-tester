// Standard test cards for quick autofill
const standardCards = {
  approved: [
    { brand: "Mastercard", number: "5123450000000008", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Visa", number: "4508750015741019", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Discover", number: "6011003179988686", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "JCB", number: "3528000000000007", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Diners Club", number: "30123400000000", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "Maestro", number: "5000000000000000005", expiry: "01/39", cvv: "100", response: "APPROVED" },
    { brand: "UnionPay", number: "6201089999995464", expiry: "01/39", cvv: "100", response: "APPROVED" }
  ],
  declined: [
    { brand: "Mastercard", number: "2223000000000007", expiry: "05/39", cvv: "102", response: "DECLINED" },
    { brand: "Visa", number: "4012000033330026", expiry: "05/39", cvv: "102", response: "DECLINED" }
  ],
  expired: [
    { brand: "Mastercard", number: "5111111111111118", expiry: "04/27", cvv: "100", response: "EXPIRED_CARD" }
  ]
};

// Test card data organized by categories
const testCards = {
  "Standard Cards": [
    ...standardCards.approved,
    ...standardCards.declined,
    ...standardCards.expired
  ],
  "Response Testing": [
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "100", response: "APPROVED", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "05/39", cvv: "102", response: "DECLINED", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "04/27", cvv: "100", response: "EXPIRED_CARD", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "08/28", cvv: "100", response: "TIMED_OUT", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "01/37", cvv: "100", response: "ACQUIRER_SYSTEM_ERROR", category: "response" },
    { brand: "Any Card", number: "Use any card", expiry: "02/37", cvv: "100", response: "UNSPECIFIED_FAILURE", category: "response" }
  ],
  "CVV Testing": [
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "100", response: "CVV MATCH", category: "cvv" },
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "101", response: "CVV NOT_PROCESSED", category: "cvv" },
    { brand: "Any Card", number: "Use any card", expiry: "01/39", cvv: "102", response: "CVV NO_MATCH", category: "cvv" },
    { brand: "AmEx", number: "Use AmEx card", expiry: "01/39", cvv: "1000", response: "CVV MATCH", category: "cvv" },
    { brand: "AmEx", number: "Use AmEx card", expiry: "01/39", cvv: "1010", response: "CVV NOT_PROCESSED", category: "cvv" },
    { brand: "AmEx", number: "Use AmEx card", expiry: "01/39", cvv: "1020", response: "CVV NO_MATCH", category: "cvv" }
  ]
};

const avsResponses = [
  { street: "Alpha St", response: "ADDRESS_MATCH", category: "avs" },
  { street: "Gamma St", response: "NOT_VERIFIED", category: "avs" },
  { street: "November St", response: "NO_MATCH", category: "avs" },
  { street: "Romeo St", response: "SERVICE_NOT_AVAILABLE_RETRY", category: "avs" },
  { street: "Whiskey St", response: "ZIP_MATCH", category: "avs" },
  { street: "X-ray St", response: "ADDRESS_ZIP_MATCH", category: "avs" },
  { street: "Kilo St", response: "NAME_MATCH", category: "avs" },
  { street: "Oscar St", response: "NAME_ADDRESS_MATCH", category: "avs" }
];

let currentFilter = 'all';

// Helper function to create copy SVG icon
function createCopyIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 1024 1024');
    svg.innerHTML = `
        <path d="M768 832a128 128 0 0 1-128 128H192A128 128 0 0 1 64 832V384a128 128 0 0 1 128-128v64a64 64 0 0 0-64 64v448a64 64 0 0 0 64 64h448a64 64 0 0 0 64-64h64z"/>
        <path d="M384 128a64 64 0 0 0-64 64v448a64 64 0 0 0 64 64h448a64 64 0 0 0 64-64V192a64 64 0 0 0-64-64H384zm0-64h448a128 128 0 0 1 128 128v448a128 128 0 0 1-128 128H384a128 128 0 0 1-128-128V192A128 128 0 0 1 384 64z"/>
    `;
    return svg;
}

// Helper function to create autofill SVG icon
function createAutofillIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 90 90');
    svg.innerHTML = `
        <path d="m80.094 36.387-16.48-16.48-52.141 52.145c-1.1719 1.1719-1.8242 2.4023-2.1211 4.0117l-2.6992 14.555c-0.14844 0.80469 0.058594 1.4961 0.64062 2.0781h0.011719c0.59375 0.59375 1.2617 0.80078 2.0781 0.65234l14.555-2.6953c1.6094-0.29688 2.8438-0.95312 4.0117-2.1211zm-12.238-20.723 6.8242-6.8242c2.9766-2.9766 7.8477-2.9766 10.824 0l5.6523 5.6523c2.9766 2.9766 2.9766 7.8477 0 10.828l-6.8242 6.8242z" fill-rule="evenodd"/>
    `;
    return svg;
}

document.addEventListener('DOMContentLoaded', function() {
    initializeFilterTabs();
    renderCards('all');
});

function initializeFilterTabs() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active tab
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Update current filter and render cards
            currentFilter = filter;
            renderCards(filter);
        });
    });
}

function renderCards(filter) {
    const container = document.querySelector('.cards-container');
    container.innerHTML = '';
    
    if (filter === 'avs') {
        renderAVSData(container);
    } else {
        renderCardData(container, filter);
    }
}

function renderCardData(container, filter) {
    let categoriesToShow = [];
    
    switch (filter) {
        case 'all':
            categoriesToShow = Object.keys(testCards);
            break;
        case 'standard':
            categoriesToShow = ['Standard Cards'];
            break;
        case 'response':
            categoriesToShow = ['Response Testing'];
            break;
        case 'cvv':
            categoriesToShow = ['CVV Testing'];
            break;
        default:
            categoriesToShow = Object.keys(testCards);
    }
    
    categoriesToShow.forEach(categoryName => {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'category';
        
        const title = document.createElement('h4');
        title.textContent = categoryName;
        categoryDiv.appendChild(title);
        
        testCards[categoryName].forEach(card => {
            const cardDiv = createCardElement(card);
            categoryDiv.appendChild(cardDiv);
        });
        
        container.appendChild(categoryDiv);
    });
}

function renderAVSData(container) {
    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'category';
    
    const title = document.createElement('h4');
    title.textContent = 'AVS (Address Verification) Testing';
    categoryDiv.appendChild(title);
    
    const description = document.createElement('p');
    description.textContent = 'Use these billing address street names to test different AVS responses:';
    description.style.cssText = 'margin-bottom: 15px; color: #666; font-size: 12px; line-height: 1.4;';
    categoryDiv.appendChild(description);
    
    avsResponses.forEach(avs => {
        const avsDiv = createAVSElement(avs);
        categoryDiv.appendChild(avsDiv);
    });
    
    container.appendChild(categoryDiv);
}

function createCardElement(card) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card-item';
    
    // Check if this is a "Use any card" entry
    const isGenericCard = card.number.toLowerCase().includes('use any card') || 
                         card.number.toLowerCase().includes('use amex card');
    
    // Card brand and number
    const cardHeader = document.createElement('div');
    cardHeader.className = 'card-number';
    if (isGenericCard) {
        cardHeader.textContent = `${card.brand}: ${card.number}`;
        cardHeader.style.fontStyle = 'italic';
        cardHeader.style.color = '#666';
    } else {
        cardHeader.textContent = `${card.brand}: ${card.number}`;
    }
    cardDiv.appendChild(cardHeader);
    
    // Card details (expiry and CVV) with individual copy buttons
    const cardDetails = document.createElement('div');
    cardDetails.className = 'card-details';
    
    // Expiry section
    const expirySection = document.createElement('div');
    expirySection.className = 'card-detail-item';
    
    const expiryText = document.createElement('span');
    expiryText.textContent = `Exp: ${card.expiry}`;
    
    const expiryBtn = document.createElement('button');
    expiryBtn.className = 'mini-copy-btn';
    expiryBtn.appendChild(createCopyIcon());
    expiryBtn.title = 'Copy expiry date';
    expiryBtn.onclick = () => copyToClipboard(card.expiry);
    
    expirySection.appendChild(expiryText);
    if (card.expiry && !card.expiry.toLowerCase().includes('use any')) {
        expirySection.appendChild(expiryBtn);
    } else if (isGenericCard) {
        // For generic cards, create a random expiry copy button
        const randomExpiryBtn = document.createElement('button');
        randomExpiryBtn.className = 'mini-copy-btn random-btn';
        randomExpiryBtn.appendChild(createCopyIcon());
        randomExpiryBtn.title = 'Copy expiry from random card';
        randomExpiryBtn.onclick = () => {
            const randomCard = getRandomActualCard(card.brand);
            copyToClipboardSilent(randomCard.expiry);
            showNotification(`Copied expiry from ${randomCard.brand}: ${randomCard.expiry}`);
        };
        expirySection.appendChild(randomExpiryBtn);
    }
    
    // CVV section
    const cvvSection = document.createElement('div');
    cvvSection.className = 'card-detail-item';
    
    const cvvText = document.createElement('span');
    cvvText.textContent = `CVV: ${card.cvv}`;
    
    const cvvBtn = document.createElement('button');
    cvvBtn.className = 'mini-copy-btn';
    cvvBtn.appendChild(createCopyIcon());
    cvvBtn.title = 'Copy CVV';
    cvvBtn.onclick = () => copyToClipboard(card.cvv);
    
    cvvSection.appendChild(cvvText);
    if (card.cvv && !card.cvv.toLowerCase().includes('use any')) {
        cvvSection.appendChild(cvvBtn);
    } else if (isGenericCard) {
        // For generic cards, create a random CVV copy button
        const randomCvvBtn = document.createElement('button');
        randomCvvBtn.className = 'mini-copy-btn random-btn';
        randomCvvBtn.appendChild(createCopyIcon());
        randomCvvBtn.title = 'Copy CVV from random card';
        randomCvvBtn.onclick = () => {
            const randomCard = getRandomActualCard(card.brand);
            copyToClipboardSilent(randomCard.cvv);
            showNotification(`Copied CVV from ${randomCard.brand}: ${randomCard.cvv}`);
        };
        cvvSection.appendChild(randomCvvBtn);
    }
    
    cardDetails.appendChild(expirySection);
    cardDetails.appendChild(cvvSection);
    cardDiv.appendChild(cardDetails);
    
    // Expected response
    const cardResponse = document.createElement('div');
    cardResponse.className = 'card-response';
    cardResponse.textContent = card.response;
    cardDiv.appendChild(cardResponse);
    
    // Autofill button
    const autofillBtn = document.createElement('button');
    autofillBtn.className = 'copy-btn'; // Reuse the same styling
    
    if (isGenericCard) {
        autofillBtn.classList.add('random-btn');
        autofillBtn.appendChild(createAutofillIcon());
        const btnText = document.createElement('span');
        btnText.textContent = ' Autofill Random';
        btnText.style.marginLeft = '6px';
        autofillBtn.appendChild(btnText);
        autofillBtn.onclick = () => {
            const randomCard = getRandomActualCard(card.brand);
            const cardData = {
                name: 'John Doe',
                number: randomCard.number, // Random card number
                expiry: card.expiry,        // Keep original expiry from the card entry
                cvv: card.cvv,             // Keep original CVV from the card entry
                brand: randomCard.brand,
                response: card.response     // Keep original response from the card entry
            };
            handleCardAutofill(cardData);
        };
    } else {
        autofillBtn.appendChild(createAutofillIcon());
        const btnText = document.createElement('span');
        btnText.textContent = ' Autofill Card';
        btnText.style.marginLeft = '6px';
        autofillBtn.appendChild(btnText);
        autofillBtn.onclick = () => {
            const cardData = {
                name: 'John Doe',
                number: card.number,
                expiry: card.expiry,
                cvv: card.cvv,
                brand: card.brand,
                response: card.response
            };
            handleCardAutofill(cardData);
        };
    }
    
    cardDiv.appendChild(autofillBtn);
    
    return cardDiv;
}

function getRandomActualCard(requestedBrand) {
    // Get all actual card numbers (not "Use any card" entries)
    const actualCards = testCards["Standard Cards"].filter(card => 
        !card.number.toLowerCase().includes('use any card') && 
        !card.number.toLowerCase().includes('use amex card')
    );
    
    // If a specific brand is requested and it's not "Any Card", try to find that brand
    if (requestedBrand && requestedBrand !== "Any Card") {
        const brandCards = actualCards.filter(card => 
            card.brand.toLowerCase().includes(requestedBrand.toLowerCase()) ||
            requestedBrand.toLowerCase().includes(card.brand.toLowerCase())
        );
        
        if (brandCards.length > 0) {
            return brandCards[Math.floor(Math.random() * brandCards.length)];
        }
    }
    
    // For AmEx requests, try to find an actual AmEx card or fall back to any card
    if (requestedBrand && requestedBrand.toLowerCase().includes('amex')) {
        // Since there's no AmEx in standard cards, we'll return a random card
        // but could be extended to include AmEx cards in the future
        return actualCards[Math.floor(Math.random() * actualCards.length)];
    }
    
    // Return a random card from all actual cards
    return actualCards[Math.floor(Math.random() * actualCards.length)];
}

function createAVSElement(avs) {
    const avsDiv = document.createElement('div');
    avsDiv.className = 'card-item'; // Reuse card styling
    
    // Street address
    const streetDiv = document.createElement('div');
    streetDiv.className = 'card-number'; // Reuse styling
    streetDiv.textContent = `Street: ${avs.street}`;
    avsDiv.appendChild(streetDiv);
    
    // AVS response
    const responseDiv = document.createElement('div');
    responseDiv.className = 'card-response';
    responseDiv.textContent = avs.response;
    avsDiv.appendChild(responseDiv);
    
    // Copy button
    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.innerHTML = '';
    copyBtn.appendChild(createCopyIcon());
    const btnText = document.createElement('span');
    btnText.textContent = ' Copy Street';
    btnText.style.marginLeft = '6px';
    copyBtn.appendChild(btnText);
    copyBtn.onclick = () => copyToClipboard(avs.street);
    avsDiv.appendChild(copyBtn);
    
    return avsDiv;
}

function copyToClipboard(text) {
    // Try the modern clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification(`Copied: ${text}`);
        }).catch((err) => {
            console.error('Clipboard API failed:', err);
            fallbackCopyToClipboard(text);
        });
    } else {
        // Fallback for older browsers or unsecured contexts
        fallbackCopyToClipboard(text);
    }
}

function copyToClipboardSilent(text) {
    // Same as copyToClipboard but without showing notification
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch((err) => {
            console.error('Clipboard API failed:', err);
            return fallbackCopyToClipboardSilent(text);
        });
    } else {
        // Fallback for older browsers or unsecured contexts
        return fallbackCopyToClipboardSilent(text);
    }
}

function fallbackCopyToClipboard(text) {
    try {
        // Create a temporary textarea element
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        // Try to copy using the old execCommand method
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
            showNotification(`Copied: ${text}`);
        } else {
            showNotification(`Copy failed - please copy manually: ${text}`);
        }
    } catch (err) {
        console.error('Fallback copy failed:', err);
        showNotification(`Copy failed - please copy manually: ${text}`);
    }
}

function fallbackCopyToClipboardSilent(text) {
    try {
        // Create a temporary textarea element
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        // Try to copy using the old execCommand method
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        return Promise.resolve(successful);
    } catch (err) {
        console.error('Fallback copy failed:', err);
        return Promise.reject(err);
    }
}

function showNotification(message) {
    // Remove any existing notifications
    const existingNotification = document.querySelector('.copy-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'copy-notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: #cc0000;
        color: white;
        padding: 8px 12px;
        border-radius: 4px;
        z-index: 1000;
        font-size: 12px;
        max-width: 250px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification && notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease-in forwards';
            setTimeout(() => {
                notification.remove();
                if (style && style.parentNode) {
                    style.remove();
                }
            }, 300);
        }
    }, 2500);
    
    // Add slideOut animation
    style.textContent += `
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
}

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
