import React, { useState, useRef, useEffect } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    ScrollView,
    Alert,
    Image,
    SafeAreaView,
    TouchableOpacity,
    ActivityIndicator
} from 'react-native';
import { observer } from 'mobx-react';
import { useTranslation } from 'react-i18next';
import DatePicker from 'react-native-date-picker';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import Modal from 'react-native-modal';

import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import SessionManager from '@/managers/SessionManager';
import { useAppStore } from '@/hooks/use-app-store';
import ToastUtils from '@/utils/ToastUtils';
import FormValidate from '@/utils/FormValidate';
import PhoneUtils from '@/utils/PhoneUtils';
import HeaderBar from '@/components/header';
import { Touchable } from '@/components/elements/touchable';
import { Avatar, MyTextInput } from '@/components';
import { TextFieldActions } from '@/components/elements/textfield/types';

// Icons
import IconCamera from '@/assets/icons/ic_camera.svg';
import IconCalendar from '@/assets/icons/ic_date.svg';
import Navigator from '@/routers/Navigator';

const EditProfileScreen = observer(() => {
    const { t } = useTranslation();
    
    // Get current user info
    const currentUser = SessionManager.userInfo || {};
    
    // Form state
    const [fullName, setFullName] = useState((currentUser as any).fullName || 'Test User');
    const [email, setEmail] = useState((currentUser as any).email || 'test@example.com');
    const [phoneNumber, setPhoneNumber] = useState((currentUser as any).phoneNumber || '0123456789');
    const [birthDate, setBirthDate] = useState<Date | null>(null);
    const [avatarUri, setAvatarUri] = useState<string | null>(null);
    const [gender, setGender] = useState('male'); // male, female, other
    
    const [isLoading, setIsLoading] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showGenderModal, setShowGenderModal] = useState(false);
    const [showAvatarModal, setShowAvatarModal] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    
    // Refs for text inputs
    const refFullName = useRef<TextFieldActions>(null);
    const refEmail = useRef<TextFieldActions>(null);
    const refPhone = useRef<TextFieldActions>(null);
    const appStore = useAppStore();
    const fetchUserInfo = async () => {
        const response = await appStore.apiServices.auth.getUserInfo();
        if(response.errorCode === 0) {
            const userInfo = response.data;
            setFullName(userInfo.fullName || '');
            setEmail(userInfo.email || '');
            setPhoneNumber(userInfo.phoneNumber || '');
            
            // Handle birth date - convert from ISO string if exists
            if (userInfo.dob) {
                setBirthDate(new Date(userInfo.dob));
            }
            
            setAvatarUri(userInfo.avatar || null);
            
            // Handle gender - convert from number to string
            if (userInfo.gender === 0) {
                setGender('male');
            } else if (userInfo.gender === 1) {
                setGender('female');
            } else {
                setGender('other');
            }
        }
    }
    
    useEffect(() => {
        fetchUserInfo();

        // setFullName((currentUser as any).fullName || 'Test User');
        // setEmail((currentUser as any).email || 'test@example.com');
        // setPhoneNumber((currentUser as any).phoneNumber || '0123456789');
        // setBirthDate(new Date((currentUser as any).birthDate || '1990-01-01'));
        // setAvatarUri((currentUser as any).avatarUri || null);
    }, [])
      

    const onChangeText = (value: string, tag?: string) => {
        switch (tag) {
            case 'fullName':
                setFullName(value);
                // Clear error when user starts typing
                refFullName.current?.setErrorMsg('');
                break;
            case 'email':
                setEmail(value);
                break;
            case 'phone': {
                // Real-time phone formatting and validation with auto-detection
                const phoneResult = PhoneUtils.normalizePhoneNumber(value); // Auto-detect country
                setPhoneNumber(value); // Keep original input
                
                // Clear previous errors when user is typing
                refPhone.current?.setErrorMsg('');
                
                // Optional: Show formatted version if valid
                // if (phoneResult.isValid && value !== phoneResult.displayFormat) {
                //     setPhoneNumber(phoneResult.displayFormat);
                // }
                break;
            }
        }
    };

    const handleSave = async () => {
        // Validate form before saving
        const errMsgFullName = !fullName.trim() ? t('auth.emptyFullName') : '';
        refFullName.current?.setErrorMsg(errMsgFullName);

        // Phone number validation using PhoneUtils with auto-detection
        let errMsgPhone = '';
        let normalizedPhone = '';
        
        if (!phoneNumber.trim()) {
            errMsgPhone = t('register.enterPhoneNumber');
        } else {
            const phoneResult = PhoneUtils.normalizePhoneNumber(phoneNumber); // Auto-detect country
            if (!phoneResult.isValid) {
                errMsgPhone = phoneResult.errors.join(', ') || t('register.invalidPhoneNumber');
            } else {
                normalizedPhone = phoneResult.normalizedFormat; // Will be +CountryCodeNumber
            }
        }

        refPhone.current?.setErrorMsg(errMsgPhone);

        // Check if there are any validation errors
        if (`${errMsgFullName}${errMsgPhone}`.length > 0) {
            return; // Stop execution if there are validation errors
        }

        try {
            setIsLoading(true);
            
            // Prepare data for API
            const updateData: any = {
                fullName: fullName.trim(),
                phoneNumber: normalizedPhone || phoneNumber, // Use normalized phone if available
                avatar: avatarUri
            };
            
            // Add birth date if exists
            if (birthDate) {
                updateData.dob = birthDate.toISOString();
            }
            
            // Convert gender to number for API
            if (gender === 'male') {
                updateData.gender = 0;
            } else if (gender === 'female') {
                updateData.gender = 1;
            } else {
                updateData.gender = 2; // other
            }
            
            const response = await appStore.apiServices.auth.updateProfile(updateData);
            
            if (response.errorCode === 0) {
                ToastUtils.showSuccessToast(t('editProfile.updateSuccess'));
                // Update session manager with new user info - ensure userId is not undefined
                if (SessionManager.userInfo?.userId) {
                    SessionManager.setUserInfo({
                        ...SessionManager.userInfo,
                        fullName: response.data.fullName,
                        phoneNumber: response.data.phoneNumber,
                        avatar: response.data.avatar
                    });
                }
                Navigator.goBack()
            } else {
                ToastUtils.showErrorToast(response.message || t('editProfile.updateError'));
            }
            
            setIsLoading(false);
        } catch (error) {
            ToastUtils.showErrorToast(t('editProfile.updateError'));
            setIsLoading(false);
        }
    };

    const handleAvatarPress = () => {
        setShowAvatarModal(true);
    };

    const handleTakePhoto = async () => {
        launchCamera(
            {
                mediaType: 'photo',
                quality: 0.8,
                includeBase64: false
            },
            async (response) => {
                if (response.assets && response.assets[0] && response.assets[0].uri) {
                    try {
                        setIsUploadingAvatar(true);
                        setShowAvatarModal(false);
                        
                        const result = await appStore.apiServices.imageServices.uploadImage(response.assets[0].uri);
                        
                        if (result.success) {
                            setAvatarUri(result.url);
                            ToastUtils.showSuccessToast(t('editProfile.avatarUploadSuccess'));
                        }
                    } catch (error: any) {
                        ToastUtils.showErrorToast(error?.message || t('editProfile.avatarUploadError'));
                    } finally {
                        setIsUploadingAvatar(false);
                    }
                }
            }
        );
    };

    const handleChooseFromLibrary = async () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                quality: 0.8,
                includeBase64: false
            },
            async (response) => {
                if (response.assets && response.assets[0] && response.assets[0].uri) {
                    try {
                        setIsUploadingAvatar(true);
                        setShowAvatarModal(false);
                        
                        const result = await appStore.apiServices.imageServices.uploadImage(response.assets[0].uri);
                        
                        if (result.success) {
                            setAvatarUri(result.url);
                            ToastUtils.showSuccessToast(t('editProfile.avatarUploadSuccess'));
                        }
                    } catch (error: any) {
                        ToastUtils.showErrorToast(error?.message || t('editProfile.avatarUploadError'));
                    } finally {
                        setIsUploadingAvatar(false);
                    }
                }
            }
        );
    };

    const formatDate = (date: Date) => {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const calculateAge = (dateOfBirth: Date) => {
        const today = new Date();
        let age = today.getFullYear() - dateOfBirth.getFullYear();
        const monthDiff = today.getMonth() - dateOfBirth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
            age--;
        }
        
        return age;
    };

    const getGenderText = (genderValue: string) => {
        switch (genderValue) {
            case 'male':
                return t('editProfile.male');
            case 'female':
                return t('editProfile.female');
            case 'other':
                return t('editProfile.other');
            default:
                return t('editProfile.male');
        }
    };

    const handleGenderPress = () => {
        setShowGenderModal(true);
    };

    const selectGender = (genderValue: string) => {
        setGender(genderValue);
        setShowGenderModal(false);
    };

    return (
        <View  style={styles.container}>
            <HeaderBar
                title={t('editProfile.title')}
                rightComponent={
                    <Touchable onPress={handleSave} disabled={isLoading}>
                        <Text style={styles.saveButtonText}>{t('common.save')}</Text>
                    </Touchable>
                }
            />

            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <Touchable onPress={handleAvatarPress} style={styles.avatarContainer} disabled={isUploadingAvatar}>
                        {isUploadingAvatar ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator color={COLORS.BLUE_500} size="large" />
                            </View>
                        ) : avatarUri ? (
                            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                        ) : (
                            <Avatar
                                name={fullName}
                                size={100}
                            />
                        )}
                        {!isUploadingAvatar && (
                            <View style={styles.cameraIcon}>
                                <IconCamera width={20} height={20} fill={COLORS.BLUE_500} />
                            </View>
                        )}
                    </Touchable>
                    <Text style={styles.avatarHint}>
                        {isUploadingAvatar ? t('editProfile.uploading') : t('editProfile.avatar')}
                    </Text>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                    <View style={styles.wrapInput}>
                        <Text style={styles.label}>{t('editProfile.fullName')}</Text>
                        <MyTextInput
                            ref={refFullName}
                            placeHolder={t('editProfile.fullNamePlaceholder')}
                            containerInput={{
                                width: '100%',
                                borderBottomWidth: 1,
                                borderBottomColor: COLORS.GRAY_200
                            }}
                            onChangeText={(text) => onChangeText(text, 'fullName')}
                            value={fullName}
                            inputStyle={styles.inputStyle}
                        />
                    </View>

                    <View style={styles.wrapInput}>
                        <Text style={styles.label}>{t('editProfile.email')}</Text>
                        <MyTextInput
                            ref={refEmail}
                            placeHolder={t('editProfile.emailPlaceholder')}
                            containerInput={{
                                width: '100%',
                                borderBottomWidth: 1,
                                borderBottomColor: COLORS.GRAY_200
                            }}
                            onChangeText={(text) => onChangeText(text, 'email')}
                            value={email}
                            inputStyle={[styles.inputStyle, styles.disabledInput]}
                            keyboardType="EMAIL"
                            disabled={true}
                        />
                    </View>

                    <View style={styles.wrapInput}>
                        <Text style={styles.label}>{t('editProfile.phoneNumber')}</Text>
                        <MyTextInput
                            ref={refPhone}
                            placeHolder={t('editProfile.phoneNumberPlaceholder')}
                            containerInput={{
                                width: '100%',
                                borderBottomWidth: 1,
                                borderBottomColor: COLORS.GRAY_200
                            }}
                            onChangeText={(text) => onChangeText(text, 'phone')}
                            value={phoneNumber}
                            inputStyle={styles.inputStyle}
                            keyboardType="NUMBER"
                        />
                    </View>

                    <View style={styles.wrapInput}>
                        <Text style={styles.label}>{t('editProfile.birthDate')}</Text>
                        <Touchable 
                            style={styles.datePickerTouchable}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text style={styles.dateText}>
                                {birthDate ? `${formatDate(birthDate)} (${calculateAge(birthDate)} ${t('editProfile.age')})` : t('editProfile.birthDatePlaceholder')}
                            </Text>
                            <IconCalendar width={20} height={20} fill={COLORS.GRAY_500} />
                        </Touchable>
                    </View>

                    <View style={styles.wrapInput}>
                        <Text style={styles.label}>{t('editProfile.gender')}</Text>
                        <Touchable 
                            style={styles.genderPickerTouchable}
                            onPress={handleGenderPress}
                        >
                            <Text style={styles.genderText}>
                                {getGenderText(gender)}
                            </Text>
                            <View style={styles.dropdownIcon}>
                                <Text style={styles.dropdownArrow}>▼</Text>
                            </View>
                        </Touchable>
                    </View>
                </View>

                {/* Bottom spacing */}
                <View style={styles.bottomSpacing} />
            </ScrollView>
            {/* <View style={styles.fixedButtonContainer}>
                <Touchable
                    style={[styles.updateButton, isLoading && styles.updateButtonDisabled]}
                    onPress={handleSave}
                    disabled={isLoading}
                >
                    <Text style={[styles.updateButtonText, isLoading && styles.updateButtonTextDisabled]}>
                        {isLoading ? t('editProfile.updating') : t('editProfile.updateButton')}
                    </Text>
                </Touchable>
            </View> */}
            <DatePicker
                modal
                open={showDatePicker}
                date={birthDate || new Date()}
                mode="date"
                maximumDate={new Date()}
                minimumDate={new Date('1900-01-01')}
                onConfirm={(date) => {
                    setShowDatePicker(false);
                    setBirthDate(date);
                }}
                onCancel={() => {
                    setShowDatePicker(false);
                }}
                title={t('editProfile.selectBirthDate')}
                confirmText={t('editProfile.confirmDate')}
                cancelText={t('editProfile.cancelDate')}
            />

            {/* Gender Selection Modal */}
            <Modal
                isVisible={showGenderModal}
                onBackdropPress={() => setShowGenderModal(false)}
                style={styles.genderModal}
            >
                <View style={styles.genderModalContent}>
                    <TouchableOpacity 
                        style={styles.genderModalOption}
                        onPress={() => selectGender('male')}
                    >
                        <Text style={styles.genderModalOptionText}>{t('editProfile.male')}</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={styles.genderModalOption}
                        onPress={() => selectGender('female')}
                    >
                        <Text style={styles.genderModalOptionText}>{t('editProfile.female')}</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={styles.genderModalOption}
                        onPress={() => selectGender('other')}
                    >
                        <Text style={styles.genderModalOptionText}>{t('editProfile.other')}</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={styles.genderModalOption}
                        onPress={() => setShowGenderModal(false)}
                    >
                        <Text style={styles.genderModalCancelText}>{t('editProfile.cancel')}</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Avatar Selection Modal */}
            <Modal
                isVisible={showAvatarModal}
                onBackdropPress={() => setShowAvatarModal(false)}
                style={styles.avatarModal}
            >
                <View style={styles.avatarModalContent}>
                    <TouchableOpacity onPress={handleTakePhoto} style={styles.avatarModalOption}>
                        <Text style={styles.avatarModalOptionText}>{t('editProfile.camera')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleChooseFromLibrary} style={styles.avatarModalOption}>
                        <Text style={styles.avatarModalOptionText}>{t('editProfile.gallery')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setShowAvatarModal(false)} style={styles.avatarModalOption}>
                        <Text style={styles.avatarModalCancelText}>{t('editProfile.cancel')}</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    scrollView: {
        flex: 1
    },
    scrollContent: {
        // paddingBottom: 0,
    },
    saveButton: {
        paddingVertical: 8
    },
    saveButtonText: {
        fontSize: 16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.BLUE_500
    },
    saveButtonTextDisabled: {
        color: COLORS.GRAY_400
    },
    avatarSection: {
        alignItems: 'center',
        paddingVertical: 16,
        backgroundColor: COLORS.WHITE
    },
    avatarHint: {
        marginTop: 12,
        fontSize: 13,
        color: COLORS.GRAY_500,
        fontFamily: Configs.FontFamily.regular,
        textAlign: 'center'
    },
    formSection: {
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
    },
    bottomSpacing: {
        height: 40
    },
    avatarContainer: {
        position: 'relative',
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        marginBottom: 8
    },
    avatarImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.WHITE,
        borderWidth: 3,
        borderColor: COLORS.BLUE_100
    },
    cameraIcon: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.WHITE,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: COLORS.WHITE,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3
    },
    datePickerTouchable: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200
    },
    dateText: {
        fontSize: 16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_700
    },
    fixedButtonContainer: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: COLORS.WHITE,
        borderTopWidth: 1,
        borderTopColor: COLORS.GRAY_100,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: -2
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5
    },
    updateButton: {
        backgroundColor: COLORS.BLUE_500,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    updateButtonDisabled: {
        backgroundColor: COLORS.GRAY_300,
        shadowOpacity: 0
    },
    updateButtonText: {
        fontSize: 16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.WHITE
    },
    updateButtonTextDisabled: {
        color: COLORS.GRAY_500
    },
    genderPickerTouchable: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200
    },
    genderText: {
        fontSize: 16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_700
    },
    dropdownIcon: {
        marginLeft: 8
    },
    dropdownArrow: {
        fontSize: 12,
        color: COLORS.GRAY_500
    },
    genderModal: {
        justifyContent: 'flex-end',
        margin: 0
    },
    genderModalContent: {
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 24
    },
    genderModalOption: {
        paddingVertical: 16
    },
    genderModalOptionText: {
        fontSize: 16,
        textAlign: 'center',
        color: COLORS.GRAY_500
    },
    genderModalCancelText: {
        fontSize: 16,
        textAlign: 'center',
        color: COLORS.RED
    },
    disabledInput: {
        color: COLORS.GRAY_400
    },
    avatarModal: {
        justifyContent: 'flex-end',
        margin: 0
    },
    avatarModalContent: {
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 24
    },
    avatarModalOption: {
        paddingVertical: 16
    },
    avatarModalOptionText: {
        fontSize: 16,
        textAlign: 'center',
        color: COLORS.GRAY_500
    },
    avatarModalCancelText: {
        fontSize: 16,
        textAlign: 'center',
        color: COLORS.RED
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.WHITE,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center'
    }
});

export default EditProfileScreen;