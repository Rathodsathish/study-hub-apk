import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
    const auth = useAuth();
    const user = auth.user;

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout', style: 'destructive', onPress: async () => {
                    // auth.logout() clears AsyncStorage AND sets user=null → navigator re-renders to Login
                    await auth.logout();
                },
            },
        ]);
    };

    if (!user) return null;

    const initials = user.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <ScrollView style={s.wrap}>
            <View style={s.header}>
                <View style={s.avatar}>
                    <Text style={s.avatarText}>{initials}</Text>
                </View>
                <Text style={s.name}>{user.name}</Text>
                <View style={s.roleBadge}>
                    <Text style={s.roleBadgeText}>{user.role === 'teacher' ? '👩‍🏫 Teacher' : '👨‍🎓 Student'}</Text>
                </View>
            </View>

            <View style={s.section}>
                <Text style={s.sectionTitle}>Account Details</Text>
                {[
                    { label: 'Email', value: user.email },
                    { label: 'College', value: user.collegeName },
                    user.collegeDomain ? { label: 'Domain', value: `@${user.collegeDomain}` } : null,
                    user.studentId ? { label: 'Student ID', value: user.studentId } : null,
                    user.teacherId ? { label: 'Teacher ID', value: user.teacherId } : null,
                ].filter(Boolean).map(({ label, value }) => (
                    <View key={label} style={s.infoRow}>
                        <Text style={s.infoLabel}>{label}</Text>
                        <Text style={s.infoValue}>{value}</Text>
                    </View>
                ))}
            </View>

            <View style={s.section}>
                <Text style={s.sectionTitle}>Security</Text>
                <View style={s.infoRow}>
                    <Text style={s.infoLabel}>Authentication</Text>
                    <Text style={[s.infoValue, { color: '#2e7d32', fontWeight: '700' }]}>🔐 JWT Secured</Text>
                </View>
                <View style={s.infoRow}>
                    <Text style={s.infoLabel}>Access Level</Text>
                    <Text style={[s.infoValue, { textTransform: 'capitalize' }]}>{user.role}</Text>
                </View>
            </View>

            <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
                <Text style={s.logoutBtnText}>🚪 Logout</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrap: { flex: 1, backgroundColor: '#f0f4ff' },
    header: { backgroundColor: BRAND, alignItems: 'center', paddingTop: 60, paddingBottom: 32 },
    avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    avatarText: { fontSize: 28, fontWeight: '800', color: BRAND },
    name: { color: '#fff', fontSize: 22, fontWeight: '800' },
    roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4, marginTop: 8 },
    roleBadgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    section: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 16, padding: 16, elevation: 2 },
    sectionTitle: { fontSize: 13, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    infoLabel: { color: '#666', fontSize: 14 },
    infoValue: { color: '#222', fontSize: 14, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
    logoutBtn: { margin: 16, marginTop: 24, backgroundColor: '#fce4ec', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 40 },
    logoutBtnText: { color: '#c62828', fontWeight: '700', fontSize: 16 },
});
