import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, Image, TouchableOpacity, KeyboardAvoidingView, Platform, Keyboard, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { observer } from 'mobx-react';

import { HeaderBar } from '@/components';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import { useAppStore } from '@/hooks';
import Utils from '@/utils/Utils';
import SessionManager from '@/managers/SessionManager';
import ToastUtils from '@/utils/ToastUtils';
// import NavigationIcon from '@/assets/icons/navigation.svg';

interface SettleDebtScreenProps {
    route: {
        params: {
            group: any;
            balanceItem: any;
            isPartial?: boolean;
            onSettlementSuccess?: () => void;
        };
    };
    navigation: any;
}

const SettleDebtScreen = observer((props: SettleDebtScreenProps) => {
    const { t } = useTranslation();
    const { group, balanceItem, isPartial = false, onSettlementSuccess } = props.route.params;
    const appStore = useAppStore();
    
    // Luôn hiển thị tổng số tiền, cả partial và full payment
    const totalAmount = Math.abs(balanceItem.amount);
    const defaultAmount = Math.round(totalAmount).toString();
    const [amount, setAmount] = useState(defaultAmount);
    const [isLoading, setIsLoading] = useState(false);
    
    const userInfo = SessionManager.userInfo || { fullName: '', email: '', avatar: '' , userId: '', phoneNumber: '' };
    const amountInputRef = useRef<any>(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useEffect(() => {
        // Focus vào input số tiền khi màn hình được mount
        setTimeout(() => {
            amountInputRef.current?.focus();
        }, 100);

        // Lắng nghe keyboard events
        const keyboardDidShowListener = Keyboard.addListener(
            'keyboardDidShow',
            (e) => setKeyboardHeight(e.endCoordinates.height)
        );
        const keyboardDidHideListener = Keyboard.addListener(
            'keyboardDidHide',
            () => setKeyboardHeight(0)
        );

        return () => {
            keyboardDidShowListener?.remove();
            keyboardDidHideListener?.remove();
        };
    }, []);

    const formatAmount = (value: string) => {
        const numberOnly = value.replace(/[^0-9]/g, '');
        const formatted = Number(numberOnly).toLocaleString('en-US');
        if (!numberOnly) return '';
        return formatted;
    };

    const handleAmountChange = (value: string) => {
        setAmount(formatAmount(value));
    };
    // Helper function để build user object an toàn
    const buildUserObject = (user: any, isCurrentUser: boolean = false) => {
        if (isCurrentUser) {
            // Chỉ user hiện tại mới gửi userId
            return {
                ...(userInfo.userId && { userId: userInfo.userId }),
                ...(userInfo.email && { email: userInfo.email }),
                ...(userInfo.phoneNumber && { phoneNumber: userInfo.phoneNumber }),
                fullName: userInfo.fullName || 'Unknown User'
            };
        } else {
            // Người khác không gửi userId, chỉ gửi email/phoneNumber
            return {
                // Không gửi userId cho người khác
                ...(user.email && { email: user.email }),
                ...(user.phoneNumber && { phoneNumber: user.phoneNumber }),
                fullName: user.name || user.fullName || 'Unknown User'
            };
        }
    };

    const handleConfirm = async () => {
        try {
            setIsLoading(true);
            
            // Validate số tiền
            const enteredAmount = parseFloat(amount.replace(/,/g, ''));
            const maxAmount = totalAmount;
            
            if (!enteredAmount || enteredAmount <= 0) {
                Alert.alert(
                    t('error.title'),
                    t('settleDebt.enterValidAmount') || 'Vui lòng nhập số tiền hợp lệ',
                    [{ text: t('common.ok') || 'OK' }]
                );
                setIsLoading(false);
                return;
            }
            
            if (enteredAmount > maxAmount) {
                Alert.alert(
                    t('error.title'),
                    `Số tiền không được vượt quá ${maxAmount.toLocaleString()} ${Utils.getCurrencySymbol(group.currencyType)}`,
                    [{ text: t('common.ok') || 'OK' }]
                );
                setIsLoading(false);
                return;
            }

            // Xác định ai trả cho ai dựa vào balance type
            const isCurrentUserPaying = balanceItem.amount < 0; // Số âm = user hiện tại phải trả
            const settlementData = {
                groupId: group._id,
                amount: enteredAmount,
                fromUser: isCurrentUserPaying 
                    ? buildUserObject(userInfo, true)  // Current user làm fromUser
                    : buildUserObject(balanceItem, false), // BalanceItem làm fromUser
                toUser: isCurrentUserPaying 
                    ? buildUserObject(balanceItem, false) // BalanceItem làm toUser
                    : buildUserObject(userInfo, true),  // Current user làm toUser
                note: `Settlement payment: ${isCurrentUserPaying ? userInfo.fullName : balanceItem.name} paid ${isCurrentUserPaying ? balanceItem.name : userInfo.fullName}`
            };

            // Validate dữ liệu trước khi gửi
            // Đối với fromUser
            if (isCurrentUserPaying) {
                // Current user phải trả - phải có userId hoặc email/phone
                if (!settlementData.fromUser.userId && !settlementData.fromUser.email && !settlementData.fromUser.phoneNumber) {
                    Alert.alert(
                        t('error.title'),
                        'Không đủ thông tin tài khoản của bạn để thực hiện thanh toán',
                        [{ text: t('common.ok') || 'OK' }]
                    );
                    setIsLoading(false);
                    return;
                }
            } else {
                // Người khác phải trả - chỉ cần email hoặc phone
                if (!settlementData.fromUser.email && !settlementData.fromUser.phoneNumber) {
                    Alert.alert(
                        t('error.title'),
                        'Không đủ thông tin người gửi để thực hiện thanh toán',
                        [{ text: t('common.ok') || 'OK' }]
                    );
                    setIsLoading(false);
                    return;
                }
            }

            // Đối với toUser
            if (!isCurrentUserPaying) {
                // Current user nhận tiền - phải có userId hoặc email/phone
                if (!settlementData.toUser.userId && !settlementData.toUser.email && !settlementData.toUser.phoneNumber) {
                    Alert.alert(
                        t('error.title'),
                        'Không đủ thông tin tài khoản của bạn để nhận thanh toán',
                        [{ text: t('common.ok') || 'OK' }]
                    );
                    setIsLoading(false);
                    return;
                }
            } else {
                // Người khác nhận tiền - chỉ cần email hoặc phone
                if (!settlementData.toUser.email && !settlementData.toUser.phoneNumber) {
                    Alert.alert(
                        t('error.title'),
                        'Không đủ thông tin người nhận để thực hiện thanh toán',
                        [{ text: t('common.ok') || 'OK' }]
                    );
                    setIsLoading(false);
                    return;
                }
            }

            // Call API
            const response = await appStore.apiServices.groupServices.settleDebt(settlementData);
            if(response.errorCode === 0){
                ToastUtils.showSuccessToast(t('settleDebt.settlementSuccess'));
                
                // Gọi callback để refresh BalancesScreen nếu có
                if (onSettlementSuccess && typeof onSettlementSuccess === 'function') {
                    onSettlementSuccess();
                }
                
                props.navigation.goBack();
            }
            
        } catch (error) {
            // console.error('Settle debt error:', error);
            // Alert.alert(
            //     t('error.title') || 'Lỗi',
            //     t('settleDebt.settlementFailed') || 'Thanh toán thất bại. Vui lòng thử lại.',
            //     [{ text: t('common.ok') || 'OK' }]
            // );
        } finally {
            setIsLoading(false);
        }
    };

    // Logic xác định ai là người trả và ai là người nhận
    const getPaymentDetails = () => {
        const isCurrentUserPaying = balanceItem.amount < 0; // Số âm = user hiện tại nợ và phải trả
        
        if (isCurrentUserPaying) {
            return {
                payer: userInfo.fullName || 'Bạn',
                receiver: balanceItem.name,
                paymentText: `Bạn trả ${balanceItem.name}`,
                showLeftToRight: false // Bạn (phải) trả cho người khác (trái)
            };
        } else {
            return {
                payer: balanceItem.name,
                receiver: userInfo.fullName || 'Bạn',
                paymentText: `${balanceItem.name} trả bạn`,
                showLeftToRight: true // Người khác (trái) trả cho bạn (phải)
            };
        }
    };

    const paymentDetails = getPaymentDetails();

    return (
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={t('settleDebt.title')}
            />
            
            <View style={styles.content}>
                {/* Avatar section */}
                <View style={styles.avatarSection}>
                    {/* Avatar bên trái */}
                    <View style={styles.leftAvatar}>
                        {paymentDetails.showLeftToRight ? (
                            // Người khác ở bên trái khi họ trả cho bạn
                            <Text style={styles.avatarText}>
                                {balanceItem.name.charAt(0).toUpperCase()}
                            </Text>
                        ) : (
                            // Bạn ở bên trái khi bạn trả cho người khác
                            userInfo.avatar ? (
                                <Image 
                                    source={{ uri: userInfo.avatar }} 
                                    style={styles.leftAvatarImage} 
                                />
                            ) : (
                                <Text style={styles.avatarText}>
                                    {userInfo.fullName?.charAt(0).toUpperCase() || '?'}
                                </Text>
                            )
                        )}
                    </View>

                    <View style={styles.arrowBox}>
                        <Text style={styles.arrowText}>→</Text>
                    </View>

                    {/* Avatar bên phải */}
                    <View style={styles.rightAvatar}>
                        {paymentDetails.showLeftToRight ? (
                            // Bạn ở bên phải khi người khác trả cho bạn
                            userInfo.avatar ? (
                                <Image 
                                    source={{ uri: userInfo.avatar }} 
                                    style={styles.avatarImage} 
                                />
                            ) : (
                                <View style={styles.avatarImage}>
                                    <Text style={styles.avatarText}>
                                        {userInfo.fullName?.charAt(0).toUpperCase() || '?'}
                                    </Text>
                                </View>
                            )
                        ) : (
                            // Người khác ở bên phải khi bạn trả cho họ
                            <View style={styles.avatarImage}>
                                <Text style={styles.avatarText}>
                                    {balanceItem.name.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Payment info */}
                <View style={styles.paymentInfo}>
                    <Text style={styles.paymentText}>
                        {paymentDetails.paymentText}
                    </Text>
                    <Text style={styles.emailText}>
                        {balanceItem.email || balanceItem.phoneNumber}
                    </Text>
                </View>

                {/* Amount input */}
                <View style={styles.amountSection}>
                    <View style={styles.amountRow}>
                        <TextInput
                            maxLength={10}
                            ref={amountInputRef}
                            style={styles.amountInput}
                            value={amount}
                            onChangeText={handleAmountChange}
                            keyboardType="numeric"
                            autoFocus={true}
                        />
                        <View style={styles.currencyBox}>
                            <Text style={styles.currencyText}>
                                {Utils.getCurrencySymbol(group.currencyType) || 'US$'}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Button Thanh toán - luôn ở trên keyboard */}
            <View style={[
                styles.bottomButtonAbsolute, 
                { 
                    bottom: keyboardHeight > 0 
                        ? keyboardHeight + (Platform.OS === 'ios' ? 0 : 10)
                        : Platform.OS === 'ios' ? Configs.IconSize.size20 : 0 
                }
            ]}>
                <TouchableOpacity 
                    style={[
                        styles.confirmButton,
                        isLoading && styles.confirmButtonDisabled
                    ]}
                    onPress={handleConfirm}
                    disabled={isLoading}
                >
                    <Text style={styles.confirmButtonText}>
                        {isLoading ? t('common.processing') : t('settleDebt.settle')}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    content: {
        flex: 1,
        paddingHorizontal: Configs.IconSize.size24,
        paddingTop: Configs.IconSize.size40,
        paddingBottom: Configs.IconSize.size80 // Thêm padding bottom để tránh button che content
    },
    checkIcon: {
        fontSize: Configs.FontSize.size20,
        color: COLORS.GRAY_800,
        fontWeight: 'bold'
    },
    avatarSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Configs.IconSize.size40
    },
    leftAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.BLUE_500,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
    },
    leftAvatarImage: {
        width: 80,
        height: 80,
        borderRadius: 40
    },
    rightAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        overflow: 'hidden'
    },
    avatarImage: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.GRAY_200,
        justifyContent: 'center',
        alignItems: 'center'
    },
    avatarText: {
        fontSize: 28,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.WHITE
    },
    arrowBox: {
        width: 40,
        height: 40,
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_300,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 20
    },
    arrowText: {
        fontSize: 18,
        color: COLORS.GRAY_800,
        fontWeight: 'bold'
    },
    paymentInfo: {
        alignItems: 'center',
        marginBottom: Configs.IconSize.size40
    },
    paymentText: {
        fontSize: Configs.FontSize.size18,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 4
    },
    emailText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_600
    },
    amountSection: {
        alignItems: 'flex-start',
        marginBottom: Configs.IconSize.size60,
        paddingHorizontal: Configs.IconSize.size20
    },
    amountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_300,
        paddingBottom: Configs.IconSize.size16
    },
    currencyBox: {
        width: Configs.IconSize.size40,
        height: Configs.IconSize.size40,
        backgroundColor: COLORS.GRAY_50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: Configs.IconSize.size8
    },
    currencyText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_800
    },
    amountInput: {
        fontSize: Configs.FontSize.size30,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_700,
        padding: 0, 
        flex: 1
    },
    greenUnderline: {
        width: '100%',
        height: 1,
        marginTop: 8,
        marginLeft: 60,
        backgroundColor: COLORS.GREEN_500
    },
    infoSection: {
        alignItems: 'center',
        marginTop: Configs.IconSize.size40
    },
    infoContent: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.GRAY_50,
        paddingHorizontal: Configs.IconSize.size16,
        paddingVertical: Configs.IconSize.size12,
        borderRadius: Configs.IconSize.size20
    },
    infoText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_600,
        marginRight: Configs.IconSize.size8
    },
    helpButton: {
        width: Configs.IconSize.size20,
        height: Configs.IconSize.size20,
        borderRadius: Configs.IconSize.size10,
        backgroundColor: COLORS.GRAY_400,
        justifyContent: 'center',
        alignItems: 'center'
    },
    helpIcon: {
        fontSize: Configs.FontSize.size12,
        color: COLORS.WHITE,
        fontFamily: Configs.FontFamily.medium
    },
    bottomButtonAbsolute: {
        position: 'absolute',
        left: 0,
        right: 0,
        padding: Configs.IconSize.size16,
        backgroundColor: COLORS.WHITE,
        borderTopWidth: 1,
        borderTopColor: COLORS.GRAY_100,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: -2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5
    },
    confirmButton: {
        backgroundColor: COLORS.BLUE_500,
        borderRadius: Configs.IconSize.size12,
        padding: Configs.IconSize.size16,
        alignItems: 'center'
    },
    confirmButtonDisabled: {
        backgroundColor: COLORS.GRAY_400,
        opacity: 0.6
    },
    confirmButtonText: {
        color: COLORS.WHITE,
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium
    }
});

export default SettleDebtScreen;