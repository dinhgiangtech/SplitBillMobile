import {HeaderBar, Touchable} from '@/components';
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import IcDocs from '@/assets/icons/ic_docs.svg';
import IcLink from '@/assets/icons/ic_link_alt.svg';
import IcUser from '@/assets/icons/ic_user_plus.svg';

import {COLORS} from '@/theme';
import {Configs} from '@/commons/Configs';

export default function GroupDetailScreen() {
  const renderTopBar = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 16,
          alignItems: 'center',
          paddingHorizontal: 16,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.GRAY_50,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <View style={styles.wrapIcon}>
            <IcDocs width={20} height={20} />
          </View>
          <Text style={[styles.txtGroupName, {color: COLORS.GRAY_800}]}>
            Dự án
          </Text>
        </View>
        <Touchable>
          <Text style={styles.txtGroupName}>Chỉnh sửa</Text>
        </Touchable>
      </View>
    );
  };
  const renderAction = () => {
    return (
      <View style={{paddingHorizontal: 16, paddingTop: 32}}>
        <Text style={styles.titleCenter}>Hội nhóm</Text>
        {renderItemAction(<IcUser width={24} height={24}/>, 'Thêm thành viên', () => console.log(''))}
        {renderItemAction(<IcLink width={24} height={24}/>, 'Mời thông qua link', () => console.log(''))}
      </View>
    );
  };
  const renderItemAction = (icon: any, title: string, action: () => void) => {
    return (
      <Touchable onPress={action} style={{flexDirection: 'row', alignItems: 'center', marginTop: 12}}>
        {icon}
        <Text style={styles.txt}>{title}</Text>
      </Touchable>
    );
  };
  return (
    <View style={styles.container}>
      <HeaderBar hasBack title="Nhóm" />
      {renderTopBar()}
      {renderAction()}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  wrapGroup: {
    backgroundColor: COLORS.GRAY_50,
    flexDirection: 'row',
    padding: 8,
    borderRadius: 22,
    marginLeft: 8,
  },
  txtGroupName: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size14,
    color: COLORS.BLUE_500,
  },
  wrapIcon: {
    backgroundColor: COLORS.BLUE_200,
    width: 34,
    height: 34,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  titleCenter: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size16,
    color: COLORS.GRAY_800,
  },
  txt: {
    fontFamily: Configs.FontFamily.bold,
    fontSize: Configs.FontSize.size12,
    color: COLORS.GRAY_500,
    marginLeft: 12,
  },
});
