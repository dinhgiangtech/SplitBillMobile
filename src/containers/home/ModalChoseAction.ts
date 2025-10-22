import React from 'react';
import {StyleSheet, View, Text, Animated, TouchableWithoutFeedback} from 'react-native';
import {Touchable} from '@/components';
import {COLORS, Configs} from '@/theme';

interface ModalChoseActionProps {
    isVisible: boolean;
    translateY: Animated.AnimatedInterpolation<string | number>;
    onClose: () => void;
}

const ModalChoseAction: React.FC<ModalChoseActionProps> = ({isVisible, translateY, onClose}) => {
    return (
        <>
            {isVisible && (
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.overlay} />
                </TouchableWithoutFeedback>
            )}

            <Animated.View
                style={[
                    styles.animatedModal,
                    {transform: [{translateY}]}, // Apply animation
                ]}
            >
                <Touchable
                    style={[styles.option, {backgroundColor: COLORS.GRAY_100}]}
                    onPress={() => {
                        // Handle Start a new tricount
                        onClose();
                    }}
                >
                    <View style={styles.optionIcon}>
                        <Text style={styles.optionIconText}>+</Text>
                    </View>
                    <View style={styles.optionTextContainer}>
                        <Text style={styles.optionTitle}>Start a new tricount</Text>
                        <Text style={styles.optionSubtitle}>
                            Start a new tricount from scratch.
                        </Text>
                    </View>
                </Touchable>
                <Touchable
                    style={[styles.option, {backgroundColor: COLORS.LIGHT_GREEN}]}
                    onPress={() => {
                        // Handle Join an existing tricount
                        onClose();
                    }}
                >
                    <View style={styles.optionIcon}>
                        <Text style={styles.optionIconText}>🔗</Text>
                    </View>
                    <View style={styles.optionTextContainer}>
                        <Text style={styles.optionTitle}>Join an existing tricount</Text>
                        <Text style={styles.optionSubtitle}>
                            Use an invite link to join an existing tricount.
                        </Text>
                    </View>
                </Touchable>
            </Animated.View>
        </>
    );
};

export default ModalChoseAction;

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 5,
    },
    animatedModal: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 20,
        zIndex: 10,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.GRAY_100,
    },
    optionIcon: {
        width: 40,
        height:// filepath: /Users/giangdinh/My_Project/SplitBillProject/SplitBillMobile/src/containers/home/ModalChoseAction.ts
import React from 'react';
import {StyleSheet, View, Text, Animated, TouchableWithoutFeedback} from 'react-native';
import {Touchable} from '@/components';
import {COLORS, Configs} from '@/theme';

interface ModalChoseActionProps {
    isVisible: boolean;
    translateY: Animated.AnimatedInterpolation<string | number>;
    onClose: () => void;
}

const ModalChoseAction: React.FC<ModalChoseActionProps> = ({isVisible, translateY, onClose}) => {
    return (
        <>
            {isVisible && (
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.overlay} />
                </TouchableWithoutFeedback>
            )}

            <Animated.View
                style={[
                    styles.animatedModal,
                    {transform: [{translateY}]}, // Apply animation
                ]}
            >
                <Touchable
                    style={[styles.option, {backgroundColor: COLORS.GRAY_100}]}
                    onPress={() => {
                        // Handle Start a new tricount
                        onClose();
                    }}
                >
                    <View style={styles.optionIcon}>
                        <Text style={styles.optionIconText}>+</Text>
                    </View>
                    <View style={styles.optionTextContainer}>
                        <Text style={styles.optionTitle}>Start a new tricount</Text>
                        <Text style={styles.optionSubtitle}>
                            Start a new tricount from scratch.
                        </Text>
                    </View>
                </Touchable>
                <Touchable
                    style={[styles.option, {backgroundColor: COLORS.LIGHT_GREEN}]}
                    onPress={() => {
                        // Handle Join an existing tricount
                        onClose();
                    }}
                >
                    <View style={styles.optionIcon}>
                        <Text style={styles.optionIconText}>🔗</Text>
                    </View>
                    <View style={styles.optionTextContainer}>
                        <Text style={styles.optionTitle}>Join an existing tricount</Text>
                        <Text style={styles.optionSubtitle}>
                            Use an invite link to join an existing tricount.
                        </Text>
                    </View>
                </Touchable>
            </Animated.View>
        </>
    );
};

export default ModalChoseAction;

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 5,
    },
    animatedModal: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 20,
        zIndex: 10,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.GRAY_100,
    },
    optionIcon: {
        width: 40,
        height: