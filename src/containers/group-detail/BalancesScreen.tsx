import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { observer } from 'mobx-react';
import { useNavigation } from '@react-navigation/native';

import { HeaderBar, Touchable, Avatar } from '@/components';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import CheckIcon from '@/assets/icons/check.svg';
import NotificationIcon from '@/assets/icons/ic_notification.svg';
import { useAppStore } from '@/hooks';
import Utils from '@/utils/Utils';
import SessionManager from '@/managers/SessionManager';
import ToastUtils from '@/utils/ToastUtils';

interface GroupInfo {
    _id: string;
    name: string;
    description: string;
    category: string;
    currencyType: string;
    image?: string;
    members: any[];
    createdBy: string;
    createdAt: string;
    status: string;
}

interface BalanceItem {
    id: string;
    name: string;
    email?: string;
    phoneNumber?: string;
    amount: number;
    type: 'receive' | 'debt';
}

interface BalancesScreenProps {
    route: {
        params: {
            group: GroupInfo;
        };
    };
}

const BalancesScreen = observer((props: BalancesScreenProps) => {
    const { t } = useTranslation();
    const { group } = props.route.params;
    const appStore = useAppStore();
    const navigation = useNavigation<any>();
    const [balances, setBalances] = useState<BalanceItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadBalances();
    }, []);

    const loadBalances = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            
            const response = await appStore.apiServices.groupServices.getGroupBalances(group._id);
            setBalances(response.data.items || []);
        } catch (error) {
            // eslint-disable-next-line no-console
            // console.error('Load balances error:', error);
            setBalances([]);
        } finally {
            if (isRefresh) {
                setRefreshing(false);
            } else {
                setLoading(false);
            }
        }
    };

    // Tạo refresh function để reload balances
    const refreshBalances = useCallback(async () => {
        await loadBalances(true);
    }, []);

    const onRefresh = useCallback(() => {
        refreshBalances();
    }, [refreshBalances]);

    // Helper function để build user object an toàn (tham khảo từ SettleDebtScreen)
    const buildUserObject = (user: any, isCurrentUser = false) => {
        if (isCurrentUser) {
            const userInfo = SessionManager.userInfo || { fullName: '', email: '', avatar: '', userId: '', phoneNumber: '' };
            return {
                ...(userInfo.userId && { userId: userInfo.userId }),
                ...(userInfo.email && { email: userInfo.email }),
                ...(userInfo.phoneNumber && { phoneNumber: userInfo.phoneNumber }),
                fullName: userInfo.fullName || 'Unknown User'
            };
        } else {
            return {
                ...(user.email && { email: user.email }),
                ...(user.phoneNumber && { phoneNumber: user.phoneNumber }),
                fullName: user.name || user.fullName || 'Unknown User'
            };
        }
    };

    const handleMarkAsPaid = async (item: BalanceItem) => {
        try {
            const userInfo = SessionManager.userInfo || { fullName: '', email: '', avatar: '', userId: '', phoneNumber: '' };
            const fullAmount = Math.abs(item.amount);
            const isCurrentUserPaying = item.amount < 0;

            const settlementData = {
                groupId: group._id,
                amount: fullAmount,
                fromUser: isCurrentUserPaying 
                    ? buildUserObject(userInfo, true)
                    : buildUserObject(item, false),
                toUser: isCurrentUserPaying 
                    ? buildUserObject(item, false)
                    : buildUserObject(userInfo, true),
                note: `Full settlement: ${isCurrentUserPaying ? userInfo.fullName : item.name} paid ${isCurrentUserPaying ? item.name : userInfo.fullName}`
            };

            const response = await appStore.apiServices.groupServices.settleDebt(settlementData);
            if (response.errorCode === 0) {
                ToastUtils.showSuccessToast(t('settleDebt.settlementSuccess'));
                refreshBalances();
            }
        } catch (error) {
            Alert.alert(
                t('error.title'),
                t('settleDebt.settlementFailed') || 'Thanh toán thất bại. Vui lòng thử lại.',
                [{ text: t('common.ok') || 'OK' }]
            );
        }
    };

    const handleSettleDebt = (item: BalanceItem, isPartial = false) => {
        navigation.navigate('SettleDebt', {
            group,
            balanceItem: {
                ...item,
                amount: item.amount 
            },
            isPartial,
            onSettlementSuccess: refreshBalances
        });
    };

    const handleRemindDebt = (item: BalanceItem) => {
        // TODO: Implement remind debt functionality
        // eslint-disable-next-line no-console
        // console.log('Remind debt for:', item.name);
    };

    const renderBalanceItem = ({ item }: { item: BalanceItem }) => {
        const isPositive = item.amount > 0;
        const currencySymbol = Utils.getCurrencySymbol(group.currencyType);
        
        return (
            <View style={styles.balanceRow}>
                <View style={styles.memberInfoRow}>
                    <Avatar
                        name={item.name}
                        size={48}
                    />
                    <View style={styles.balanceInfo}>
                        <Text numberOfLines={1} style={styles.balanceNameText}>
                            {item.name}
                        </Text>
                        <Text style={styles.balanceEmailText}>
                            {item.email || item.phoneNumber || t('balances.noContactInfo')}
                        </Text>
                    </View>
                    <View style={styles.balanceAmountContainer}>
                        <Text style={[
                            styles.balanceTypeText,
                            { color: isPositive ? COLORS.GREEN_500 : COLORS.RED_600 }
                        ]}>
                            {isPositive ? t('expenses.youLent') : t('expenses.youBorrowed')}
                        </Text>
                        <Text style={[
                            styles.balanceAmountText,
                            { color: isPositive ? COLORS.GREEN_500 : COLORS.RED_600 }
                        ]}>
                            {Utils.formatAmountByCurrency(
                                Utils.roundByCurrency(Math.abs(item.amount), group.currencyType).toString(),
                                group.currencyType
                            )} {currencySymbol}
                        </Text>
                    </View>
                </View>
                <View style={styles.buttonContainer}>
                    {
                        isPositive && (
                            <Touchable
                                style={styles.chipButton}
                                onPress={() => handleRemindDebt(item)}
                            >
                                <NotificationIcon width={10} height={10} color={COLORS.BLUE_500} />
                                <Text style={styles.chipButtonText}>{t('balances.remind')}</Text>
                            </Touchable>
                        )
                    }
                    <>
                       
                        <Touchable
                            style={[styles.chipButton, styles.partialChipButton]}
                            onPress={() => handleSettleDebt(item, true)}
                        >
                            <Text style={[styles.chipButtonText, styles.partialChipButtonText]}>
                                {t('balances.payPartial')}
                            </Text>
                        </Touchable>
                           
                        <Touchable
                            style={[styles.chipButton, styles.paidChipButton]}
                            onPress={() => handleMarkAsPaid(item)}
                        >
                            <CheckIcon width={10} height={10} color={COLORS.WHITE} />
                            <Text style={[styles.chipButtonText, styles.paidChipButtonText]}>
                                {t('balances.markAsPaid')}
                            </Text>
                        </Touchable>
                    </>
                </View>
            </View>
        );
    };

    const renderEmptyComponent = () => {
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.BLUE_500} />
                    <Text style={styles.loadingText}>{t('common.loading')}</Text>
                </View>
            );
        }

        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{t('balances.empty')}</Text>
            </View>
        );
    };

    const keyExtractor = useCallback((item: BalanceItem) => item.id, []);

    const getItemLayout = useCallback((data: any, index: number) => ({
        length: 100, // Increased height for 3 buttons
        offset: 100 * index,
        index
    }), []);

    return (
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={t('balances.title')}
            />
            <FlatList
                data={balances}
                renderItem={renderBalanceItem}
                keyExtractor={keyExtractor}
                getItemLayout={getItemLayout}
                ListEmptyComponent={renderEmptyComponent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.BLUE_500]}
                        tintColor={COLORS.BLUE_500}
                    />
                }
                contentContainerStyle={[
                    styles.listContainer,
                    balances.length === 0 && styles.emptyListContainer
                ]}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={true} // Tối ưu performance
                maxToRenderPerBatch={10} // Render tối đa 10 items mỗi batch
                windowSize={10} // Giữ 10 items trong memory
                initialNumToRender={8} // Render 8 items đầu tiên
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingVertical: 8
    },
    emptyListContainer: {
        flex: 1,
        justifyContent: 'center'
    },
    balanceRow: {
        flexDirection: 'column',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100,
        minHeight: 110 // Increased height to accommodate stacked buttons
    },
    memberInfoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 2,
        marginRight: 8
    },
    balanceInfo: {
        flex: 2,
        justifyContent: 'center',
        marginLeft: 12,
        marginRight: 8
    },
    balanceNameText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 4,
        width: '100%'
    },
    balanceEmailText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    balanceAmountContainer: {
        alignItems: 'flex-end',
        marginBottom: 10
    },
    balanceTypeText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.regular,
        marginBottom: 4
    },
    balanceAmountText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'nowrap',
        justifyContent: 'flex-end',
        marginTop: 8
    },
    chipButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: COLORS.BLUE_50,
        borderWidth: 1,
        borderColor: COLORS.BLUE_200
    },
    paidChipButton: {
        backgroundColor: COLORS.BLUE_500,
        borderWidth: 0
    },
    partialChipButton: {
        backgroundColor: '#FFF3E0',
        borderColor: '#FFB74D'
    },
    chipButtonText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.BLUE_500,
        marginLeft: 3,
        textAlign: 'center'
    },
    paidChipButtonText: {
        color: COLORS.WHITE
    },
    partialChipButtonText: {
        color: '#FF9800'
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40
    },
    loadingText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        marginTop: 12
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40
    },
    emptyText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    }
});

export default BalancesScreen;