import { Linking, StyleSheet, Text, TouchableOpacity } from "react-native";

const WHATSAPP_NUMBER = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER;

export function WhatsAppCTA({ message }: { message?: string }) {
  if (!WHATSAPP_NUMBER) return null;

  function open() {
    const url = `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
    void Linking.openURL(url);
  }

  return (
    <TouchableOpacity onPress={open} style={styles.button} accessibilityRole="button">
      <Text style={styles.label}>تواصل عبر واتساب</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#25D366",
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { color: "#ffffff", fontWeight: "700", fontSize: 14 },
});
