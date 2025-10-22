import React, {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState
} from 'react';
import {
    Animated,
    Text,
    TextInput,
    TextStyle,
    TouchableOpacity,
    View
} from 'react-native';

import {isIOS} from '@/commons/Configs';
import {COLORS} from '@/theme';
import Validate from '@/utils/Validate';
import {Touchable} from '../touchable';
import {myTextFieldStyle} from './styles';
import {TextFieldActions, TextFieldProps, TypeKeyBoard} from './types';
import HidePwd from '@/assets/icons/ic_hidepwd.svg';
import ShowPwd from '@/assets/icons/ic_showpwd.svg';

export const MyTextInput = forwardRef<TextFieldActions, TextFieldProps>(
    (
        {
            keyboardType = 'DEFAULT',
            value,
            placeHolder,
            isPassword,
            disabled,
            inputStyle,
            inputStylePwDIcon,
            hideIconClear = false,
            onChangeText,
            onEndEditing,
            maxLength,
            multiline,
            leftIcon,
            onFocusCallback,
            containerInput,
            rightIcon,
            iconSize,
            testID,
            autoFocus,
            onKeyPress,
            placeHolderColor,
            defaultValue
        }: TextFieldProps,
        ref?: any,
    ) => {
        useImperativeHandle(ref, () => ({
            setValue,
            fillValue,
            getValue,
            focus,
            blur
            // setErrorMsg
        }));
        const [isShowPwd, setIsShowPwd] = useState<boolean>(false);
        const [isFocusing, setFocus] = useState<boolean>(false);
        const [textfieldVal, setTextfieldVal] = useState<string>(`${value || ''}`);
        const [errMsg, setErrMsg] = useState<string>('');
        const [animation] = useState(new Animated.Value(0));

        const styles = myTextFieldStyle();

        const orgTextInput = useRef<TextInput>(null);
        useImperativeHandle(ref, () => ({
            setValue,
            fillValue,
            getValue,
            focus,
            blur,
            setErrorMsg
        }));

        const defInputProps = {
            keyboardType:
        TypeKeyBoard[
            keyboardType === 'NUMBER'
                ? isIOS
                    ? keyboardType
                    : 'NUMERIC'
                : keyboardType
        ],
            editable: !disabled
        };

        // useEffect(() => {
        //     if (onKeyPress) {
        //         onKeyPress(testID,testID);
        //     }
        // }, [onKeyPress, testID]);

        useEffect(() => {
            if (onChangeText) {
                onChangeText(textfieldVal, placeHolder || testID);
            }
        }, [onChangeText, placeHolder, testID, textfieldVal]);

        const getValue = useCallback(() => {
            return textfieldVal.trim();
        }, [textfieldVal]);

        const setValue = useCallback(
            text => {
                if (maxLength) {
                    text = `${text}`.slice(0, maxLength);
                }
                setTextfieldVal(text);
                setErrMsg('');
            },
            [maxLength],
        );

        const fillValue = useCallback(
            text => {
                setValue(text);
            },
            [setValue],
        );

        useEffect(() => {
            if (!Validate.isEmpty(value)) {
                setValue(value);
            }
        }, [setValue, value]);

        const focus = useCallback(() => {
            if (orgTextInput.current) {
                orgTextInput.current?.focus();
            }
        }, []);

        const blur = useCallback(() => {
            if (orgTextInput.current) {
                orgTextInput.current?.blur();
            }
        }, []);

        const eventTextChange = useCallback(
            (text: string) => {
                setValue(text);
            },
            [setValue],
        );

        const eventEndEditing = useCallback(() => {
            if (onEndEditing) {
                onEndEditing(`${textfieldVal}`, placeHolder);
            }
        }, [onEndEditing, placeHolder, textfieldVal]);

        const onFocus = useCallback(() => {
            onFocusCallback?.(placeHolder);
            setFocus(true);
        }, [onFocusCallback, placeHolder]);

        const onBlur = useCallback(() => {
            setFocus(false);
        }, []);

        const eventClearText = useCallback(() => {
            eventTextChange('');
        }, [eventTextChange]);
        const onPressPwd = useCallback(() => {
            setIsShowPwd(last => !last);
        }, []);
        const errorMessage = useMemo(() => {
            const paddingText = {paddingBottom: 0};
            if (!Validate.isStringEmpty(errMsg)) {
                return (
                    <View style={paddingText}>
                        <Text style={styles.errorMessage}>{errMsg}</Text>
                    </View>
                );
            }
            return null;
        }, [errMsg, styles.errorMessage]);
        const startShake = useCallback(() => {
            Animated.sequence([
                Animated.timing(animation, {
                    toValue: 10,
                    duration: 50,
                    useNativeDriver: true
                }),
                Animated.timing(animation, {
                    toValue: -10,
                    duration: 50,
                    useNativeDriver: true
                }),
                Animated.timing(animation, {
                    toValue: 10,
                    duration: 50,
                    useNativeDriver: true
                }),
                Animated.timing(animation, {
                    toValue: 0,
                    duration: 50,
                    useNativeDriver: true
                })
            ]).start();
        }, [animation]);
        const setErrorMsg = useCallback(
            (msg: string) => {
                if (Validate.isStringEmpty(msg)) {
                    return;
                }
                setErrMsg(msg);
                startShake();
            },
            [startShake],
        );
        const containerInputWithError = useMemo(() => {
            if (!Validate.isStringEmpty(errMsg)) {
                return [containerInput, { borderBottomColor: '#FF3B30' }];
            }
            return containerInput;
        }, [containerInput, errMsg]);
        return (
            <>
                <Animated.View style={containerInputWithError} ref={ref}>
                    <View style={styles.flexRow}>
                        {/* {leftIcon && <IconTienngay name={leftIcon} />} */}
                        <TextInput
                            ref={orgTextInput}
                            {...defInputProps}
                            style={[styles.inputStyle, inputStyle]}
                            placeholder={placeHolder}
                            placeholderTextColor={placeHolderColor || COLORS.GRAY_100}
                            selectionColor={COLORS.BLUE_500}
                            numberOfLines={1}
                            secureTextEntry={isShowPwd ? !isPassword : isPassword}
                            autoCorrect={false}
                            autoCapitalize="none"
                            value={`${textfieldVal}`}
                            maxLength={maxLength}
                            multiline={multiline}
                            returnKeyType={multiline ? 'next' : 'done'}
                            onChangeText={eventTextChange}
                            onKeyPress={onKeyPress}
                            onEndEditing={eventEndEditing}
                            onFocus={onFocus}
                            onBlur={onBlur}
                            editable={!disabled}
                            testID={testID}
                            autoFocus={autoFocus}
                            defaultValue={defaultValue}
                        />
                        {isPassword && (
                            <TouchableOpacity
                                style={[styles.icPwd, inputStylePwDIcon]}
                                onPress={onPressPwd}>
                                {!isShowPwd ? (
                                    <ShowPwd width={18} height={18} />
                                ) : (
                                    <HidePwd width={18} height={18} />
                                )}
                            </TouchableOpacity>
                        )}
                        {/* {!disabled && iconClearText}
                        {rightIcon && <IconTienngay name={rightIcon} style={rightIconStyle} />}
                        {isPassword && <Touchable style={[styles.icPwd,inputStylePwDIcon]} onPress={onPressPwd}>
                            {!isShowPwd ? <ShowPwd /> : <HidePwd />}
                        </Touchable>} */}
                    </View>
                </Animated.View>
                {errorMessage}
            </>
        );
    },
);
