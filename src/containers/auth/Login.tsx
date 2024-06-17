import { Configs } from '@/commons/Configs';
import Languages from '@/commons/Languages';
import { Button, HeaderBar, MyTextInput } from '@/components';
import { TextFieldActions } from '@/components/elements/textfield/types';
import { COLORS } from '@/theme';
import FormValidate from '@/utils/FormValidate';
import { observer } from 'mobx-react';
import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const Login = observer(({route}: any) => {
  const [phone, setPhone] = useState<any>('');
  const [pass, setPass] = useState<any>('');
  const [email, setEmail] = useState<any>('');
  const refEmail = useRef<TextFieldActions>(null);
  const refPass = useRef<TextFieldActions>(null);
  const refPhone = useRef<TextFieldActions>(null);

  const onChangeText = useCallback((value: string, tag?: string) => {
    console.log(tag);
    switch (tag) {
      case Languages.register.enterPhoneNumber:
        setPhone(value);
        break;
      case Languages.register.enterPassword:
        console.log(value);
        setPass(value);
        break;
      case Languages.register.enterEmail:
        setEmail(value);
        break;
      default:
        break;
    }
  }, []);

  const onLoginPhone = useCallback(async () => {
    const errMsgPhone = FormValidate.passConFirmPhone(phone);
    const errMsgPwd = FormValidate.passValidate(pass);
    const errMsgEmail = FormValidate.emailValidate(email);

    refPhone.current?.setErrorMsg(errMsgPhone);
    refEmail.current?.setErrorMsg(errMsgEmail);
    refPass.current?.setErrorMsg(errMsgPwd);
    if (`${errMsgPwd}${errMsgPhone}${errMsgEmail}`.length === 0) {
    }
  }, [phone, email, pass]);
  
  return (
    <View>
      <HeaderBar title={Languages.register.register} />
      <View style={{marginTop: 30}}>
        <View style={styles.wrapInput}>
          <Text style={styles.label}>{Languages.register.email}</Text>
          <MyTextInput
            ref={refEmail}
            placeHolder={Languages.register.enterEmail}
            containerInput={{
              width: '100%',
              borderBottomWidth: 1,
              borderBottomColor: COLORS.GRAY_200,
            }}
            onChangeText={(text, tags) => onChangeText(text, tags)}
            value={email}
            inputStyle={{
              fontFamily: Configs.FontFamily.semiBold,
              color: COLORS.GRAY_500,
              paddingVertical: 12,
            }}
            keyboardType="EMAIL"
          />
        </View>
        <View style={styles.wrapInput}>
          <Text style={styles.label}>{Languages.register.phoneNumber}</Text>
          <MyTextInput
            ref={refPhone}
            placeHolder={Languages.register.enterPhoneNumber}
            containerInput={{
              width: '100%',
              borderBottomWidth: 1,
              borderBottomColor: COLORS.GRAY_200,
            }}
            onChangeText={(text, tags) => onChangeText(text, tags)}
            value={phone}
            keyboardType="NUMBER"
            inputStyle={{
              fontFamily: Configs.FontFamily.semiBold,
              color: COLORS.GRAY_500,
              paddingVertical: 12,
            }}
          />
        </View>
        <View style={styles.wrapInput}>
          <Text style={styles.label}>{Languages.register.password}</Text>
          <MyTextInput
            ref={refPass}
            placeHolder={Languages.register.enterPassword}
            containerInput={{
              width: '100%',
              borderBottomWidth: 1,
              borderBottomColor: COLORS.GRAY_200,
            }}
            onChangeText={(text, tags) => onChangeText(text, tags)}
            isPassword={true}
            value={pass}
            inputStyle={{
              fontFamily: Configs.FontFamily.semiBold,
              color: COLORS.GRAY_500,
              paddingVertical: 12,
            }}
          />
        </View>
        <Button
          buttonStyle="BLUE"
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
