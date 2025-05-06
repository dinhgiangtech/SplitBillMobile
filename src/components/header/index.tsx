import React, {useCallback, useMemo} from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';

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
  hasBack,
  noHeader,
  exitApp,
  rightComponent,
  hasBorder = true,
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

  return (
    <View style={[styles.container, {borderBottomWidth: hasBorder ? 1 : 0}]}>
      {isIOS ? null : (
        <StatusBar
          translucent
          backgroundColor={'transparent'}
          barStyle={'light-content'}
        />
      )}
      {(!exitApp || hasBack) && renderBack}
      {renderTitle}
      {renderRight}
    </View>
  );
};

export default HeaderBar;

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderColor: COLORS.GRAY_50,
    flexDirection: 'row',
    marginTop: STATUSBAR_HEIGHT,
    paddingBottom: 22,
  },
  imageBg: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
  },
  headerContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: STATUSBAR_HEIGHT,
  },
  right: {
    flex: 0.5,
    alignItems: 'flex-end',
    marginRight: 16,
  },
  goBack: {
    flex: 0.5,
    alignItems: 'flex-start',
    marginLeft: 16,
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    alignItems:"center"
  },
  titleCenter: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size16,
    color: COLORS.GRAY_800,
  },
});
