import * as ReactNative from 'react-native';

declare module 'react-native' {
    export * from '@types/react-native';
    export default ReactNative;

    export interface ViewStyle {
        [key: string]: any;
    }

    export interface TextStyle {
        [key: string]: any;
    }

    export interface ImageStyle {
        [key: string]: any;
    }

    export const StyleSheet: {
        create<T extends { [key: string]: ViewStyle | TextStyle | ImageStyle }>(styles: T): T;
    };

    export const View: any;
    export const Text: any;
    export const TextInput: any;
    export const TouchableOpacity: any;
    export const Image: any;
    export const FlatList: any;
    export const SafeAreaView: any;
    export const Animated: any;
    export const TouchableWithoutFeedback: any;
    export const ActivityIndicator: any;

    export interface ListRenderItem<T> {
        (info: { item: T; index: number }): React.ReactElement | null;
    }
} 