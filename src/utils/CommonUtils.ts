/**
 * Format phone number to only contain numeric characters
 * @param phoneNumber The phone number to format
 * @returns Formatted phone number with only numeric characters
 */
export const formatPhoneNumber = (phoneNumber?: string): string => {
    if (!phoneNumber) return '';
    
    // Remove all non-numeric characters
    return phoneNumber.replace(/\D/g, '');
}; 