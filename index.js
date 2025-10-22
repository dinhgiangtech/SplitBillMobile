/**
 * @format
 */

import {AppRegistry} from 'react-native';
import {Settings} from 'react-native-fbsdk-next';
import Reactotron from 'reactotron-react-native';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import '@formatjs/intl-getcanonicallocales/polyfill';
import '@formatjs/intl-locale/polyfill';
import '@formatjs/intl-pluralrules/locale-data/en';
import '@formatjs/intl-pluralrules/locale-data/vi';

import {name as appName} from './app.json';
import App from '@/routers/Routers';
import {configGoogleSignIn} from '@/commons/constants';
import messaging from '@react-native-firebase/messaging';

Reactotron.configure() // controls connection & communication settings
  .useReactNative() // add all built-in react native plugins
  .connect(); // let's connect!
// Setting the facebook app id using setAppID
// Remember to set CFBundleURLSchemes in Info.plist on iOS if needed
Settings.setAppID('1023403939897081');
GoogleSignin.configure(configGoogleSignIn);
// messaging.setBackgroundMessageHandler(async remoteMessage => {
//   console.log('Message handled in the background!', remoteMessage);
// });

// messaging().onNotificationOpenedApp(remoteMessage => {
//   console.log(
//     'Notification caused app to open from background state:',
//     remoteMessage,
//   );
// });
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);
});
AppRegistry.registerComponent(appName, () => App);
