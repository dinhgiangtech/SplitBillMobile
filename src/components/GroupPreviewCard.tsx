import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';

import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import { Avatar } from '@/components';
import Utils from '@/utils/Utils';
import IcPlane from '@/assets/icons/plane-solid.svg';
import IcHome from '@/assets/icons/home-solid.svg';
import IcCouple from '@/assets/icons/heart-solid.svg';
import IcParty from '@/assets/icons/beer-solid.svg';
import IcCompany from '@/assets/icons/work-solid.svg';
import IcOther from '@/assets/icons/pen-solid.svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORY_ICONS = {
    Trip: IcPlane,
    Home: IcHome,
    Couple: IcCouple,
    Party: IcParty,
    Company: IcCompany,
    Other: IcOther
};

const CATEGORY_COLORS = {
    Trip: {
        background: '#E3F2FD',
        icon: '#1E88E5'
    },
    Home: {
        background: '#E8F5E9',
        icon: '#43A047'
    },
    Couple: {
        background: '#FCE4EC',
        icon: '#E91E63'
    },
    Party: {
        background: '#FFF3E0',
        icon: '#FB8C00'
    },
    Company: {
        background: '#EDE7F6',
        icon: '#5E35B1'
    },
    Other: {
        background: '#F5F5F5',
        icon: '#546E7A'
    }
};

interface GroupMember {
  _id: string;
  name: string;
  avatar?: string;
  email?: string;
}

interface GroupPreviewData {
  _id: string;
  name: string;
  description?: string;
  avatar?: string;
  category?: string;
  memberCount: number;
  members: GroupMember[];
  totalExpenses?: number;
  currencyType: string;
  createdBy: {
    name: string;
    avatar?: string;
  };
}

interface GroupPreviewCardProps {
  groupData: GroupPreviewData;
  onJoin: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const GroupPreviewCard: React.FC<GroupPreviewCardProps> = ({
    groupData,
    onJoin,
    onCancel,
    isLoading = false
}) => {
    const { t } = useTranslation();
    // console.log("groupData", groupData);

    const getCategoryDisplay = (category?: string) => {
        const categoryKey = category as keyof typeof CATEGORY_ICONS;
        const IconComponent = CATEGORY_ICONS[categoryKey];
        const categoryColor = CATEGORY_COLORS[categoryKey] || CATEGORY_COLORS.Other;
        
        return {
            icon: IconComponent,
            colors: categoryColor,
            label: t(`createGroup.type.${category?.toLowerCase()}`) || category || t('createGroup.type.other')
        };
    };

    const formatCurrency = (amount?: number) => {
        if (!amount) return `0 ${Utils.getCurrencySymbol(groupData.currencyType)}`;
        return `${Utils.formatAmountByCurrency(
            Utils.roundByCurrency(amount, groupData.currencyType).toString(),
            groupData.currencyType
        )} ${Utils.getCurrencySymbol(groupData.currencyType)}`;
    };

    const categoryDisplay = getCategoryDisplay(groupData.category);

    return (
        <View style={styles.container}>
            <View style={styles.backdrop} />
            <View style={styles.card}>
                {/* Header Section */}
                <View style={styles.headerSection}>
                    <View style={styles.groupHeader}>
                        {groupData.avatar ? (
                            <Image source={{ uri: groupData.avatar }} style={styles.groupAvatar} />
                        ) : (
                            <View style={[
                                styles.defaultAvatar,
                                { backgroundColor: categoryDisplay.colors.background }
                            ]}>
                                {categoryDisplay.icon ? (
                                    <categoryDisplay.icon 
                                        width={28} 
                                        height={28} 
                                        fill={categoryDisplay.colors.icon}
                                    />
                                ) : (
                                    <Text style={[
                                        styles.categoryIconText,
                                        { color: categoryDisplay.colors.icon }
                                    ]}>
                                        {groupData.name?.split(' ').map(word => word.charAt(0)).join('').substring(0, 2).toUpperCase() || '??'}
                                    </Text>
                                )}
                            </View>
                        )}
            
                        <View style={styles.groupInfo}>
                            <Text style={styles.groupName} numberOfLines={2}>
                                {groupData.name}
                            </Text>
                            <View style={styles.categoryContainer}>
                                <Text style={styles.groupCategory}>
                                    {categoryDisplay.label}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {groupData.description && (
                        <Text style={styles.groupDescription} numberOfLines={3}>
                            {groupData.description}
                        </Text>
                    )}

                    <Text style={styles.createdBy}>
                        {t('groupPreview.createdBy', { name: groupData.createdBy.name })}
                    </Text>
                </View>

                {/* Statistics Section */}
                <View style={styles.statsSection}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {groupData.memberCount}
                        </Text>
                        <Text style={styles.statLabel}>{t('groupPreview.members')}</Text>
                    </View>
          
                    {groupData.totalExpenses !== undefined && (
                        <View style={styles.statCard}>
                            <Text style={styles.statNumber}>
                                {formatCurrency(groupData.totalExpenses)}
                            </Text>
                            <Text style={styles.statLabel}>{t('groupPreview.totalExpenses')}</Text>
                        </View>
                    )}
                </View>

                {/* Members Preview Section */}
                {groupData.members.length > 0 && (
                    <View style={styles.membersSection}>
                        <Text style={styles.sectionTitle}>{t('groupPreview.membersTitle')}</Text>
                        <View style={styles.membersContainer}>
                            {groupData.members.slice(0, 3).map((member, index) => (
                                <Avatar
                                    key={member._id}
                                    name={member.name}
                                    avatar={member.avatar}
                                    size={36}
                                    style={[
                                        styles.memberAvatarOverlap,
                                        index > 0 && styles.memberAvatarMargin
                                    ]}
                                />
                            ))}
                            {groupData.memberCount > 3 && (
                                <View style={[styles.memberAvatar, styles.moreMembers]}>
                                    <Text style={styles.moreMembersText}>
                                        +{groupData.memberCount - 3}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionsSection}>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={onCancel}
                        disabled={isLoading}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.joinButton, isLoading && styles.joinButtonDisabled]}
                        onPress={onJoin}
                        disabled={isLoading}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.joinButtonText}>
                            {isLoading ? t('groupPreview.joining') : t('groupPreview.joinGroup')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.BLACK,
        opacity: 0.6
    },
    card: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 16,
        width: '100%',
        maxWidth: 360,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 6
        },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 10,
        overflow: 'hidden'
    },
    headerSection: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    groupHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12
    },
    groupAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: 14,
        borderWidth: 2,
        borderColor: COLORS.WHITE,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    defaultAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
        borderWidth: 2,
        borderColor: COLORS.WHITE,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    categoryIconText: {
        fontSize: 20,
        fontFamily: Configs.FontFamily.bold
    },
    groupInfo: {
        flex: 1,
        justifyContent: 'center'
    },
    groupName: {
        fontSize: Configs.FontSize.size18,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900,
        marginBottom: 4,
        lineHeight: 24
    },
    categoryContainer: {
        alignSelf: 'flex-start'
    },
    groupCategory: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.BLUE_500,
        backgroundColor: COLORS.BLUE_50,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        overflow: 'hidden'
    },
    groupDescription: {
        fontSize: Configs.FontSize.size14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_600,
        lineHeight: 20,
        marginBottom: 10
    },
    createdBy: {
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_500
    },
    statsSection: {
        flexDirection: 'row',
        padding: 16,
        gap: 10,
        backgroundColor: COLORS.GRAY_50
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.WHITE,
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1
    },
    statNumber: {
        fontSize: Configs.FontSize.size18,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_900,
        marginBottom: 4
    },
    statLabel: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_500,
        textAlign: 'center'
    },
    membersSection: {
        padding: 20,
        paddingTop: 16
    },
    sectionTitle: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_800,
        marginBottom: 12
    },
    membersContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    memberAvatarOverlap: {
        borderWidth: 2,
        borderColor: COLORS.WHITE,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2
    },
    memberAvatarMargin: {
        marginLeft: -12
    },
    memberAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: COLORS.WHITE,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2
    },
    moreMembers: {
        backgroundColor: COLORS.GRAY_200,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: -12
    },
    moreMembersText: {
        fontSize: Configs.FontSize.size12,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_600
    },
    actionsSection: {
        flexDirection: 'row',
        padding: 20,
        paddingTop: 12,
        gap: 10
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.GRAY_200,
        alignItems: 'center',
        backgroundColor: COLORS.GRAY_50
    },
    cancelButtonText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_700
    },
    joinButton: {
        flex: 2,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 8,
        backgroundColor: COLORS.BLUE_500,
        alignItems: 'center',
        shadowColor: COLORS.BLUE_500,
        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6
    },
    joinButtonDisabled: {
        backgroundColor: COLORS.GRAY_300,
        shadowOpacity: 0
    },
    joinButtonText: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.WHITE
    }
});

export default GroupPreviewCard; 