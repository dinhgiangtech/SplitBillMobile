import React, {useCallback, useMemo} from 'react';
import {Platform, StatusBar, StyleSheet, Text, View} from 'react-native';

import {Configs, PADDING_TOP, STATUSBAR_HEIGHT, isIOS} from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import {COLORS, Styles} from '@/theme';
import {SCREEN_WIDTH} from '@/utils/DimensionUtils';
import {Touchable} from '../elements/touchable';
import {HeaderProps} from './types';
import IcBack from '@/assets/icons/ic_back.svg';

export const HeaderBar = ({
    onBackPressed,
    onGoBack,
    title,
    hasBack=true,
    noHeader,
    exitApp,
    rightComponent,
    hasBorder = true,
    customStatusBar,
    statusBarColor = 'transparent',
    statusBarStyle = 'dark-content'
}: HeaderProps) => {
    const _onBackPressed = useCallback(() => {
        if (!exitApp) {
            if (hasBack && onBackPressed) {
                onBackPressed();
            } else if (onGoBack) {
                onGoBack();
            } else {
                Navigator.goBack();
            }
            return true;
        }
        return false;
    }, [exitApp, hasBack, onBackPressed, onGoBack]);

    const renderTitle = useMemo(
        () => (
            <View style={styles.titleContainer}>
                <Text numberOfLines={1} style={styles.titleCenter}>
                    {title}
                </Text>
            </View>
        ),
        [title],
    );

    const renderBack = useMemo(
        () => (
            <Touchable style={styles.goBack} onPress={_onBackPressed}>
                <IcBack width={16} height={16} />
            </Touchable>
        ),
        [_onBackPressed],
    );

    const renderRight = useMemo(() => {
        return <View style={styles.right}>{rightComponent}</View>;
    }, [rightComponent]);

    const renderStatusBar = useMemo(() => {
        // Nếu customStatusBar được cung cấp, sử dụng nó trực tiếp
        if (customStatusBar) {
            return customStatusBar;
        }
        
        // Nếu không, sử dụng StatusBar mặc định
        return (
            <StatusBar
                translucent
                backgroundColor={statusBarColor}
                barStyle={statusBarStyle}
            />
        );
    }, [customStatusBar, statusBarColor, statusBarStyle]);

    // Xác định border bottom width từ prop
    const borderBottomWidth = hasBorder ? 1 : 0;

    return (
        <View style={styles.wrapper}>
            {/* {renderStatusBar} */}
            <View style={[styles.container, { borderBottomWidth }]}>
                <View style={styles.sideContainer}>
                    {hasBack && renderBack}
                </View>
                {renderTitle}
                <View style={styles.sideContainer}>
                    {rightComponent && renderRight}
                </View>
            </View>
        </View>
    );
};

export default HeaderBar;

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: COLORS.WHITE,
        marginTop:Platform.OS === 'ios' ? STATUSBAR_HEIGHT : 0
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderColor: COLORS.GRAY_50,
        backgroundColor: COLORS.WHITE
    },
    sideContainer: {
        width: 60,
        alignItems: 'center'
    },
    right: {
        alignItems: 'center'
    },
    goBack: {
        alignItems: 'center'
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    titleCenter: {
        fontFamily: Configs.FontFamily.bold,
        fontSize: Configs.FontSize.size18,
        color: COLORS.GRAY_800,
        textAlign: 'center'
    }
});
