// Clipboard utility functions

// Copy text to clipboard with notification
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

// Copy text to clipboard silently (without notification)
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

// Fallback copy method with notification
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

// Fallback copy method without notification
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
