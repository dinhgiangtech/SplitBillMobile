import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

interface ModalAddContactProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; email?: string; phone?: string }) => void;
}

const ModalAddContact: React.FC<ModalAddContactProps> = ({ visible, onClose, onSubmit }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!name.trim()) {
            setError(t('common.required'));
            return;
        }
        if (!email.trim() && !phone.trim()) {
            setError(t('common.required'));
            return;
        }
        setError('');
        onSubmit({ name: name.trim(), email: email.trim() || undefined, phone: phone.trim() || undefined });
        setName('');
        setEmail('');
        setPhone('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    <Text style={styles.title}>Thêm liên hệ mới</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Tên *"
                        value={name}
                        onChangeText={setName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    <Text style={{ alignSelf: 'center', color: '#888', marginVertical: 4 }}>hoặc</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Số điện thoại"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                    />
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.button} onPress={onClose}>
                            <Text style={styles.buttonText}>Hủy</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={handleSubmit}>
                            <Text style={[styles.buttonText, { color: '#fff' }]}>Lưu</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center'
    },
    modal: {
        width: '85%', backgroundColor: '#fff', borderRadius: 12, padding: 20, elevation: 5
    },
    title: {
        fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center'
    },
    input: {
        borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 16
    },
    error: {
        color: 'red', marginBottom: 8, textAlign: 'center'
    },
    actions: {
        flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12
    },
    button: {
        paddingVertical: 8, paddingHorizontal: 18, borderRadius: 6, marginLeft: 8, backgroundColor: '#eee'
    },
    buttonPrimary: {
        backgroundColor: '#007AFF'
    },
    buttonText: {
        fontSize: 16
    }
});

export default ModalAddContact;
