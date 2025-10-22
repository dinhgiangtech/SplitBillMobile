import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';

import { Configs, STATUSBAR_HEIGHT, isIOS } from '@/commons/Configs';
import { COLORS } from '@/theme';
import { HeaderProps } from './types';

export const HeaderHome = ({
    leftIcon,
    rightIcon
}: HeaderProps) => {
    return (
        <View style={styles.container}>
            {isIOS ? null : (
                <StatusBar
                    translucent
                    backgroundColor={'transparent'}
                    barStyle={'light-content'}
                />
            )}
            {leftIcon}
            {rightIcon}
        </View>
    );
};

export default HeaderHome;

const styles = StyleSheet.create({
    container: {
        borderColor: COLORS.GRAY_500,
        paddingVertical: 8,
        flexDirection:'row',
        justifyContent:'space-between',
        marginTop:STATUSBAR_HEIGHT,
        paddingHorizontal:20,
        backgroundColor: COLORS.WHITE
    },
    imageBg: {
        position: 'absolute',
        top: 0,
        right: 0,
        left: 0
    },
    headerContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    goBack: {
    // justifyContent: 'center',
    },
    titleContainer: {
        position: 'absolute',
        left: 30,
        right: 30,
        top: 45
    },
    titleCenter: {
        fontFamily: Configs.FontFamily.bold,
        fontSize: Configs.FontSize.size16,
        textAlign: 'center',
        color: COLORS.GRAY_800
    }
});
