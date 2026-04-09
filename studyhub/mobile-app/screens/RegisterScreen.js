import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    KeyboardAvoidingView, Platform, ScrollView, Alert,
    ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const ROLES = ['student', 'teacher'];

export default function RegisterScreen({ navigation }) {
    const auth = useAuth();
    const [form, setForm] = useState({
        name: '', email: '', password: '', confirmPassword: '',
        role: 'student', collegeName: '', studentId: '', teacherId: '',
    });
    const [loading, setLoading] = useState(false);

    const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

    const handleRegister = async () => {
        const { name, email, password, confirmPassword, role, collegeName, studentId, teacherId } = form;
        if (!name || !email || !password || !collegeName) {
            return Alert.alert('Missing Fields', 'Please fill in all required fields.');
        }
        if (password !== confirmPassword) {
            return Alert.alert('Password Mismatch', 'Passwords do not match.');
        }
        if (role === 'student' && !studentId) {
            return Alert.alert('Missing Field', 'Student ID is required.');
        }
        if (role === 'teacher' && !teacherId) {
            return Alert.alert('Missing Field', 'Teacher ID is required.');
        }

        setLoading(true);
        try {
            const res = await authAPI.register({ name, email: email.toLowerCase().trim(), password, role, collegeName, studentId, teacherId });
            // auth.login() persists to AsyncStorage AND updates context → navigator re-renders
            await auth.login(res.token, res.user);
        } catch (err) {
            Alert.alert('Registration Failed', err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={s.wrapper} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
                <Text style={s.title}>🎓 Create Account</Text>
                <Text style={s.subtitle}>Use your official college email to register</Text>

                <View style={s.notice}>
                    <Text style={s.noticeText}>
                        ⚠️ This platform is restricted to verified members of registered colleges only. Please use your official college email ID to continue.
                    </Text>
                </View>

                {[
                    { label: 'Full Name *', key: 'name', placeholder: 'John Doe' },
                    { label: 'College Email *', key: 'email', placeholder: 'you@college.edu', keyboard: 'email-address' },
                    { label: 'College Name *', key: 'collegeName', placeholder: 'ABC College' },
                    { label: 'Password *', key: 'password', placeholder: '••••••••', secure: true },
                    { label: 'Confirm Password *', key: 'confirmPassword', placeholder: '••••••••', secure: true },
                ].map(({ label, key, placeholder, keyboard, secure }) => (
                    <View key={key}>
                        <Text style={s.label}>{label}</Text>
                        <TextInput
                            style={s.input}
                            placeholder={placeholder}
                            placeholderTextColor="#aaa"
                            value={form[key]}
                            onChangeText={(v) => update(key, v)}
                            keyboardType={keyboard || 'default'}
                            autoCapitalize={key === 'email' ? 'none' : 'words'}
                            secureTextEntry={!!secure}
                        />
                    </View>
                ))}

                {/* Role selector */}
                <Text style={s.label}>Role *</Text>
                <View style={s.roleRow}>
                    {ROLES.map((r) => (
                        <TouchableOpacity
                            key={r}
                            style={[s.roleBtn, form.role === r && s.roleActive]}
                            onPress={() => update('role', r)}
                        >
                            <Text style={[s.roleTxt, form.role === r && s.roleActiveTxt]}>
                                {r === 'student' ? '👨‍🎓 Student' : '👩‍🏫 Teacher'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {form.role === 'student' && (
                    <>
                        <Text style={s.label}>Student ID *</Text>
                        <TextInput style={s.input} placeholder="S2024001" placeholderTextColor="#aaa" value={form.studentId} onChangeText={(v) => update('studentId', v)} />
                    </>
                )}
                {form.role === 'teacher' && (
                    <>
                        <Text style={s.label}>Teacher ID *</Text>
                        <TextInput style={s.input} placeholder="T2024001" placeholderTextColor="#aaa" value={form.teacherId} onChangeText={(v) => update('teacherId', v)} />
                    </>
                )}

                <TouchableOpacity style={s.btn} onPress={handleRegister} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Register</Text>}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={s.link}>Already have an account? <Text style={s.linkBold}>Sign In</Text></Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: '#f0f4ff' },
    scroll: { padding: 24, paddingTop: 60 },
    title: { fontSize: 26, fontWeight: '800', color: '#1a1a2e', marginBottom: 4 },
    subtitle: { fontSize: 13, color: '#666', marginBottom: 16 },
    notice: { backgroundColor: '#fff3cd', borderRadius: 10, padding: 14, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#f5a623' },
    noticeText: { fontSize: 12, color: '#856404', lineHeight: 18 },
    label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 14 },
    input: { borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 10, padding: 14, fontSize: 15, color: '#222', backgroundColor: '#fff' },
    roleRow: { flexDirection: 'row', gap: 12, marginTop: 6 },
    roleBtn: { flex: 1, borderWidth: 1.5, borderColor: '#ddd', borderRadius: 10, padding: 14, alignItems: 'center' },
    roleActive: { borderColor: BRAND, backgroundColor: '#e8f0fe' },
    roleTxt: { color: '#666', fontWeight: '600' },
    roleActiveTxt: { color: BRAND },
    btn: { backgroundColor: BRAND, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 28 },
    btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    link: { textAlign: 'center', marginTop: 16, color: '#666', fontSize: 13, marginBottom: 32 },
    linkBold: { color: BRAND, fontWeight: '700' },
});
