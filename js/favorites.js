// Favorites management

const FAVORITES_STORAGE_KEY = 'mastercard-gateway-tester-favorites';
function getFavorites() {
    try {
        const favorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
        return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
        console.error('Error reading favorites from storage:', error);
        return [];
    }
}

function saveFavorites(favorites) {
    try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
        return true;
    } catch (error) {
        console.error('Error saving favorites to storage:', error);
        return false;
    }
}

function isFavorite(cardId) {
    const favorites = getFavorites();
    return favorites.includes(cardId);
}

function addToFavorites(cardId) {
    const favorites = getFavorites();
    if (!favorites.includes(cardId)) {
        favorites.push(cardId);
        return saveFavorites(favorites);
    }
    return true;
}

function removeFromFavorites(cardId) {
    const favorites = getFavorites();
    const updatedFavorites = favorites.filter(id => id !== cardId);
    return saveFavorites(updatedFavorites);
}

function toggleFavorite(cardId) {
    if (isFavorite(cardId)) {
        return removeFromFavorites(cardId);
    } else {
        return addToFavorites(cardId);
    }
}

function getFavoritesCount() {
    return getFavorites().length;
}
