import React, { useCallback, useMemo } from 'react';
import { TextStyle, Text, ActivityIndicator } from 'react-native';

import { Configs } from '@/commons/Configs';
import { COLORS } from '@/theme';
import { Touchable } from '../touchable';
import { BUTTON_STYLES } from './constants';
import { useStyleButton } from './styles';
import { ButtonProps } from './types';

export const Button = ({
    label,
    style,
    buttonStyle,
    fontSize = Configs.FontSize.size16,
    isLoading,
    onPress,
    disabled=false,
    textColor,
    isLowerCase,
    leftIcon,
    tag,
    radius
}: ButtonProps) => {
    const styles = useStyleButton();

    const getContainerStyle = useMemo(() => {
        if (disabled) {
            return [
                styles.container,
                styles.grayButton,
                style
            ];
        }
        let containerStyle = {};
        switch (buttonStyle) {
            case BUTTON_STYLES.BLUE:
                containerStyle = styles.blueButton
                break
            default:
                containerStyle = styles.grayButton;
                break;
        }

        return [
            styles.container,
            containerStyle,
            style
        ];
    }, [disabled, buttonStyle, styles.container, styles.grayButton, styles.blueButton, styles.darkBlueBtn, style]);

    const getTextColor = useMemo(() => {
        if (disabled) {
            // return COLORS.LIGHT_GRAY;
        }

        let color;
        switch (buttonStyle) {
            
            case BUTTON_STYLES.BLUE:
                color = COLORS.WHITE;
                break;
            case BUTTON_STYLES.GRAY:
            default:
                // color = COLORS.LIGHT_GRAY;
                break;
        }
        return textColor || color;
    }, [buttonStyle, disabled, textColor]);

    const getTextStyle = useMemo<TextStyle[]>(() => {
        const color = getTextColor;
        return [styles.text, { color, fontSize }];
    }, [fontSize, getTextColor, styles.text]);

    const _onPress = useCallback(() => {
        onPress?.(tag || label);
    }, [label, onPress, tag]);

    return (
        <Touchable
            disabled={isLoading || disabled}
            style={getContainerStyle}
            radius={radius || styles.container.borderRadius}
            onPress={_onPress}>
            {leftIcon}
            {isLoading ? (
                <ActivityIndicator
                    size="small"
                    color={buttonStyle === BUTTON_STYLES.BLUE ? COLORS.WHITE : COLORS.GRAY_500}
                    style={{ marginVertical: 2 }}
                />
            ) : (
                <Text style={getTextStyle}>
                    {isLowerCase ? label : `${label}`}
                </Text>
            )}
        </Touchable>
    );
};
