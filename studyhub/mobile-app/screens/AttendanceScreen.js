import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, RefreshControl,
    TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { attendanceAPI } from '../services/api';
import AttendanceTable from '../components/AttendanceTable';

export default function AttendanceScreen() {
    const [user, setUser] = useState(null);
    const [summary, setSummary] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = async () => {
        try {
            const userStr = await AsyncStorage.getItem('studyhub_user');
            const u = userStr ? JSON.parse(userStr) : null;
            setUser(u);
            const res = await attendanceAPI.summary();
            if (u?.role === 'student') {
                setSummary(res.summary || []);
            } else {
                setSessions(res.sessions || []);
            }
        } catch (e) { console.warn(e.message); }
        finally { setLoading(false); setRefreshing(false); }
    };

    useEffect(() => { load(); }, []);

    if (loading) {
        return <View style={s.center}><ActivityIndicator size="large" color={BRAND} /></View>;
    }

    return (
        <ScrollView
            style={s.wrap}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[BRAND]} />}
        >
            <View style={s.header}>
                <Text style={s.title}>✅ Attendance</Text>
            </View>

            {user?.role === 'student' ? (
                /* ── Student: subject-wise summary ── */
                <View style={s.section}>
                    <Text style={s.sectionTitle}>Your Attendance Summary</Text>
                    {summary.length === 0
                        ? <Text style={s.empty}>No attendance records found.</Text>
                        : summary.map((item) => {
                            const pct = parseFloat(item.percentage);
                            return (
                                <View key={item.subject} style={s.subjectCard}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.subjectName}>{item.subject}</Text>
                                        <Text style={s.subjectDetail}>{item.present} present / {item.totalClasses} classes</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={[s.pct, { color: pct >= 75 ? '#2e7d32' : '#c62828' }]}>
                                            {item.percentage}%
                                        </Text>
                                        <Text style={s.pctLabel}>{pct < 75 ? '⚠️ Low' : '✅ Good'}</Text>
                                    </View>
                                </View>
                            );
                        })
                    }
                </View>
            ) : (
                /* ── Teacher: session list ── */
                <View style={s.section}>
                    <Text style={s.sectionTitle}>Recent Sessions</Text>
                    {sessions.length === 0
                        ? <Text style={s.empty}>No sessions marked yet.</Text>
                        : sessions.map((session) => (
                            <View key={session._id} style={s.sessionCard}>
                                <Text style={s.sessionSubject}>{session.subject}</Text>
                                <Text style={s.sessionDate}>{new Date(session.date).toLocaleDateString('en-IN')}</Text>
                                <AttendanceTable records={session.records} />
                            </View>
                        ))
                    }
                </View>
            )}
        </ScrollView>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrap: { flex: 1, backgroundColor: '#f0f4ff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { backgroundColor: BRAND, padding: 20, paddingTop: 52 },
    title: { color: '#fff', fontSize: 20, fontWeight: '800' },
    section: { padding: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 12 },
    subjectCard: { backgroundColor: '#fff', borderRadius: 14, padding: 18, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
    subjectName: { fontWeight: '700', fontSize: 15, color: '#222' },
    subjectDetail: { color: '#888', fontSize: 12, marginTop: 4 },
    pct: { fontSize: 22, fontWeight: '800' },
    pctLabel: { fontSize: 11, color: '#888' },
    sessionCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, elevation: 2 },
    sessionSubject: { fontWeight: '700', fontSize: 15, color: BRAND },
    sessionDate: { color: '#888', fontSize: 12, marginBottom: 10 },
    empty: { color: '#aaa', textAlign: 'center', marginTop: 32 },
});
