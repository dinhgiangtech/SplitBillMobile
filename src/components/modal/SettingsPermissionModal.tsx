import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Platform,
    Linking
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import BaseModal from './BaseModal';

interface SettingsPermissionModalProps {
    visible: boolean;
    onClose: () => void;
    permissionType: 'contacts' | 'camera' | 'photos';
}

const SettingsPermissionModal = ({
    visible,
    onClose,
    permissionType
}: SettingsPermissionModalProps) => {
    const { t } = useTranslation();

    const handleOpenSettings = async () => {
        try {
            if (Platform.OS === 'ios') {
                await Linking.openURL('app-settings:');
            } else {
                await Linking.openSettings();
            }
            onClose();
        } catch (error) {
            // Handle error silently
        }
    };

    return (
        <BaseModal
            visible={visible}
            onClose={onClose}
            hasCloseButton={false}
            backdropOpacity={0.7}
        >
            <View style={styles.content}>
                <Text style={styles.title}>
                    {t(`permission.${permissionType}.openSettings`)}
                </Text>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.cancelButton]}
                        onPress={onClose}
                    >
                        <Text style={[styles.buttonText, styles.cancelButtonText]}>
                            {t(`permission.${permissionType}.cancel`)}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.button, styles.settingsButton]}
                        onPress={handleOpenSettings}
                    >
                        <Text style={[styles.buttonText, styles.settingsButtonText]}>
                            {t(`permission.${permissionType}.settings`)}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </BaseModal>
    );
};

const styles = StyleSheet.create({
    content: {
        alignItems: 'center',
        padding: 16
    },
    title: {
        fontSize: Configs.FontSize.size16,
        fontFamily: Configs.FontFamily.regular,
        color: COLORS.GRAY_900,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 24
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        gap: 12
    },
    button: {
        flex: 1,
        height: 44,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center'
    },
    buttonText: {
        fontSize: Configs.FontSize.size15,
        fontFamily: Configs.FontFamily.medium
    },
    cancelButton: {
        backgroundColor: COLORS.GRAY_100
    },
    cancelButtonText: {
        color: COLORS.GRAY_700
    },
    settingsButton: {
        backgroundColor: COLORS.BLUE_500
    },
    settingsButtonText: {
        color: COLORS.WHITE
    }
});

export default SettingsPermissionModal;