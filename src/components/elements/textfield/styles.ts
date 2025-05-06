import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Configs } from '@/commons/Configs';
import { COLORS, Styles } from '@/theme';

export const myTextFieldStyle = () => {
    return useMemo(
        () =>
            StyleSheet.create({
                container: {
                    // flex:1,
                    justifyContent: 'center',
                    paddingHorizontal: 5,
                    borderRadius: 5,
                    paddingVertical: 0,
                    height: Configs.FontSize.size40,
                    borderColor: COLORS.GRAY_200,
                    borderWidth: 1
                },
                containerMultiline: {
                    justifyContent: 'center',
                    paddingVertical: 10,
                    borderRadius: 10,
                    height: undefined
                },
                labelStyle: {
                    color: COLORS.DARK_GRAY,
                    fontSize: Configs.FontSize.size14,
                    fontFamily: Configs.FontFamily.regular
                },
                inputStyle: {
                    flex: 1,
                    color: COLORS.BLACK,
                    height: 44,
                    paddingVertical: 10,
                    fontSize: Configs.FontSize.size14
                },
                inputFont: {
                    ...Styles.typography.regular,
                    color: COLORS.DARK_GRAY,
                    fontSize: Configs.FontSize.size14
                },
                showHidePassContainer: {
                    position: 'absolute',
                    right: 5,
                    alignSelf: 'center',
                    padding: 5
                },
                errorMessage: {
                    fontSize: Configs.FontSize.size13,
                    fontFamily: Configs.FontFamily.regular,
                    color: COLORS.RED,
                    marginTop:2
                },
                flexRow: {
                    flexDirection: 'row',
                    // alignItems:'center'
                },
                leftIconContainer: {
                    width: 20,
                    height: '100%',
                    marginLeft: 10,
                    justifyContent: 'center'
                },
                icRightOther: {
                    width: Configs.IconSize.size16,
                    height: Configs.IconSize.size16
                },
                leftIcon: {
                    fontSize: Configs.IconSize.size14,
                    color: COLORS.GRAY,
                    marginRight: 10
                },
                rightIcon: {
                    fontSize: Configs.IconSize.size14,
                    color: COLORS.GRAY,
                    marginLeft: 10
                },
                icPwd: {
                    position: 'relative',
                    right: 0,
                    top: 0,
                    zIndex: 9999,
                    justifyContent:"center"
                },
                errorText: {
                    color: '#FF3B30',
                    fontSize: 13,
                    fontFamily: Configs.FontFamily.semiBold,
                    marginTop: 4,
                    marginLeft: 4,
                },
            })
        , []);
};
