import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function AttendanceTable({ records = [] }) {
    if (!records || records.length === 0) {
        return <Text style={s.empty}>No records for this session.</Text>;
    }

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
                {/* Header */}
                <View style={[s.row, s.headerRow]}>
                    <Text style={[s.cell, s.headerCell, { flex: 2 }]}>Student</Text>
                    <Text style={[s.cell, s.headerCell]}>Status</Text>
                </View>

                {records.map((record, idx) => {
                    const status = record.status?.toLowerCase();
                    const statusColor =
                        status === 'present' ? '#2e7d32' :
                            status === 'late' ? '#f9a825' :
                                '#c62828';
                    const statusBg =
                        status === 'present' ? '#e8f5e9' :
                            status === 'late' ? '#fffde7' :
                                '#fce4ec';

                    const studentName = record.studentId?.name || `Student ${idx + 1}`;
                    const studentId = record.studentId?.studentId || '';

                    return (
                        <View key={idx} style={[s.row, idx % 2 === 0 && s.rowAlt]}>
                            <View style={[s.cell, { flex: 2 }]}>
                                <Text style={s.studentName}>{studentName}</Text>
                                {studentId ? <Text style={s.studentId}>{studentId}</Text> : null}
                            </View>
                            <View style={s.cell}>
                                <View style={[s.badge, { backgroundColor: statusBg }]}>
                                    <Text style={[s.badgeText, { color: statusColor }]}>
                                        {status === 'present' ? '✅' : status === 'late' ? '⏰' : '❌'} {status}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    );
                })}
            </View>
        </ScrollView>
    );
}

const s = StyleSheet.create({
    row: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#f0f0f0' },
    rowAlt: { backgroundColor: '#fafafa' },
    headerRow: { backgroundColor: '#e8f0fe' },
    cell: { flex: 1, padding: 10, justifyContent: 'center' },
    headerCell: { fontWeight: '700', fontSize: 12, color: '#1a73e8', textTransform: 'uppercase' },
    studentName: { fontWeight: '600', fontSize: 13, color: '#222' },
    studentId: { fontSize: 11, color: '#aaa', marginTop: 2 },
    badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' },
    badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
    empty: { color: '#aaa', fontSize: 13, fontStyle: 'italic', padding: 8 },
});
