/**
 * Phone number normalization utility
 * Supports multiple countries with proper country code handling
 */

// Country code mappings
const COUNTRY_CODES = {
    VN: '+84', // Vietnam
    US: '+1',  // United States
    CN: '+86', // China
    IN: '+91', // India
    TH: '+66', // Thailand
    SG: '+65', // Singapore
    MY: '+60', // Malaysia
    KR: '+82', // South Korea
    JP: '+81'  // Japan
} as const;

// Default country (can be configured based on app location)
const DEFAULT_COUNTRY = 'VN';

// Phone number patterns for each country
const PHONE_PATTERNS = {
    VN: {
        // Vietnam patterns: 09x, 08x, 07x, 05x, 03x
        local: /^0[35789]\d{8}$/,
        international: /^\+84[35789]\d{8}$/,
        withoutCountryCode: /^84[35789]\d{8}$/,
        // Remove leading 0 when adding country code
        normalizeLocal: (phone: string) => phone.substring(1)
    },
    US: {
        local: /^[2-9]\d{2}[2-9]\d{2}\d{4}$/,
        international: /^\+1[2-9]\d{2}[2-9]\d{2}\d{4}$/,
        withoutCountryCode: /^1[2-9]\d{2}[2-9]\d{2}\d{4}$/,
        normalizeLocal: (phone: string) => phone
    }
} as const;

interface PhoneValidationResult {
    isValid: boolean;
    country?: string;
    originalFormat: string;
    normalizedFormat: string;
    displayFormat: string;
    errors: string[];
}

/**
 * Normalize phone number to international format
 * @param phoneNumber Input phone number in any format
 * @param defaultCountry Default country code if not detected
 * @returns Normalized phone number with country code
 */
export function normalizePhoneNumber(
    phoneNumber: string, 
    defaultCountry: string = DEFAULT_COUNTRY
): PhoneValidationResult {
    const errors: string[] = [];
    let normalizedFormat = '';
    let displayFormat = '';
    let isValid = false;
    let detectedCountry = defaultCountry;

    // Clean input: remove all non-digit characters except +
    const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
    
    if (!cleanPhone) {
        errors.push('Phone number is empty');
        return {
            isValid: false,
            originalFormat: phoneNumber,
            normalizedFormat: '',
            displayFormat: '',
            errors
        };
    }

    try {
        // Case 1: Already has country code (+84...)
        if (cleanPhone.startsWith('+')) {
            normalizedFormat = cleanPhone;
            
            // Validate against known patterns
            for (const [countryCode, pattern] of Object.entries(PHONE_PATTERNS)) {
                if (pattern.international.test(cleanPhone)) {
                    detectedCountry = countryCode;
                    isValid = true;
                    break;
                }
            }
            
            if (!isValid) {
                errors.push('Invalid international phone number format');
            }
        }
        // Case 2: Has country code without + (84...)
        else if (cleanPhone.startsWith('84') && defaultCountry === 'VN') {
            const withPlus = '+' + cleanPhone;
            if (PHONE_PATTERNS.VN.international.test(withPlus)) {
                normalizedFormat = withPlus;
                detectedCountry = 'VN';
                isValid = true;
            } else {
                errors.push('Invalid Vietnam phone number format');
            }
        }
        // Case 3: Local format (0987654321 for VN)
        else if (cleanPhone.startsWith('0') && defaultCountry === 'VN') {
            if (PHONE_PATTERNS.VN.local.test(cleanPhone)) {
                // Remove leading 0 and add +84
                const withoutZero = PHONE_PATTERNS.VN.normalizeLocal(cleanPhone);
                normalizedFormat = COUNTRY_CODES.VN + withoutZero;
                detectedCountry = 'VN';
                isValid = true;
            } else {
                errors.push('Invalid Vietnam local phone number format');
            }
        }
        // Case 4: Try to detect country from other patterns
        else {
            // Try adding default country code
            const withCountryCode = COUNTRY_CODES[defaultCountry as keyof typeof COUNTRY_CODES] + cleanPhone;
            const pattern = PHONE_PATTERNS[defaultCountry as keyof typeof PHONE_PATTERNS];
            
            if (pattern && pattern.international.test(withCountryCode)) {
                normalizedFormat = withCountryCode;
                detectedCountry = defaultCountry;
                isValid = true;
            } else {
                errors.push(`Unable to normalize phone number for country ${defaultCountry}`);
            }
        }

        // Create display format
        if (isValid && normalizedFormat) {
            displayFormat = formatPhoneForDisplay(normalizedFormat, detectedCountry);
        }

    } catch (error) {
        errors.push(`Error processing phone number: ${error}`);
    }

    return {
        isValid,
        country: detectedCountry,
        originalFormat: phoneNumber,
        normalizedFormat: normalizedFormat || phoneNumber,
        displayFormat: displayFormat || phoneNumber,
        errors
    };
}

/**
 * Format phone number for display (user-friendly format)
 * @param phoneNumber Normalized phone number
 * @param country Country code
 * @returns Formatted phone number for display
 */
export function formatPhoneForDisplay(phoneNumber: string, country: string = 'VN'): string {
    if (country === 'VN' && phoneNumber.startsWith('+84')) {
        // +84 987 654 321
        const number = phoneNumber.substring(3);
        return `+84 ${number.substring(0, 3)} ${number.substring(3, 6)} ${number.substring(6)}`;
    }
    
    if (country === 'US' && phoneNumber.startsWith('+1')) {
        // +1 (555) 123-4567
        const number = phoneNumber.substring(2);
        return `+1 (${number.substring(0, 3)}) ${number.substring(3, 6)}-${number.substring(6)}`;
    }
    
    return phoneNumber;
}

/**
 * Get local format from international format
 * @param phoneNumber International format phone number
 * @param country Country code
 * @returns Local format phone number
 */
export function getLocalFormat(phoneNumber: string, country: string = 'VN'): string {
    if (country === 'VN' && phoneNumber.startsWith('+84')) {
        // +84987654321 -> 0987654321
        return '0' + phoneNumber.substring(3);
    }
    
    return phoneNumber;
}

/**
 * Validate if phone number is valid for a specific country
 * @param phoneNumber Phone number to validate
 * @param country Country code
 * @returns Validation result
 */
export function validatePhoneNumber(phoneNumber: string, country: string = 'VN'): boolean {
    const result = normalizePhoneNumber(phoneNumber, country);
    return result.isValid;
}

/**
 * Get suggested phone number formats for user input
 * @param country Country code
 * @returns Array of example formats
 */
export function getPhoneNumberExamples(country: string = 'VN'): string[] {
    switch (country) {
        case 'VN':
            return [
                '0987654321',
                '+84987654321',
                '84987654321',
                '0987 654 321',
                '+84 987 654 321'
            ];
        case 'US':
            return [
                '5551234567',
                '+15551234567',
                '(555) 123-4567',
                '+1 (555) 123-4567'
            ];
        default:
            return ['Enter phone number'];
    }
}

/**
 * Auto-detect country from phone number
 * @param phoneNumber Phone number to analyze
 * @returns Detected country code or null
 */
export function detectCountryFromPhone(phoneNumber: string): string | null {
    const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
    
    for (const [countryCode, pattern] of Object.entries(PHONE_PATTERNS)) {
        if (pattern.international.test(cleanPhone) || 
            (cleanPhone.startsWith('+') && pattern.international.test(cleanPhone))) {
            return countryCode;
        }
    }
    
    return null;
}

export default {
    normalizePhoneNumber,
    formatPhoneForDisplay,
    getLocalFormat,
    validatePhoneNumber,
    getPhoneNumberExamples,
    detectCountryFromPhone,
    COUNTRY_CODES
}; 