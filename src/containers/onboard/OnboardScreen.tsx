import {COLORS, Styles} from '@/theme';
import {observer} from 'mobx-react';
import React, {useCallback} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Logo from '@/assets/icons/logo.svg';
import {Touchable} from '@/components';
import Languages from '@/commons/Languages';
import {Configs} from '@/commons/Configs';
import Navigator from '@/routers/Navigator';
import ScreenNames from '@/commons/ScreenNames';

const OnboardScreen = observer(() => {
  const renderButtonRegister = useCallback(() => {
    return (
      <Touchable onPress={()=>Navigator.pushScreen(ScreenNames.login)} style={styles.btRegister}>
        <Text style={styles.txtRegister}>{Languages.onboard.register}</Text>
      </Touchable>
    );
  }, []);
  const renderButtonLogin = useCallback(() => {
    return (
      <Touchable onPress={()=>Navigator.pushScreen(ScreenNames.login)} style={styles.btLogin}>
        <Text style={styles.txtLo}>{Languages.onboard.login}</Text>
      </Touchable>
    );
  }, []);
  const renderItem = useCallback((txt: string, action: () => void) => {
    return (
      <>
        <Touchable
          style={{
            marginHorizontal: 8,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.GRAY_500,
          }}>
          <Text style={styles.txtItem}>{txt}</Text>
        </Touchable>
      </>
    );
  }, []);
  return (
    <View style={styles.container}>
      <View style={styles.block}>
        <Logo width={189} height={65} />
        {renderButtonRegister()}
        {renderButtonLogin()}
        <View style={styles.policy}>
          {renderItem(Languages.onboard.policy, () => console.log())}
          {renderItem(Languages.onboard.privacy, () => console.log())}
          {renderItem(Languages.onboard.contact, () => console.log())}
        </View>
      </View>
    </View>
  );
});

export default OnboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  block: {
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  btRegister: {
    backgroundColor: COLORS.BLUE_500,
    width: '100%',
    paddingVertical: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 60,
  },
  txtRegister: {
    fontFamily: Configs.FontFamily.bold,
    color: COLORS.GRAY_50,
    fontSize: Configs.FontSize.size16,
  },
  btLogin: {
    backgroundColor: COLORS.WHITE,
    width: '100%',
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.BLUE_500,
  },
  txtLo: {
    fontFamily: Configs.FontFamily.bold,
    color: COLORS.BLUE_500,
    fontSize: Configs.FontSize.size16,
  },
  policy: {
    flexDirection: 'row',
    marginTop: 20,
  },
  txtItem: {
    fontFamily: Configs.FontFamily.bold,
    color: COLORS.GRAY_500,
    fontSize: Configs.FontSize.size13,
  },
});
