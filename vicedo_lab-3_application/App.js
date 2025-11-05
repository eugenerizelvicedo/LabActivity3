import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Pressable,
  Platform
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Swipeable, GestureHandlerRootView } from "react-native-gesture-handler";
import { FontAwesome5 } from "@expo/vector-icons";

export default function App() {
  const [item, setItem] = useState("");
  const [items, setItems] = useState([]);
  const [editVisible, setEditVisible] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const saved = await AsyncStorage.getItem("shoeList");
    if (saved) setItems(JSON.parse(saved));
    else {
      const defaults = ["Nike", "World Balance", "Adidas", "Fila", "Vans", "Converse", "BNY"];
      setItems(defaults);
      await AsyncStorage.setItem("shoeList", JSON.stringify(defaults));
    }
  };

  const saveData = async (newList) => {
    await AsyncStorage.setItem("shoeList", JSON.stringify(newList));
  };

  const addItem = () => {
    if (item.trim().length === 0) return;
    const newList = [...items, item.trim()];
    setItems(newList);
    saveData(newList);
    setItem("");
  };

  const deleteItem = (index) => {
    const newList = items.filter((_, i) => i !== index);
    setItems(newList);
    saveData(newList);
  };

  const startEdit = (text, index) => {
    setEditValue(text);
    setEditIndex(index);
    setEditVisible(true);
  };

  const doSaveEdit = () => {
    const updated = [...items];
    updated[editIndex] = editValue;
    setItems(updated);
    saveData(updated);
    setEditVisible(false);
  };

  const renderRight = (index) => (
    <TouchableOpacity style={styles.deleteBox} onPress={() => deleteItem(index)}>
      <Text style={{ color: "#fff", fontWeight: "900" }}>DELETE</Text>
    </TouchableOpacity>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#000000", "#3d0000", "#b30000", "#ff6600", "#fff06a", "#ffffff"]}
        style={styles.gradient}
      >
        <View style={styles.container}>
          <Text style={styles.title}>TOP SHOE PICKS</Text>
          <Text style={styles.count}>{items.length} items</Text>

          <View style={styles.inputArea}>
            <TextInput
              style={styles.input}
              placeholder="Enter Item"
              placeholderTextColor="#ffffff88"
              value={item}
              onChangeText={setItem}
            />
            <TouchableOpacity style={styles.button} onPress={addItem}>
              <Text style={styles.btnText}>ADD</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            style={[{ width: "90%" }, Platform.OS === "web" && styles.transparentScroll]}
            contentContainerStyle={{ paddingBottom: 200 }}
            data={items}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <Swipeable renderRightActions={() => renderRight(index)}>
                <TouchableOpacity onPress={() => startEdit(item, index)}>
                  <LinearGradient
                    colors={["rgba(255,0,0,0.5)", "rgba(0,0,0,0.7)"]}
                    style={styles.listItem}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <FontAwesome5 name="shoe-prints" size={22} color="#fff" />
                      <Text style={styles.listText}>   {item}</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </Swipeable>
            )}
            showsVerticalScrollIndicator={false} // hides on native
          />
        </View>

        <Modal transparent visible={editVisible} animationType="fade">
          <View style={styles.modalBG}>
            <LinearGradient
              colors={["#b30000", "#ff6600", "#fff06a"]}
              style={styles.modalBox}
            >
              <Text style={styles.modalTitle}>Edit Item</Text>

              <TextInput
                style={styles.modalInput}
                value={editValue}
                onChangeText={setEditValue}
                autoFocus
              />

              <View style={{ flexDirection: "row", gap: 15 }}>
                <Pressable style={styles.modalBtnSave} onPress={doSaveEdit}>
                  <Text style={{ color: "#fff", fontWeight: "900" }}>SAVE</Text>
                </Pressable>

                <Pressable style={styles.modalBtnCancel} onPress={() => setEditVisible(false)}>
                  <Text style={{ color: "#fff", fontWeight: "900" }}>CANCEL</Text>
                </Pressable>
              </View>
            </LinearGradient>
          </View>
        </Modal>
      </LinearGradient>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, alignItems: "center", paddingTop: 60 },

  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 2,
    marginBottom: 6,
    textTransform: "uppercase",
    textAlign: "center",
  },

  count: {
    color: "#ffffff",
    fontSize: 15,
    marginBottom: 25,
    opacity: 0.7,
    textAlign: "center",
  },

  inputArea: {
    flexDirection: "row",
    width: "90%",
    backgroundColor: "rgba(255,255,255,0.10)",
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 20,
    alignItems: "center",
  },

  input: {
    flex: 1,
    height: 44,
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },

  button: {
    backgroundColor: "#ff0000",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 1,
  },

  listItem: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },

  listText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1,
  },

  deleteBox: {
    backgroundColor: "#b30000",
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    borderRadius: 12,
    marginVertical: 5,
  },

  modalBG: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "80%",
    borderRadius: 16,
    padding: 22,
    alignItems: "center",
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 14,
    color: "#fff",
  },

  modalInput: {
    width: "90%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.35)",
    marginBottom: 22,
    color: "#000"
  },

  modalBtnSave: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 14,
  },

  modalBtnCancel: {
    backgroundColor: "#444",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 14,
  },

 
  transparentScroll: {
    scrollbarWidth: "none",
    msOverflowStyle: "none", 
  },
});


if (Platform.OS === "web") {
  const style = document.createElement("style");
  style.innerHTML = `
    ::-webkit-scrollbar {
      width: 8px;
    }
    ::-webkit-scrollbar-thumb {
      background: transparent;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
  `;
  document.head.appendChild(style);
}
