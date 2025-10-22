import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { observer } from 'mobx-react';
import { EventRegister } from 'react-native-event-listeners';

import { HeaderBar, Touchable, Avatar, AvatarGroup } from '@/components';
import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
// import { Touchable } from '@/components/elements/touchable';
import IconEdit from '@/assets/icons/edit.svg';
import IconAdd from '@/assets/icons/ic_user_plus.svg';
import IconLink from '@/assets/icons/ic_link.svg';
import IconDocument from '@/assets/icons/ic_document.svg';
import Navigator from '@/routers/Navigator';
import ScreenNames from '@/commons/ScreenNames';
import { useAppStore } from '@/hooks';
import ToastUtils from '@/utils/ToastUtils';
import Utils from '@/utils/Utils';
import { InviteLinkUtils } from '@/utils/InviteLinksUtils';
// import IconLogout from '@/assets/icons/logout.svg';
import IconTrash from '@/assets/icons/ic_trash.svg';

interface GroupDetailProps {
    route: {
        params: {
            group: any
        }
    }
}

interface GroupMemberResponse {
    userId?: string;
    email: string | null;
    phoneNumber: string | null;
    addedAt: string;
    balance: number;
    isOwner: boolean;
    status?: string;
    role?: string;
}

interface GroupMemberListResponse {
    total: number;
    items: GroupMemberResponse[];
}

interface MemberInfo {
    id?: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
    balance: number;
    isOwner: boolean;
    status?: string;
    addedAt: string;
}

const SettingGroup = observer((props: GroupDetailProps) => {
    const { t } = useTranslation();
    const appStore = useAppStore();
    const { group } = props.route.params;
    const [groupMembers, setGroupMembers] = useState<MemberInfo[]>([]);
    const [inviteLink, setInviteLink] = useState<string>('');
    const [groupCode, setGroupCode] = useState<string>('');
    const [loadingInviteLink, setLoadingInviteLink] = useState(false);

    useEffect(() => {
        // Add event listener for member added
        const listener = EventRegister.addEventListener('MEMBER_ADDED', () => {
            fetchGroupMembers();
        });

        // Initial fetch
        fetchGroupMembers();

        // Cleanup listener
        return () => {
            EventRegister.removeEventListener(listener as string);
        };
    }, []);

    const fetchInviteLink = async () => {
        try {
            setLoadingInviteLink(true);
            
            // Fetch group detail to get group code
            const response = await appStore.apiServices.groupServices.getGroupById(group._id);
            
            if (response.errorCode === 0 && response.data) {
                const groupData = response.data;
                const code = (groupData as any).groupCode || (groupData as any).code;
                
                if (code) {
                    setGroupCode(code);
                    // Generate invite link from group code
                    const link = InviteLinkUtils.generateShortInviteLink(code);
                    setInviteLink(link);
                } else {
                    // console.log('No group code found');
                }
            }
        } catch (error) {
            // console.log('Error fetching invite link:', error);
        } finally {
            setLoadingInviteLink(false);
        }
    };

    const fetchGroupMembers = async () => {
        try {
            const response = await appStore.apiServices.groupServices.getGroupMembers(group._id);
            if (response.errorCode === 0 && response.data) {
                const mappedMembers: MemberInfo[] = response.data.items.map(member => ({
                    id: member.userId,
                    name: member.name,
                    email: member.email,
                    phoneNumber: member.phoneNumber,
                    balance: member.balance,
                    isOwner: member.isOwner,
                    status: member.status,
                    addedAt: member.addedAt
                }));
                setGroupMembers(mappedMembers);
            }
        } catch (error) {
            console.log('Error fetching group members:', error);
        }
    };

    const renderMemberItem = (member: MemberInfo) => {
        console.log('member', member);
        const isPositive = member.balance > 0;
        const formattedBalance = Math.abs(member.balance).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        return (
            <View key={member.id || member.email || member.phoneNumber} style={styles.memberItem}>
                <Avatar
                    name={member.name}
                    size={40}
                />
                <View style={styles.memberInfo}>
                    <View style={styles.memberNameContainer}>
                        <Text style={styles.memberName}>{member.name}</Text>
                        {member.isOwner && (
                            <Text style={styles.ownerBadge}>{t('groups.owner')}</Text>
                        )}
                    </View>
                    <Text style={styles.memberEmail}>{member.email || member.phoneNumber}</Text>
                </View>
            </View>
        );
    };

    const onPressAddMember = () => {
        appStore.groupStore.setCurrentGroup(group);
        appStore.groupStore.resetMember();
        Navigator.navigateScreen(ScreenNames.addMember);
    };

    const onPressInviteLink = async () => {
        try {
            // Fetch invite link if not available
            if (!inviteLink || !groupCode) {
                setLoadingInviteLink(true);
                await fetchInviteLink();
                setLoadingInviteLink(false);
            }

            // Wait a bit for state to update
            setTimeout(() => {
                const link = inviteLink;
                const code = groupCode;

                if (!link) {
                    ToastUtils.showErrorToast(t('groupDetail.noInviteLink') || 'Không thể tạo link mời');
                    return;
                }

                const shareMessage = t('groupDetail.shareMessage', { 
                    groupName: group.name,
                    inviteLink: link 
                }) || `🎉 Tham gia cùng mình quản lý chi tiêu nhóm "${group.name}"!\n\n💰 Chia tiền dễ dàng, minh bạch\n📊 Theo dõi chi tiêu rõ ràng\n🤝 Không còn tranh cãi về tiền bạc\n\n${code ? `Mã nhóm: ${code}\n` : ''}Link: ${link}`;

                Utils.share(shareMessage);
            }, 100);
        } catch (error) {
            console.error('Error sharing invite link:', error);
            ToastUtils.showErrorToast(t('common.error') || 'Có lỗi xảy ra');
        }
    };

    return (
        <View style={styles.container}>
            <HeaderBar
                title={t('groups.settings')}
                hasBack
            />
            <ScrollView style={styles.scrollView}>
                {/* Group Info Section */}
                <View style={styles.groupInfoSection}>
                    <View style={styles.groupHeader}>
                        <AvatarGroup
                            name={group.name}
                            category={group.category}
                            image={group.image}
                            size={48}
                        />
                        <View style={styles.groupNameContainer}>
                            <Text style={styles.groupName}>{group.name}</Text>
                            <TouchableOpacity style={styles.editButton}>
                                <IconEdit />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Members Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('groups.members')}</Text>
                    <Touchable onPress={onPressAddMember} style={styles.actionButton}>
                        <IconAdd />
                        <Text style={styles.actionButtonText}>{t('groupDetail.addMember')}</Text>
                    </Touchable>
                    <Touchable style={styles.actionButton} onPress={onPressInviteLink}>
                        <IconLink />
                        <Text style={styles.actionButtonText}>{t('groupDetail.inviteViaLink')}</Text>
                    </Touchable>

                    {/* Members List */}
                    <View style={styles.membersList}>
                        {groupMembers.map(renderMemberItem)}
                    </View>
                </View>

                {/* Advanced Settings Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('settings.title')}</Text>
                    {/* <View style={styles.settingItem}>
                        <View style={styles.settingInfo}>
                            <View style={styles.settingTitleContainer}>
                                <Text style={styles.settingTitle}>{t('settings.simplifyDebts')}</Text>
                            </View>
                            <Text style={styles.settingDescription}>
                                {t('settings.simplifyDebtsDescription')}
                                <Text style={styles.learnMore}> {t('common.learnMore')}</Text>
                            </Text>
                        </View>
                        <Switch
                            value={isSimplifyDebts}
                            onValueChange={setIsSimplifyDebts}
                            trackColor={{ false: COLORS.GRAY_200, true: COLORS.BLUE_300 }}
                            thumbColor={isSimplifyDebts ? COLORS.BLUE_500 : COLORS.WHITE}
                        />
                    </View>

                    <View style={styles.settingItem}>
                        <View style={styles.settingInfo}>
                            <View style={styles.settingTitleContainer}>
                                <Text style={styles.settingTitle}>{t('settings.defaultSplit')}</Text>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={styles.settingDescription}>
                                {t('settings.defaultSplitDescription')}
                            </Text>
                        </View>
                    </View> */}
                </View>

                {/* Leave and Delete Group Buttons */}
                <View style={styles.dangerSection}>
                    <Touchable style={styles.dangerButton} onPress={() => {}}>
                        <IconTrash width={24} height={24} color={COLORS.RED_600} />
                        <Text style={styles.dangerButtonText}>{t('groups.delete')}</Text>
                    </Touchable>
                </View>

                {/* Bottom Divider */}
                <View style={styles.bottomDivider} />
            </ScrollView>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    scrollView: {
        flex: 1
    },
    groupInfoSection: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    groupHeader: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    groupNameContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 12
    },
    groupName: {
        fontSize: 20,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_900
    },
    editButton: {
        marginLeft: 8,
        padding: 4
    },
    section: {
        paddingHorizontal: 16,
        paddingTop: 16
    },
    sectionTitle: {
        fontSize: 15,
        fontFamily: Configs.FontFamily.semiBold,
        color: COLORS.GRAY_700,
        marginBottom: 16
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        marginBottom: 8
    },
    actionButtonText: {
        fontSize: 14,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginLeft: 12
    },
    membersList: {
        marginTop: 16
    },
    memberItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GRAY_100
    },
    memberInfo: {
        flex: 1,
        marginLeft: 12
    },
    memberNameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2
    },
    memberName: {
        fontSize: 15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.GRAY_900,
        marginRight: 8
    },
    ownerBadge: {
        fontSize: 12,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.BLUE_500,
        marginLeft: 8
    },
    memberEmail: {
        fontSize: 14,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_500
    },
    dangerSection: {
        paddingHorizontal: 16,
        paddingTop: 16
    },
    dangerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12
    },
    dangerButtonText: {
        fontSize: 15,
        fontFamily: Configs.FontFamily.medium,
        color: COLORS.RED_600,
        marginLeft: 12
    },
    bottomDivider: {
        height: 1,
        backgroundColor: COLORS.GRAY_100,
        marginTop: 16,
        marginHorizontal: 16
    }
});

export default SettingGroup;