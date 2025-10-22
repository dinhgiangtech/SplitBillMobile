import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Modal,
    Alert
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { HeaderBar, Button, MyTextInput } from '@/components';
import { COLORS } from '@/theme';
import { BUTTON_STYLES } from '@/components/elements/button/constants';
import GroupPreviewCard from '@/components/GroupPreviewCard';
import { InviteLinkUtils } from '@/utils/InviteLinksUtils';
import AppStore from '@/providers/app-provider/app-store';
import { useAppStore } from '@/hooks';
import ToastUtils from '@/utils/ToastUtils';
import Navigator from '@/routers/Navigator';
import ScreenNames from '@/commons/ScreenNames';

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

const JoinGroupScreen = () => {
    const { t } = useTranslation();
    const [linkInput, setLinkInput] = useState('https://splitbill.app/g/4F28B9');
    const [isLoading, setIsLoading] = useState(false);
    const [groupPreview, setGroupPreview] = useState<GroupPreviewData | null>(null);
    const [joinCode, setJoinCode] = useState<string>('');
    const appStore = useAppStore();

    const validateAndExtractGroupCode = (input: string) => {
        const cleaned = input.trim();
        
        // Use the utility function to extract group info
        return InviteLinkUtils.extractGroupInfo(cleaned);
    };

    const fetchGroupPreview = async (groupCode: string): Promise<GroupPreviewData | null> => {
        try {
            // Sử dụng getGroupPreviewByCode cho group code
            const response = await appStore.apiServices.groupServices.getGroupPreviewByCode(groupCode);
            
            // Check if response is successful and has data
            if (response && response.data) {
                return response.data;
            } else {
                return null;
            }
        } catch (error) {
            return null;
        }
    };

    const handleJoinGroup = async () => {
        const validationResult = validateAndExtractGroupCode(linkInput);
        
        if (validationResult.type === 'invalid') {
            Alert.alert(t('common.error'), t('joinGroup.errors.invalidLink'));
            return;
        }
        
        setIsLoading(true);
        try {
            let groupId: string;
            
            if (validationResult.type === 'short') {
                // Short link - có groupId trong decoded data
                groupId = validationResult.data.id;
            } else {
                // Group code - sử dụng trực tiếp
                groupId = validationResult.data;
            }
            
            const preview = await fetchGroupPreview(groupId);
            if (preview) {
                setJoinCode(groupId);
                setGroupPreview(preview);
            } else {
                Alert.alert(t('common.error'), t('joinGroup.errors.groupNotFound'));
            }
        } catch (error) {
            Alert.alert(t('common.error'), t('joinGroup.errors.networkError'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmJoin = async () => {
        if (!joinCode || !groupPreview) {
            Alert.alert(t('common.error'), t('joinGroup.errors.invalidCode'));
            return;
        }

        setIsLoading(true);
        try {
            // Sử dụng API join-group-by-code với group code
            const response = await appStore.apiServices.groupServices.joinGroupByCode(joinCode);
            // console.log("handleConfirmJoin", response);
            if (response.errorCode === 0) {
                ToastUtils.showSuccessToast(t('joinGroup.success.message'));
                // Reset state
                setGroupPreview(null);
                setJoinCode('');
                
                // Navigate to group detail and replace previous screens
                Navigator.replaceScreen(ScreenNames.groupDetail, {
                    group: {
                        _id: groupPreview._id,
                        name: groupPreview.name,
                        description: groupPreview.description || '',
                        category: groupPreview.category || 'Other',
                        currencyType: groupPreview.currencyType || 'VND',
                        image: groupPreview.avatar,
                        members: groupPreview.members || [],
                        createdBy: groupPreview.createdBy?.name || '',
                        createdAt: new Date().toISOString(),
                        status: 'active'
                    }
                });
            } else {
                // Alert.alert(t('common.error'), response.message || t('joinGroup.errors.joinFailed'));
            }
        } catch (error) {
            // Alert.alert(t('common.error'), t('joinGroup.errors.networkError'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (text: string) => {
        setLinkInput(text);
    };

    return (
        <View style={styles.container}>
            <HeaderBar title={t('joinGroup.title')} />
            
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardAvoidingView}
            >
                <ScrollView 
                    contentContainerStyle={styles.scrollContainer}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Title */}
                    <Text style={styles.title}>{t('joinGroup.mainTitle')}</Text>

                    {/* Description */}
                    <Text style={styles.description}>
                        {t('joinGroup.description')}
                    </Text>

                    {/* Input Section */}
                    <View style={styles.inputSection}>
                        <Text style={styles.inputLabel}>{t('joinGroup.inputLabel')}</Text>
                        <MyTextInput
                            value={linkInput}
                            onChangeText={handleInputChange}
                            placeHolder={t('joinGroup.inputPlaceholder')}
                            placeHolderColor={COLORS.GRAY_300}
                            containerInput={styles.textInputContainer}
                            inputStyle={styles.textInput}
                            testID="join-group-input"
                        />
                        
                        {linkInput.length > 0 && (
                            <Text style={[
                                styles.inputHint,
                                { color: validateAndExtractGroupCode(linkInput).type !== 'invalid' ? COLORS.GREEN_500 : COLORS.RED_600 }
                            ]}>
                                {validateAndExtractGroupCode(linkInput).type !== 'invalid'
                                    ? t('joinGroup.validCode')
                                    : t('joinGroup.invalidCode')}
                            </Text>
                        )}
                    </View>

                    {/* Join Button */}
                    <Button
                        label={isLoading ? t('joinGroup.checking') : t('joinGroup.joinButton')}
                        buttonStyle={BUTTON_STYLES.BLUE}
                        onPress={handleJoinGroup}
                        isLoading={isLoading}
                        disabled={!linkInput.trim() || isLoading}
                        style={styles.joinButton}
                    />

                    {/* Simple Help Text */}
                    <Text style={styles.helpText}>
                        {t('joinGroup.helpText')}
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Group Preview Modal */}
            <Modal
                visible={!!groupPreview}
                animationType="fade"
                transparent={true}
            >
                {groupPreview && (
                    <GroupPreviewCard
                        groupData={groupPreview}
                        onJoin={handleConfirmJoin}
                        onCancel={() => {
                            setGroupPreview(null);
                            setJoinCode('');
                        }}
                        isLoading={isLoading}
                    />
                )}
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.WHITE
    },
    keyboardAvoidingView: {
        flex: 1
    },
    scrollContainer: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 40
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.GRAY_800,
        textAlign: 'center',
        marginBottom: 8
    },
    description: {
        fontSize: 16,
        color: COLORS.GRAY_500,
        textAlign: 'center',
        marginBottom: 40
    },
    inputSection: {
        marginBottom: 32
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.GRAY_700,
        marginBottom: 8
    },
    textInputContainer: {
        backgroundColor: COLORS.WHITE_300,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.GRAY_100,
        paddingHorizontal: 16
    },
    textInput: {
        fontSize: 16,
        color: COLORS.GRAY_800,
        paddingVertical: 12
    },
    joinButton: {
        borderRadius: 8,
        paddingVertical: 14,
        marginBottom: 24
    },
    helpText: {
        fontSize: 14,
        color: COLORS.GRAY_400,
        textAlign: 'center',
        lineHeight: 20
    },
    inputHint: {
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4
    }
});

export default JoinGroupScreen;
