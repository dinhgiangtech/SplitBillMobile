import { View, Text, StyleSheet, ScrollView, Alert, Share , ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Svg, { Line, Circle } from 'react-native-svg';
import { observer } from 'mobx-react';

import { HeaderBar, Avatar } from '@/components';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import Utils from '@/utils/Utils';
import IcDocs from '@/assets/icons/ic_docs.svg';
import { useAppStore } from '@/hooks';

interface ExpenseDetailProps {
    route: {
        params: {
            expense?: Expense;
            expenseId?: string;
            groupId?: string;
        };
    };
}

interface User {
    _id: string;
    email: string;
    phoneNumber?: string;
    name?: string;
}

interface Balance {
    _id: string;
    amount: number;
    status: 'pending' | 'paid';
    groupId: string;
    fromUserId: User;
    fromUserEmail: string;
    toUserId: User;
    toUserEmail: string;
    toUserPhone: string;
    expenseId: {
        _id: string;
        title: string;
        amount: number;
        date: string;
    };
    createdAt: string;
    updatedAt: string;
    settledAt?: string;
    settledBy?: string;
}

interface Split {
    _id: string;
    userId: string;
    email: string;
    phoneNumber?: string;
    amount: number;
    isPaid: boolean;
}

interface Expense {
    _id: string;
    splitType: string;
    groupId: string;
    title: string;
    amount: number;
    paidBy: User;
    date: string;
    category: string;
    splits: Split[];
    createdAt: string;
    updatedAt: string;
    balances: Balance[];
}

const ExpenseDetail = observer((props: ExpenseDetailProps) => {
    const { t } = useTranslation();
    const appStore = useAppStore();
    const [expense, setExpense] = useState<Expense | null>(null);
    const [loading, setLoading] = useState(true);
    const { expense: expenseFromProps, expenseId, groupId } = props.route.params;
    console.log('expenseFromProps', props.route.params);

    useEffect(() => {
        if (expenseFromProps) {
            setExpense(expenseFromProps);
            setLoading(false);
        } else if (expenseId) {
            loadExpenseDetail();
        }
    }, [expenseFromProps, expenseId]);

    const loadExpenseDetail = async () => {
        if (!expenseId) return;
        
        try {
            setLoading(true);
            const response = await appStore.apiServices.groupServices.getExpenseDetail(expenseId);
            if (response.data) {
                setExpense(response.data);
            }
        } catch (error) {
            Alert.alert(t('errors.default'), t('errors.networkError'));
        } finally {
            setLoading(false);
        }
    };

    // Tính toán ai nợ ai
    const calculateDebts = () => {
        if (!expense || !expense.splits || !expense.paidBy) {
            return { paidBy: null, debtsByPayer: {} };
        }
        
        const paidBy = expense.paidBy;
        const splits = expense.splits;
        
        // Nhóm debt theo người trả
        const debtsByPayer: { [key: string]: Array<{person: any, amount: number, isPaid: boolean}> } = {};
        
        splits.forEach(split => {
            if (split.userId !== paidBy._id && split.amount > 0) {
                if (!debtsByPayer[paidBy._id]) {
                    debtsByPayer[paidBy._id] = [];
                }
                debtsByPayer[paidBy._id].push({
                    person: split,
                    amount: split.amount,
                    isPaid: split.isPaid || false
                });
            }
        });
        
        return { paidBy, debtsByPayer };
    };

    const { paidBy, debtsByPayer } = calculateDebts();

    // Function to get split method from splitType field
    const getSplitMethod = () => {
        if (!expense || !expense.splits) {
            return { method: '', description: '' };
        }

        const splitType = expense.splitType?.toLowerCase() || 'equal';
        const equalAmount = expense.amount / expense.splits.length;
        
        switch (splitType) {
            case 'equal':
                return {
                    method: t('expenses.splitEqually'),
                    description: `${Utils.formatAmountByCurrency(equalAmount.toFixed(2), 'VND')} ${Utils.getCurrencySymbol('VND')} ${t('expenses.perPerson')}`
                };
            case 'percentage':
                return {
                    method: t('expenses.splitByPercentage'),
                    description: t('expenses.splitByPercentage')
                };
            case 'exact':
                return {
                    method: t('expenses.splitCustom'),
                    description: t('expenses.splitCustom')
                };
            case 'custom':
                return {
                    method: t('expenses.splitCustom'),
                    description: t('expenses.splitCustom')
                };
            default:
                return {
                    method: t('expenses.splitEqually'),
                    description: `${Utils.formatAmountByCurrency(equalAmount.toFixed(2), 'VND')} ${Utils.getCurrencySymbol('VND')} ${t('expenses.perPerson')}`
                };
        }
    };

    const splitMethodInfo = getSplitMethod();

    // Function to generate SVG for tree structure
    const generateTreeSVG = () => {
        if (!expense || !paidBy) return '';

        const debts = Object.values(debtsByPayer).flat();
        const svgWidth = 800;
        const svgHeight = 150 + debts.length * 60;
        
        let svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="${svgWidth}" height="${svgHeight}" fill="white"/>
  
  <!-- Title -->
  <text x="40" y="30" font-family="Arial" font-size="18" font-weight="bold" fill="#333">${expense.title} - Debt Tree</text>
  
  <!-- Payer Section -->
  <circle cx="60" cy="80" r="24" fill="#E3F2FD"/>
  <text x="60" y="87" font-family="Arial" font-size="14" text-anchor="middle" fill="#1976D2">${paidBy.name?.charAt(0).toUpperCase() || paidBy.email.charAt(0).toUpperCase()}</text>
  <text x="100" y="75" font-family="Arial" font-size="16" font-weight="bold" fill="#333">${paidBy.name || paidBy.email}</text>
  <text x="100" y="92" font-family="Arial" font-size="12" fill="#666">Đã trả tổng cộng</text>
  <text x="100" y="107" font-family="Arial" font-size="14" font-weight="bold" fill="#1976D2">${Utils.formatAmountByCurrency(expense.amount.toString(), 'VND')} ${Utils.getCurrencySymbol('VND')}</text>
  
  <!-- Main Vertical Line -->
  <line x1="60" y1="104" x2="60" y2="${120 + debts.length * 60}" stroke="#999" stroke-width="2"/>
`;

        debts.forEach((debt, index) => {
            const y = 150 + index * 60;
            const isLast = index === debts.length - 1;
            
            svgContent += `
  <!-- Branch ${index + 1} -->
  <line x1="60" y1="${y}" x2="85" y2="${y}" stroke="#999" stroke-width="2"/>
  <circle cx="85" cy="${y}" r="3" fill="#999"/>
  ${!isLast ? `<line x1="60" y1="${y}" x2="60" y2="${y + 25}" stroke="#999" stroke-width="2"/>` : ''}
  
  <!-- Debtor ${index + 1} -->
  <circle cx="120" cy="${y}" r="18" fill="#FFF3E0"/>
  <text x="120" y="${y + 5}" font-family="Arial" font-size="12" text-anchor="middle" fill="#F57C00">${debt.person.email.charAt(0).toUpperCase()}</text>
  <text x="150" y="${y - 12}" font-family="Arial" font-size="16" font-weight="bold" fill="#333">${debt.person.email}</text>
  <text x="150" y="${y + 3}" font-family="Arial" font-size="12" fill="#666">nợ ${paidBy.name || paidBy.email}</text>
  <text x="150" y="${y + 18}" font-family="Arial" font-size="14" font-weight="bold" fill="#d32f2f">${Utils.formatAmountByCurrency(debt.amount.toString(), 'VND')} ${Utils.getCurrencySymbol('VND')}</text>
`;
        });

        svgContent += `
  <!-- Summary -->
  <text x="40" y="${svgHeight - 40}" font-family="Arial" font-size="12" fill="#666">Generated on ${new Date().toLocaleDateString('vi-VN')}</text>
  <text x="40" y="${svgHeight - 25}" font-family="Arial" font-size="12" fill="#666">Total: ${Utils.formatAmountByCurrency(expense.amount.toString(), 'VND')} ${Utils.getCurrencySymbol('VND')} split between ${expense.splits.length} people</text>
</svg>`;
        
        return svgContent;
    };

    // Function to export SVG
    const exportTreeSVG = () => {
        if (!expense) return;

        try {
            const svgString = generateTreeSVG();
            if (!svgString) return;
            
            Alert.alert(
                'Export SVG',
                'Tree structure đã được tạo thành SVG!',
                [
                    {
                        text: 'Share SVG',
                        onPress: () => {
                            Share.share({
                                message: svgString,
                                title: `${expense.title} - Debt Tree`,
                                url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`
                            });
                        }
                    },
                    {
                        text: 'Copy to Clipboard',
                        onPress: () => {
                            Alert.alert('Success', 'SVG content ready for export. Check share options above.');
                        }
                    },
                    { text: 'Cancel', style: 'cancel' }
                ]
            );
        } catch (error) {
            Alert.alert('Error', 'Failed to generate SVG');
        }
    };

    const renderDebtHierarchy = () => {
        if (!expense || !paidBy) return null;

        return (
            <View style={styles.debtSection}>
                {/* Người trả chính */}
                <View style={styles.payerMainContainer}>
                    <View style={styles.payerContainer}>
                        <View style={styles.avatarWrapper}>
                            <Avatar
                                name={paidBy.name || paidBy.email}
                                size={48}
                            />
                        </View>
                        <View style={styles.payerInfo}>
                            <Text style={styles.payerName}>{paidBy.name || paidBy.email}</Text>
                            <Text style={styles.payerLabel}>{t('expenses.paidTotal')}</Text>
                            <Text style={styles.totalAmount}>
                                {Utils.formatAmountByCurrency(expense.amount.toString(), 'VND')} {Utils.getCurrencySymbol('VND')}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Simple Tree Structure gắn ngay dưới avatar */}
                {Object.entries(debtsByPayer).map(([payerId, debts]) => (
                    <View key={payerId} style={styles.simpleTreeContainer}>
                        {/* Main vertical line từ avatar */}
                        <View style={styles.simpleVerticalLine} />
                        
                        {debts.map((debt, index) => (
                            <View key={`${debt.person.userId}-${index}`} style={styles.simpleTreeRow}>
                                {/* Horizontal branch */}
                                <View style={styles.simpleHorizontalLine} />
                                
                                {/* Simple text description */}
                                <View style={styles.debtInfo}>
                                    <Text style={styles.simpleDebtText}>
                                        {debt.person.email} {t('expenses.owes')} {Utils.formatAmountByCurrency(debt.amount.toString(), 'VND')} {Utils.getCurrencySymbol('VND')}
                                    </Text>
                                    {debt.isPaid && (
                                        <Text style={styles.paidStatus}>{t('expenses.paid')}</Text>
                                    )}
                                </View>
                            </View>
                        ))}
                    </View>
                ))}

                {/* Nếu không có debt nào */}
                {Object.keys(debtsByPayer).length === 0 && (
                    <View style={styles.noDebtContainer}>
                        <Text style={styles.noDebtText}>{t('expenses.noDebt')}</Text>
                    </View>
                )}
            </View>
        );
    };

    const renderSplitMethod = () => {
        if (!expense) return null;

        return (
            <View style={styles.splitMethodSection}>
                <Text style={styles.splitMethodValue}>{splitMethodInfo.method}</Text>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <HeaderBar 
                    hasBack 
                    title={t('expenses.expenseDetails')}
                />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.BLUE_500} />
                </View>
            </View>
        );
    }

    if (!expense) {
        return (
            <View style={styles.container}>
                <HeaderBar 
                    hasBack 
                    title={t('expenses.expenseDetails')}
                />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{t('errors.notFound')}</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <HeaderBar 
                hasBack 
                title={expense.title}
            />
            <ScrollView style={styles.content}>
                {/* Header với thông tin cơ bản */}
                <View style={styles.header}>
                    <View style={styles.headerTop}>
                        <View style={styles.expenseIcon}>
                            <IcDocs width={32} height={32} color={COLORS.WHITE} />
                        </View>
                        <View style={styles.headerInfo}>
                            <Text style={styles.title}>{expense.title}</Text>
                            <Text style={styles.category}>{expense.category}</Text>
                            <Text style={styles.date}>
                                {new Date(expense.date).toLocaleDateString('vi-VN', {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </Text>
                        </View>
                    </View>
                </View>
                {renderSplitMethod()}
                {renderDebtHierarchy()}
            </ScrollView>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    content: {
        flex: 1
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16
    },
    errorText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_500,
        textAlign: 'center'
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    title: {
        fontSize: Configs.FontSize.size24,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900,
        marginBottom: 8
    },
    category: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.BLUE_500,
        marginBottom: 4
    },
    date: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    debtSection: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    payerMainContainer: {
        alignItems: 'center',
        position: 'relative'
    },
    payerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginVertical: 8,
        width: '100%'
    },
    avatarWrapper: {
        position: 'relative'
    },
    payerInfo: {
        flex: 1,
        marginLeft: 12
    },
    payerName: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900,
        marginBottom: 2
    },
    payerLabel: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    totalAmount: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.BLUE_600
    },
    simpleTreeContainer: {
        position: 'relative',
        marginTop: -10,
        marginLeft: 16
    },
    simpleVerticalLine: {
        width: 2,
        height: '100%',
        backgroundColor: COLORS.GRAY_400,
        position: 'absolute',
        left: 24,
        top: 0
    },
    simpleTreeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 40,
        paddingVertical: 8,
        position: 'relative',
        paddingLeft: 40
    },
    simpleHorizontalLine: {
        height: 2,
        width: 20,
        backgroundColor: COLORS.GRAY_400,
        position: 'absolute',
        left: 24,
        top: 20
    },
    simpleDebtText: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_900,
        marginLeft: 10
    },
    noDebtContainer: {
        alignItems: 'center',
        paddingVertical: 20
    },
    noDebtText: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_500
    },
    splitMethodSection: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100,
        alignItems: 'center'
    },
    splitMethodValue: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    expenseIcon: {
        backgroundColor: COLORS.BLUE_500,
        borderRadius: 8,
        padding: 8,
        marginRight: 16
    },
    headerInfo: {
        flex: 1
    },
    debtInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    paidStatus: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GREEN_500,
        marginLeft: 8
    }
});

export default ExpenseDetail;