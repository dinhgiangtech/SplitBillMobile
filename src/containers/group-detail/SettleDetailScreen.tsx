import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { observer } from 'mobx-react';

import { HeaderBar, Avatar } from '@/components';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import { useAppStore } from '@/hooks';
import Utils from '@/utils/Utils';
import SessionManager from '@/managers/SessionManager';
import ToastUtils from '@/utils/ToastUtils';
import DateUtils from '@/utils/DateUtils';

interface SettleDetailScreenProps {
    route: {
        params: {
            settleId: string;
            groupId: string;
        };
    };
    navigation: any;
}

const SettleDetailScreen = observer((props: SettleDetailScreenProps) => {
    const { t } = useTranslation();
    const { settleId, groupId } = props.route.params;
    const appStore = useAppStore();
    const [loading, setLoading] = useState(true);
    const [settleData, setSettleData] = useState<any>(null);
    const userInfo = SessionManager.userInfo || { fullName: '', email: '', avatar: '', userId: '' };

    useEffect(() => {
        loadSettleDetail();
    }, [settleId]);

    const loadSettleDetail = async () => {
        try {
            setLoading(true);
            const response = await appStore.apiServices.groupServices.getSettleDetail(settleId);
            if (response.errorCode === 0) {
                setSettleData(response.data);
            } else {
                ToastUtils.showErrorToast(response.message || t('error.unknown'));
            }
        } catch (error) {
            ToastUtils.showErrorToast(t('error.unknown'));
        } finally {
            setLoading(false);
        }
    };

    const renderAvatar = (user: any, isPayer: boolean) => {
        return (
            <Avatar
                size={80}
                source={user.avatar ? { uri: user.avatar } : undefined}
                name={user.name}
                backgroundColor={isPayer ? COLORS.RED_200 : COLORS.GREEN_200}
            />
        );
    };

    const renderPaymentFlow = () => {
        if (!settleData) return null;

        return (
            <View style={styles.avatarSection}>
                {/* Payer Avatar */}
                <View style={styles.leftAvatar}>
                    {renderAvatar(settleData.payer, true)}
                </View>

                <View style={styles.arrowBox}>
                    <Text style={styles.arrowText}>→</Text>
                </View>

                {/* Receiver Avatar */}
                <View style={styles.rightAvatar}>
                    {renderAvatar(settleData.receiver, false)}
                </View>
            </View>
        );
    };

    const renderPaymentInfo = () => {
        if (!settleData) return null;

        const amountColor = settleData.isUserPayer ? COLORS.RED : COLORS.GREEN_500;
        const amountPrefix = settleData.isUserPayer ? '-' : '+';

        return (
            <View style={styles.paymentInfo}>
                <Text style={styles.paymentText}>
                    {settleData.isUserPayer 
                        ? t('settleDetail.youPaid', { name: settleData.receiver.name })
                        : t('settleDetail.paidYou', { name: settleData.payer.name })}
                </Text>
                <Text style={[styles.amountText, { color: amountColor }]}>
                    {amountPrefix}{Utils.formatAmountByCurrency(settleData.amount.toString(), settleData.currencyType)}
                </Text>
            </View>
        );
    };

    const renderSettleDetails = () => {
        if (!settleData) return null;

        return (
            <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('settleDetail.group')}</Text>
                    <Text style={styles.detailValue}>{settleData.groupName}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('settleDetail.date')}</Text>
                    <Text style={styles.detailValue}>
                        {DateUtils.formatSimpleDate(settleData.settledAt, 'HH:mm DD/MM/YYYY')}
                    </Text>
                </View>
                {settleData.note && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>{t('settleDetail.note')}</Text>
                        <Text style={styles.detailValue}>{settleData.note}</Text>
                    </View>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <HeaderBar 
                    hasBack 
                    title={t('settleDetail.title')}
                />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.BLUE_500} />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={t('settleDetail.title')}
            />
            
            <View style={styles.content}>
                {renderPaymentFlow()}
                {renderPaymentInfo()}
                {renderSettleDetails()}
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
        paddingTop: Configs.IconSize.size40
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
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
        overflow: 'hidden'
    },
    rightAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        overflow: 'hidden'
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
        marginBottom: 8
    },
    amountText: {
        fontSize: Configs.FontSize.size24,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900
    },
    detailsContainer: {
        backgroundColor: COLORS.GRAY_50,
        borderRadius: Configs.IconSize.size12,
        padding: Configs.IconSize.size16
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Configs.IconSize.size12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200
    },
    detailLabel: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_600
    },
    detailValue: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        flex: 1,
        textAlign: 'right',
        marginLeft: Configs.IconSize.size16
    },
});

export default SettleDetailScreen;
