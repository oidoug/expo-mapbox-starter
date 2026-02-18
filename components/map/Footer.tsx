import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface IProps {
  featureCount: number;
  loading: boolean;
  offline: boolean;
  mapBox: {
    sw_latitude: number;
    sw_longitude: number;
    ne_latitude: number;
    ne_longitude: number;
  } | null;
  handleOpenFilter: () => void;
}

const Footer = ({
  featureCount,
  loading,
  offline,
  mapBox,
  handleOpenFilter,
}: IProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.column}>
        <Text style={{ fontWeight: "600" }}>
          POIs: {featureCount} {loading ? "• carregando..." : ""}{" "}
          {offline ? "• OFFLINE" : ""}
        </Text>

        {mapBox && (
          <Text style={{ opacity: 0.7, marginTop: 4, fontSize: 12 }}>
            mapBox sw({mapBox.sw_latitude.toFixed(2)},{" "}
            {mapBox.sw_longitude.toFixed(2)}) ne({mapBox.ne_latitude.toFixed(2)}
            , {mapBox.ne_longitude.toFixed(2)})
          </Text>
        )}
      </View>

      <Pressable aria-label="filter button" onPress={handleOpenFilter}>
        <MaterialIcons color="#000" size={24} name="filter-alt" />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  column: {
    flexDirection: "column",
  },
});

export default Footer;
