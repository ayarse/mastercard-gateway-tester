// Import all the card data from the separate module
// Note: These will be available as global variables since this is a Chrome extension

let currentFilter = 'all';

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
            const cardDiv = createCardElement(card, handleCardAutofill, copyToClipboard, copyToClipboardSilent, getRandomActualCard);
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
        const avsDiv = createAVSElement(avs, copyToClipboard);
        categoryDiv.appendChild(avsDiv);
    });
    
    container.appendChild(categoryDiv);
}






