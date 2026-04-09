import React, { useEffect, useState } from 'react';
import {
    View, Text, FlatList, StyleSheet, TouchableOpacity,
    Alert, ActivityIndicator, RefreshControl, TextInput, Modal,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { homeworkAPI } from '../services/api';
import HomeworkCard from '../components/HomeworkCard';

export default function HomeworkScreen() {
    const [homework, setHomework] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState({ title: '', subject: '', description: '', deadline: '' });

    const load = async () => {
        try {
            const userStr = await AsyncStorage.getItem('studyhub_user');
            if (userStr) setUser(JSON.parse(userStr));
            const res = await homeworkAPI.getAll();
            setHomework(res.homework || []);
        } catch (e) { console.warn(e.message); }
        finally { setLoading(false); setRefreshing(false); }
    };

    useEffect(() => { load(); }, []);

    const handleCreate = async () => {
        if (!form.title || !form.subject || !form.deadline) {
            return Alert.alert('Missing', 'Title, subject, and deadline are required.');
        }
        try {
            await homeworkAPI.create(form);
            Alert.alert('✅ Done', 'Homework created!');
            setModal(false);
            setForm({ title: '', subject: '', description: '', deadline: '' });
            load();
        } catch (e) { Alert.alert('Error', e.message); }
    };

    const handleSubmit = async (hwId) => {
        try {
            const file = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'] });
            if (file.canceled) return;
            const formData = new FormData();
            formData.append('file', { uri: file.assets[0].uri, name: file.assets[0].name, type: file.assets[0].mimeType || 'application/octet-stream' });
            await homeworkAPI.submit(hwId, formData);
            Alert.alert('✅ Submitted', 'Homework submitted successfully!');
        } catch (e) { Alert.alert('Error', e.message); }
    };

    return (
        <View style={s.wrap}>
            <View style={s.header}>
                <Text style={s.title}>📝 Homework</Text>
                {user?.role === 'teacher' && (
                    <TouchableOpacity style={s.btn} onPress={() => setModal(true)}>
                        <Text style={s.btnText}>＋ Create</Text>
                    </TouchableOpacity>
                )}
            </View>

            {loading
                ? <ActivityIndicator style={{ marginTop: 40 }} size="large" color={BRAND} />
                : <FlatList
                    data={homework}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <HomeworkCard hw={item} user={user} onSubmit={handleSubmit} />
                    )}
                    contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[BRAND]} />}
                    ListEmptyComponent={<Text style={s.empty}>No homework yet.</Text>}
                />
            }

            {/* Create Homework Modal */}
            <Modal visible={modal} animationType="slide" transparent>
                <View style={s.overlay}>
                    <View style={s.modal}>
                        <Text style={s.modalTitle}>Create Homework</Text>
                        {[
                            { key: 'title', label: 'Title', ph: 'Chapter 3 Problems' },
                            { key: 'subject', label: 'Subject', ph: 'Mathematics' },
                            { key: 'description', label: 'Description (optional)', ph: '...' },
                            { key: 'deadline', label: 'Deadline (YYYY-MM-DD)', ph: '2026-03-15' },
                        ].map(({ key, label, ph }) => (
                            <View key={key}>
                                <Text style={s.label}>{label}</Text>
                                <TextInput style={s.input} placeholder={ph} placeholderTextColor="#aaa" value={form[key]} onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))} />
                            </View>
                        ))}
                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
                            <TouchableOpacity style={[s.mBtn, { backgroundColor: '#eee' }]} onPress={() => setModal(false)}>
                                <Text style={{ color: '#555', fontWeight: '700' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[s.mBtn, { backgroundColor: BRAND }]} onPress={handleCreate}>
                                <Text style={{ color: '#fff', fontWeight: '700' }}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const BRAND = '#1a73e8';
const s = StyleSheet.create({
    wrap: { flex: 1, backgroundColor: '#f0f4ff' },
    header: { backgroundColor: BRAND, padding: 20, paddingTop: 52, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { color: '#fff', fontSize: 20, fontWeight: '800' },
    btn: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
    btnText: { color: BRAND, fontWeight: '700', fontSize: 13 },
    empty: { color: '#aaa', textAlign: 'center', marginTop: 60, fontSize: 14 },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modal: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
    modalTitle: { fontSize: 20, fontWeight: '800', color: '#1a1a2e', marginBottom: 16 },
    label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 4, marginTop: 12 },
    input: { borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 10, padding: 12, fontSize: 14, color: '#222' },
    mBtn: { flex: 1, borderRadius: 10, padding: 14, alignItems: 'center' },
});
