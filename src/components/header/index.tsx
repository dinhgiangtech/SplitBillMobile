import React, {useCallback, useMemo} from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';

import {Configs, PADDING_TOP, STATUSBAR_HEIGHT, isIOS} from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import {COLORS, Styles} from '@/theme';
import {SCREEN_WIDTH} from '@/utils/DimensionUtils';
import {Touchable} from '../elements/touchable';
import {HeaderProps} from './types';
import IcBack from '@/assets/icons/ic_back.svg';


const IMG_HEADER_HEIGHT = (SCREEN_WIDTH / 375) * 85;

export const HeaderBar = ({
  onBackPressed,
  onGoBack,
  title,
  hasBack,
  noHeader,
  exitApp,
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
  const renderBack = useMemo(() => (
    <Touchable style={styles.goBack} onPress={_onBackPressed}
        size={40}>
        <IcBack
            width={30}
            height={20} />
    </Touchable>
), [_onBackPressed]);
  return (
    <View style={styles.container}>

            {(isIOS) ? null
                : <StatusBar
                    translucent
                    backgroundColor={'transparent'}
                    barStyle={'light-content'} />}
            {!noHeader && <View style={styles.headerContainer}>
                {renderTitle}
            </View>}
            {(!exitApp || hasBack) && renderBack}
    </View>
  );
};

export default HeaderBar;

const styles = StyleSheet.create({
  container: {
    height: IMG_HEADER_HEIGHT,
    borderWidth:1,
    borderColor:COLORS.GRAY_50,
    paddingLeft:8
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
  },
  goBack: {
    // justifyContent: 'center',
  },
  titleContainer: {
    position: 'absolute',
    left: 30,
    right: 30,
    top:45
  },
  titleCenter: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size16,
    textAlign: 'center',
    color: COLORS.GRAY_800,
  },
});
