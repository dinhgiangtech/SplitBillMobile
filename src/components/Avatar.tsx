import React from 'react';

import { View, Text, Image, StyleSheet, StyleProp, ViewStyle } from 'react-native';

import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';

// Bộ màu của Telegram
const AVATAR_COLORS = [
    { background: '#FF885F', text: '#FFFFFF' }, // Cam
    { background: '#A695E7', text: '#FFFFFF' }, // Tím
    { background: '#7BC862', text: '#FFFFFF' }, // Xanh lá
    { background: '#6EC9CB', text: '#FFFFFF' }, // Xanh ngọc
    { background: '#65B4F6', text: '#FFFFFF' }, // Xanh dương
    { background: '#E57979', text: '#FFFFFF' }, // Đỏ
    { background: '#FFB743', text: '#FFFFFF' }  // Vàng
];

interface AvatarProps {
    name: string;
    avatar?: string;
    size?: number;
    style?: StyleProp<ViewStyle>;
}

const Avatar = ({ name, avatar, size = 40, style }: AvatarProps) => {
    const containerStyle = {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: size * 0.05
    };

    const textStyle = {
        fontSize: size * 0.35,
        fontFamily: Configs.FontFamily.semiBold
    };

    const getInitials = (inputName: string) => {
        if (!inputName || typeof inputName !== 'string') return '?';
        
        const words = inputName.trim().split(' ').filter(word => word.length > 0);
        
        if (words.length === 0) return '?';
        if (words.length === 1) return words[0].charAt(0).toUpperCase();
        return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
    };

    // Chọn màu dựa trên tên
    const getColorIndex = (inputName: string) => {
        let hash = 0;
        for (let i = 0; i < inputName?.length; i++) {
            hash = inputName.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % AVATAR_COLORS.length;
        return index;
    };

    const colorIndex = getColorIndex(name);
    const avatarColor = AVATAR_COLORS[colorIndex];

    return (
        <View style={[
            styles.container,
            containerStyle,
            { backgroundColor: avatarColor.background },
            style
        ]}>
            {avatar ? (
                <Image 
                    source={{uri: avatar}} 
                    style={[styles.image, containerStyle]}
                />
            ) : (
                <Text style={[
                    styles.text,
                    textStyle,
                    { color: avatarColor.text }
                ]}>
                    {getInitials(name)}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: COLORS.WHITE
    },
    image: {
        backgroundColor: COLORS.BLUE_50
    },
    text: {
        textAlign: 'center'
    }
});

export default Avatar;
