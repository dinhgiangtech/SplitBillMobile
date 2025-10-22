import { observer } from 'mobx-react';
import React, { useCallback, useRef, useState, useEffect } from 'react';
import { StyleSheet, Text, View, KeyboardAvoidingView, Platform, ScrollView, TouchableWithoutFeedback, Keyboard, TouchableOpacity, Alert , StatusBar } from 'react-native';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
// import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { requestTrackingPermission } from 'react-native-tracking-transparency';
import DeviceInfo from 'react-native-device-info';
import { useTranslation } from 'react-i18next';
import messaging from '@react-native-firebase/messaging';
import { appleAuth } from '@invertase/react-native-apple-authentication';

import AppleIcon from '@/assets/icons/ic_apple.svg';
import { Configs } from '@/commons/Configs';
import Languages from '@/commons/Languages';
import { configGoogleSignIn } from '@/commons/constants';
import { Button, HeaderBar, MyTextInput } from '@/components';
import { TextFieldActions } from '@/components/elements/textfield/types';
import { COLORS } from '@/theme';
import IconFB from '@/assets/icons/ic_facebook.svg';
import IconGG from '@/assets/icons/ic_google.svg';
import Logo from '@/assets/icons/logo.svg';
import Navigator from '@/routers/Navigator';
import ScreenNames from '@/commons/ScreenNames';
import { useAppStore } from '@/hooks/use-app-store';
import SessionManager from '@/managers/SessionManager';
import ToastUtils from '@/utils/ToastUtils';
import { useLanguage } from '@/i18n/LanguageProvider';
import { UserInfoModel } from '@/models/user-model';
import FormValidate from '@/utils/FormValidate';
// import { showErrorAlert } from '@/utils/AlertUtils';

const LoginScreen = observer(() => {
    const [email, setEmail] = useState('test@gmail.com');
    const [pass, setPass] = useState('123456789');
    const [isLoading, setIsLoading] = useState(false);
    const refEmail = useRef<TextFieldActions>(null);
    const refPass = useRef<TextFieldActions>(null);
    const appStore = useAppStore();
    const { t } = useTranslation();
    const { currentLanguage, changeLanguage } = useLanguage();

    // Cấu hình Google Sign In
    // useEffect(() => {
    //     GoogleSignin.configure(configGoogleSignIn);
    // }, []);

    const toggleLanguage = useCallback(() => {
        const newLang = currentLanguage === 'vi' ? 'en' : 'vi';
        changeLanguage(newLang);
    }, [currentLanguage, changeLanguage]);

    const onChangeText = useCallback((value: string, tag?: string) => {
        switch (tag) {
            case Languages.register.enterEmail:
                setEmail(value);
                break;
            case Languages.register.enterPassword:
                setPass(value);
                break;
            default:
                break;
        }
    }, []);

    const onLogin = useCallback(async () => {
        // Xác thực input
        const emailError = FormValidate.emailValidate(email, t('validation.invalidEmail'));
        if (emailError) {
            refEmail.current?.setErrorMsg(emailError);
            return;
        }
        if (!pass) {
            refPass.current?.setErrorMsg(t('validation.passwordRequired'));
            return;
        }

        try {
            setIsLoading(true);
            
            // Lấy deviceId nếu cần
            let deviceId = '';
            try {
                deviceId = await DeviceInfo.getUniqueId();
            } catch (error) {
                deviceId = 'unknown';
            }
            
            // Gọi API đăng nhập
            const response = await appStore.apiServices.auth.login(
                email,
                pass,
                deviceId,
                '' // fcmToken
            );
            
            setIsLoading(false);
            // console.log('response',response)
            // Kiểm tra response từ API
            if (response && response.errorCode === 0) {
                // Lưu thông tin đăng nhập vào SessionManager
                if (response.data) {
                    ToastUtils.showSuccessToast(t('auth.loginSuccess'));
                    // Lưu token
                    await SessionManager.setAccessToken(response.data.token);
                    
                    // Lưu thông tin user
                    SessionManager.setUserInfo({
                        userId: response.data.userId,
                        email: response.data.email,
                        fullName: response.data.fullName,
                        avatar: response.data.avatar,
                        phoneNumber:response.data?.phoneNumber
                    } as UserInfoModel);
                    // Chuyển sang Tabs bằng cách set trạng thái đăng nhập
                    appStore.setIsLoggedIn(true);
                }
            } else {
                // Hiển thị thông báo lỗi
                // Alert.alert(
                //     'Đăng nhập thất bại',
                //     response?.message || 'Vui lòng thử lại sau'
                // );
            }
        } catch (error) {
            setIsLoading(false);
            Alert.alert(
                t('common.error'),
                t('auth.loginFailedTryAgain')
            );
        }
    }, [email, pass, appStore, t]);
    

    const onLoginFacebook = useCallback(async () => {
        const trackingStatus = await requestTrackingPermission();
        LoginManager.logOut();


        if (trackingStatus === 'authorized' || trackingStatus === 'unavailable') {
            try {
                const result = await LoginManager.logInWithPermissions(['public_profile', 'email']);
                // console.log('result',result)
                if (!result.isCancelled) {
                    const data = await AccessToken.getCurrentAccessToken();
                    // console.log('data',data)
                    if (data) {
                        setIsLoading(true);
                        let deviceId = '';
                        try {
                            deviceId = await DeviceInfo.getUniqueId();
                        } catch (err) {
                            deviceId = 'unknown';
                        }
                        // Lấy fcmToken
                        let fcmToken = '';
                        try {
                            await messaging().registerDeviceForRemoteMessages();
                            fcmToken = await messaging().getToken();
                        } catch (err) {
                            fcmToken = '';
                        }
                        // console.log("accessToken",data.accessToken.toString())
                        // console.log("fcmToken",fcmToken)    
                        // console.log("deviceId",deviceId)    
                        // Gọi API đăng nhập bằng Facebook
                        const response = await appStore.apiServices.auth.facebookLogin(
                            data.accessToken.toString(),
                            deviceId,
                            fcmToken
                        );
                        // console.log("response",response)
                        setIsLoading(false);
                        if (response && response.errorCode === 0) {
                            ToastUtils.showSuccessToast(t('auth.loginSuccess'));
                            await SessionManager.setAccessToken(response.data.token);
                            SessionManager.setUserInfo({
                                userId: response.data.userId,
                                email: response.data.email,
                                fullName: response.data.fullName,
                                avatar: response.data.avatar,
                                phoneNumber:response.data.phoneNumber
                            } as UserInfoModel);
                            appStore.setIsLoggedIn(true);
                        } else {
                            Alert.alert(t('common.error'), response?.message || t('auth.loginFailedTryAgain'));
                        }
                    }
                }
            } catch (error) {
                console.log('error',JSON.stringify(error))
                setIsLoading(false);
            }
        } else {
            Alert.alert(t('common.notification'), t('permission.trackingDenied'));
        }
    }, [appStore, t]);

    const onLoginGoogle = useCallback(async () => {
        try {
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();
            console.log('userInfo',userInfo?.data?.idToken)
            if (userInfo && (userInfo as any).data?.idToken) {
                setIsLoading(true);
                let deviceId = '';
                try {
                    deviceId = await DeviceInfo.getUniqueId();
                } catch (err) {
                    deviceId = 'unknown';
                }
                // Lấy fcmToken
                let fcmToken = '';
                try {
                    await messaging().registerDeviceForRemoteMessages();
                    fcmToken = await messaging().getToken();
                } catch (err) {
                    fcmToken = '';
                }
                // console.log("fcmToken",fcmToken)
                
                // Gọi API đăng nhập bằng Google
                const response = await appStore.apiServices.auth.googleLogin(
                    (userInfo as any).data?.idToken,
                    deviceId,
                    fcmToken
                );
                setIsLoading(false);
                
                if (response && response.errorCode === 0) {
                    ToastUtils.showSuccessToast(t('auth.loginSuccess'));
                    await SessionManager.setAccessToken(response.data.token);
                    SessionManager.setUserInfo({
                        userId: response.data.userId,
                        email: response.data.email,
                        fullName: response.data.fullName,
                        avatar: response.data.avatar,
                        phoneNumber:response.data.phoneNumber
                    } as UserInfoModel);
                    appStore.setIsLoggedIn(true);
                } else {
                    ToastUtils.showErrorToast(response?.message || t('auth.loginFailedTryAgain'));
                    // Alert.alert(t('common.error'), response?.message || t('auth.loginFailedTryAgain'));
                }
            }
        } catch (error) {
            console.log('error',JSON.stringify(error))
            setIsLoading(false);
            Alert.alert(t('common.error'), t('auth.googleLoginFailed'));
        }
    }, [appStore, t]);

    const onLoginApple = useCallback(async () => {
        try {
            setIsLoading(true);
            console.log('Bắt đầu Apple Sign In');
            
            // Bước 1: Thực hiện Apple Sign In
            let appleAuthRequestResponse;
            try {
                appleAuthRequestResponse = await appleAuth.performRequest({
                    requestedOperation: appleAuth.Operation.LOGIN,
                    requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME]
                });
                console.log('Apple Sign In response:', JSON.stringify(appleAuthRequestResponse, null, 2));
            } catch (appleAuthError) {
                console.log('Lỗi khi thực hiện Apple Sign In:', JSON.stringify(appleAuthError, null, 2));
                throw new Error('Apple authentication failed');
            }
            
            // Kiểm tra có identity token không
            if (!appleAuthRequestResponse.identityToken) {
                console.log('Không nhận được identity token từ Apple');
                throw new Error('No identity token received from Apple');
            }
            
            // Bước 2: Lấy thông tin thiết bị
            let deviceId = '';
            try {
                deviceId = await DeviceInfo.getUniqueId();
                console.log('Device ID:', deviceId);
            } catch (deviceErr) {
                console.log('Lỗi khi lấy Device ID:', JSON.stringify(deviceErr));
                deviceId = 'unknown';
            }
            
            // Bước 3: Lấy FCM token
            let fcmToken = '';
            try {
                await messaging().registerDeviceForRemoteMessages();
                fcmToken = await messaging().getToken();
                console.log('FCM Token:', fcmToken);
            } catch (fcmErr) {
                console.log('Lỗi khi lấy FCM token:', JSON.stringify(fcmErr));
                fcmToken = '';
            }
            
            // Bước 4: Chuẩn bị thông tin đăng nhập
            const platform = Platform.OS;
            const appVersion = DeviceInfo.getVersion();
            console.log('Platform:', platform, 'App version:', appVersion);
            
            // Lấy full name từ Apple nếu có (chỉ trả về ở lần đăng nhập đầu tiên)
            const fullName = appleAuthRequestResponse.fullName?.givenName && appleAuthRequestResponse.fullName?.familyName
                ? `${appleAuthRequestResponse.fullName?.givenName} ${appleAuthRequestResponse.fullName?.familyName}`
                : undefined;
            console.log('Full name từ Apple:', fullName || 'Không có');
                
            try {
                // Bước 5: Gọi API đăng nhập Apple
                console.log('Gọi API appleLogin với token:', appleAuthRequestResponse.identityToken.substring(0, 20) + '...');
                const response = await appStore.apiServices.auth.appleLogin(
                    appleAuthRequestResponse.identityToken,
                    fullName,
                    deviceId,
                    fcmToken,
                    platform,
                    appVersion
                );
                
                console.log('API response:', JSON.stringify(response, null, 2));
                
                setIsLoading(false);
                
                if (response && response.errorCode === 0) {
                    console.log('Đăng nhập thành công, data:', JSON.stringify(response.data, null, 2));
                    ToastUtils.showSuccessToast(t('auth.loginSuccess'));
                    await SessionManager.setAccessToken(response.data.token);
                    SessionManager.setUserInfo({
                        userId: response.data.userId,
                        email: response.data.email,
                        fullName: response.data.fullName,
                        avatar: response.data.avatar,
                        phoneNumber:response.data.phoneNumber
                    } as UserInfoModel);
                    appStore.setIsLoggedIn(true);
                } else {
                    console.log('Lỗi từ server:', response?.message, 'Error code:', response?.errorCode);
                    ToastUtils.showErrorToast(response?.message || t('auth.loginFailedTryAgain'));
                }
            } catch (apiError) {
                console.log('Lỗi khi gọi API appleLogin:', JSON.stringify(apiError, null, 2));
                throw apiError;
            }
        } catch (error) {
            console.log('Lỗi tổng thể trong quá trình Apple login:', typeof error, JSON.stringify(error));
            setIsLoading(false);
            ToastUtils.showErrorToast(t('auth.appleLoginFailed'));
        }
    }, [appStore, t]);

    const onNavigateRegister = useCallback(() => {
        Navigator.pushScreen(ScreenNames.register);
    }, []);

    return (
        <KeyboardAvoidingView
            style={styles.flex1}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
            <StatusBar backgroundColor={COLORS.WHITE} barStyle="dark-content" />
            <TouchableOpacity 
                style={styles.languageSwitcher}
                onPress={toggleLanguage}
                activeOpacity={0.7}
            >
                <View style={styles.languageIconContainer}>
                    <Text style={styles.languageCode}>{currentLanguage.toUpperCase()}</Text>
                </View>
                <Text style={styles.languageText}>
                    {currentLanguage === 'vi' ? 'English' : 'Tiếng Việt'}
                </Text>
            </TouchableOpacity>
            
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.centerContainer}>
                        <Logo width={180} height={60} style={styles.logo} />
                        <View style={styles.formBlock}>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('auth.email')}</Text>
                                <MyTextInput
                                    ref={refEmail}
                                    placeHolder={t('register.enterEmail')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={(text, tags) => onChangeText(text, tags)}
                                    value={email}
                                    inputStyle={styles.inputStyle}
                                    keyboardType="EMAIL"
                                />
                            </View>
                            <View style={styles.wrapInput}>
                                <Text style={styles.label}>{t('auth.password')}</Text>
                                <MyTextInput
                                    ref={refPass}
                                    placeHolder={t('register.enterPassword')}
                                    containerInput={{
                                        width: '100%',
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.GRAY_200
                                    }}
                                    onChangeText={(text, tags) => onChangeText(text, tags)}
                                    isPassword={true}
                                    value={pass}
                                    inputStyle={styles.inputStyle}
                                />
                            </View>
                            <Button
                                buttonStyle="BLUE"
                                onPress={onLogin}
                                style={styles.btnContinue}
                                label={t('auth.login')}
                                isLoading={isLoading}
                            />
                            <View style={styles.registerRow}>
                                <Text style={styles.registerText}>{t('auth.noAccount')}</Text>
                                <Text style={styles.registerLink} onPress={onNavigateRegister}> {t('auth.register')}</Text>
                            </View>
                            <View style={styles.socialContainer}>
                                <Text style={styles.socialLabel}>{t('auth.loginWith')}</Text>
                                <View style={styles.socialRow}>
                                    <TouchableOpacity
                                        style={[styles.socialCircleBtn, styles.facebookCircle]}
                                        activeOpacity={0.7}
                                        onPress={onLoginFacebook}
                                    >
                                        <IconFB width={28} height={28} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.socialCircleBtn, styles.googleCircle]}
                                        activeOpacity={0.7}
                                        onPress={onLoginGoogle}
                                    >
                                        <IconGG width={28} height={28} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.socialCircleBtn, styles.appleCircle]}
                                        activeOpacity={0.7}
                                        onPress={onLoginApple}
                                    >
                                        <AppleIcon width={28} height={28} />
                                    </TouchableOpacity>
                                </View>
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
        flex: 1
    },
    flex1: {
        flex: 1
    },
    flexGrow1: {
        flexGrow: 1
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        paddingTop: 60 // Add padding for the language switcher
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%'
    },
    logo: {
        marginBottom: 32
    },
    formBlock: {
        width: '90%',
        maxWidth: 360,
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        borderRadius: 16,
        paddingVertical: 24,
        paddingHorizontal: 0
    },
    wrapInput: {
        width: '100%',
        paddingHorizontal: 0,
        marginTop: 32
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
    btnContinue: {
        marginTop: 40,
        width: '100%'
    },
    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20
    },
    registerText: {
        color: COLORS.GRAY_500,
        fontSize: 14
    },
    registerLink: {
        color: COLORS.BLUE_500,
        fontWeight: 'bold',
        fontSize: 14
    },
    socialContainer: {
        marginTop: 32,
        alignItems: 'center',
        width: '100%'
    },
    socialLabel: {
        color: COLORS.GRAY_500,
        fontSize: 15,
        marginBottom: 16
    },
    socialRow: {
        flexDirection: 'row',
        gap: 24,
        justifyContent: 'center',
        width: '100%'
    },
    socialCircleBtn: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 8,
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 3
    },
    facebookCircle: {
        // backgroundColor: '#1877F3',
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200
    },
    googleCircle: {
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200
    },
    appleCircle: {
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200
    },
    languageSwitcher: {
        position: 'absolute',
        top: 40,
        right: 20,
        flexDirection: 'row',
        backgroundColor: COLORS.WHITE,
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        zIndex: 100,
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200
    },
    languageIconContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.BLUE_500,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8
    },
    languageCode: {
        color: COLORS.WHITE,
        fontSize: 10,
        fontWeight: 'bold'
    },
    languageText: {
        color: COLORS.GRAY_800,
        fontFamily: Configs.FontFamily.semiBold,
        fontSize: Configs.FontSize.size14
    }
});

export default LoginScreen;
