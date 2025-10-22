import React from 'react';
import {
    StyleSheet,
    View,
    TouchableOpacity,
    Platform,
    Dimensions,
    StatusBar
} from 'react-native';
import Modal, { ModalProps } from 'react-native-modal';

import { COLORS } from '@/theme';
import { Configs, STATUSBAR_HEIGHT } from '@/commons/Configs';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface BaseModalProps {
    visible: boolean;
    onClose?: () => void;
    children: React.ReactNode;
    containerStyle?: any;
    modalStyle?: any;
    hasCloseButton?: boolean;
    backdropOpacity?: number;
    animationIn?: ModalProps['animationIn'];
    animationOut?: ModalProps['animationOut'];
    statusBarTranslucent?: boolean;
    closeOnBackdropPress?: boolean;
}

const BaseModal = ({
    visible,
    onClose,
    children,
    containerStyle,
    modalStyle,
    hasCloseButton = true,
    backdropOpacity = 0.3,
    animationIn = 'fadeIn',
    animationOut = 'fadeOut',
    statusBarTranslucent = true,
    closeOnBackdropPress = true
}: BaseModalProps) => {

    return (
        <Modal
            isVisible={visible}
            onBackdropPress={closeOnBackdropPress ? onClose : undefined}
            onBackButtonPress={onClose}
            backdropOpacity={backdropOpacity}
            // animationIn={animationIn}
            // animationOut={animationOut}
            statusBarTranslucent={statusBarTranslucent}
            useNativeDriver
            hideModalContentWhileAnimating
            style={styles.modal}
           
        >
            <View style={[styles.container, containerStyle]}>
                <View style={[styles.modalContent, modalStyle]}>
                    {hasCloseButton && (
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={onClose}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <View style={styles.closeIconWrapper}>
                                <View style={[styles.closeIcon, styles.closeIconLeft]} />
                                <View style={[styles.closeIcon, styles.closeIconRight]} />
                            </View>
                        </TouchableOpacity>
                    )}
                    {children}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modal: {
        margin: 0,
        justifyContent: 'center',
        // marginTop:SCREEN_HEIGHT

        // backgroundColor: "red",
    },
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
        minHeight: SCREEN_HEIGHT,
        flex: 0,
    },
    modalContent: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 16,
        padding: 16,
        width: '100%',
        maxHeight: SCREEN_HEIGHT * 0.9,
        shadowColor: COLORS.BLACK,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5
    },
    closeButton: {
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 1,
        width: 24,
        height: 24,
        backgroundColor: COLORS.GRAY_50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    closeIconWrapper: {
        width: 12,
        height: 12,
        position: 'relative'
    },
    closeIcon: {
        position: 'absolute',
        width: 12,
        height: 2,
        backgroundColor: COLORS.GRAY_500,
        borderRadius: 1
    },
    closeIconLeft: {
        transform: [{ rotate: '45deg' }]
    },
    closeIconRight: {
        transform: [{ rotate: '-45deg' }]
    }
});

export default BaseModal; 