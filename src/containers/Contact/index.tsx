import { HeaderBar } from '@/components';
import React, {useEffect} from 'react';
import {View, Text, PermissionsAndroid, Platform} from 'react-native';
import Contacts from 'react-native-contacts';

export default function ContactScreen() {
  const [contacts, setContacts] = React.useState<Contacts.Contact[] | null>(
    null,
  );
  useEffect(() => {
    if (Platform.OS === 'android') {
      PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS, {
        title: 'Contacts',
        message: 'ContactsList app would like to access your contacts.',
        buttonPositive: 'Accept',
      }).then(value => {
        if (value === 'granted') {
          Contacts.getAll().then(setContacts);
        }
      });
    } else {
      Contacts.getAll().then(setContacts);
    }
  }, []);

  console.log(contacts);
  return (
    <View>
      <HeaderBar title='Bạn bè' hasBack exitApp={false}/>
    </View>
  );
}
