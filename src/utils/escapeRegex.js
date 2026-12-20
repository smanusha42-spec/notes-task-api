// Escape user input before using it inside a RegExp so it is matched literally.
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
