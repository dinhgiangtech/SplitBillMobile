import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TextInputProps,
} from 'react-native';
import React, {useEffect, useRef} from 'react';
import {HeaderBar, Touchable} from '@/components';
import {COLORS} from '@/theme';
import {Configs} from '@/commons/Configs';
import IcDocs from '@/assets/icons/ic_docs.svg';
// import useKeyboardHeight from 'react-native-use-keyboard-height';
import IcDate from '@/assets/icons/ic_date.svg';
import IcProject from '@/assets/icons/ic_project.svg';
import IcCamera from '@/assets/icons/ic_camera.svg';
import IcDescription from '@/assets/icons/ic_description.svg';

const AddExpenseScreen = () => {
  const refInputDes = useRef<TextInput>(null);
  const refInputName = useRef<TextInput>(null);
//   const keyboardHeight = useKeyboardHeight();
//   console.log(keyboardHeight);

  useEffect(() => {
    refInputName?.current?.focus();
  }, []);

  const renderGroupAdded = () => {
    return (
      <View style={[styles.wrapGroupAdded, {borderBottomWidth: 1}]}>
        <Text style={styles.txtTitle}>Với bạn và:</Text>
        <TextInput
          ref={refInputName}
          placeholderTextColor={COLORS.GRAY_500}
          placeholder="Nhập tên, email, số điện thoại"
          style={{
            fontSize: Configs.FontSize.size14,
            flex: 1,
            fontFamily: Configs.FontFamily.semiBold,
            marginTop: 3,
            color: COLORS.GRAY_800,
          }}
        />
        {/* <View style={styles.wrapGroup}>
          <View style={styles.wrapIcon}>
            <IcDocs width={14} height={14} />
          </View>
          <Text style={styles.txtGroupName}>Tất cả nhóm cafe</Text>
        </View> */}
      </View>
    );
  };

  const renderForm = () => {
    return (
      <View style={{paddingHorizontal: 60, paddingTop: 60}}>
        <View style={styles.wrapInput}>
          <View
            style={[
              styles.wrapIcon,
              {width: 45, height: 45, borderRadius: 25},
            ]}>
            <IcDocs width={20} height={20} />
          </View>
          <View style={{flex: 1}}>
            <TextInput
              ref={refInputDes}
              placeholderTextColor={COLORS.GRAY_500}
              placeholder="Nhập mô tả"
              style={styles.input}
            />
            <View style={styles.line}></View>
          </View>
        </View>
        <View style={styles.wrapInput}>
          <View
            style={[
              styles.wrapIcon,
              {width: 45, height: 45, borderRadius: 25},
            ]}>
            <Text
              style={{
                fontFamily: Configs.FontFamily.bold,
                fontSize: Configs.FontSize.size16,
                textDecorationLine: 'underline',
              }}>
              đ
            </Text>
          </View>
          <View style={{flex: 1}}>
            <TextInput
              placeholderTextColor={COLORS.GRAY_500}
              placeholder="0.0"
              style={styles.input}
            />
            <View style={styles.line}></View>
          </View>
        </View>
      </View>
    );
  };

  const renderSplit = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 60,
          marginTop: 16,
        }}>
        <Touchable style={styles.wrapButton}>
          <Text style={styles.txtTitle}>Bạn</Text>
        </Touchable>
        <Text style={styles.txtTitle}>thanh toán và</Text>
        <Touchable style={[styles.wrapButton, {marginLeft: 8}]}>
          <Text style={styles.txtTitle}>chia đều</Text>
        </Touchable>
      </View>
    );
  };
  const renderBottom = () => {
    return (
      <View style={{flex: 1, justifyContent: 'flex-end'}}>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderTopWidth: 1,
            borderColor: COLORS.GRAY_100,
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row'}}>
            <Touchable
              style={{
                flexDirection: 'row',
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderWidth: 1,
                borderColor: COLORS.GRAY_100,
                borderRadius: 8,
                alignItems:"center"
              }}>
              <IcDate width={16} height={16} />
              <Text
                style={{
                  fontSize: Configs.FontSize.size14,
                  color: COLORS.GRAY_500,
                  fontFamily: Configs.FontFamily.semiBold,
                  marginLeft: 4,
                }}>
                Hôm nay
              </Text>
            </Touchable>
            <Touchable
              style={{
                flexDirection: 'row',
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderWidth: 1,
                borderColor: COLORS.GRAY_100,
                borderRadius: 8,
                marginLeft: 4,
                alignItems:"center"
              }}>
              <IcProject width={16} height={16} />
              <Text
                style={{
                  fontSize: Configs.FontSize.size14,
                  color: COLORS.GRAY_500,
                  fontFamily: Configs.FontFamily.semiBold,
                  marginLeft: 4,
                }}>
                Dự án
              </Text>
            </Touchable>
          </View>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Touchable>
              <IcCamera />
            </Touchable>
            <Touchable style={{marginLeft: 16}}>
              <IcDescription />
            </Touchable>
          </View>
        </View>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <HeaderBar
        title="Thêm khoản chi tiêu"
        hasBack
        hasBorder={false}
        rightComponent={
          <Touchable>
            <Text style={styles.txtSave}>Lưu</Text>
          </Touchable>
        }
      />
      {renderGroupAdded()}
      {renderForm()}
      {renderSplit()}
      {renderBottom()}
    </View>
  );
};

export default AddExpenseScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  txtSave: {
    fontSize: Configs.FontSize.size16,
    color: COLORS.BLUE_500,
    fontFamily: Configs.FontFamily.bold,
  },
  txtGroupName: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size14,
    color: COLORS.GRAY_800,
  },
  wrapIcon: {
    backgroundColor: COLORS.BLUE_200,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  txtTitle: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size14,
    color: COLORS.GRAY_800,
  },
  wrapGroup: {
    backgroundColor: COLORS.GRAY_50,
    flexDirection: 'row',
    padding: 8,
    borderRadius: 22,
    marginLeft: 8,
  },
  wrapGroupAdded: {
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: COLORS.GRAY_50,
    paddingBottom: 16,
  },
  input: {
    flex: 1,
    fontSize: Configs.FontSize.size16,
    height: 42,
    marginLeft: 8,
    fontFamily: Configs.FontFamily.regular,
    color: COLORS.GRAY_500,
  },
  wrapInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  line: {
    height: 2,
    width: '100%',
    backgroundColor: COLORS.GRAY_100,
    marginLeft: 8,
    borderRadius: 5,
  },
  wrapButton: {
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
    marginRight: 8,
    borderColor: COLORS.GRAY_100,
    paddingHorizontal: 12,
  },
});
