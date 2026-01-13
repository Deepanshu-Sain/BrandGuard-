/**
 * Brand Rules Engine
 * Handles loading, validation, and persistence of brand rules
 */

export interface BrandRules {
  brandName: string;
  colors: {
    allowed: string[];      // Hex codes
    forbidden: string[];     // Hex codes
    primary: string;         // Primary brand color
  };
  fonts: {
    allowed: string[];       // Font family names
    forbidden: string[];     // Font family names
    primary: string;         // Primary brand font
  };
  contrast: {
    text: number;           // WCAG AA: 4.5
    largeText: number;      // WCAG AA: 3.0
  };
  bannedWords: string[];    // Words to flag
}

const STORAGE_KEY = 'brandguard_brand_rules';

/**
 * Default brand rules used as fallback
 */
const DEFAULT_BRAND_RULES: BrandRules = {
  brandName: 'Acme Corp',
  colors: {
    allowed: ['#0066CC', '#00AA44', '#FF6600', '#FFFFFF', '#000000', '#333333'],
    forbidden: ['#FF0000', '#FF00FF', '#00FFFF'],
    primary: '#0066CC'
  },
  fonts: {
    allowed: ['Helvetica Neue', 'Arial', 'Roboto', 'Open Sans'],
    forbidden: ['Comic Sans MS', 'Papyrus', 'Times New Roman'],
    primary: 'Helvetica Neue'
  },
  contrast: {
    text: 4.5,      // WCAG AA standard
    largeText: 3.0  // WCAG AA for large text
  },
  bannedWords: ['lorem', 'ipsum', 'test', 'placeholder']
};

/**
 * Validates brand rules schema
 */
export function validateBrandRulesSchema(data: unknown): data is BrandRules {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const rules = data as Record<string, unknown>;

  // Check brandName
  if (typeof rules.brandName !== 'string') {
    return false;
  }

  // Check colors
  if (typeof rules.colors !== 'object' || rules.colors === null) {
    return false;
  }
  const colors = rules.colors as Record<string, unknown>;
  if (!Array.isArray(colors.allowed) || !colors.allowed.every(c => typeof c === 'string')) {
    return false;
  }
  if (!Array.isArray(colors.forbidden) || !colors.forbidden.every(c => typeof c === 'string')) {
    return false;
  }
  if (typeof colors.primary !== 'string') {
    return false;
  }

  // Check fonts
  if (typeof rules.fonts !== 'object' || rules.fonts === null) {
    return false;
  }
  const fonts = rules.fonts as Record<string, unknown>;
  if (!Array.isArray(fonts.allowed) || !fonts.allowed.every(f => typeof f === 'string')) {
    return false;
  }
  if (!Array.isArray(fonts.forbidden) || !fonts.forbidden.every(f => typeof f === 'string')) {
    return false;
  }
  if (typeof fonts.primary !== 'string') {
    return false;
  }

  // Check contrast
  if (typeof rules.contrast !== 'object' || rules.contrast === null) {
    return false;
  }
  const contrast = rules.contrast as Record<string, unknown>;
  if (typeof contrast.text !== 'number' || typeof contrast.largeText !== 'number') {
    return false;
  }

  // Check bannedWords
  if (!Array.isArray(rules.bannedWords) || !rules.bannedWords.every(w => typeof w === 'string')) {
    return false;
  }

  return true;
}

/**
 * Checks if localStorage is available and has quota
 */
function isLocalStorageAvailable(): boolean {
  try {
    const test = '__brandguard_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves brand rules to localStorage with quota handling
 */
export function saveBrandRules(rules: BrandRules): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage not available, rules not persisted');
    return false;
  }

  try {
    const json = JSON.stringify(rules);
    localStorage.setItem(STORAGE_KEY, json);
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded, rules not persisted');
      return false;
    }
    console.error('Error saving brand rules:', error);
    return false;
  }
}

/**
 * Loads brand rules from localStorage or returns defaults
 */
export function loadBrandRules(): BrandRules {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage not available, using default rules');
    return DEFAULT_BRAND_RULES;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_BRAND_RULES;
    }

    const parsed = JSON.parse(stored) as unknown;
    if (validateBrandRulesSchema(parsed)) {
      return parsed;
    }

    console.warn('Invalid brand rules schema in localStorage, using defaults');
    return DEFAULT_BRAND_RULES;
  } catch (error) {
    console.error('Error loading brand rules:', error);
    return DEFAULT_BRAND_RULES;
  }
}

/**
 * Resets brand rules to defaults
 */
export function resetBrandRules(): BrandRules {
  saveBrandRules(DEFAULT_BRAND_RULES);
  return DEFAULT_BRAND_RULES;
}
