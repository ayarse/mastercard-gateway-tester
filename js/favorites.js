// Favorites management utility for storing and retrieving favorite cards

const FAVORITES_STORAGE_KEY = 'mastercard-gateway-tester-favorites';

// Get all favorite card IDs from local storage
function getFavorites() {
    try {
        const favorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
        return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
        console.error('Error reading favorites from storage:', error);
        return [];
    }
}

// Save favorites to local storage
function saveFavorites(favorites) {
    try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
        return true;
    } catch (error) {
        console.error('Error saving favorites to storage:', error);
        return false;
    }
}

// Check if a card is favorited
function isFavorite(cardId) {
    const favorites = getFavorites();
    return favorites.includes(cardId);
}

// Add a card to favorites
function addToFavorites(cardId) {
    const favorites = getFavorites();
    if (!favorites.includes(cardId)) {
        favorites.push(cardId);
        return saveFavorites(favorites);
    }
    return true; // Already favorited
}

// Remove a card from favorites
function removeFromFavorites(cardId) {
    const favorites = getFavorites();
    const updatedFavorites = favorites.filter(id => id !== cardId);
    return saveFavorites(updatedFavorites);
}

// Toggle favorite status of a card
function toggleFavorite(cardId) {
    if (isFavorite(cardId)) {
        return removeFromFavorites(cardId);
    } else {
        return addToFavorites(cardId);
    }
}

// Get count of favorites
function getFavoritesCount() {
    return getFavorites().length;
}
