import React, {useCallback} from 'react';
import {StyleSheet, View, ViewStyle, Text} from 'react-native';

import GroupIc from '@/assets/icons/ic_group_inactive.svg';
import HomeIc from '@/assets/icons/ic_user_inactive.svg';
import ActivityIc from '@/assets/icons/ic_activity.svg';
import ScanIc from '@/assets/icons/ic_plus.svg';
import SettingIc from '@/assets/icons/ic_setting.svg';
import {Configs, PADDING_BOTTOM} from '@/commons/Configs';
import Languages from '@/commons/Languages';
import ScreenNames from '@/commons/ScreenNames';
import {Touchable} from '@/components';
import {COLORS, Styles} from '@/theme';
import {getFocusedRouteNameFromRoute, useRoute} from '@react-navigation/native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';

const TabsData = [
  {
    name: ScreenNames.home,
    label: Languages.tabs.home,
    renderIcon: (color: string) => (
      <HomeIc
        style={{color: color || COLORS.GRAY_400} as ViewStyle}
        width={24}
        height={24}
      />
    ),
  },
  {
    name: ScreenNames.group,
    label: Languages.tabs.group,
    renderIcon: (color: any) => (
      <GroupIc
        style={{color: color || COLORS.GRAY_400} as ViewStyle}
        width={24}
        height={24}
      />
    ),
  },
  {
    name: ScreenNames.scan,
    label: Languages.tabs.scan,
    renderIcon: (color: any) => (
      <ScanIc
        style={{color: COLORS.WHITE} as ViewStyle}
        width={24}
        height={24}
      />
    ),
  },
  {
    name: ScreenNames.notification,
    label: Languages.tabs.notify,
    renderIcon: (color: any) => (
      <ActivityIc
        style={{color: color || COLORS.GRAY_400} as ViewStyle}
        width={24}
        height={24}
      />
    ),
  },
  {
    name: ScreenNames.setting,
    label: Languages.tabs.setting,
    renderIcon: (color: any) => (
      <SettingIc
        style={{color: color || COLORS.GRAY_400} as ViewStyle}
        width={24}
        height={24}
      />
    ),
  },
];

const MyTabBar = ({state, navigation, descriptors}: BottomTabBarProps) => {
  const tabBarStyle = descriptors[state.routes[state.index].key].options
    .tabBarStyle as ViewStyle;
  return (
    <View style={[styles.tabContainer, tabBarStyle]}>
      {state.routes.map((route: {name: string; key: any}, index: any) => {
        const tab = TabsData.filter(item => item.label === route.name)[0];
        const isFocused = state.index === index;
        const onPress = useCallback(() => {
          navigation.navigate(route.name);
        }, [index, isFocused, route.key, route.name]);

        const color = isFocused ? COLORS.BLUE_500 : COLORS.GRAY_400;
        if (tab.label === Languages.tabs.scan) {
          return (
            <Touchable
              radius={40}
              style={styles.tab}
              onPress={onPress}
              key={route.key}>
              <View style={styles.scanTab}>{tab?.renderIcon(color)}</View>
            </Touchable>
          );
        }
        return (
          <Touchable
            radius={8}
            onPress={onPress}
            style={styles.tab}
            key={route.key}>
            {tab?.renderIcon(color)}
            <Text style={[styles.tabLabel, {color: color}]}>{tab.label}</Text>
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
    shadowColor: '#333333',
    borderWidth: 1,
    height: '9.8%',
    borderColor: '#EFEFEF',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    paddingTop: 19,
    paddingBottom: PADDING_BOTTOM + 21,
  },
  scanTab: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.BLUE_500,
    width: 40,
    height: 40,
    marginVertical: 8,
    borderRadius: 8,
  },
  tabIcon: {
    fontSize: Configs.IconSize.size24,
    padding: 4,
  },
  tabLabel: {
    // ...Styles.typography,
    fontFamily: Configs.FontFamily.semiBold,
    fontSize: Configs.FontSize.size12,
    color: COLORS.GRAY_400,
    marginTop: 4,
  },
});
