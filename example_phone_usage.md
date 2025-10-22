# PhoneUtils Usage Examples - Worldwide Support

## Import
```typescript
import PhoneUtils from '@/utils/PhoneUtils';
```

## 🌍 **Worldwide Country Support**

PhoneUtils now supports **25+ countries** across all continents:

### **Supported Countries:**
- 🇻🇳 **Vietnam** (+84) - 0987654321
- 🇺🇸 **United States** (+1) - (555) 123-4567  
- 🇬🇧 **United Kingdom** (+44) - 07700 123456
- 🇩🇪 **Germany** (+49) - 0170 1234567
- 🇫🇷 **France** (+33) - 06 12 34 56 78
- 🇹🇭 **Thailand** (+66) - 081-234-5678
- 🇸🇬 **Singapore** (+65) - 9123 4567
- 🇲🇾 **Malaysia** (+60) - 012-345 6789
- 🇮🇩 **Indonesia** (+62) - 0812-3456-789
- 🇵🇭 **Philippines** (+63) - 0917 123 4567
- 🇮🇳 **India** (+91) - 98765 43210
- 🇨🇳 **China** (+86) - 138 1234 5678
- 🇯🇵 **Japan** (+81) - 080-1234-5678
- 🇰🇷 **South Korea** (+82) - 010-1234-5678
- 🇦🇺 **Australia** (+61) - 0412 345 678
- 🇧🇷 **Brazil** (+55) - (11) 98765-4321
- And many more...

## Basic Usage

### 1. Auto-Detection & Normalization

```typescript
// Examples from different countries
const phoneNumbers = [
    // Vietnam
    '0987654321',       // Local → +84987654321
    '+84987654321',     // International → +84987654321
    '84987654321',      // Without + → +84987654321
    
    // United States  
    '(555) 123-4567',   // Formatted → +15551234567
    '+1-555-123-4567',  // International → +15551234567
    '5551234567',       // Local → +15551234567
    
    // United Kingdom
    '07700123456',      // Local → +447700123456
    '+44 7700 123456',  // International → +447700123456
    
    // Thailand
    '081-234-5678',     // Local → +66812345678
    '+66 81 234 5678',  // International → +66812345678
    
    // Germany
    '0170 123 4567',    // Local → +491701234567
    '+49 170 123 4567', // International → +491701234567
];

phoneNumbers.forEach(phone => {
    const result = PhoneUtils.normalizePhoneNumber(phone);
    console.log({
        original: result.originalFormat,
        normalized: result.normalizedFormat, // Always +CountryCodeNumber
        display: result.displayFormat,       // Formatted for UI
        country: result.country,             // Auto-detected country
        isValid: result.isValid
    });
});
```

### 2. Country Auto-Detection

```typescript
// PhoneUtils automatically detects country from input
const detectExamples = [
    '+84987654321',     // Detected: VN
    '+15551234567',     // Detected: US  
    '+447700123456',    // Detected: GB
    '+66812345678',     // Detected: TH
    '+491701234567',    // Detected: DE
    '0987654321'        // Detected: VN (fallback to default)
];

detectExamples.forEach(phone => {
    const country = PhoneUtils.detectCountryFromPhone(phone);
    const result = PhoneUtils.normalizePhoneNumber(phone);
    
    console.log(`${phone} → Country: ${country}, Normalized: ${result.normalizedFormat}`);
});
```

### 3. Multi-Country API Integration

```typescript
// Handle phone numbers from users worldwide
const processUserRegistration = async (userData: any) => {
    const { phoneNumber, email, name } = userData;
    
    // Auto-detect and normalize phone number
    const phoneResult = PhoneUtils.normalizePhoneNumber(phoneNumber);
    
    if (!phoneResult.isValid) {
        throw new Error(`Invalid phone number: ${phoneResult.errors.join(', ')}`);
    }
    
    // Always send normalized international format to API
    const payload = {
        email,
        name,
        phoneNumber: phoneResult.normalizedFormat, // +CountryCodeNumber
        country: phoneResult.country,               // Detected country
        displayPhone: phoneResult.displayFormat    // For UI display
    };
    
    return await apiService.createUser(payload);
};

// Examples of usage:
await processUserRegistration({
    name: 'John Doe',
    email: 'john@example.com', 
    phoneNumber: '(555) 123-4567' // US format → +15551234567
});

await processUserRegistration({
    name: 'Nguyen Van A',
    email: 'nguyenvana@example.com',
    phoneNumber: '0987654321' // VN format → +84987654321  
});
```

### 4. Get Supported Countries

```typescript
// Get list of all supported countries
const countries = PhoneUtils.getSupportedCountries();

// Display country picker
countries.forEach(country => {
    console.log(`${country.flag} ${country.name} (${country.countryCode})`);
});

// Example output:
// 🇻🇳 Vietnam (+84)
// 🇺🇸 United States (+1)  
// 🇬🇧 United Kingdom (+44)
// 🇩🇪 Germany (+49)
// ...
```

### 5. Format Examples for Different Countries

```typescript
// Get format examples for user guidance
const countries = ['VN', 'US', 'GB', 'DE', 'TH', 'SG'];

countries.forEach(country => {
    const examples = PhoneUtils.getPhoneNumberExamples(country);
    console.log(`${country}: ${examples.join(', ')}`);
});

// Output:
// VN: 0987654321, +84987654321, 84987654321, 0987 654 321
// US: 5551234567, +15551234567, (555) 123-4567, +1 (555) 123-4567  
// GB: 07700123456, +447700123456, 07700 123 456
// DE: 01701234567, +491701234567, 0170 123 4567
// ...
```

### 6. Display Formatting

```typescript
// Convert normalized format to user-friendly display
const phoneNumbers = [
    '+84987654321',  // Vietnam
    '+15551234567',  // United States
    '+447700123456', // United Kingdom
    '+491701234567', // Germany
    '+66812345678',  // Thailand
];

phoneNumbers.forEach(phone => {
    const country = PhoneUtils.detectCountryFromPhone(phone);
    const displayFormat = PhoneUtils.formatPhoneForDisplay(phone, country!);
    
    console.log(`${phone} → ${displayFormat}`);
});

// Output:
// +84987654321 → +84 987 654 321
// +15551234567 → +1 (555) 123-4567
// +447700123456 → +44 7700 123 456  
// +491701234567 → +49 170 123 4567
// +66812345678 → +66 8 1234 5678
```

## Register Screen Integration

```typescript
// In Register component
const onRegister = useCallback(async () => {
    // Phone validation with auto-detection
    let errMsgPhone = '';
    let normalizedPhone = '';
    
    if (!phone.trim()) {
        errMsgPhone = t('register.enterPhoneNumber');
    } else {
        const phoneResult = PhoneUtils.normalizePhoneNumber(phone); // Auto-detect country
        if (!phoneResult.isValid) {
            errMsgPhone = phoneResult.errors.join(', ') || t('register.invalidPhoneNumber');
        } else {
            normalizedPhone = phoneResult.normalizedFormat; // International format
            
            // Optional: Show detected country to user
            console.log(`Detected country: ${phoneResult.country}`);
            console.log(`Display format: ${phoneResult.displayFormat}`);
        }
    }
    
    if (errMsgPhone) {
        refPhone.current?.setErrorMsg(errMsgPhone);
        return;
    }
    
    // Send normalized phone to API (always international format)
    const payload = {
        phoneNumber: normalizedPhone, // +CountryCodeNumber
        // ... other fields
    };
    
    await apiService.register(payload);
}, [phone, t]);
```

## Benefits

✅ **Global Support**: 25+ countries across all continents  
✅ **Auto-Detection**: Automatically detects country from phone input  
✅ **Flexible Input**: Users can enter phone in any format they prefer  
✅ **Consistent Storage**: Always stores in international format (+CountryCodeNumber)  
✅ **Beautiful Display**: Country-specific formatting for UI  
✅ **Error Handling**: Clear, actionable error messages  
✅ **Extensible**: Easy to add new countries  
✅ **Performance**: Fast validation with regex patterns  

## Migration from Old System

```typescript
// Old way - only Vietnam support
const oldValidation = (phone: string) => {
    if (!/^0[35789]\d{8}$/.test(phone)) {
        return { isValid: false, error: 'Invalid Vietnam phone' };
    }
    return { isValid: true, normalized: '+84' + phone.substring(1) };
};

// New way - worldwide support with auto-detection
const newValidation = (phone: string) => {
    return PhoneUtils.normalizePhoneNumber(phone); // Auto-detects country
};

// Migration is seamless - existing Vietnam phones still work perfectly!
``` 