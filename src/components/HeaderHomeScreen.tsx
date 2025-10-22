import React from 'react';
import {View, StyleSheet, Platform, StatusBar} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {COLORS} from '@/theme';
import {Configs} from '@/commons/Configs';
import {Touchable} from './elements/touchable';
import IcLogo from '@/assets/icons/logo.svg';
import IcSearch from '@/assets/icons/ic_search.svg';

interface Props {
  leftIcon?: React.ReactNode;
  onPressLeftIcon?: () => void;
  onPressSearch?: () => void;
}

const HeaderHome = ({leftIcon, onPressLeftIcon, onPressSearch}: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar backgroundColor={COLORS.WHITE} barStyle="dark-content" />
      <View style={[styles.container, {paddingTop: insets.top}]}>
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <IcLogo width={100} height={50} />
          </View>

          {/* Right Actions */}
          <View style={styles.actionsContainer}>
            <Touchable onPress={onPressSearch} style={styles.iconButton}>
              <IcSearch width={20} height={20} color={COLORS.GRAY_700} />
            </Touchable>
            {leftIcon && (
              <Touchable onPress={onPressLeftIcon} style={styles.iconButton}>
                {leftIcon}
              </Touchable>
            )}
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.GRAY_50,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: Platform.OS === 'ios' ? 44 : 52,
    marginBottom: 4,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  balanceLabel: {
    fontSize: Configs.FontSize.size14,
    fontFamily: Configs.FontFamily.regular,
    color: COLORS.GRAY_900,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: Configs.FontSize.size20,
    fontFamily: Configs.FontFamily.semiBold,
    color: COLORS.GREEN_500,
  },
});

export default HeaderHome;
