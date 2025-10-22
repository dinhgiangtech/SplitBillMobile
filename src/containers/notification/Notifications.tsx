/* eslint-disable no-console */
import {observer} from 'mobx-react';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
    StyleSheet, 
    View, 
    Text, 
    SectionList, 
    RefreshControl,
    Alert,
    ActivityIndicator,
    TouchableOpacity
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {COLORS, Styles} from '@/theme';
import { useAppStore } from '@/hooks';
import { Notification } from '@/api/notification-service';
import { HeaderBar } from '@/components/header';
import { Configs } from '@/commons/Configs';

// Import notification icons
import IcMoneybag from '@/assets/icons/ic_receipt.svg';
import IcUserPlus from '@/assets/icons/ic_groups_notification.svg';
import IcWallet from '@/assets/icons/ic_wallet.svg';
import IcDocs from '@/assets/icons/ic_docs.svg';
import IcNotification from '@/assets/icons/ic_notification.svg';
import IcDebt from '@/assets/icons/ic_payment.svg';
import ScreenNames, { TabNamesArray } from '@/commons/ScreenNames';
import Navigator from '@/routers/Navigator';

// Interface for the API response structure
interface ApiResponse<T> {
    data: T;
    errorCode: number;
    errors?: string[];
    message: string;
}

interface NotificationApiData {
    notifications: Notification[];
    total: number;
    unreadCount: number;
    hasMore: boolean;
}

interface NotificationSection {
    title: string;
    data: Notification[];
}

const NotificationScreen = observer(() => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const appStore = useAppStore();

    // Load notifications
    const loadNotifications = useCallback(async (page = 1, refresh = false) => {
        try {
            if (refresh) {
                setRefreshing(true);
            } else if (page === 1) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            const response = await appStore.apiServices.notificationService.getNotifications(
                page,
                20
            );

            // Handle the response structure: response.data contains the actual data
            const notificationData = response.data;

            if (page === 1) {
                setNotifications(notificationData.notifications);
            } else {
                setNotifications(prev => [...prev, ...notificationData.notifications]);
            }

            setUnreadCount(notificationData.unreadCount);
            setHasMore(notificationData.hasMore);
            setCurrentPage(page);

        } catch (error) {
            // Alert.alert('Lỗi', 'Không thể tải thông báo. Vui lòng thử lại.');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [appStore.apiServices.notificationService]);

    // Load more notifications
    const loadMore = useCallback(() => {
        if (hasMore && !loadingMore) {
            loadNotifications(currentPage + 1);
        }
    }, [hasMore, loadingMore, currentPage, loadNotifications]);

    // Initial load
    useEffect(() => {
        loadNotifications(1);
    }, [loadNotifications]);

    // Group notifications by date
    const groupedNotifications = useMemo(() => {
        const grouped: { [key: string]: Notification[] } = {};
        
        notifications.forEach(notification => {
            const date = new Date(notification.createdAt);
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            
            let dateKey: string;
            
            if (date.toDateString() === today.toDateString()) {
                dateKey = 'Hôm nay';
            } else if (date.toDateString() === yesterday.toDateString()) {
                dateKey = 'Hôm qua';
            } else {
                const diffTime = today.getTime() - date.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays <= 7) {
                    dateKey = `${diffDays} ngày trước`;
                } else {
                    dateKey = date.toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    });
                }
            }
            
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(notification);
        });
        
        // Convert to sections array
        return Object.keys(grouped).map(dateKey => ({
            title: dateKey,
            data: grouped[dateKey]
        }));
    }, [notifications]);

    // Format time ago
    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get notification icon component based on type with modern design patterns
    const getNotificationIcon = (type: string, isRead: boolean) => {
        const iconProps = {
            width: 32,
            height: 32,
            color: COLORS.WHITE
        };

        switch (type) {
            case 'EXPENSE_CREATED': 
                return <IcMoneybag {...iconProps} fill={ iconProps.color} />;
            case 'MEMBER_ADDED': 
                return <IcUserPlus {...iconProps} fill={ iconProps.color} />;
            case 'DEBT_PAID': 
                return <IcWallet {...iconProps} fill={ iconProps.color} />;
            case 'DEBT_REMINDER': 
                return <IcDebt {...iconProps} fill={ iconProps.color} />;
            default: 
                return <IcNotification {...iconProps} />;
        }
    };

    // Render section header
    const renderSectionHeader = ({ section }: { section: NotificationSection }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
    );

    // Get message based on notification type and data
    const getMessageContent = (item: Notification) => {
        switch (item.type) {
            case 'EXPENSE_CREATED':
                return (
                    <View style={styles.messageContainer}>
                        <Text style={styles.message}>
                            <Text style={styles.highlightText}>{item.data?.actorName}</Text>
                            {` ${t('notification.expense_created')} `}
                            <Text style={styles.highlightText}>&ldquo;{item.data?.expenseTitle}&rdquo;</Text>
                            {` ${t('notification.with_amount')} `}
                            <Text style={styles.amountText}>
                                {item.data?.amount?.toLocaleString()} {item.data?.currency}
                            </Text>
                            {` ${t('notification.in_group')} `}
                            <Text style={styles.highlightText}>{item.data?.groupName}</Text>
                        </Text>
                    </View>
                );
            case 'MEMBER_ADDED':
                return (
                    <View style={styles.messageContainer}>
                        <Text style={styles.message}>
                            <Text style={styles.highlightText}>{item.data?.actorName}</Text>
                            {` ${t('notification.member_added')} `}
                            <Text style={styles.highlightText}>&ldquo;{item.data?.groupName}&rdquo;</Text>
                        </Text>
                    </View>
                );
            case 'MEMBER_ADDED_BY_LINK':
                return (
                    <View style={styles.messageContainer}>
                        <Text style={styles.message}>
                            <Text style={styles.highlightText}>{item.data?.actorName}</Text>
                            {` ${t('notification.member_added_by_link')} ${item.data?.groupName} ${t('notification.via_link')} `}
                        </Text>
                    </View>
                );
            case 'DEBT_PAID':
                return (
                    <View style={styles.messageContainer}>
                        <Text style={styles.message}>
                            <Text style={styles.highlightText}>{item.data?.actorName}</Text>
                            {` ${t('notification.debt_paid')} `}
                            <Text style={styles.amountText}>
                                {item.data?.amount?.toLocaleString()} {item.data?.currency}
                            </Text>
                            {` ${t('notification.to_you_in_group')} `}
                            <Text style={styles.highlightText}>{item.data?.groupName}</Text>
                        </Text>
                    </View>
                );
            case 'DEBT_REQUEST':
                return (
                    <View style={styles.messageContainer}>
                        <Text style={styles.message}>
                            <Text style={styles.highlightText}>{item.data?.actorName}</Text>
                            {` ${t('notification.debt_request')} `}
                            <Text style={styles.amountText}>
                                {item.data?.amount?.toLocaleString()} {item.data?.currency}
                            </Text>
                            {` ${t('notification.in_group')} `}
                            <Text style={styles.highlightText}>{item.data?.groupName}</Text>
                        </Text>
                    </View>
                );
            case 'DEBT_REMINDER':
                return (
                    <View style={styles.messageContainer}>
                        <Text style={styles.message}>
                            {`${t('notification.debt_reminder')} `}
                            <Text style={styles.amountText}>
                                {item.data?.amount?.toLocaleString()} {item.data?.currency}
                            </Text>
                            {` ${t('notification.to')} `}
                            <Text style={styles.highlightText}>{item.data?.actorName}</Text>
                            {` ${t('notification.in_group')} `}
                            <Text style={styles.highlightText}>{item.data?.groupName}</Text>
                        </Text>
                    </View>
                );
            default:
                return (
                    <Text style={styles.message}>
                        {item.message}
                    </Text>
                );
        }
    };

    // Handle notification press
    const handleNotificationPress = (item: Notification) => {
        switch (item.type) {
            case 'EXPENSE_CREATED':
                if (item.data?.expenseId && item.data?.groupId) {
                    Navigator.navigateScreen(ScreenNames.expenseDetail, {
                        expenseId: item.data.expenseId,
                        groupId: item.data.groupId
                    });
                }
                break;
            case 'MEMBER_ADDED_BY_LINK':
            case 'MEMBER_ADDED':
            case 'DEBT_PAID':
            case 'DEBT_REQUEST':
            case 'DEBT_REMINDER':
                if (item.data?.groupId) {
                    Navigator.navigateScreen(ScreenNames.groupDetail, {
                        group: {
                            _id: item.data.groupId,
                            name: item.data.groupName || ''
                        }
                    });
                }
                break;
        }
    };

    // Render notification item
    const renderNotificationItem = ({ item }: { item: Notification }) => (
        <TouchableOpacity 
            style={styles.notificationItem}
            onPress={() => handleNotificationPress(item)}
            activeOpacity={0.7}
        >
            <View style={styles.iconContainer}>
                <View style={styles.iconWrapper}>
                    {getNotificationIcon(item.type, item.isRead)}
                </View>
            </View>
            
            <View style={styles.contentContainer}>
                <Text style={styles.title}>
                    {t(`notification.types.${item.type.toLowerCase()}`)}
                </Text>
                
                {getMessageContent(item)}
                
                <View style={styles.timeContainer}>
                    <Text style={styles.time}>
                        {formatTimeAgo(item.createdAt)}
                    </Text>
                    <Text style={styles.date}>
                        {new Date(item.createdAt).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                        })}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    // Render empty state
    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
                <IcNotification width={64} height={64} color={COLORS.GRAY_300} />
            </View>
            <Text style={styles.emptyTitle}>{t('notification.empty_title')}</Text>
            <Text style={styles.emptyMessage}>
                {t('notification.empty_message')}
            </Text>
        </View>
    );

    // Render loading footer
    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.loadingFooter}>
                <ActivityIndicator size="small" color={COLORS.BLUE_500} />
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <HeaderBar
                title={t('notification.title')}
                hasBorder
            />

            {/* Notifications List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.BLUE_500} />
                    <Text style={styles.loadingText}>{t('notification.loading')}</Text>
                </View>
            ) : (
                <SectionList
                    sections={groupedNotifications}
                    keyExtractor={(item: Notification) => item._id}
                    renderItem={renderNotificationItem}
                    renderSectionHeader={renderSectionHeader}
                    ListEmptyComponent={renderEmptyState}
                    ListFooterComponent={renderFooter}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => loadNotifications(1, true)}
                            colors={[COLORS.BLUE_500]}
                        />
                    }
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.3}
                    showsVerticalScrollIndicator={false}
                    stickySectionHeadersEnabled={false}
                />
            )}
        </View>
    );
});

export default NotificationScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE_100
    },
    sectionHeader: {
        backgroundColor: COLORS.WHITE_100,
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 12
    },
    sectionTitle: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_800,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    notificationItem: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: COLORS.WHITE,
        marginHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    iconContainer: {
        width: 56,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 2
    },
    iconWrapper: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        backgroundColor: COLORS.BLUE_200
    },
    contentContainer: {
        flex: 1,
        marginLeft: 16
    },
    title: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900,
        marginBottom: 6,
        lineHeight: 22
    },
    message: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        lineHeight: 20,
        marginBottom: 8
    },
    timeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    time: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_400,
        textTransform: 'uppercase',
        letterSpacing: 0.3
    },
    date: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_400
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    loadingText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        marginTop: 12
    },
    loadingFooter: {
        paddingVertical: 20,
        alignItems: 'center'
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingVertical: 60
    },
    emptyIconContainer: {
        marginBottom: 24
    },
    emptyTitle: {
        fontSize: Configs.FontSize.size18,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900,
        marginBottom: 12,
        textAlign: 'center'
    },
    emptyMessage: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        textAlign: 'center',
        lineHeight: 22,
        maxWidth: 280
    },
    messageContainer: {
        marginBottom: 8
    },
    highlightText: {
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900
    },
    amountText: {
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_700
    }
});
