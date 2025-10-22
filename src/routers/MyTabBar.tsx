import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View, ViewStyle, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

import GroupIc from '@/assets/icons/ic_group_inactive.svg';
import HomeIc from '@/assets/icons/ic_user_inactive.svg';
import ActivityIc from '@/assets/icons/ic_notification.svg';
import ScanIc from '@/assets/icons/ic_plus.svg';
import SettingIc from '@/assets/icons/ic_setting.svg';
import { Configs, PADDING_BOTTOM } from '@/commons/Configs';
import ScreenNames, { TabNames } from '@/commons/ScreenNames';
import { Touchable } from '@/components';
import { COLORS, Styles } from '@/theme';

const getTabs = (t: any) => [
    {
        name: TabNames.homeTab,
        label: t('tabs.group'),
        renderIcon: (color: string) => (
            <GroupIc
                style={{ color: color || COLORS.GRAY_400 } as ViewStyle}
                width={20}
                height={20}
            />
        )
    },
    // {
    //     name: TabNames.groupTab,
    //     label: t('tabs.group'),
    //     renderIcon: (color: string) => (
    //         <GroupIc
    //             style={{ color: color || COLORS.GRAY_400 } as ViewStyle}
    //             width={20}
    //             height={20}
    //         />
    //     )
    // },
    // {
    //     name: TabNames.scanTab,
    //     label: t('tabs.scan'),
    //     renderIcon: () => (
    //         <ScanIc
    //             style={{ color: COLORS.WHITE } as ViewStyle}
    //             width={20}
    //             height={20}
    //         />
    //     )
    // },
    {
        name: TabNames.notificationTab,
        label: t('tabs.notify'),
        renderIcon: (color: string) => (
            <ActivityIc
                style={{ color: color || COLORS.GRAY_400 } as ViewStyle}
                width={20}
                height={20}
            />
        )
    },
    {
        name: TabNames.settingTab,
        label: t('tabs.setting'),
        renderIcon: (color: string) => (
            <SettingIc
                style={{ color: color || COLORS.GRAY_400 } as ViewStyle}
                width={20}
                height={20}
            />
        )
    }
];

const MyTabBar = ({ state, navigation, descriptors }: BottomTabBarProps) => {
    const { t } = useTranslation();
    const tabBarStyle = descriptors[state.routes[state.index].key].options.tabBarStyle as ViewStyle;
    const tabs = useMemo(() => getTabs(t), [t]);

    // Sử dụng conditional styling thay vì return early
    const isHidden = tabBarStyle?.display === 'none';
    const containerStyle = isHidden ? styles.hiddenTabBar : [styles.tabContainer, tabBarStyle];

    return (
        <View style={containerStyle}>
            {state.routes.map((route, index) => {
                const tab = tabs.find(item => item.name === route.name);
                if (!tab) return null;

                const isFocused = state.index === index;
                const onPress = useCallback(() => {
                    navigation.navigate(route.name);
                }, [navigation, route.name]);

                const color = isFocused ? COLORS.BLUE_500 : COLORS.GRAY_400;

                if (tab.name === TabNames.scanTab) {
                    return (
                        <Touchable
                            radius={40}
                            style={styles.tab}
                            onPress={onPress}
                            key={route.key}>
                            <View style={styles.scanTab}>{tab.renderIcon()}</View>
                        </Touchable>
                    );
                }

                return (
                    <Touchable
                        radius={8}
                        onPress={onPress}
                        style={styles.tab}
                        key={route.key}>
                        {tab.renderIcon(color)}
                        <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
                    </Touchable>
                );
            })}
        </View>
    );
};

export default MyTabBar;

const styles = StyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: COLORS.WHITE,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.GRAY_900,
        borderWidth: 1,
        height: '9.8%',
        borderColor: COLORS.GRAY_200
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        paddingTop: 19,
        paddingBottom: PADDING_BOTTOM + 21
    },
    scanTab: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.BLUE_500,
        width: 40,
        height: 40,
        marginVertical: 8,
        borderRadius: 8
    },
    tabLabel: {
        fontFamily: Configs.FontFamily.semiBold,
        fontSize: Configs.FontSize.size12,
        color: COLORS.GRAY_400,
        marginTop: 4
    },
    hiddenTabBar: {
        height: 0,
        overflow: 'hidden'
    }
});
