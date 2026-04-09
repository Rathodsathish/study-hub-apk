import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function HomeworkCard({ hw, user, onSubmit }) {
    const isStudent = user?.role === 'student';
    const isTeacher = user?.role === 'teacher';
    const deadline = new Date(hw.deadline);
    const isOverdue = deadline < new Date();

    const mySubmission = isStudent
        ? hw.submissions?.find((s) => s.studentId === user?.id || s.studentId?._id === user?.id)
        : null;

    const formatDate = (d) =>
        new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
        <View style={[s.card, isOverdue && !mySubmission && isStudent && s.cardDanger]}>
            <View style={s.headerRow}>
                <View style={s.subjectTag}>
                    <Text style={s.subjectText}>{hw.subject}</Text>
                </View>
                <Text style={[s.deadline, isOverdue ? { color: '#c62828' } : { color: '#2e7d32' }]}>
                    📅 {formatDate(hw.deadline)}
                </Text>
            </View>

            <Text style={s.title}>{hw.title}</Text>
            {hw.description ? <Text style={s.desc} numberOfLines={2}>{hw.description}</Text> : null}

            <Text style={s.teacher}>Assigned by: {hw.assignedBy?.name || 'Teacher'}</Text>

            {/* Submission count for teachers */}
            {isTeacher && (
                <View style={s.submissionBadge}>
                    <Text style={s.submissionBadgeText}>
                        📬 {hw.submissions?.length || 0} Submission{hw.submissions?.length !== 1 ? 's' : ''}
                    </Text>
                </View>
            )}

            {/* Student actions */}
            {isStudent && !mySubmission && !isOverdue && (
                <TouchableOpacity style={s.submitBtn} onPress={() => onSubmit(hw._id)}>
                    <Text style={s.submitBtnText}>📤 Submit Homework</Text>
                </TouchableOpacity>
            )}

            {isStudent && mySubmission && (
                <View style={s.submittedBadge}>
                    <Text style={s.submittedText}>✅ Submitted {formatDate(mySubmission.submittedAt)}</Text>
                    {mySubmission.feedback && (
                        <Text style={s.feedback}>💬 Feedback: {mySubmission.feedback}</Text>
                    )}
                    {mySubmission.grade && (
                        <Text style={s.grade}>🏅 Grade: {mySubmission.grade}</Text>
                    )}
                </View>
            )}

            {isStudent && isOverdue && !mySubmission && (
                <Text style={s.overdue}>⏰ Deadline passed – submission closed</Text>
            )}
        </View>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 14, elevation: 3 },
    cardDanger: { borderLeftWidth: 4, borderLeftColor: '#e53935' },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    subjectTag: { backgroundColor: '#fff3e0', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
    subjectText: { color: '#e65100', fontWeight: '700', fontSize: 12 },
    deadline: { fontSize: 12, fontWeight: '600' },
    title: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 6 },
    desc: { fontSize: 13, color: '#666', marginBottom: 10 },
    teacher: { fontSize: 12, color: '#888', marginBottom: 10 },
    submissionBadge: { backgroundColor: '#e8f5e9', borderRadius: 10, padding: 10, marginTop: 4 },
    submissionBadgeText: { color: '#2e7d32', fontWeight: '700', fontSize: 13 },
    submitBtn: { backgroundColor: BRAND, borderRadius: 10, padding: 12, alignItems: 'center', marginTop: 8 },
    submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    submittedBadge: { backgroundColor: '#e8f5e9', borderRadius: 10, padding: 12, marginTop: 8 },
    submittedText: { color: '#2e7d32', fontWeight: '700', fontSize: 13 },
    feedback: { color: '#555', fontSize: 12, marginTop: 4 },
    grade: { color: BRAND, fontWeight: '700', fontSize: 13, marginTop: 4 },
    overdue: { color: '#c62828', fontSize: 12, marginTop: 8, fontStyle: 'italic' },
});
