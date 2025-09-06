// UI utility functions for creating icons, notifications, and elements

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

// Helper function to create star SVG icon
function createStarIcon(filled = false) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    
    if (filled) {
        svg.innerHTML = `
            <path fill="#FFD700" stroke="#FFB000" stroke-width="1" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        `;
        svg.classList.add('star-filled');
    } else {
        svg.innerHTML = `
            <path fill="none" stroke="#666" stroke-width="1.5" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        `;
        svg.classList.add('star-empty');
    }
    
    return svg;
}

// Show notification to user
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

// Create card element with all its components
function createCardElement(card, handleCardAutofill, copyToClipboard, copyToClipboardSilent, getRandomActualCard) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card-item';
    cardDiv.setAttribute('data-card-id', card.number);
    
    // Add favorite class if this card is favorited
    if (card.number && isFavorite(card.number)) {
        cardDiv.classList.add('favorited');
    }
    
    // Check if this is a "Use any card" entry
    const isGenericCard = card.number.toLowerCase().includes('use any card') || 
                         card.number.toLowerCase().includes('use amex card');
    
    // Card header with star and brand/number
    const cardHeaderContainer = document.createElement('div');
    cardHeaderContainer.className = 'card-header-container';
    
    // Star button (only show if card has a number - skip generic cards)
    if (card.number && !isGenericCard) {
        const starBtn = document.createElement('button');
        starBtn.className = 'star-btn';
        starBtn.title = isFavorite(card.number) ? 'Remove from favorites' : 'Add to favorites';
        starBtn.appendChild(createStarIcon(isFavorite(card.number)));
        starBtn.onclick = (e) => {
            e.stopPropagation();
            toggleFavorite(card.number);
            // Update the star icon
            starBtn.innerHTML = '';
            starBtn.appendChild(createStarIcon(isFavorite(card.number)));
            starBtn.title = isFavorite(card.number) ? 'Remove from favorites' : 'Add to favorites';
            // Update card styling
            if (isFavorite(card.number)) {
                cardDiv.classList.add('favorited');
            } else {
                cardDiv.classList.remove('favorited');
            }
            // Show notification
            showNotification(isFavorite(card.number) ? 
                `⭐ Added ${card.brand} to favorites` : 
                `Removed ${card.brand} from favorites`);
            // Trigger re-render to move favorites to top
            setTimeout(() => {
                if (typeof renderCards === 'function') {
                    const activeTab = document.querySelector('.filter-tab.active');
                    if (activeTab) {
                        renderCards(activeTab.getAttribute('data-filter'));
                    }
                }
            }, 100);
        };
        cardHeaderContainer.appendChild(starBtn);
    }
    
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
    cardHeaderContainer.appendChild(cardHeader);
    cardDiv.appendChild(cardHeaderContainer);
    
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

// Create AVS element
function createAVSElement(avs, copyToClipboard) {
    const avsDiv = document.createElement('div');
    avsDiv.className = 'card-item'; // Reuse card styling
    
    // Street address (no header container needed since no star button)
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
