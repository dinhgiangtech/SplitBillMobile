import {observer} from 'mobx-react';
import React, {useCallback, useRef, useState} from 'react';
import {StyleSheet, Text, View, KeyboardAvoidingView, Platform, ScrollView, TouchableWithoutFeedback, Keyboard, TouchableOpacity, Image} from 'react-native';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import Modal from 'react-native-modal';
import messaging from '@react-native-firebase/messaging';
import DeviceInfo from 'react-native-device-info';
import { useTranslation } from 'react-i18next';

import {Configs} from '@/commons/Configs';
import Languages from '@/commons/Languages';
import {Button, HeaderBar, MyTextInput} from '@/components';
import {TextFieldActions} from '@/components/elements/textfield/types';
import {COLORS} from '@/theme';
import FormValidate from '@/utils/FormValidate';
import PhoneUtils from '@/utils/PhoneUtils';
import IcCamera from '@/assets/icons/ic_camera.svg';
import { useAppStore } from '@/hooks/use-app-store';
import ToastUtils from '@/utils/ToastUtils';
import SessionManager from '@/managers/SessionManager';

const Register = observer(({route}: any) => {
    const [phone, setPhone] = useState('0987654321');
    const [pass, setPass] = useState('123456789');
    const [email, setEmail] = useState('test@gmail.com');
    const [confirmPass, setConfirmPass] = useState('123456789');
    const [fullName, setFullName] = useState('Nguyen Van A');
    const [avatar, setAvatar] = useState('');
    const refFullName = useRef<TextFieldActions>(null);
    const refEmail = useRef<TextFieldActions>(null);
    const refPass = useRef<TextFieldActions>(null);
    const refPhone = useRef<TextFieldActions>(null);
    const refConfirmPass = useRef<TextFieldActions>(null);
    const [isModalVisible, setModalVisible] = useState(false);
    const appStore = useAppStore();
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);

    const onChangeText = useCallback((value: string, tag?: string) => {
        switch (tag) {
            case 'phone': {
                // Real-time phone formatting and validation with auto-detection
                const phoneResult = PhoneUtils.normalizePhoneNumber(value); // Auto-detect country
                setPhone(value); // Keep original input
                
                // Clear previous errors when user is typing
                refPhone.current?.setErrorMsg('');
                
                // Optional: Show formatted version if valid
                // if (phoneResult.isValid && value !== phoneResult.displayFormat) {
                //     setPhone(phoneResult.displayFormat);
                // }
                break;
            }
            case 'password':
                setPass(value);
                refPass.current?.setErrorMsg('');
                if (confirmPass && value !== confirmPass) {
                    refConfirmPass.current?.setErrorMsg(t('register.passwordNotMatch'));
                } else {
                    refConfirmPass.current?.setErrorMsg('');
                }
                break;
            case 'email':
                setEmail(value);
                refEmail.current?.setErrorMsg('');
                break;
            case 'confirmPassword':
                setConfirmPass(value);
                refConfirmPass.current?.setErrorMsg('');
                break;
            case 'fullName':
                setFullName(value);
                refFullName.current?.setErrorMsg('');
                break;
            default:
                break;
        }
    }, [pass, confirmPass, t]);

    const handlePickAvatar = () => setModalVisible(true);

    const handleChooseFromLibrary = () => {
        launchImageLibrary({mediaType: 'photo'}, (response) => {
            if (response.assets && response.assets.length > 0) {
                setAvatar(response.assets[0].uri || '');
            }
            setModalVisible(false);
        });
    };

    const handleTakePhoto = () => {
        launchCamera({mediaType: 'photo'}, (response) => {
            if (response.assets && response.assets.length > 0) {
                setAvatar(response.assets[0].uri || '');
            }
            setModalVisible(false);
        });
    };

    const onRegister = useCallback(async () => {
        const errMsgFullName = !fullName ? t('auth.emptyFullName') : '';
        refFullName.current?.setErrorMsg(errMsgFullName);
        
        const errMsgPwd = FormValidate.passValidate(pass,{
            emptyPwd: t('auth.emptyPwd'),
            pwdCheck: t('auth.pwdCheck'),
            pwdNull: t('auth.pwdNull')
        });
        
        const errMsgEmail = FormValidate.emailValidate(email, {
            emptyEmail: t('auth.emptyEmail'),
            invalidEmail: t('auth.invalidEmail')
        });
        
        const errMsgConfirm = !confirmPass
            ? t('register.enterConfirmPassword')
            : pass !== confirmPass
                ? t('register.passwordNotMatch')
                : '';

        // Phone number validation using PhoneUtils with auto-detection
        let errMsgPhone = '';
        let normalizedPhone = '';
        
        if (!phone.trim()) {
            errMsgPhone = t('register.enterPhoneNumber');
        } else {
            const phoneResult = PhoneUtils.normalizePhoneNumber(phone); // Auto-detect country
            if (!phoneResult.isValid) {
                errMsgPhone = phoneResult.errors.join(', ') || t('register.invalidPhoneNumber');
            } else {
                normalizedPhone = phoneResult.normalizedFormat; // Will be +CountryCodeNumber
                
                // Optional: Log detected country for debugging
                // console.log('Detected country:', phoneResult.country);
                // console.log('Display format:', phoneResult.displayFormat);
            }
        }

        refPhone.current?.setErrorMsg(errMsgPhone);
        refEmail.current?.setErrorMsg(errMsgEmail);
        refPass.current?.setErrorMsg(errMsgPwd);
        refConfirmPass.current?.setErrorMsg(errMsgConfirm);

        if (`${errMsgFullName}${errMsgPwd}${errMsgEmail}${errMsgConfirm}${errMsgPhone}`.length === 0) {
            try {
                setIsLoading(true);
                await messaging().registerDeviceForRemoteMessages();
                const deviceId = await DeviceInfo.getUniqueId();
                const fcmToken = await messaging().getToken();
                
                const payload = {
                    email,
                    password: pass,
                    fullName,
                    phoneNumber: normalizedPhone, // Send normalized phone (+CountryCodeNumber)
                    avatar,
                    deviceId,
                    fcmToken: fcmToken
                };
                // console.log('payload', payload)
                // return
                
                const response = await appStore.apiServices.auth.register(payload);
                if (response && response.errorCode === 0 && response.data) {
                    // Lưu token
                    await SessionManager.setAccessToken(response.data.token);
                    // Lưu thông tin user (chỉ các trường cần thiết)
                    SessionManager.setUserInfo({
                        userId: response.data.userId,
                        email: response.data.email,
                        fullName: response.data.fullName,
                        avatar: response.data.avatar||'',
                        token: response.data.token,
                        phoneNumber:response.data.token
                    });

                    // Hiện toast thành công (nếu muốn)
                    ToastUtils.showSuccessToast(t('register.success'));

                    // Chuyển sang màn hình chính
                    appStore.setIsLoggedIn(true);
                } else {
                    // ToastUtils.showErrorToast(t('register.failed'));
                }
                setIsLoading(false);
            } catch (error) {
                // console.log("error", error)
                ToastUtils.showErrorToast(t('register.failed'));
                setIsLoading(false);
            }
        }
    }, [phone, email, pass, confirmPass, fullName, avatar, appStore, t]);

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
                        <HeaderBar title={t('register.register')} />
                        <View style={styles.rowNameAvatar}>
                            <TouchableOpacity onPress={handlePickAvatar} style={styles.avatarPickerSmall} activeOpacity={0.7}>
                                {avatar ? (
                                    <Image source={{ uri: avatar }} style={styles.avatarImageSquare} />
                                ) : (
                                    <View style={styles.avatarPlaceholderSquare}>
                                        <IcCamera width={24} height={24} color={COLORS.GRAY_500} />
                                        <Text style={styles.addPhotoText}>{t('auth.avatarUpload')}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                            <View style={styles.flex1}>
                                <Text style={styles.label}>{t('register.fullName')}</Text>
                                <MyTextInput
                                    ref={refFullName}
                                    placeHolder={t('register.enterFullName')}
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
                        </View>
                        <View style={styles.marginTop30}>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('register.email')}</Text>
                                <MyTextInput
                                    ref={refEmail}
                                    placeHolder={t('register.enterEmail')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={(text) => onChangeText(text, 'email')}
                                    value={email}
                                    inputStyle={styles.inputStyle}
                                    keyboardType="EMAIL"
                                />
                            </View>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('register.password')}</Text>
                                <MyTextInput
                                    ref={refPass}
                                    placeHolder={t('register.enterPassword')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={(text) => onChangeText(text, 'password')}
                                    isPassword={true}
                                    value={pass}
                                    inputStyle={styles.inputStyle}
                                />
                            </View>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('register.confirmPassword')}</Text>
                                <MyTextInput
                                    ref={refConfirmPass}
                                    placeHolder={t('register.enterConfirmPassword')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={(text) => onChangeText(text, 'confirmPassword')}
                                    isPassword={true}
                                    value={confirmPass}
                                    inputStyle={styles.inputStyle}
                                />
                            </View>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('register.phoneNumber')}</Text>
                                <MyTextInput
                                    ref={refPhone}
                                    placeHolder={t('register.enterPhoneNumber')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={(text) => onChangeText(text, 'phone')}
                                    value={phone}
                                    keyboardType="NUMBER"
                                    inputStyle={styles.inputStyle}
                                />
                            </View>
                            <Button
                                buttonStyle="BLUE"
                                onPress={onRegister}
                                style={styles.btnContinue}
                                label={t('register.continue')}
                                isLoading={isLoading}
                            />
                        </View>
                        <Modal
                            isVisible={isModalVisible}
                            onBackdropPress={() => setModalVisible(false)}
                            style={styles.modal}
                        >
                            <View style={styles.modalContent}>
                                <TouchableOpacity onPress={handleTakePhoto} style={styles.modalOption}>
                                    <Text style={styles.modalOptionText}>{t('register.takePhoto')}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleChooseFromLibrary} style={styles.modalOption}>
                                    <Text style={styles.modalOptionText}>{t('register.chooseFromLibrary')}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalOption}>
                                    <Text style={styles.modalCancelText}>{t('common.cancel')}</Text>
                                </TouchableOpacity>
                            </View>
                        </Modal>
                    </View>
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
});
const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    flex1: {
        flex: 1
    },
    flexGrow1: {
        flexGrow: 1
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
        // paddingVertical: 18,
        fontSize: Configs.FontSize.size16
        // paddingHorizontal: 12
    },
    marginTop30: {
        // marginTop: 30
    },
    btnContinue: {
        marginHorizontal: 16,
        marginTop: 48
    },
    rowNameAvatar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginTop: 16
    },
    avatarPickerSmall: {
        marginRight: 16
    },
    avatarImageSquare: {
        width: 64,
        height: 64,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.GRAY_300,
        backgroundColor: COLORS.WHITE
    },
    avatarPlaceholderSquare: {
        width: 64,
        height: 64,
        borderRadius: 12,
        backgroundColor: COLORS.GRAY_200,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GRAY_300
    },
    addPhotoText: {
        fontSize: Configs.FontSize.size10,
        color: COLORS.GRAY_500,
        marginTop: 2,
        fontFamily: Configs.FontFamily.medium,
        textAlign: 'center'
    },
    modal: {
        justifyContent: 'flex-end',
        margin: 0
    },
    modalContent: {
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 24
    },
    modalOption: {
        paddingVertical: 16
    },
    modalOptionText: {
        fontSize: 16,
        textAlign: 'center',
        color: COLORS.GRAY_500
    },
    modalCancelText: {
        fontSize: 16,
        textAlign: 'center',
        color: COLORS.RED
    }
});

export default Register;
