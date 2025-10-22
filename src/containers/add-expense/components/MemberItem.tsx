import React, {memo, useCallback, useState, useEffect, useRef} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';
import CheckBox from '@react-native-community/checkbox';

import {MyTextInput, Touchable} from '@/components';
import {COLORS} from '@/theme';
import {Configs} from '@/commons/Configs';
import Utils from '@/utils/Utils';

interface MemberInfo {
    userId: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
    balance: number;
    isOwner: boolean;
    percentage?: string;
    customAmount?: string;
    shares?: string;
}

interface MemberItemProps {
    member: MemberInfo;
    splitType: string;
    isSelected: boolean;
    memberAmount: number;
    customAmount: string;
    remainingAmount: number;
    currencyType: string;
    customAmounts: {[key: string]: string};
    selectedMembers: string[];
    onToggleMember: (member: MemberInfo) => void;
    onCustomAmountChange: (memberId: string, value: string) => void;
    onAdjustShares: (memberId: string, increment: boolean) => void;
    onQuickDistribute: (memberId: string) => void;
    onCustomAmountEndEditing: (value: string) => void;
}

const MemberItem = memo(({
    member,
    splitType,
    isSelected,
    memberAmount,
    customAmount,
    remainingAmount,
    currencyType,
    onToggleMember,
    onCustomAmountChange,
    onAdjustShares,
    onQuickDistribute,
    onCustomAmountEndEditing
}: MemberItemProps) => {
    const {t} = useTranslation();
    const memberId = member.email || member.phoneNumber || member.userId;
    const currencySymbol = Utils.getCurrencySymbol(currencyType);
    
    // Chỉ lưu số nguyên, không format
    const [localValue, setLocalValue] = useState(customAmount.replace(/[^0-9]/g, ''));

    const handleCustomAmountChange = useCallback((text: string) => {
        // Loại bỏ tất cả ký tự không phải số
        const numericValue = text.replace(/[^0-9]/g, '');
        setLocalValue(numericValue);
        onCustomAmountChange(memberId, numericValue);
    }, [onCustomAmountChange, memberId]);

    const handleToggleMember = useCallback(() => {
        onToggleMember(member);
    }, [member, onToggleMember]);

    const handleAdjustShares = useCallback((increment: boolean) => {
        onAdjustShares(memberId, increment);
    }, [memberId, onAdjustShares]);

    const handleQuickDistribute = useCallback(() => {
        onQuickDistribute(memberId);
    }, [memberId, onQuickDistribute]);

    // Format số tiền để hiển thị
    const formatDisplayAmount = (amount: number | string) => {
        console.log('amount', amount);
        return `${Utils.roundByCurrency(Number(amount), currencyType)} ${currencySymbol}`;
    };

    const getCustomAmountValue = useCallback(() => {
        if (!isSelected) return '0';
        // Format số tiền khi hiển thị
        return localValue ? Utils.formatAmountByCurrency(
            Utils.roundByCurrency(Number(localValue), currencyType).toString(),
            currencyType
        ) : '0';
    }, [isSelected, localValue, currencyType]);

    return (
        <View style={styles.memberItem}>
            <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
                {member.isOwner && (
                    <Text style={styles.ownerBadge}>{t('groups.owner')}</Text>
                )}
            </View>
            <View style={styles.memberActions}>
                {splitType === 'shares' && (
                    <View style={styles.sharesInputContainer}>
                        <View style={styles.sharesInputRow}>
                            <Touchable 
                                style={[
                                    styles.shareButton,
                                    (!isSelected || Number(member.shares || '1') <= 1) && styles.shareButtonDisabled
                                ]} 
                                onPress={() => handleAdjustShares(false)}
                                disabled={!isSelected}
                            >
                                <Text style={[
                                    styles.shareButtonText,
                                    (!isSelected || Number(member.shares || '1') <= 1) && styles.shareButtonTextDisabled
                                ]}>−</Text>
                            </Touchable>
                            <View style={styles.shareDisplay}>
                                <Text style={styles.shareText}>
                                    {isSelected ? `${member.shares || '1'}×` : '0×'}
                                </Text>
                            </View>
                            <Touchable 
                                style={[
                                    styles.shareButton,
                                    (!isSelected || Number(member.shares || '1') <= 1) && styles.shareButtonDisabled
                                ]}
                                onPress={() => handleAdjustShares(true)}
                                disabled={!isSelected}
                            >
                                <Text style={[
                                    styles.shareButtonText,
                                    (!isSelected || Number(member.shares || '1') <= 1) && styles.shareButtonTextDisabled
                                ]}>+</Text>
                            </Touchable>
                        </View>
                        <Text style={styles.amountText}>
                            {formatDisplayAmount(memberAmount)}
                        </Text>
                    </View>
                )}
                {splitType === 'equal' && (
                    <>
                        <Text style={styles.memberAmount}>
                            {formatDisplayAmount(memberAmount)}
                        </Text>
                        <CheckBox
                            disabled={false}
                            value={isSelected}
                            onValueChange={handleToggleMember}
                            tintColors={{ true: COLORS.BLUE_500, false: COLORS.GRAY_300 }}
                            style={styles.checkbox}
                            boxType="square"
                        />
                    </>
                )}
                {splitType === 'custom' && (
                    <View style={styles.customInputContainer}>
                        <View style={styles.customInput}>
                            <MyTextInput
                                containerInput={styles.customInputWrapper}
                                inputStyle={styles.customInputText}
                                value={getCustomAmountValue()}
                                onChangeText={handleCustomAmountChange}
                                keyboardType="NUMBER"
                                placeHolder="0"
                                disabled={!isSelected}
                            />
                            <Text style={styles.currencySymbol}>{currencySymbol}</Text>
                        </View>
                    </View>
                )}
            </View>
        </View>
    );
}, (prevProps, nextProps) => {
    // Optimize re-renders
    return (
        prevProps.isSelected === nextProps.isSelected &&
        prevProps.memberAmount === nextProps.memberAmount &&
        prevProps.customAmount === nextProps.customAmount &&
        prevProps.remainingAmount === nextProps.remainingAmount &&
        prevProps.splitType === nextProps.splitType &&
        prevProps.member.shares === nextProps.member.shares
    );
});

const styles = StyleSheet.create({
    memberItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100,
        marginRight:2
    },
    memberInfo: {
        flex: 1,
        marginRight: 12,
        flexDirection: 'column'
    },
    memberName: {
        fontSize: 15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginBottom: 4
    },
    ownerBadge: {
        fontSize: 12,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.BLUE_500,
        backgroundColor: COLORS.BLUE_50,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        alignSelf: 'flex-start'
    },
    memberActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    memberAmount: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginLeft: 8
    },
    checkbox: {
        width: 20,
        height: 20,
        marginRight:16
    },
    sharesInputContainer: {
        alignItems: 'flex-end'
    },
    sharesInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    shareButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.GRAY_50,
        justifyContent: 'center',
        alignItems: 'center'
    },
    shareButtonText: {
        fontSize: 20,
        color: COLORS.BLUE_500,
        fontFamily: Configs.FontFamily.medium,
        lineHeight: 24
    },
    shareDisplay: {
        minWidth: 40,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center'
    },
    shareText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900
    },
    shareButtonDisabled: {
        backgroundColor: COLORS.GRAY_100
    },
    shareButtonTextDisabled: {
        color: COLORS.GRAY_300
    },
    amountText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500,
        marginTop: 4
    },
    customInputContainer: {
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 4
    },
    customInput: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8
    },
    customInputWrapper: {
        width:120,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_200
    },
    customInputText: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        textAlign: 'right',
        width:'100%'
        // padding: 4
    },
    currencySymbol: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginLeft: 4
    },
    remainingAmount: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GREEN_500
    },
    remainingAmountNegative: {
        color: COLORS.RED_200
    },
    quickDistributeButton: {
        marginTop: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: COLORS.BLUE_50,
        borderRadius: 4,
        alignSelf: 'flex-end'
    },
    quickDistributeText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.BLUE_500
    }
});

export default MemberItem; 