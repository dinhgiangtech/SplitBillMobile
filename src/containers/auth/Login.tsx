import {Configs} from '@/commons/Configs';
import Languages from '@/commons/Languages';
import {Button, HeaderBar, MyTextInput} from '@/components';
import {COLORS} from '@/theme';
import FormValidate from '@/utils/FormValidate';
import {observer} from 'mobx-react';
import React, {useCallback, useState} from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {tags} from 'react-native-svg/lib/typescript/xml';

const Login = observer(({route}: any) => {
  const [phone, setPhone] = useState<any>('');
  const [pass, setPass] = useState<any>('');
  const [email, setEmail] = useState<any>('');
  const onChangeText = useCallback((value: string, tag?: string) => {
    console.log(tag)
    switch (tag) {
      case Languages.register.enterPhoneNumber:
        setPhone(value);
        break;
      case Languages.register.enterPassword:
        setPass(value);
        break;
      default:
        break;
    }
  }, []);
  const renderTextInput = useCallback(
    (
      label: string,
      placeHolder: string,
      value: string,
      onChangeText: (value: string, tag?: string) => void,
      isPassword = false,
    ) => {
      return (
        <View style={styles.wrapInput}>
          <Text style={styles.label}>{label}</Text>
          <MyTextInput
            placeHolder={placeHolder}
            containerInput={{
              width: '100%',
              borderBottomWidth: 1,
              borderBottomColor: COLORS.GRAY_200,
            }}
            onChangeText={(text, tags) => onChangeText(text, tags)}
            isPassword={isPassword}
            value={value}
            inputStyle={{
              fontFamily: Configs.FontFamily.semiBold,
              color: COLORS.GRAY_500,
              paddingVertical: 12,
            }}
          />
        </View>
      );
    },
    [],
  );
  const onLoginPhone = useCallback(async () => {
    const errMsgPhone = FormValidate.passConFirmPhone(phone);
    const errMsgPwd = FormValidate.passValidate(pass);
// console.log("errMsgPhone",errMsgPhone)
    if (`${errMsgPwd}${errMsgPhone}`.length === 0) {
    }
  }, [phone,email]);
  return (
    <View>
      <HeaderBar title={Languages.register.register} />
      <View style={{marginTop: 30}}>
        {renderTextInput(
          Languages.register.email,
          Languages.register.enterEmail,
          email,
          onChangeText,
        )}
        {renderTextInput(
          Languages.register.phoneNumber,
          Languages.register.enterPhoneNumber,
          phone,
          onChangeText,
        )}
        {renderTextInput(
          Languages.register.password,
          Languages.register.enterPassword,
          pass,
          onChangeText,
          true,
        )}
        <Button
          onPress={onLoginPhone}
          style={{marginHorizontal: 16, marginTop: 48}}
          label={Languages.register.continue}
        />
      </View>
    </View>
  );
});
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  wrapInput: {
    paddingHorizontal: 16,
    marginTop: 32,
  },
  label: {
    color: COLORS.GRAY_500,
    fontFamily: Configs.FontFamily.semiBold,
    fontSize: Configs.FontSize.size14,
  },
});

export default Login;
