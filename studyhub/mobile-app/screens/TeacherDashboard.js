import React, { useEffect, useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, RefreshControl,
    TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reportAPI } from '../services/api';

export default function TeacherDashboard({ navigation }) {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [reporting, setReporting] = useState(false);

    const load = async () => {
        try {
            const userStr = await AsyncStorage.getItem('studyhub_user');
            if (userStr) setUser(JSON.parse(userStr));
            const res = await reportAPI.stats();
            setStats(res.stats);
        } catch (e) {
            console.warn(e.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { load(); }, []);

    const triggerReport = async () => {
        Alert.alert('Send Weekly Report', 'Send the weekly summary to the college official email?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Send', onPress: async () => {
                    setReporting(true);
                    try {
                        const res = await reportAPI.weeklyReport();
                        Alert.alert('✅ Report Sent', res.message);
                    } catch (e) {
                        Alert.alert('Error', e.message);
                    } finally {
                        setReporting(false);
                    }
                },
            },
        ]);
    };

    if (loading) {
        return <View style={s.center}><ActivityIndicator size="large" color={BRAND} /></View>;
    }

    return (
        <ScrollView
            style={s.wrap}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[BRAND]} />}
        >
            <View style={s.header}>
                <Text style={s.greeting}>👩‍🏫 Hello, {user?.name?.split(' ')[0]}!</Text>
                <Text style={s.college}>{user?.collegeName} — Teacher Dashboard</Text>
            </View>

            {/* College Stats */}
            <View style={s.statsGrid}>
                {[
                    { icon: '👨‍🎓', label: 'Students', value: stats?.totalStudents ?? '—' },
                    { icon: '👩‍🏫', label: 'Teachers', value: stats?.totalTeachers ?? '—' },
                    { icon: '📄', label: 'Notes Uploaded', value: stats?.totalNotes ?? '—' },
                    { icon: '📝', label: 'Homework Assigned', value: stats?.totalHomework ?? '—' },
                ].map(({ icon, label, value }) => (
                    <View key={label} style={s.statCard}>
                        <Text style={s.statIcon}>{icon}</Text>
                        <Text style={s.statValue}>{value}</Text>
                        <Text style={s.statLabel}>{label}</Text>
                    </View>
                ))}
            </View>

            {/* Quick Actions */}
            <Text style={s.sectionTitle}>Manage</Text>
            {[
                { label: '📄 Upload Notes', screen: 'Notes', icon: '#4CAF50' },
                { label: '📝 Create Homework', screen: 'Homework', icon: '#FF9800' },
                { label: '✅ Mark Attendance', screen: 'Attendance', icon: '#9C27B0' },
            ].map(({ label, screen, icon }) => (
                <TouchableOpacity key={screen} style={[s.actionCard, { borderLeftColor: icon }]} onPress={() => navigation.navigate(screen)}>
                    <Text style={s.actionLabel}>{label}</Text>
                    <Text style={s.actionArrow}>›</Text>
                </TouchableOpacity>
            ))}

            {/* Weekly Report */}
            <Text style={s.sectionTitle}>Reports</Text>
            <TouchableOpacity style={s.reportBtn} onPress={triggerReport} disabled={reporting}>
                {reporting
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={s.reportBtnText}>📧 Send Weekly Report to College</Text>
                }
            </TouchableOpacity>
        </ScrollView>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrap: { flex: 1, backgroundColor: '#f0f4ff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { backgroundColor: '#0d47a1', padding: 28, paddingTop: 56 },
    greeting: { color: '#fff', fontSize: 22, fontWeight: '800' },
    college: { color: '#c8d8ff', fontSize: 12, marginTop: 4 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, gap: 12 },
    statCard: { width: '45%', backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', elevation: 3 },
    statIcon: { fontSize: 28, marginBottom: 6 },
    statValue: { fontSize: 24, fontWeight: '800', color: BRAND },
    statLabel: { fontSize: 11, color: '#888', marginTop: 2, textAlign: 'center' },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', paddingHorizontal: 16, marginTop: 12, marginBottom: 8 },
    actionCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: 12, padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderLeftWidth: 5, elevation: 2 },
    actionLabel: { fontSize: 15, fontWeight: '600', color: '#222' },
    actionArrow: { fontSize: 24, color: '#bbb' },
    reportBtn: { backgroundColor: BRAND, marginHorizontal: 16, borderRadius: 12, padding: 18, alignItems: 'center', marginBottom: 40 },
    reportBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
