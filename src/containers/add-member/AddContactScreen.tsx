import React, { useRef, useState, useCallback } from 'react';
import {
    View,
    Text,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard,
    StyleSheet
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { observer } from 'mobx-react';

import { HeaderBar, MyTextInput, Touchable } from '@/components';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import IcCheck from '@/assets/icons/check.svg';
import { TextFieldActions } from '@/components/elements/textfield/types';
import { useAppStore } from '@/hooks';
import PhoneUtils from '@/utils/PhoneUtils';
import FormValidate from '@/utils/FormValidate';
// import { observer } from 'mobx-react-lite';
interface AddContactScreenProps {
    onSave?: (data: { name: string; contact: string }) => void;
}

interface FormData {
    name: string;
    contact: string;
}

interface FormError {
    message: string;
}

const AddContactScreen = observer(({ onSave }: AddContactScreenProps) => {
    const [formData, setFormData] = useState<FormData>({
        name: '',
        contact: ''
    });
    const { t } = useTranslation();
    const refName = useRef<TextFieldActions>(null);
    const refContact = useRef<TextFieldActions>(null);
    const appStore = useAppStore();

    const handleSave = useCallback(() => {
        let hasError = false;
        
        if (!formData.name.trim()) {
            hasError = true;
            refName.current?.setErrorMsg(t('addContact.errors.nameRequired'));
        } else {
            refName.current?.setErrorMsg('');
        }

        if (!formData.contact.trim()) {
            hasError = true;
            refContact.current?.setErrorMsg(t('addContact.errors.contactRequired'));
        } else {
            // Validate contact input - check if it's email or phone
            const trimmedContact = formData.contact.trim();
            let finalContact = trimmedContact;
            let contactError = '';

            // Check if it's an email
            if (trimmedContact.includes('@')) {
                // Validate email format
                const emailError = FormValidate.emailValidate(trimmedContact, {
                    emptyEmail: t('addContact.errors.contactRequired'),
                    invalidEmail: t('addContact.errors.invalidEmail')
                });
                if (emailError) {
                    hasError = true;
                    contactError = emailError;
                }
            } else {
                // Assume it's a phone number and validate/normalize
                const phoneResult = PhoneUtils.normalizePhoneNumber(trimmedContact);
                if (!phoneResult.isValid) {
                    hasError = true;
                    contactError = phoneResult.errors.join(', ') || t('addContact.errors.invalidPhone');
                } else {
                    finalContact = phoneResult.normalizedFormat; // Use normalized phone (+CountryCodeNumber)
                }
            }

            if (contactError) {
                refContact.current?.setErrorMsg(contactError);
            } else {
                refContact.current?.setErrorMsg('');
            }

            if (!hasError) {
                appStore.groupStore.addMember({
                    emailOrPhoneNumber: finalContact, // Send normalized contact
                    name: formData.name
                });
                Navigator.goBack();
            }
        }
    }, [formData, t, onSave]);

    const handleNameChange = useCallback((value: string) => {
        setFormData(prev => ({ ...prev, name: value }));
        refName.current?.setErrorMsg('');
    }, []);

    const handleContactChange = useCallback((value: string) => {
        setFormData(prev => ({ ...prev, contact: value }));
        refContact.current?.setErrorMsg('');
        
        // Real-time phone formatting for phone numbers (not emails)
        if (value.trim() && !value.includes('@')) {
            const phoneResult = PhoneUtils.normalizePhoneNumber(value);
            // Optional: Show formatted version if valid
            // if (phoneResult.isValid && value !== phoneResult.displayFormat) {
            //     setFormData(prev => ({ ...prev, contact: phoneResult.displayFormat }));
            // }
        }
    }, []);

    return (
        <KeyboardAvoidingView
            style={styles.flex1}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView
                    contentContainerStyle={styles.flexGrow1}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.container}>
                        <HeaderBar 
                            hasBack 
                            title={t('addContact.title')}
                            rightComponent={<Touchable onPress={handleSave}><IcCheck width={32} height={32} color={COLORS.WHITE} /></Touchable>}
                        />
                        <View style={styles.form}>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('addContact.name')}</Text>
                                <MyTextInput
                                    ref={refName}
                                    placeHolder={t('addContact.namePlaceholder')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={handleNameChange}
                                    value={formData.name}
                                    inputStyle={styles.inputStyle}
                                    autoFocus
                                />
                            </View>

                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('addContact.contact')}</Text>
                                <MyTextInput
                                    ref={refContact}
                                    placeHolder={t('addContact.contactPlaceholder')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={handleContactChange}
                                    value={formData.contact}
                                    inputStyle={styles.inputStyle}
                                    keyboardType="DEFAULT"
                                />
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    flex1: {
        flex: 1
    },
    flexGrow1: {
        flexGrow: 1
    },
    form: {
        flex: 1
    },
    wrapInput: {
        paddingHorizontal: 16,
        marginTop: 16
    },
    label: {
        color: COLORS.GRAY_500,
        fontFamily: Configs.FontFamily.semiBold,
        fontSize: Configs.FontSize.size14
    },
    inputStyle: {
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_500,
        fontSize: Configs.FontSize.size16
    }
});

export default AddContactScreen;
