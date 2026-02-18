import React, { useState } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
    KeyboardAvoidingView, Platform, ScrollView, TextInput,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

export default function RegisterScreen({ navigation }) {
    const { register } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    const getStrength = () => {
        const p = form.password;
        if (!p) return null;
        if (p.length < 6) return { level: 1, label: 'Weak', color: COLORS.error };
        if (p.length < 10) return { level: 2, label: 'Fair', color: COLORS.warning };
        return { level: 3, label: 'Strong', color: COLORS.success };
    };

    const handleRegister = async () => {
        if (!form.name || !form.email || !form.password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        if (form.password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }
        if (form.password !== form.confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }
        setLoading(true);
        try {
            await register(form.name.trim(), form.email.trim(), form.password);
        } catch (err) {
            Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const strength = getStrength();

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <Text style={styles.logo}>🛍️</Text>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join MicroMarket today</Text>
                </View>

                <View style={styles.form}>
                    {[
                        { key: 'name', label: 'Full Name', placeholder: 'Alice Johnson', type: 'default' },
                        { key: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email-address' },
                    ].map(({ key, label, placeholder, type }) => (
                        <View key={key} style={styles.inputGroup}>
                            <Text style={styles.label}>{label}</Text>
                            <TextInput
                                style={styles.input}
                                value={form[key]}
                                onChangeText={(v) => update(key, v)}
                                placeholder={placeholder}
                                placeholderTextColor={COLORS.textMuted}
                                keyboardType={type}
                                autoCapitalize={key === 'name' ? 'words' : 'none'}
                                autoCorrect={false}
                            />
                        </View>
                    ))}

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.passwordRow}>
                            <TextInput
                                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                                value={form.password}
                                onChangeText={(v) => update('password', v)}
                                placeholder="Min. 6 characters"
                                placeholderTextColor={COLORS.textMuted}
                                secureTextEntry={!showPass}
                            />
                            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                                <Text style={styles.eyeText}>{showPass ? '🙈' : '👁️'}</Text>
                            </TouchableOpacity>
                        </View>
                        {strength && (
                            <View style={styles.strengthRow}>
                                <View style={styles.strengthBar}>
                                    <View style={[styles.strengthFill, { width: `${(strength.level / 3) * 100}%`, backgroundColor: strength.color }]} />
                                </View>
                                <Text style={[styles.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Confirm Password</Text>
                        <TextInput
                            style={styles.input}
                            value={form.confirmPassword}
                            onChangeText={(v) => update('confirmPassword', v)}
                            placeholder="Repeat password"
                            placeholderTextColor={COLORS.textMuted}
                            secureTextEntry={!showPass}
                        />
                    </View>

                    <TouchableOpacity style={styles.btnPrimary} onPress={handleRegister} disabled={loading}>
                        {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.btnPrimaryText}>Create Account</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={styles.switchText}>
                            Already have an account? <Text style={styles.switchLink}>Sign in</Text>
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
    logo: { fontSize: 56, marginBottom: SPACING.sm },
    title: { fontSize: 28, fontWeight: '800', color: COLORS.accent, letterSpacing: -0.5, marginBottom: SPACING.xs },
    subtitle: { fontSize: 15, color: COLORS.textSecondary },
    form: { gap: SPACING.md },
    inputGroup: { gap: SPACING.xs },
    label: { fontSize: 14, fontWeight: '500', color: COLORS.textSecondary },
    input: {
        backgroundColor: COLORS.bgInput, borderWidth: 1, borderColor: COLORS.border,
        borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.textPrimary, fontSize: 15,
    },
    passwordRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
    eyeBtn: {
        padding: SPACING.sm, backgroundColor: COLORS.bgInput, borderWidth: 1,
        borderColor: COLORS.border, borderRadius: RADIUS.md,
    },
    eyeText: { fontSize: 18 },
    strengthRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 4 },
    strengthBar: { flex: 1, height: 4, backgroundColor: COLORS.border, borderRadius: 2, overflow: 'hidden' },
    strengthFill: { height: '100%', borderRadius: 2 },
    strengthLabel: { fontSize: 12, fontWeight: '600', width: 50 },
    btnPrimary: {
        backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
        padding: SPACING.md + 2, alignItems: 'center', marginTop: SPACING.sm,
    },
    btnPrimaryText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
    switchText: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 14, marginTop: SPACING.sm },
    switchLink: { color: COLORS.accent, fontWeight: '600' },
});
