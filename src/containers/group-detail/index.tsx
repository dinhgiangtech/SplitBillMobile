import { observer } from 'mobx-react';
import moment from 'moment';
import 'moment/locale/en-gb';
import 'moment/locale/vi';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, Image, Platform, ScrollView, SectionList, StyleSheet, Text, useWindowDimensions, View, ActivityIndicator, FlatList, Animated, RefreshControl } from 'react-native';
import type { Route } from 'react-native-tab-view';
import { SceneMap, TabBar, TabView } from 'react-native-tab-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import FastImage from 'react-native-fast-image';

import { EventRegister } from 'react-native-event-listeners';

import IcDocs from '@/assets/icons/ic_docs.svg';
import { default as IcCouple, default as IcHome, default as IcOther, default as IcTrip } from '@/assets/icons/ic_home.svg';
import IcPlus from '@/assets/icons/ic_plus.svg';
import IcSetting from '@/assets/icons/ic_setting.svg';
import { Configs } from '@/commons/Configs';
import ScreenNames from '@/commons/ScreenNames';
import { HeaderBar, Touchable, Avatar, AvatarGroup } from '@/components';
import { useAppStore } from '@/hooks';
import SessionManager from '@/managers/SessionManager';
import Navigator from '@/routers/Navigator';
import { COLORS } from '@/theme';
import Utils from '@/utils/Utils';
import IcMoneyBag from '@/assets/icons/ic_money_bag.svg';
import IcDebt from '@/assets/icons/ic_debt1.svg';
import IcUser from '@/assets/icons/ic_user_inactive.svg';
const {width: SCREEN_WIDTH} = Dimensions.get('window');
import IconAdd from '@/assets/icons/ic_user_plus.svg';
import IconLink from '@/assets/icons/ic_link.svg';
import ToastUtils from '@/utils/ToastUtils';
// Responsive calculations
const getResponsiveDimensions = (screenWidth: number, insets: any) => {
    const isSmallScreen = screenWidth < 375;
    const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
    
    // Header bar height tự động điều chỉnh theo platform và screen size
    const HEADER_BAR_HEIGHT = Platform.OS === 'ios' 
        ? (isSmallScreen ? 44 : 48) + insets.top 
        : 56;
    
    // Tab bar position dựa trên header height thực tế
    const STICKY_TAB_TOP = HEADER_BAR_HEIGHT;
    
    // Responsive padding and margins
    const HORIZONTAL_PADDING = isSmallScreen ? 12 : 16;
    const VERTICAL_SPACING = isSmallScreen ? 8 : 12;
    const CARD_PADDING = isSmallScreen ? 12 : 16;
    
    return {
        HEADER_BAR_HEIGHT,
        STICKY_TAB_TOP,
        HORIZONTAL_PADDING,
        VERTICAL_SPACING,
        CARD_PADDING,
        isSmallScreen,
        isMediumScreen
    };
};

// Header Animation Constants
const HEADER_MAX_HEIGHT = 200;
const HEADER_MIN_HEIGHT = 80;
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

const TABS = {
    EXPENSES: 'expenses',
    BALANCES: 'balances',
    HISTORY: 'history'
} as const;

type TabType = typeof TABS[keyof typeof TABS];

interface MemberInfo {
    userId: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
    balance: number;
    isOwner: boolean;
    status?: string;
    role?: string;
    addedAt?: string;
}

interface GroupInfo {
    _id: string;
    name: string;
    description: string;
    category: string;
    currencyType: string;
    image?: string;
    members: MemberInfo[];
    createdBy: string;
    createdAt: string;
    status: string;
    totalGroupExpenses?: number;
    userTotalBalance?: number;
}

interface EXPENSE {
    member: {
        id: string;
        name: string;
        avatar?: string;
        email: string;
    };
    amount: number; // Số dương là được nhận, số âm là đang nợ
    type: 'receive' | 'debt';
    date: {
        day: number;
        month: number;
    };
}

interface ExpenseItem {
    id: string;
    date: string;
    title: string;
    amount: number;
    paidBy: string;
}

interface MonthGroup {
    month: string;
    expenses: ExpenseItem[];
}

interface GroupDetailProps {
    route: {
        params: {
            group: GroupInfo;
        };
    };
}

interface TabRoute extends Route {
    title: string;
}

interface SettleHistoryItem {
    id: string;
    payer: {
        userId?: string;
        email?: string;
        phone?: string;
        name: string;
        isCurrentUser: boolean;
        avatar?: string;
    };
    receiver: {
        userId?: string;
        email?: string;
        phone?: string;
        name: string;
        isCurrentUser: boolean;
        avatar?: string;
    };
    amount: number;
    method: string;
    status: string;
    note?: string;
    settledAt: string;
    balanceCount: number;
    isUserPayer: boolean;
    createdBy?: {
        userId?: string;
        name?: string;
        fullName?: string;
        isCurrentUser?: boolean;
    };
}

interface FlattenedSettleItem {
    id: string;
    memberName: string;
    memberPhone: string;
    amount: number;
    isUserPayer: boolean;
    method: string;
    status: string;
    note?: string;
    settledAt: string;
    balanceCount: number;
    totalPaid: number;
    totalReceived: number;
    netAmount: number;
    isFirstItemOfMember: boolean;
    settleCount: number;
}

const GroupDetailScreen = observer((props: GroupDetailProps) => {
    const {t} = useTranslation();
    const {group} = props.route.params;
    const layout = useWindowDimensions();
    const { i18n } = useTranslation();
    const insets = useSafeAreaInsets();

    // Get responsive dimensions
    const responsive = useMemo(() => 
        getResponsiveDimensions(layout.width, insets), 
    [layout.width, insets]
    );

    // Content container style for ScrollView
    const scrollContentStyle = { 
        paddingBottom: 0, 
        marginBottom: 100 
    };

    const [index, setIndex] = useState(0);
    const [routes] = useState<TabRoute[]>([
        { key: 'expenses', title: t('groupDetail.tabs.expenses') },
        { key: 'balances', title: t('groupDetail.tabs.balances') },
        { key: 'history', title: t('groupDetail.tabs.history') }
    ]);
    const appStore = useAppStore();
    const [groupDetail, setGroupDetail] = useState<GroupInfo | null>(null);
    const [sections, setSections] = useState<{ title: string, data: any[] }[]>([]);
    const [settleHistory, setSettleHistory] = useState<SettleHistoryItem[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    
    // Refresh states
    const [refreshingExpenses, setRefreshingExpenses] = useState(false);
    const [refreshingBalances, setRefreshingBalances] = useState(false);
    const [refreshingHistory, setRefreshingHistory] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Animated values for header animation
    const [scrollY] = useState(new Animated.Value(0));

    // Header animation constants
    const HEADER_HEIGHT = 200;
    const MIN_HEIGHT = 80;
    const TAB_BAR_HEIGHT = 52;
    
    // Calculate header bar height including safe area
    const headerBarHeight = Platform.OS === 'ios' ? 44 + insets.top : 56;

    const handleScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: false }
    );
    useEffect(() => {
        // Add event listener for member added
        const listener = EventRegister.addEventListener('MEMBER_ADDED', () => {
            refreshGroupData();
        });

        // Initial fetch
        refreshGroupData();

        // Cleanup listener
        return () => {
            EventRegister.removeEventListener(listener as string);
        };
    }, []);

    const refreshExpenses = useCallback(async () => {
        try {
            const expensesRes = await appStore.apiServices.groupServices.getGroupExpenses(group._id);
            const grouped = groupExpensesByMonth(expensesRes.data.items);
            setSections(grouped);
        } catch (error) {
            console.error('Error refreshing expenses:', error);
        }
    }, [group._id, appStore.apiServices.groupServices]);

    const refreshGroupData = useCallback(async () => {
        try {
            const groupRes = await appStore.apiServices.groupServices.getGroupById(group._id);
            if (groupRes.errorCode === 0) {
                setGroupDetail(groupRes.data as unknown as GroupInfo);
            }
            
            await refreshExpenses();
        } catch (error) {
            // console.error('Error refreshing group data:', error);
        }
    }, [group._id, appStore.apiServices.groupServices, refreshExpenses]);

    useEffect(() => {
        refreshGroupData();
    }, [refreshGroupData]);

    const loadSettleHistory = useCallback(async () => {
        try {
            setLoadingHistory(true);
            const response = await appStore.apiServices.groupServices.listSettles(group._id);
            
            if (response.errorCode === 0 && response.data?.history) {
                setSettleHistory(response.data.history as SettleHistoryItem[]);
            }
        } catch (error) {
            console.error('Error loading settle history:', error);
        } finally {
            setLoadingHistory(false);
        }
    }, [group._id, appStore.apiServices.groupServices]);

    useEffect(() => {
        if (index === 2) {
            loadSettleHistory();
        }
    }, [index, loadSettleHistory]);

    // Refresh handlers for each tab
    const onRefreshExpenses = useCallback(async () => {
        setRefreshingExpenses(true);
        try {
            await refreshGroupData();
        } finally {
            setRefreshingExpenses(false);
        }
    }, [refreshGroupData]);

    const onRefreshBalances = useCallback(async () => {
        setRefreshingBalances(true);
        try {
            await refreshGroupData();
        } finally {
            setRefreshingBalances(false);
        }
    }, [refreshGroupData]);

    const onRefreshHistory = useCallback(async () => {
        setRefreshingHistory(true);
        try {
            await Promise.all([
                refreshGroupData(),
                loadSettleHistory()
            ]);
        } finally {
            setRefreshingHistory(false);
        }
    }, [refreshGroupData, loadSettleHistory]);

    // Main refresh function for entire screen
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // Reload all data simultaneously
            await Promise.all([
                refreshGroupData(),
                loadSettleHistory()
            ]);
        } finally {
            setRefreshing(false);
        }
    }, [refreshGroupData, loadSettleHistory]);

    const ExpensesRoute = () => (
        <>
            {renderExpensesList()}
        </>
    );

    const BalancesRoute = useCallback(() => (
        <View style={styles.scene}>
            <ScrollView 
                style={styles.balanceScrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.balanceScrollContent}
            >
                {renderBalancesList()}
            </ScrollView>
        </View>
    ), []);

    const HistoryRoute = useCallback(() => (
        <View style={styles.scene}>
            {renderPaymentHistory()}
        </View>
    ), [settleHistory, loadingHistory]);

    const renderScene = SceneMap({
        expenses: ExpensesRoute,
        balances: BalancesRoute,
        history: HistoryRoute
    });

    const renderTopBar = () => {
        // Use real data from API instead of mock data
        const totalGroupExpenses = groupDetail?.totalGroupExpenses || 0;
        const myBalance = groupDetail?.userTotalBalance || 0;

        return (
            <View style={styles.groupInfoContainer}>
                {/* Group Basic Info */}
                <View style={styles.groupHeaderRow}>
                    <AvatarGroup 
                        image={group.image}
                        name={group.name}
                        category={group.category as 'Home' | 'Trip' | 'Couple' | 'Party' | 'Company' | 'Other'}
                        size={60}
                    />
                    <View style={styles.groupBasicInfo}>
                        <Text style={styles.groupName}>{group.name}</Text>
                        <View style={styles.memberInfoRow}>
                            {renderMemberAvatars()}
                        </View>
                    </View>
                </View>

                {/* Financial Summary Cards */}
                <View style={styles.financialSummary}>
                    {/* Total Group Expenses */}
                    <View style={styles.summaryCard}>
                        <View style={styles.summaryIconContainer}>
                            <IcMoneyBag width={40} height={40} fill={COLORS.BLUE_200} />
                        </View>
                        <View style={styles.summaryContent}>
                            <Text style={styles.summaryLabel}>{t('groupDetail.totalGroupExpenses')}</Text>
                            <Text style={styles.summaryAmount}>
                                {Utils.formatAmountByCurrency(
                                    Utils.roundByCurrency(totalGroupExpenses, group.currencyType).toString(),
                                    group.currencyType
                                )} {Utils.getCurrencySymbol(group.currencyType)}
                            </Text>
                        </View>
                    </View>

                    {/* My Balance */}
                    <View style={styles.summaryCard}>
                        <View style={styles.summaryIconContainer}>
                            <IcDebt width={40} height={40} fill={COLORS.BLUE_200} />
                        </View>
                        <View style={styles.summaryContent}>
                            <Text style={styles.summaryLabel}>
                                {myBalance < 0 ? t('groupDetail.youBorrowed') : t('groupDetail.youLent')}
                            </Text>
                            <Text style={[
                                styles.summaryAmount,
                                { color: myBalance < 0 ? COLORS.RED_600 : COLORS.GREEN_500 }
                            ]}>
                                {Utils.formatAmountByCurrency(
                                    Utils.roundByCurrency(Math.abs(myBalance), group.currencyType).toString(),
                                    group.currencyType
                                )} {Utils.getCurrencySymbol(group.currencyType)}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    const renderMemberAvatars = () => {
        const maxDisplay = 3;
        const members = groupDetail?.members || [];
        const hasMore = members.length > maxDisplay;
        const displayMembers = members.slice(0, maxDisplay);

        return (
            <View style={styles.memberAvatarsContainer}>
                {displayMembers.map((member, idx) => (
                    <Avatar
                        key={member.userId || member.email || idx}
                        name={member.name}
                        size={36}
                        style={[styles.memberAvatarOverlap, idx > 0 && { marginLeft: -12 }]}
                    />
                ))}
                {hasMore && (
                    <Touchable 
                        style={[styles.memberAvatar, styles.moreAvatar]}
                        onPress={onPressSettingGroup}
                    >
                        <Text style={styles.moreAvatarText}>...</Text>
                    </Touchable>
                )}
                
                {/* Add Member Button */}
                <Touchable 
                    style={[styles.memberAvatar, styles.addMemberAvatar, (displayMembers.length > 0 || hasMore) && { marginLeft: 8 }]}
                    onPress={onAddMember}
                >
                    <IcPlus width={14} height={14} color={COLORS.BLUE_500} />
                </Touchable>
            </View>
        );
    };

    const renderBalancesList = () => {
        const balances = [
            {
                id: '1',
                name: 'Ánh Nguyễn',
                email: 'anhn3333@gmail.com',
                amount: 200000,
                type: 'receive'
            },
            {
                id: '2',
                name: 'Dinh Giang',
                email: 'anhn3333@gmail.com',
                amount: -200000,
                type: 'debt'
            },
            {
                id: '3',
                name: 'Nhật Hoàng',
                email: 'anhn3333@gmail.com',
                amount: -200000,
                type: 'debt'
            }
        ];

        return (
            <View style={styles.balanceContainer}>
                {balances.map((item) => {
                    const isPositive = item.amount > 0;
                    return (
                        <Touchable 
                            key={item.id} 
                            style={styles.balanceRow}
                            onPress={() => {/* Handle press */}}
                        >
                            <View style={styles.balanceAvatar}>
                                <Text style={styles.balanceAvatarText}>
                                    {item.name.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                            <View style={styles.balanceInfo}>
                                <Text style={styles.balanceNameText}>
                                    {item.name}
                                </Text>
                                <Text style={styles.balanceEmailText}>
                                    {item.email}
                                </Text>
                            </View>
                            <View style={styles.balanceAmountContainer}>
                                <Text style={styles.balanceTypeText}>
                                    {isPositive ? t('groupDetail.youAreOwed') : t('groupDetail.youOwe')}
                                </Text>
                                <Text
                                    style={[
                                        styles.balanceAmountText,
                                        { color: isPositive ? COLORS.GREEN_500 : COLORS.RED_600 }
                                    ]}
                                >
                                    {Utils.formatAmountByCurrency(
                                        Utils.roundByCurrency(Math.abs(item.amount), group.currencyType).toString(),
                                        group.currencyType
                                    )} {Utils.getCurrencySymbol(group.currencyType)}
                                </Text>
                            </View>
                        </Touchable>
                    );
                })}
            </View>
        );
    };

    const groupExpensesByMonth = (expenses: any[]): { title: string, data: any[] }[] => {
        const groups: { [key: string]: any[] } = {};
        expenses.forEach(exp => {
            const date = new Date(exp.date);
            const monthYear = moment(date).format('MMM YYYY');
            if (!groups[monthYear]) groups[monthYear] = [];
            groups[monthYear].push(exp);
        });
        return Object.entries(groups).map(([title, data]) => ({ title, data }));
    };

    const renderExpensesList = () => {
        console.log('Sections data:', sections.length, sections);
        
        if (sections.length === 0) {
            return (
                <View style={styles.emptyExpensesContainer}>
                    <Text style={styles.emptyExpensesText}>Chưa có chi tiêu nào</Text>
                </View>
            );
        }

        return (
            <View style={styles.expensesListContainer}>
                <SectionList
                    sections={sections}
                    keyExtractor={item => item._id}
                    scrollEnabled={false}
                    nestedScrollEnabled={false}
                    contentContainerStyle={styles.expensesListContent}
                    showsVerticalScrollIndicator={false}
                    renderSectionHeader={({ section: { title } }) => (
                        <Text style={styles.monthHeader}>{title}</Text>
                    )}
                    renderItem={({ item }) => {
                        console.log('Rendering expense item:', item.title, item.amount);
                        let amountLabel = '';
                        let amountColor = '';
                        let amountValue = 0;
                        if (item.amountOwedToYou > 0) {
                            amountLabel = t('groupDetail.expense.youLent');
                            amountColor = COLORS.GREEN_500;
                            amountValue = item.amountOwedToYou;
                        } else if (item.amountYouOwe > 0) {
                            amountLabel = t('groupDetail.expense.youBorrowed');
                            amountColor = COLORS.RED_600;
                            amountValue = item.amountYouOwe;
                        }
                        const dateObj = new Date(item.date);
                        const day = dateObj.getDate().toString().padStart(2, '0');
                        const month = moment(dateObj).locale(i18n.language).format('MMM');
                        const currentUserId = SessionManager.userInfo?.userId;

                        return (
                            <Touchable 
                                style={styles.expenseCard}
                                onPress={() => {
                                    const mappedSplits = item.splits.map((split: any) => {
                                        const member = groupDetail?.members.find(m => {
                                            if (split.userId && m.userId) {
                                                return split.userId === m.userId;
                                            }
                                            if (split.email && m.email) {
                                                return split.email === m.email;
                                            }
                                            if (split.phoneNumber && m.phoneNumber) {
                                                return split.phoneNumber === m.phoneNumber;
                                            }
                                            return false;
                                        });

                                        return {
                                            ...split,
                                            name: member?.name || split.email || split.phoneNumber || t('expenses.someone'),
                                            email: member?.email || split.email,
                                            phoneNumber: member?.phoneNumber || split.phoneNumber
                                        };
                                    });

                                    const payer = groupDetail?.members.find(m => {
                                        if (item.paidBy?.userId && m.userId) {
                                            return item.paidBy.userId === m.userId;
                                        }
                                        if (item.paidBy?.email && m.email) {
                                            return item.paidBy.email === m.email;
                                        }
                                        if (item.paidBy?.phoneNumber && m.phoneNumber) {
                                            return item.paidBy.phoneNumber === m.phoneNumber;
                                        }
                                        return false;
                                    });

                                    const mappedPaidBy = {
                                        ...item.paidBy,
                                        name: payer?.name || item.paidBy?.email || item.paidBy?.phoneNumber || t('expenses.someone'),
                                        email: payer?.email || item.paidBy?.email,
                                        phoneNumber: payer?.phoneNumber || item.paidBy?.phoneNumber
                                    };

                                    Navigator.navigateScreen(ScreenNames.expenseDetail, {
                                        expense: {
                                            ...item,
                                            splits: mappedSplits,
                                            paidBy: mappedPaidBy,
                                            currencyType: group.currencyType
                                        }
                                    });
                                }}
                            >
                                <View style={styles.dateColumn}>
                                    <Text style={styles.dateMonth}>{month}</Text>
                                    <Text style={styles.dateDay}>{day}</Text>
                                </View>
                                <View style={styles.expenseIconBox}>
                                    <IcDocs width={24} height={24} color={COLORS.GRAY_700} />
                                </View>
                                <View style={styles.expenseInfoColumn}>
                                    <Text style={styles.expenseTitle} numberOfLines={1}>{item.title}</Text>
                                    <Text style={styles.expensePaidBy} numberOfLines={2}>
                                        {item.paidBy?.userId === currentUserId
                                            ? `Bạn đã trả ${Utils.formatAmountByCurrency(
                                                Utils.roundByCurrency(item.amount, group.currencyType).toString(),
                                                group.currencyType
                                            )} ${Utils.getCurrencySymbol(group.currencyType)}`
                                            : `${item.paidBy?.name || item.paidBy?.email || item.paidBy?.phoneNumber || 'Ai đó'} đã trả ${Utils.formatAmountByCurrency(
                                                Utils.roundByCurrency(item.amount, group.currencyType).toString(),
                                                group.currencyType
                                            )} ${Utils.getCurrencySymbol(group.currencyType)}`
                                        }
                                    </Text>
                                </View>
                                <View style={styles.amountColumn}>
                                    <Text style={[styles.amountTypeText, { color: amountColor }]}>{amountLabel}</Text>
                                    {(item.amountOwedToYou > 0 || item.amountYouOwe > 0) && (
                                        <Text style={[styles.amountValue, { color: amountColor }]}>
                                            {Utils.formatAmountByCurrency(
                                                Utils.roundByCurrency(amountValue, group.currencyType).toString(),
                                                group.currencyType
                                            )} {Utils.getCurrencySymbol(group.currencyType)}
                                        </Text>
                                    )}
                                </View>
                            </Touchable>
                        );
                    }}
                />
            </View>
        );
    };
    const renderPaymentHistory = () => {
        const renderSettleItem = ({ item }: { item: SettleHistoryItem }) => {
            const isReceivingMoney = !item.isUserPayer;
            const settledTime = moment(item.settledAt);
            console.log('settledTime', item);
            // Tính số ngày trước (đơn giản)
            const now = moment();
            const daysAgo = now.diff(settledTime, 'days');
            const timeFormat = settledTime.format('HH:mm');
    
            let timeText = '';
            if (daysAgo === 0) {
                timeText = `Hôm nay, ${timeFormat}`;
            } else if (daysAgo === 1) {
                timeText = `Hôm qua, ${timeFormat}`;
            } else if (daysAgo < 7) {
                timeText = `${daysAgo} ngày trước, ${timeFormat}`;
            } else if (daysAgo < 30) {
                const weeksAgo = Math.floor(daysAgo / 7);
                if (weeksAgo === 1) {
                    timeText = `1 tuần trước, ${timeFormat}`;
                } else {
                    timeText = `${weeksAgo} tuần trước, ${timeFormat}`;
                }
            } else {
                const monthsAgo = Math.floor(daysAgo / 30);
                if (monthsAgo === 1) {
                    timeText = `1 tháng trước, ${timeFormat}`;
                } else {
                    timeText = `${monthsAgo} tháng trước, ${timeFormat}`;
                }
            }
            
            // Get current user info
            const currentUserInfo = SessionManager.userInfo;

            // Xác định thông tin người trả
            const payerInfo = {
                name: item.payer.name,
                avatar: item.payer.isCurrentUser 
                    ? (currentUserInfo?.avatar || item.payer.avatar) // Ưu tiên avatar từ SessionManager
                    : item.payer.avatar,
                isCurrentUser: item.payer.isCurrentUser
            };

            // Xác định ai là người tạo settle
            const createdByInfo = item.createdBy ? {
                name: item.createdBy.name || item.createdBy.fullName,
                isCurrentUser: item.createdBy.isCurrentUser || 
                    (currentUserInfo?.userId && item.createdBy.userId === currentUserInfo.userId)
            } : null;

            return (
                <Touchable 
                    style={styles.settleHistoryItem}
                    onPress={() => {
                        Navigator.navigateScreen(ScreenNames.settleDetail, {
                            settleId: item.id,
                            groupId: group._id
                        });
                    }}
                >
                    {/* Avatar using component */}
                    <Avatar
                        name={payerInfo.name}
                        avatar={payerInfo.avatar}
                        size={40}
                        style={styles.avatar}
                    />

                    {/* Content */}
                    <View style={styles.settleContent}>
                        <Text style={styles.settleTitle}>
                            {isReceivingMoney 
                                ? `${item.payer.name} trả bạn`
                                : `Bạn trả ${item.receiver.name}`
                            }
                        </Text>
                        
                        <Text style={[
                            styles.settleAmount,
                            { color: isReceivingMoney ? COLORS.GREEN_500 : COLORS.RED_600 }
                        ]}>
                            {isReceivingMoney ? '+' : '-'}
                            {Utils.formatAmountByCurrency(
                                Utils.roundByCurrency(item.amount, group.currencyType).toString(),
                                group.currencyType
                            )} {Utils.getCurrencySymbol(group.currencyType)}
                        </Text>

                        {/* Thông tin người tạo settle */}
                        {createdByInfo && (
                            <Text style={styles.settleCreator}>
                                Được tạo bởi {createdByInfo.isCurrentUser ? 'bạn' : createdByInfo.name}
                            </Text>
                        )}

                        <Text style={styles.settleTime}>{timeText}</Text>
                    </View>

                    {/* Status */}
                </Touchable>
            );
        };

        return (
            <View style={styles.historyContainer}>
                <FlatList
                    data={settleHistory}
                    renderItem={renderSettleItem}
                    keyExtractor={(item: SettleHistoryItem) => item.id}
                    scrollEnabled={false}
                    nestedScrollEnabled={false}
                    contentContainerStyle={styles.historyListContent}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
            </View>
        );
    };

    const onPressSettingGroup = () => {
        Navigator.navigateScreen(ScreenNames.settingGroup, {group: groupDetail});
    };

    const onPressAddExpense = () => {
        if (!groupDetail) return;

        Navigator.navigateScreen(ScreenNames.addExpense, {
            group: {
                _id: groupDetail._id,
                name: groupDetail.name,
                description: groupDetail.description,
                category: groupDetail.category,
                currencyType: groupDetail.currencyType,
                image: groupDetail.image,
                members: groupDetail.members.map(member => ({
                    userId: member.userId,
                    name: member.name,
                    email: member.email,
                    phoneNumber: member.phoneNumber,
                    balance: member.balance || 0,
                    isOwner: member.isOwner
                }))
            },
            onExpenseAdded: () => {
                // Load lại chi tiết group để cập nhật thông tin mới nhất
                refreshGroupData();
            }
        });
    };
    const onAddMember = () => {
        if (!groupDetail) return;
        const groupForStore = {
            ...groupDetail,
            updatedAt: new Date().toISOString()
        };
        appStore.groupStore.setCurrentGroup(groupForStore as any);
        appStore.groupStore.resetMember();
        Navigator.navigateScreen(ScreenNames.addMember);
    };

    const onShareInviteLink = () => {

        if (!groupDetail) return;
        console.log('groupDetail', groupDetail);
        // Check if groupDetail has inviteLink
        const inviteLink = (groupDetail as any).inviteLink || (groupDetail as any).shortInviteLink;
        
        if (!inviteLink) {
            ToastUtils.showErrorToast(t('groupDetail.noInviteLink') || 'Không có link mời');
            return;
        }

        const shareMessage = t('groupDetail.shareMessage', { 
            groupName: groupDetail.name,
            inviteLink: inviteLink 
        }) || `Tham gia nhóm "${groupDetail.name}" trên SplitBill: ${inviteLink}`;

        Utils.share(shareMessage);
    };

    const renderEmptyGroupActions = () => (
        <View style={styles.emptyActionsWrapper}>
            <Text style={styles.emptyActionsTitle}>
                {t('groupDetail.emptyGroupActionsTitle')}
            </Text>
            <Touchable style={styles.emptyActionButton} onPress={onAddMember}>
                <IconAdd style={{color: COLORS.BLUE_500}} width={24} height={24} color={COLORS.BLUE_500} />
                <Text style={styles.emptyActionText}>{t('groupDetail.addMember')}</Text>
            </Touchable>
            <Touchable style={styles.emptyActionButton} onPress={() => {
                onShareInviteLink();
            }}>
                <IconLink width={24} height={24} color={COLORS.GRAY_700} />
                <Text style={styles.emptyActionText}>{t('groupDetail.inviteViaLink')}</Text>
            </Touchable>
        </View>
    );

    return (
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={t('groupDetail.title')}
                rightComponent={
                    <Touchable 
                        style={styles.headerButton}
                        onPress={onPressSettingGroup}
                    >
                        <IcSetting width={24} height={24} color={COLORS.BLUE_500} />
                    </Touchable>
                }
            />
            
            <ScrollView
                style={styles.mainContainer}
                stickyHeaderIndices={[1]}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.BLUE_500]}
                        tintColor={COLORS.BLUE_500}
                    />
                }
            >
                {/* Header Section */}
                <View style={styles.headerSection}>
                    {renderTopBar()}
                </View>

                {/* Sticky Tab Bar */}
                <View style={styles.stickyTabContainer}>
                    <ScrollView 
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.tabBarWrapper}
                    >
                        {routes.map((route, routeIndex) => (
                            <Touchable 
                                key={route.key}
                                onPress={() => {
                                    if (routeIndex === 1) {
                                        Navigator.navigateScreen(ScreenNames.balances, {
                                            group: group
                                        });
                                    } else {
                                        setIndex(routeIndex);
                                    }
                                }}
                                style={[
                                    styles.tabButton,
                                    index === routeIndex && styles.activeTabButton,
                                    routeIndex === routes.length - 1 && styles.lastTabButton
                                ]}
                            >
                                <Text 
                                    style={[
                                        styles.tabText,
                                        index === routeIndex && styles.activeTabText
                                    ]}
                                >
                                    {route.title}
                                </Text>
                            </Touchable>
                        ))}
                    </ScrollView>
                </View>

                {/* Content Section */}
                <View style={styles.contentSection}>
                    {/* Hiển thị thông báo và action khi chưa đủ thành viên */}
                    {(groupDetail?.members?.length || 0) <= 1 && renderEmptyGroupActions()}

                    {/* Tab content */}
                    {index === 0 && renderExpensesList()}
                    {index === 1 && renderBalancesList()}
                    {index === 2 && renderPaymentHistory()}
                </View>
            </ScrollView>
            <Touchable 
                style={styles.floatingButton}
                onPress={onPressAddExpense}
            >
                <View style={styles.floatingButtonContent}>
                    <IcPlus width={24} height={24} color={COLORS.WHITE} />
                    <Text style={styles.floatingButtonText}>
                        {t('groupDetail.addExpense')}
                    </Text>
                </View>
            </Touchable>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    mainContainer: {
        flex: 1
    },
    scrollContainer: {
        paddingTop: 16,
        paddingBottom: 100
    },
    headerSection: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    stickyTabContainer: {
        backgroundColor: COLORS.WHITE,
        // borderBottomWidth: 1,
        // borderBottomColor: COLORS.GRAY_100,
        paddingVertical: 8,
        zIndex: 3,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4
    },
    tabBarWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8
    },
    tabButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        minWidth: 100
    },
    activeTabButton: {
        backgroundColor: COLORS.BLUE_500,
        borderColor: COLORS.BLUE_500
    },
    tabText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.BLACK,
        textAlign: 'center'
    },
    activeTabText: {
        color: COLORS.WHITE,
        fontFamily: Configs.FontFamily.semiBold
    },
    contentSection: {
        flex: 1
    },
    groupInfoContainer: {
        flex: 1,
        justifyContent: 'center'
    },
    groupHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    groupBasicInfo: {
        marginLeft: 16,
        flex: 1
    },
    groupName: {
        fontSize: Configs.FontSize.size22,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900
        // marginBottom: 6
    },
    memberInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        // marginTop: 6
    },
    memberAvatarsContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    memberAvatarOverlap: {
        // Base style for member avatars
    },
    memberAvatar: {
        width: 36,
        height: 36,
        borderRadius: 24,
        backgroundColor: COLORS.BLUE_50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.WHITE
    },
    moreAvatar: {
        marginLeft: -12,
        backgroundColor: COLORS.GRAY_100
    },
    moreAvatarText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_700
    },
    financialSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 16,
        gap: 16
    },
    summaryCard: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GRAY_100,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2
    },
    summaryIconContainer: {
        alignItems: 'center',
        marginBottom: 12
    },
    summaryContent: {
        alignItems: 'center'
    },
    summaryLabel: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_500,
        marginBottom: 6,
        textAlign: 'center'
    },
    summaryAmount: {
        fontSize: Configs.FontSize.size18,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900,
        textAlign: 'center'
    },
    headerButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center'
    },
    scene: {
        flex: 1
    },
    expensesListContainer: {
        paddingHorizontal: 0,
        flex: 1
    },
    expensesListContent: {
        paddingTop: 16,
        paddingBottom: 0,
        marginBottom: 100
    },
    monthHeader: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_700,
        paddingHorizontal: 16,
        paddingVertical: 8
        // backgroundColor: COLORS.GRAY_50
    },
    expenseCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    dateColumn: {
        alignItems: 'center',
        marginRight: 12
    },
    dateMonth: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_600
    },
    dateDay: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_700,
        marginTop: 2
    },
    expenseIconBox: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: COLORS.BLUE_200,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },
    expenseInfoColumn: {
        flex: 1,
        justifyContent: 'center',
        marginRight: 8
    },
    expenseTitle: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 2
    },
    expensePaidBy: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    amountColumn: {
        alignItems: 'flex-end',
        minWidth: 100
    },
    amountTypeText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.regular,
        marginBottom: 2
    },
    amountValue: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold
    },
    floatingButton: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 32: 16,
        right: 16,
        minWidth: 180,
        height: 52,
        borderRadius: 26,
        backgroundColor: COLORS.BLUE_500,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
        paddingHorizontal: 24
    },
    floatingButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    floatingButtonText: {
        color: COLORS.WHITE,
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        marginLeft: 12
    },
    balanceContainer: {
        backgroundColor: COLORS.WHITE,
        paddingHorizontal: 16,
        paddingVertical: 8
    },
    balanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    balanceAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.GRAY_100,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12
    },
    balanceAvatarText: {
        fontSize: Configs.FontSize.size20,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.BLUE_500
    },
    balanceInfo: {
        flex: 1,
        justifyContent: 'center'
    },
    balanceNameText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 4
    },
    balanceEmailText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    balanceAmountContainer: {
        alignItems: 'flex-end'
    },
    balanceTypeText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        marginBottom: 4
    },
    balanceAmountText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold
    },
    settleHistoryItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: COLORS.WHITE
    },
    settleContent: {
        flex: 1
    },
    settleTitle: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 4
    },
    settleAmount: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        marginBottom: 4
    },
    settleCreator: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_400,
        marginBottom: 4
    },
    settleTime: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    separator: {
        height: 1,
        backgroundColor: COLORS.GRAY_100,
        marginHorizontal: 16
    },
    historyContainer: {
        flex: 1
    },
    historyListContent: {
        paddingVertical: 16,
        paddingBottom: 0
    },
    emptyActionsWrapper: {
        marginTop: 24,
        paddingHorizontal: 16
    },
    emptyActionsTitle: {
        fontSize: Configs.FontSize.size14,
        color: COLORS.GRAY_700,
        fontFamily: Configs.FontFamily.medium,
        marginBottom: 16,
        textAlign: 'left'
    },
    emptyActionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginBottom: 12,
        borderRadius: 8,
        // borderWidth: 1,
        // borderColor: COLORS.GRAY_100
    },
    emptyActionText: {
        fontSize: Configs.FontSize.size14,
        color: COLORS.GRAY_900,
        fontFamily: Configs.FontFamily.medium,
        marginLeft: 12
    },
    balanceScrollView: {
        flex: 1
    },
    balanceScrollContent: {
        paddingVertical: 16,
        paddingBottom: 0
    },
    lastTabButton: {
        marginRight: 0
    },
    avatar: {
        marginRight: 12
    },
    emptyExpensesContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    emptyExpensesText: {
        fontSize: Configs.FontSize.size14,
        color: COLORS.GRAY_700,
        fontFamily: Configs.FontFamily.medium
    },
    addMemberAvatar: {
        width: 36,
        height: 36,
        borderRadius: 24,
        backgroundColor: COLORS.BLUE_50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.WHITE
    }
});

export default GroupDetailScreen;
