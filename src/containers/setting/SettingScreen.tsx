import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Platform, Image, ScrollView, StatusBar, Linking, Alert } from 'react-native';
import { observer } from 'mobx-react';
import DeviceInfo from 'react-native-device-info';
import { useTranslation } from 'react-i18next';
import Modal from 'react-native-modal';

import { COLORS, Styles } from '@/theme';
import SessionManager from '@/managers/SessionManager';
import { useAppStore } from '@/hooks/use-app-store';
import ToastUtils from '@/utils/ToastUtils';
import { useLanguage } from '@/i18n/LanguageProvider';
import HeaderBar from '@/components/header';
import { Touchable } from '@/components/elements/touchable';
import { Button } from '@/components/elements/button';
import { BUTTON_STYLES } from '@/components/elements/button/constants';
import { Avatar } from '@/components';
import { Configs } from '@/commons/Configs';

// Import các icon
import IconLanguage from '@/assets/icons/language.svg';
import IconDarkMode from '@/assets/icons/ic_user_inactive.svg';
import IconLogout from '@/assets/icons/ic_signout.svg';
import IconArrow from '@/assets/icons/arrow-right.svg';
import IconContact from '@/assets/icons/phone.svg';
import IconPrivacy from '@/assets/icons/padlock.svg';
import IconEdit from '@/assets/icons/edit.svg';
import IconTerms from '@/assets/icons/ic_document.svg';
import IconEmail from '@/assets/icons/ic_mail.svg';
import IconPhone from '@/assets/icons/phone.svg';
import ScreenNames from '@/commons/ScreenNames';
import Navigator from '@/routers/Navigator';

const SettingScreen = observer(() => {
    const [isLoading, setIsLoading] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    
    const appStore = useAppStore();
    const { t } = useTranslation();
    const { currentLanguage, changeLanguage } = useLanguage();
    
    const onLogout = async () => {
        //  appStore.setIsLoggedIn(false);
        //  return
        try {
            setIsLoading(true);
            // setTimeout(() => {
            //     setShowLogoutConfirm(false);
            //     setIsLoading(false);
            // }, 1000);
            
            try {
                // Gọi API logout, bọc trong try-catch riêng để đảm bảo luôn có thể logout ở client
                // Nếu API logout lỗi, vẫn tiếp tục xóa dữ liệu local
                const deviceId = await DeviceInfo.getUniqueId().catch(() => '');
                const response = await appStore.apiServices.auth.logout(deviceId);
                
                if (response && response.errorCode === 0) {
                    ToastUtils.showSuccessToast(t('settings.logoutSuccess'));
                } else {
                    // console.log('Logout API response:', response);
                    // Không hiển thị lỗi ngay lúc này, vẫn tiếp tục xóa dữ liệu local
                }
            } catch (apiError) {
                // console.log('Error calling logout API:', apiError);
                // Bỏ qua lỗi API, vẫn tiếp tục xóa dữ liệu local
            }
            
            // Xóa dữ liệu local và đăng xuất, luôn thực hiện bất kể API thành công hay thất bại
            await SessionManager.logout();
            
            // Chuyển về màn hình login
            appStore.setIsLoggedIn(false);
        } catch (error) {
            console.log('Critical logout error:', error);
            // Nếu có lỗi nghiêm trọng, hiển thị thông báo
            // ToastUtils.showErrorToast(t('settings.logoutFailed'));
        } finally {
            setIsLoading(false);
            setShowLogoutConfirm(false);
        }
    };

    const showLogoutPopup = () => {
        setShowLogoutConfirm(true);
    };

    const hideLogoutPopup = () => {
        setShowLogoutConfirm(false);
    };

    const handleEmailPress = () => {
        const email = 'support@splitty.com';
        const subject = `${t('settings.supportRequest')} - ${t('common.appName')}`;
        const body = t('settings.emailTemplate');
        const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        Linking.canOpenURL(url)
            .then((supported) => {
                if (supported) {
                    Linking.openURL(url);
                } else {
                    Alert.alert(
                        t('settings.emailError'),
                        t('settings.emailErrorMessage'),
                        [{ text: t('common.ok') }]
                    );
                }
            })
            .catch(() => {
                Alert.alert(
                    t('settings.emailError'),
                    t('settings.emailErrorMessage'),
                    [{ text: t('common.ok') }]
                );
            });
    };

    const handlePhonePress = () => {
        const phoneNumber = '+84353989788';
        const url = `tel:${phoneNumber}`;
        
        Linking.canOpenURL(url)
            .then((supported) => {
                if (supported) {
                    Linking.openURL(url);
                } else {
                    Alert.alert(
                        t('settings.phoneError'),
                        t('settings.phoneErrorMessage'),
                        [{ text: t('common.ok') }]
                    );
                }
            })
            .catch(() => {
                Alert.alert(
                    t('settings.phoneError'),
                    t('settings.phoneErrorMessage'),
                    [{ text: t('common.ok') }]
                );
            });
    };

    const toggleLanguage = async () => {
        const newLanguage = currentLanguage === 'vi' ? 'en' : 'vi';
        await changeLanguage(newLanguage);
    };
    
    const onEditProfile = () => {
        // TODO: Điều hướng sang màn hình chỉnh sửa hồ sơ
        ToastUtils.showMsgToast(t('settings.editProfile'));
    };
    
    const renderSettingItem = (icon: React.ReactNode, title: string, value: string | null, onPress: () => void, showArrow = true) => {
        return (
            <Touchable 
                style={styles.settingItem} 
                onPress={onPress}
            >
                <View style={styles.settingItemLeft}>
                    <View style={styles.iconWrapper}>
                        {icon}
                    </View>
                    <Text style={styles.settingItemTitle}>{title}</Text>
                </View>
                
                <View style={styles.settingItemRight}>
                    {value && <Text style={styles.settingItemValue}>{value}</Text>}
                    {/* {showArrow && <IconArrow width={16} height={16} />} */}
                </View>
            </Touchable>
        );
    };
    
    // Lấy thông tin người dùng từ SessionManager
    const userInfo = SessionManager.userInfo || { fullName: '', email: '', avatar: '' };
    
    // Nút chuyển đổi ngôn ngữ
    const languageButton = (
        <View style={styles.languageButtonContainer}>
            <Touchable
                style={styles.languageButton}
                onPress={toggleLanguage}
            >
                <Text style={styles.languageText}>
                    {currentLanguage === 'vi' ? 'EN' : 'VI'}
                </Text>
            </Touchable>
        </View>
    );
    
    return (
        <View style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.WHITE} />
            <HeaderBar 
                title={t('settings.title')}
                hasBorder
                hasBack={false}
                rightComponent={languageButton}
            />
            
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                {/* Thông tin người dùng */}
                <View style={styles.userInfoContainer}>
                    <View style={styles.avatarContainer}>
                        <Avatar
                            name={userInfo.fullName || ''}
                            avatar={userInfo.avatar}
                            size={64}
                        />
                    </View>
                    <View style={styles.userInfoTextContainer}>
                        <Text style={styles.userName}>{userInfo.fullName || t('common.noInfo')}</Text>
                        <Text style={styles.userEmail}>{userInfo.email || t('common.noInfo')}</Text>
                    </View>
                    <Touchable onPress={()=>{
                        Navigator.navigateScreen(ScreenNames.profile);
                    }} style={styles.editProfileIconInline}>
                        <IconEdit width={24} height={24} />
                    </Touchable>
                </View>
                
                {/* Phân cách */}
                <View style={styles.separator} />
                
                {/* Danh sách cài đặt */}
                <View style={styles.settingSection}>
                    <Text style={styles.sectionTitle}>{t('settings.title')}</Text>
                    
                    {renderSettingItem(
                        <IconLanguage width={24} height={24} />,
                        t('settings.language'),
                        currentLanguage === 'vi' ? t('settings.vietnamese') : t('settings.english'),
                        () => Navigator.navigateScreen(ScreenNames.selectLanguage)
                    )}
                </View>
                
                <View style={styles.separator} />
                
                {/* Phần tùy chọn khác */}
                <View style={styles.settingSection}>
                    <Text style={styles.sectionTitle}>{t('settings.aboutUs')}</Text>
                    
                    {renderSettingItem(
                        <IconContact width={24} height={24} />,
                        t('settings.contactUs'),
                        null,
                        () => setShowContactModal(true)
                    )}
                    
                    {renderSettingItem(
                        <IconPrivacy width={24} height={24} />,
                        t('settings.privacyPolicy'),
                        null,
                        () => {
                            Navigator.navigateScreen(ScreenNames.privacyPolicy);
                        }
                    )}
                    
                    {renderSettingItem(
                        <IconTerms width={24} height={24} />,
                        t('settings.terms'),
                        null,
                        () => {
                            Navigator.navigateScreen(ScreenNames.termsOfService);
                        }
                    )}
                </View>
                
                <View style={styles.separator} />
                
                {/* Nút đăng xuất */}
                <Touchable 
                    style={styles.settingItem} 
                    onPress={()=>{
                        setShowLogoutConfirm(true);
                    }}
                >
                    <View style={styles.settingItemLeft}>
                        <View style={styles.iconWrapper}>
                            <IconLogout width={24} height={24} color={COLORS.RED} />
                        </View>
                        <Text style={styles.logoutText}>{t('settings.logout')}</Text>
                    </View>
                </Touchable>
                
                {/* Phiên bản */}
                <View style={styles.versionContainer}>
                    <Text style={styles.versionText}>
                        {t('settings.version')}: {DeviceInfo.getVersion()} ({DeviceInfo.getBuildNumber()})
                    </Text>
                </View>
            </ScrollView>

            {/* Popup xác nhận đăng xuất */}
            <Modal
                isVisible={showLogoutConfirm}
                animationIn="fadeIn"
                animationOut="fadeOut"
                backdropOpacity={0.5}
                useNativeDriver={true}
                onBackdropPress={hideLogoutPopup}
            >
                <View style={styles.logoutPopup}>
                    <Text style={styles.logoutPopupTitle}>{t('settings.confirmLogout')}</Text>
                    <Text style={styles.logoutPopupText}>{t('settings.confirmLogoutMessage')}</Text>
                    <View style={styles.logoutPopupButtons}>
                        <Touchable 
                            style={styles.cancelButton} 
                            onPress={hideLogoutPopup}
                        >
                            <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                        </Touchable>
                        <Touchable 
                            style={styles.confirmButton} 
                            onPress={()=>{
                                setShowLogoutConfirm(false);
                                setIsLoading(true);
                                setTimeout(() => {
                                    setIsLoading(false);
                                    onLogout();
                                }, 1000);
                            }}
                        >
                            <Text style={styles.confirmButtonText}>{t('common.confirm')}</Text>
                            {isLoading && <ActivityIndicator size="small" color={COLORS.WHITE} style={styles.buttonLoader} />}
                        </Touchable>
                    </View>
                </View>
            </Modal>

            {/* Modal liên hệ */}
            <Modal
                isVisible={showContactModal}
                animationIn="slideInUp"
                animationOut="slideOutDown"
                backdropOpacity={0.5}
                useNativeDriver={true}
                onBackdropPress={() => setShowContactModal(false)}
                style={styles.contactModalContainer}
            >
                <View style={styles.contactModal}>
                    {/* Handle bar */}
                    <View style={styles.modalHandle} />
                    
                    <Text style={styles.contactModalTitle}>{t('settings.contactUs')}</Text>
                    <Text style={styles.contactModalSubtitle}>
                        {t('settings.contactDescription', { appName: t('common.appName') })}
                    </Text>
                    
                    <Touchable style={styles.contactItem} onPress={handleEmailPress}>
                        <View style={styles.contactIconWrapper}>
                            <IconEmail width={20} height={20} color={COLORS.BLUE_500} />
                        </View>
                        <View style={styles.contactTextContainer}>
                            <Text style={styles.contactLabel}>{t('settings.email')}</Text>
                            <Text style={styles.contactValue}>support@splitty.com</Text>
                        </View>
                        <View style={styles.contactArrow}>
                            <IconArrow width={16} height={16} color={COLORS.GRAY_400} />
                        </View>
                    </Touchable>
                    
                    <Touchable style={styles.contactItem} onPress={handlePhonePress}>
                        <View style={styles.contactIconWrapper}>
                            <IconPhone width={20} height={20} color={COLORS.BLUE_500} />
                        </View>
                        <View style={styles.contactTextContainer}>
                            <Text style={styles.contactLabel}>{t('settings.phone')}</Text>
                            <Text style={styles.contactValue}>+84 353 989 788</Text>
                        </View>
                        <View style={styles.contactArrow}>
                            <IconArrow width={16} height={16} color={COLORS.GRAY_400} />
                        </View>
                    </Touchable>
                    
                    <View style={styles.contactModalButtons}>
                        <Touchable 
                            style={styles.contactCloseButton} 
                            onPress={() => setShowContactModal(false)}
                        >
                            <Text style={styles.contactCloseButtonText}>{t('common.close')}</Text>
                        </Touchable>
                    </View>
                </View>
            </Modal>
        </View>
    );
});

export default SettingScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    languageButtonContainer: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    languageButton: {
        backgroundColor: COLORS.BLUE_800,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 5,
        minWidth: 45,
        alignItems: 'center'
    },
    languageText: {
        color: COLORS.WHITE,
        fontSize: 14,
        fontFamily: Configs.FontFamily.bold
    },
    userInfoContainer: {
        flexDirection: 'row',
        padding: 16,
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_50
    },
    avatarContainer: {
        marginRight: 16
    },
    userInfoTextContainer: {
        flex: 1
    },
    userName: {
        color: COLORS.BLACK,
        marginBottom: 4,
        fontFamily: Configs.FontFamily.semiBold
    },
    userEmail: {
        fontSize: 14,
        color: COLORS.GRAY_500,
        fontFamily: Configs.FontFamily.regular
    },
    separator: {
        height: 8,
        backgroundColor: COLORS.GRAY_50
    },
    settingSection: {
        backgroundColor: COLORS.WHITE
    },
    sectionTitle: {
        color: COLORS.GRAY_600,
        marginBottom: 8,
        marginTop: 16,
        paddingHorizontal: 16,
        fontFamily: Configs.FontFamily.semiBold,
        fontSize: 15
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 16,
        backgroundColor: COLORS.WHITE,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_50
    },
    settingItemLeft: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    iconWrapper: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },
    settingItemTitle: {
        color: COLORS.GRAY_700,
        fontSize: 15,
        fontFamily: Configs.FontFamily.regular
    },
    settingItemRight: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    settingItemValue: {
        marginRight: 8,
        color: COLORS.GRAY_500,
        fontSize: 14,
        fontFamily: Configs.FontFamily.semiBold
    },
    logoutText: {
        color: COLORS.RED,
        fontFamily: Configs.FontFamily.bold,
        fontSize: 16
    },
    versionContainer: {
        padding: 16,
        alignItems: 'center',
        backgroundColor: COLORS.WHITE
    },
    versionText: {
        fontSize: 12,
        color: COLORS.GRAY_400,
        fontFamily: Configs.FontFamily.semiBold
    },
    logoutPopup: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center'
    },
    logoutPopupTitle: {
        fontFamily: Configs.FontFamily.bold,
        fontSize: 18,
        color: COLORS.BLACK,
        marginBottom: 16,
        textAlign: 'center'
    },
    logoutPopupText: {
        fontFamily: Configs.FontFamily.regular,
        fontSize: 14,
        color: COLORS.GRAY_800,
        marginBottom: 20,
        textAlign: 'center',
        lineHeight: 20
    },
    logoutPopupButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%'
    },
    cancelButton: {
        flex: 1,
        backgroundColor: COLORS.GRAY_100,
        paddingVertical: 12,
        borderRadius: 8,
        marginRight: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },
    confirmButton: {
        flex: 1,
        backgroundColor: COLORS.BLUE_500,
        paddingVertical: 12,
        borderRadius: 8,
        marginLeft: 8,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row'
    },
    cancelButtonText: {
        fontFamily: Configs.FontFamily.semiBold,
        fontSize: 14,
        color: COLORS.GRAY_800
    },
    confirmButtonText: {
        fontFamily: Configs.FontFamily.semiBold,
        fontSize: 14,
        color: COLORS.WHITE,
        marginRight: 4
    },
    buttonLoader: {
        marginLeft: 8
    },
    editProfileIconInline: {
        padding: 8,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },
    // Styles cho Contact Modal
    contactModalContainer: {
        justifyContent: 'flex-end',
        margin: 0
    },
    contactModal: {
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 24,
        paddingBottom: 40
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: COLORS.GRAY_300,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
        marginTop: -8
    },
    contactModalTitle: {
        fontSize: 20,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900,
        textAlign: 'center',
        marginBottom: 8
    },
    contactModalSubtitle: {
        fontSize: 14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_600,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    contactIconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.BLUE_50,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16
    },
    contactTextContainer: {
        flex: 1
    },
    contactArrow: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8
    },
    contactLabel: {
        fontSize: 12,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_500,
        marginBottom: 4,
        textTransform: 'uppercase'
    },
    contactValue: {
        fontSize: 16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900
    },
    contactModalButtons: {
        marginTop: 24,
        alignItems: 'center'
    },
    contactCloseButton: {
        backgroundColor: COLORS.BLUE_500,
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 8,
        minWidth: 120,
        alignItems: 'center'
    },
    contactCloseButtonText: {
        fontSize: 16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.WHITE
    }
});



