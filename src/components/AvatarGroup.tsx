import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

import { COLORS } from '@/theme';
import { Configs } from '@/commons/Configs';
import IcPlane from '@/assets/icons/plane-solid.svg';
import IcHome from '@/assets/icons/home-solid.svg';
import IcCouple from '@/assets/icons/heart-solid.svg';
import IcParty from '@/assets/icons/beer-solid.svg';
import IcCompany from '@/assets/icons/work-solid.svg';
import IcOther from '@/assets/icons/pen-solid.svg';

const CATEGORY_ICONS = {
    Trip: IcPlane,
    Home: IcHome,
    Couple: IcCouple,
    Party: IcParty,
    Company: IcCompany,
    Other: IcOther
};

const CATEGORY_COLORS = {
    Trip: {
        background: '#E3F2FD',
        icon: '#1E88E5'
    },
    Home: {
        background: '#E8F5E9',
        icon: '#43A047'
    },
    Couple: {
        background: '#FCE4EC',
        icon: '#E91E63'
    },
    Party: {
        background: '#FFF3E0',
        icon: '#FB8C00'
    },
    Company: {
        background: '#EDE7F6',
        icon: '#5E35B1'
    },
    Other: {
        background: '#ECEFF1',
        icon: '#546E7A'
    }
};

interface Props {
    image?: string;
    name: string;
    category: keyof typeof CATEGORY_ICONS;
    size?: number;
}

const AvatarGroup = ({ image, name, category, size = 56 }: Props) => {
    const IconComponent = CATEGORY_ICONS[category];
    const categoryColor = CATEGORY_COLORS[category] || { background: COLORS.BLUE_50, icon: COLORS.BLUE_500 };

    const styles = StyleSheet.create({
        container: {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: categoryColor.background,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: 'rgba(0,0,0,0.05)',
            overflow: 'hidden',
            shadowColor: categoryColor.icon,
            shadowOffset: {
                width: 0,
                height: 2
            },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 3
        },
        image: {
            width: '100%',
            height: '100%',
            borderRadius: size / 2
        },
        placeholderText: {
            fontFamily: Configs.FontFamily.bold,
            fontSize: size * 0.5,
            color: categoryColor.icon
        },
        iconContainer: {
            width: size * 0.7,
            height: size * 0.7,
            justifyContent: 'center',
            alignItems: 'center'
        }
    });

    if (image) {
        return (
            <View style={styles.container}>
                <Image 
                    source={{ uri: image }} 
                    style={styles.image}
                    resizeMode="cover"
                />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {IconComponent ? (
                <View style={styles.iconContainer}>
                    <IconComponent 
                        width="100%" 
                        height="100%" 
                        fill={categoryColor.icon}
                    />
                </View>
            ) : (
                <Text style={styles.placeholderText}>
                    {name?.trim()?.charAt(0)?.toUpperCase() || ''}
                </Text>
            )}
        </View>
    );
};

export default AvatarGroup;
