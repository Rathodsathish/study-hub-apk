import React, { useEffect, useState } from "react";
import {
View,
Text,
FlatList,
StyleSheet,
TouchableOpacity,
TextInput,
Alert,
ActivityIndicator,
RefreshControl
} from "react-native";

import * as DocumentPicker from "expo-document-picker";
import { notesAPI } from "../services/api";
import NoteCard from "../components/NoteCard";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BRAND = "#1a73e8";

export default function NotesScreen(){

const [notes,setNotes] = useState([]);
const [loading,setLoading] = useState(true);
const [refreshing,setRefreshing] = useState(false);
const [search,setSearch] = useState("");
const [user,setUser] = useState(null);

/* ─────────────────────────────
Upload form states
───────────────────────────── */

const [branch,setBranch] = useState("CSE");
const [year,setYear] = useState(1);
const [semester,setSemester] = useState(1);
const [subject,setSubject] = useState("");

/* ─────────────────────────────
Load Notes
───────────────────────────── */

const load = async(q="")=>{

try{

const userStr = await AsyncStorage.getItem("studyhub_user");
if(userStr){
setUser(JSON.parse(userStr));
}

const res = await notesAPI.getAll({search:q});

setNotes(res.notes || []);

}
catch(e){
console.log(e.message);
}
finally{
setLoading(false);
setRefreshing(false);
}

};

useEffect(()=>{
load();
},[]);


/* ─────────────────────────────
Upload Note
───────────────────────────── */

const handleUpload = async()=>{

try{

if(!subject){
Alert.alert("Error","Please enter subject name");
return;
}

const result = await DocumentPicker.getDocumentAsync({
type:"application/pdf"
});

if(result.canceled) return;

const file = result.assets[0];

await notesAPI.upload(
file,
`Note_${Date.now()}`,
"Uploaded from mobile",
subject,
branch,
year,
semester
);

Alert.alert("Success","Note uploaded successfully");

load();

}
catch(e){

console.log("UPLOAD ERROR:",e.message);
Alert.alert("Upload Failed",e.message);

}

};


/* ─────────────────────────────
Delete Note
───────────────────────────── */

const handleDelete = async(id)=>{

Alert.alert(
"Delete Note",
"Are you sure?",
[
{text:"Cancel"},
{
text:"Delete",
style:"destructive",
onPress: async()=>{

try{

await notesAPI.delete(id);
load();

}
catch(e){
Alert.alert("Error",e.message);
}

}
}
]
);

};


/* ─────────────────────────────
UI
───────────────────────────── */

return(

<View style={s.wrap}>

<View style={s.header}>

<Text style={s.title}>📄 Notes</Text>

<TouchableOpacity
style={s.uploadBtn}
onPress={handleUpload}
>
<Text style={s.uploadBtnText}>＋ Upload</Text>
</TouchableOpacity>

</View>


{/* Search */}

<TextInput
style={s.search}
placeholder="Search notes..."
value={search}
onChangeText={(v)=>{
setSearch(v);
load(v);
}}
/>


{/* Upload Filters */}

<View style={s.form}>

<Text style={s.label}>Branch</Text>
<TextInput
style={s.input}
value={branch}
onChangeText={setBranch}
/>

<Text style={s.label}>Year</Text>
<TextInput
style={s.input}
value={String(year)}
onChangeText={(v)=>setYear(Number(v))}
/>

<Text style={s.label}>Semester</Text>
<TextInput
style={s.input}
value={String(semester)}
onChangeText={(v)=>setSemester(Number(v))}
/>

<Text style={s.label}>Subject</Text>
<TextInput
style={s.input}
value={subject}
onChangeText={setSubject}
/>

</View>


{loading ?

<ActivityIndicator
style={{marginTop:40}}
size="large"
color={BRAND}
/>

:

<FlatList
data={notes}
keyExtractor={(item)=>item._id}
renderItem={({item})=>(
<NoteCard
note={item}
onDelete={handleDelete}
currentUser={user}
/>
)}
contentContainerStyle={{padding:16}}
refreshControl={
<RefreshControl
refreshing={refreshing}
onRefresh={()=>{setRefreshing(true);load(search)}}
/>
}
/>

}

</View>

);

}


/* ─────────────────────────────
Styles
───────────────────────────── */

const s = StyleSheet.create({

wrap:{
flex:1,
backgroundColor:"#f0f4ff"
},

header:{
backgroundColor:BRAND,
padding:20,
paddingTop:52,
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center"
},

title:{
color:"#fff",
fontSize:20,
fontWeight:"bold"
},

uploadBtn:{
backgroundColor:"#fff",
paddingHorizontal:16,
paddingVertical:8,
borderRadius:20
},

uploadBtnText:{
color:BRAND,
fontWeight:"bold"
},

search:{
margin:12,
backgroundColor:"#fff",
borderRadius:10,
padding:12
},

form:{
padding:12
},

label:{
fontWeight:"bold",
marginTop:8
},

input:{
backgroundColor:"#fff",
padding:10,
borderRadius:8,
marginTop:4
}

});