import React, { useState } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
    KeyboardAvoidingView, Platform, ScrollView, TextInput,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

export default function LoginScreen({ navigation }) {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            await login(email.trim(), password);
        } catch (err) {
            Alert.alert('Login Failed', err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (demoEmail) => {
        setEmail(demoEmail);
        setPassword('password123');
    };

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <Text style={styles.logo}>🛍️</Text>
                    <Text style={styles.title}>MicroMarket</Text>
                    <Text style={styles.subtitle}>Sign in to your account</Text>
                </View>

                {/* Demo buttons */}
                <View style={styles.demoRow}>
                    <TouchableOpacity style={styles.demoBtn} onPress={() => fillDemo('alice@marketplace.com')}>
                        <Text style={styles.demoBtnText}>Demo: Alice</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.demoBtn} onPress={() => fillDemo('bob@marketplace.com')}>
                        <Text style={styles.demoBtnText}>Demo: Bob</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="alice@marketplace.com"
                            placeholderTextColor={COLORS.textMuted}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.passwordRow}>
                            <TextInput
                                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="••••••••"
                                placeholderTextColor={COLORS.textMuted}
                                secureTextEntry={!showPass}
                            />
                            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                                <Text style={styles.eyeText}>{showPass ? '🙈' : '👁️'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin} disabled={loading}>
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.btnPrimaryText}>Sign In</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={styles.switchText}>
                            Don't have an account? <Text style={styles.switchLink}>Sign up</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg },
    header: { alignItems: 'center', marginBottom: SPACING.xl },
    logo: { fontSize: 64, marginBottom: SPACING.sm },
    title: {
        fontSize: 32, fontWeight: '800', color: COLORS.accent,
        letterSpacing: -1, marginBottom: SPACING.xs,
    },
    subtitle: { fontSize: 16, color: COLORS.textSecondary },
    demoRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
    demoBtn: {
        flex: 1, padding: SPACING.sm, borderRadius: RADIUS.md,
        borderWidth: 1, borderColor: COLORS.border, alignItems: 'center',
        backgroundColor: COLORS.bgCard,
    },
    demoBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '500' },
    form: { gap: SPACING.md },
    inputGroup: { gap: SPACING.xs },
    label: { fontSize: 14, fontWeight: '500', color: COLORS.textSecondary },
    input: {
        backgroundColor: COLORS.bgInput, borderWidth: 1, borderColor: COLORS.border,
        borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.textPrimary,
        fontSize: 15, marginBottom: 0,
    },
    passwordRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
    eyeBtn: {
        padding: SPACING.sm, backgroundColor: COLORS.bgInput, borderWidth: 1,
        borderColor: COLORS.border, borderRadius: RADIUS.md,
    },
    eyeText: { fontSize: 18 },
    btnPrimary: {
        backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
        padding: SPACING.md + 2, alignItems: 'center', marginTop: SPACING.sm,
    },
    btnPrimaryText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
    switchText: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 14, marginTop: SPACING.sm },
    switchLink: { color: COLORS.accent, fontWeight: '600' },
});
