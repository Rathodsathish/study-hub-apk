import React, { useEffect, useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, RefreshControl,
    TouchableOpacity, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reportAPI, homeworkAPI, attendanceAPI } from '../services/api';

export default function StudentDashboard({ navigation }) {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = async () => {
        try {
            const userStr = await AsyncStorage.getItem('studyhub_user');
            if (userStr) setUser(JSON.parse(userStr));
            const [s, a] = await Promise.all([
                reportAPI.stats(),
                attendanceAPI.summary(),
            ]);
            setStats(s.stats);
            setAttendance(a.summary || []);
        } catch (e) {
            console.warn(e.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { load(); }, []);

    const overallAttendance = attendance.length
        ? (attendance.reduce((acc, s) => acc + parseFloat(s.percentage), 0) / attendance.length).toFixed(1)
        : '—';

    if (loading) {
        return <View style={s.center}><ActivityIndicator size="large" color={BRAND} /></View>;
    }

    return (
        <ScrollView
            style={s.wrap}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[BRAND]} />}
        >
            {/* Header */}
            <View style={s.header}>
                <Text style={s.greeting}>👋 Hello, {user?.name?.split(' ')[0]}!</Text>
                <Text style={s.college}>{user?.collegeName}</Text>
            </View>

            {/* Stats row */}
            <View style={s.statsRow}>
                {[
                    { icon: '📄', label: 'Notes', value: stats?.totalNotes ?? '—' },
                    { icon: '📝', label: 'Homework', value: stats?.totalHomework ?? '—' },
                    { icon: '✅', label: 'Attendance', value: `${overallAttendance}%` },
                ].map(({ icon, label, value }) => (
                    <View key={label} style={s.statCard}>
                        <Text style={s.statIcon}>{icon}</Text>
                        <Text style={s.statValue}>{value}</Text>
                        <Text style={s.statLabel}>{label}</Text>
                    </View>
                ))}
            </View>

            {/* Attendance Breakdown */}
            <Text style={s.sectionTitle}>My Attendance</Text>
            {attendance.length === 0
                ? <Text style={s.empty}>No attendance records yet</Text>
                : attendance.map((item) => (
                    <View key={item.subject} style={s.attCard}>
                        <View style={{ flex: 1 }}>
                            <Text style={s.attSubject}>{item.subject}</Text>
                            <Text style={s.attDetail}>{item.present}/{item.totalClasses} classes</Text>
                        </View>
                        <View style={[s.badge, parseFloat(item.percentage) < 75 ? s.badgeDanger : s.badgeGood]}>
                            <Text style={s.badgeText}>{item.percentage}%</Text>
                        </View>
                    </View>
                ))
            }

            {/* Quick Actions */}
            <Text style={s.sectionTitle}>Quick Actions</Text>
            <View style={s.actionsRow}>
                {[
                    { label: '📄 Notes', screen: 'Notes' },
                    { label: '📝 Homework', screen: 'Homework' },
                    { label: '📊 Attendance', screen: 'Attendance' },
                ].map(({ label, screen }) => (
                    <TouchableOpacity key={screen} style={s.actionBtn} onPress={() => navigation.navigate(screen)}>
                        <Text style={s.actionBtnText}>{label}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </ScrollView>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrap: { flex: 1, backgroundColor: '#f0f4ff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { backgroundColor: BRAND, padding: 28, paddingTop: 56 },
    greeting: { color: '#fff', fontSize: 22, fontWeight: '800' },
    college: { color: '#c8d8ff', fontSize: 13, marginTop: 4 },
    statsRow: { flexDirection: 'row', gap: 12, padding: 16 },
    statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 3 },
    statIcon: { fontSize: 28, marginBottom: 6 },
    statValue: { fontSize: 22, fontWeight: '800', color: BRAND },
    statLabel: { fontSize: 11, color: '#888', marginTop: 2 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', paddingHorizontal: 16, marginTop: 8, marginBottom: 10 },
    attCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', elevation: 2 },
    attSubject: { fontWeight: '700', color: '#222', fontSize: 14 },
    attDetail: { color: '#888', fontSize: 12, marginTop: 2 },
    badge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
    badgeGood: { backgroundColor: '#e8f5e9' },
    badgeDanger: { backgroundColor: '#fce4ec' },
    badgeText: { fontWeight: '700', fontSize: 13, color: '#333' },
    actionsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 32 },
    actionBtn: { flex: 1, backgroundColor: BRAND, borderRadius: 12, padding: 14, alignItems: 'center' },
    actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
    empty: { color: '#aaa', textAlign: 'center', padding: 24 },
});
