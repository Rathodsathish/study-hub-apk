import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function LoginScreen({ navigation }) {
    const auth = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            return Alert.alert('Missing fields', 'Please enter your email and password.');
        }
        setLoading(true);
        try {
            const res = await authAPI.login({ email: email.toLowerCase().trim(), password });
            // auth.login() persists to AsyncStorage AND updates context → navigator re-renders
            await auth.login(res.token, res.user);
        } catch (err) {
            Alert.alert('Login Failed', err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={s.wrapper} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
                {/* Hero */}
                <View style={s.hero}>
                    <Text style={s.logo}>🎓</Text>
                    <Text style={s.appName}>StudyHub</Text>
                    <Text style={s.tagline}>One College. One Platform. Smarter Learning.</Text>
                </View>

                {/* Card */}
                <View style={s.card}>
                    <Text style={s.cardTitle}>Welcome Back</Text>
                    <Text style={s.cardSub}>Sign in with your college email</Text>

                    <Text style={s.label}>College Email</Text>
                    <TextInput
                        style={s.input}
                        placeholder="yourname@college.edu"
                        placeholderTextColor="#aaa"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Text style={s.label}>Password</Text>
                    <TextInput
                        style={s.input}
                        placeholder="••••••••"
                        placeholderTextColor="#aaa"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Sign In</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={s.link}>Don't have an account? <Text style={s.linkBold}>Register</Text></Text>
                    </TouchableOpacity>
                </View>

                <Text style={s.notice}>
                    🔒 Access restricted to verified college members only
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: '#f0f4ff' },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    hero: { alignItems: 'center', marginBottom: 32 },
    logo: { fontSize: 64 },
    appName: { fontSize: 32, fontWeight: '800', color: BRAND, marginTop: 8 },
    tagline: { fontSize: 13, color: '#666', marginTop: 4, textAlign: 'center' },
    card: { backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 4, shadowOpacity: 0.08, shadowRadius: 12 },
    cardTitle: { fontSize: 22, fontWeight: '700', color: '#1a1a2e', marginBottom: 4 },
    cardSub: { fontSize: 13, color: '#888', marginBottom: 20 },
    label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 12 },
    input: { borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 10, padding: 14, fontSize: 15, color: '#222', backgroundColor: '#fafafa' },
    btn: { backgroundColor: BRAND, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
    btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    link: { textAlign: 'center', marginTop: 16, color: '#666', fontSize: 13 },
    linkBold: { color: BRAND, fontWeight: '700' },
    notice: { textAlign: 'center', color: '#999', fontSize: 11, marginTop: 20 },
});
