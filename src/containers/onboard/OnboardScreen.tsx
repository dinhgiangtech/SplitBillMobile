import { observer } from 'mobx-react';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
    GraphRequest,
    GraphRequestManager
} from 'react-native-fbsdk-next';

import Logo from '@/assets/icons/logo.svg';
import { Configs } from '@/commons/Configs';
import Languages from '@/commons/Languages';
import ScreenNames from '@/commons/ScreenNames';
import { Touchable } from '@/components';
import Navigator from '@/routers/Navigator';
import { COLORS } from '@/theme';

const OnboardScreen = observer(() => {
    const [token, setToken] = useState('');
    const [userId, setUserId] = useState('');

    const _responseInfoCallback = (error: any, result: any) => {
        if (error) {
            // eslint-disable-next-line no-console
            console.log('Error fetching data: ' + error.toString());
        } else {
            // eslint-disable-next-line no-console
            console.log('Success fetching data: ' + JSON.stringify(result));
        }
    };

    useEffect(() => {
        if (token) {
            // get list friends
            // const infoRequest = new GraphRequest(`${userId}/friends`, null, (error, result) =>
            //   _responseInfoCallback(error, result),
            // );
            const infoRequest = new GraphRequest(
                '/me?fields=id,name,email,picture',
                undefined,
                _responseInfoCallback,
            );
            // Start the graph request.
            new GraphRequestManager().addRequest(infoRequest).start();
        }
    }, [token]);

    const renderButtonRegister = useCallback(() => {
        return (
            <Touchable
                onPress={() => Navigator.pushScreen(ScreenNames.register)}
                style={styles.btRegister}>
                <Text style={styles.txtRegister}>{Languages.onboard.register}</Text>
            </Touchable>
        );
    }, [token, userId]);

    const renderButtonLogin = useCallback(() => {
        return (
            <Touchable
                onPress={() => Navigator.pushScreen(ScreenNames.login)}
                style={styles.btLogin}>
                <Text style={styles.txtLo}>{Languages.onboard.login}</Text>
            </Touchable>
        );
    }, []);

    // eslint-disable-next-line no-console
    // console.log('token', token);

    const renderItem = useCallback((txt: string, action: () => void) => {
        return (
            <Touchable
                style={{
                    marginHorizontal: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: COLORS.GRAY_500
                }}>
                <Text style={styles.txtItem}>{txt}</Text>
            </Touchable>
        );
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.block}>
                <Logo width={189} height={65} />
                {renderButtonRegister()}
                {renderButtonLogin()}
                <View style={styles.policy}>
                    {renderItem(Languages.onboard.policy, () => {
                        // eslint-disable-next-line no-console
                        console.log();
                    })}
                    {renderItem(Languages.onboard.privacy, () => {
                        // eslint-disable-next-line no-console
                        console.log();
                    })}
                    {renderItem(Languages.onboard.contact, () => {
                        // eslint-disable-next-line no-console
                        console.log();
                    })}
                    {/*
                    <LoginButton
                        onLoginFinished={(error, result) => {
                            // eslint-disable-next-line no-console
                            console.log(error);
                            // eslint-disable-next-line no-console
                            console.log('result', result);
                            if (error) {
                                // eslint-disable-next-line no-console
                                console.log('login has error: ' + (result as any).error);
                            } else if (result.isCancelled) {
                                // eslint-disable-next-line no-console
                                console.log('login is cancelled.');
                            } else {
                                AccessToken.getCurrentAccessToken().then(data => {
                                    // eslint-disable-next-line no-console
                                    console.log(data);
                                    if (data) {
                                        // eslint-disable-next-line no-console
                                        console.log(data.accessToken.toString());
                                    }
                                });
                            }
                        }}
                        onLogoutFinished={() => {
                            // eslint-disable-next-line no-console
                            console.log('logout.');
                        }}
                    />
                    */}
                </View>
            </View>
        </View>
    );
});

export default OnboardScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center'
    },
    block: {
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 16
    },
    btRegister: {
        backgroundColor: COLORS.BLUE_500,
        width: '100%',
        paddingVertical: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginTop: 60
    },
    txtRegister: {
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_50,
        fontSize: Configs.FontSize.size16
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
        borderColor: COLORS.BLUE_500
    },
    txtLo: {
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.BLUE_500,
        fontSize: Configs.FontSize.size16
    },
    policy: {
        flexDirection: 'row',
        marginTop: 20
    },
    txtItem: {
        fontFamily: Configs.FontFamily.bold,
        color: COLORS.GRAY_500,
        fontSize: Configs.FontSize.size13
    }
});
