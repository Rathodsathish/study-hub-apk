import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from "react-native";

const BRAND = "#1a73e8";
const SERVER_URL = "http://172.16.44.57:5000";

export default function NoteCard({ note, onDelete, currentUser }) {

  const canDelete =
    currentUser?._id === note.uploadedBy?._id ||
    ["teacher", "admin"].includes(currentUser?.role);

  const openFile = async () => {

    if (!note.fileUrl) {
      Alert.alert("Error", "File URL not available");
      return;
    }

    let fileUrl = note.fileUrl;

    // If file is stored on Cloudinary
    if (fileUrl.startsWith("http")) {
      fileUrl = fileUrl;
    }

    // If fileUrl contains Windows path -> extract filename
    else if (fileUrl.includes("uploads")) {
      const filename = fileUrl.split("uploads").pop();
      fileUrl = `${SERVER_URL}/uploads${filename}`;
    }

    // If only filename stored
    else {
      fileUrl = `${SERVER_URL}/uploads/${fileUrl}`;
    }

    console.log("Opening file:", fileUrl);

    try {

      const supported = await Linking.canOpenURL(fileUrl);

      if (supported) {
        await Linking.openURL(fileUrl);
      } else {
        Alert.alert("Error", "Device cannot open this file");
      }

    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to open file");
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

  return (
    <View style={s.card}>

      <View style={s.tagRow}>
        <View style={s.subjectTag}>
          <Text style={s.subjectText}>{note.subject}</Text>
        </View>

        <Text style={s.date}>{formatDate(note.createdAt)}</Text>
      </View>

      <Text style={s.title} numberOfLines={2}>
        {note.title}
      </Text>

      {note.description ? (
        <Text style={s.desc} numberOfLines={2}>
          {note.description}
        </Text>
      ) : null}

      <Text style={s.uploader}>
        {note.uploaderRole === "teacher" ? "👩‍🏫" : "👨‍🎓"}{" "}
        {note.uploadedBy?.name || "Unknown"}
      </Text>

      <Text style={s.meta}>
        {note.branch} • Year {note.year} • Sem {note.semester}
      </Text>

      <View style={s.actions}>

        <TouchableOpacity style={s.downloadBtn} onPress={openFile}>
          <Text style={s.downloadBtnText}>📥 Open / Download</Text>
        </TouchableOpacity>

        {canDelete && (
          <TouchableOpacity
            style={s.deleteBtn}
            onPress={() => onDelete(note._id)}
          >
            <Text style={s.deleteBtnText}>🗑</Text>
          </TouchableOpacity>
        )}

      </View>

    </View>
  );
}

const s = StyleSheet.create({

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    elevation: 3,
    shadowOpacity: 0.08,
    shadowRadius: 10
  },

  tagRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },

  subjectTag: {
    backgroundColor: "#e8f0fe",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4
  },

  subjectText: {
    color: BRAND,
    fontWeight: "700",
    fontSize: 12
  },

  date: {
    color: "#aaa",
    fontSize: 11
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a2e",
    marginBottom: 6
  },

  desc: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
    lineHeight: 18
  },

  uploader: {
    fontSize: 12,
    color: "#888",
    marginBottom: 6
  },

  meta: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10
  },

  actions: {
    flexDirection: "row",
    gap: 10
  },

  downloadBtn: {
    flex: 1,
    backgroundColor: BRAND,
    borderRadius: 10,
    padding: 12,
    alignItems: "center"
  },

  downloadBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13
  },

  deleteBtn: {
    backgroundColor: "#fce4ec",
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center"
  },

  deleteBtnText: {
    fontSize: 18
  }

});