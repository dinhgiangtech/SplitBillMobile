/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from '@/routers/Routers';
import {name as appName} from './app.json';
import {Settings} from 'react-native-fbsdk-next';
import Reactotron from "reactotron-react-native";

Reactotron.configure() // controls connection & communication settings
  .useReactNative() // add all built-in react native plugins
  .connect(); // let's connect!
// Setting the facebook app id using setAppID
// Remember to set CFBundleURLSchemes in Info.plist on iOS if needed
Settings.setAppID('1023403939897081');
AppRegistry.registerComponent(appName, () => App);
