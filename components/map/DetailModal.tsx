import { MapBoxOnPressEvent } from "@/@types/global";
import React, { useMemo } from "react";
import { Button, Modal, StyleSheet, Text, View } from "react-native";

interface IProps {
  visible: boolean;
  closeModal: () => void;
  detail: MapBoxOnPressEvent | null;
}

const DetailModal = ({ visible, detail, closeModal }: IProps) => {
  const properties = useMemo(() => {
    return detail?.features[0]?.properties;
  }, [detail]);

  const coordinates = useMemo(() => {
    return detail?.coordinates;
  }, [detail]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={() => {}}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Location Details</Text>

          <View style={styles.content}>
            <Text>
              <Text style={styles.labelBold}>Name:</Text> {properties?.name}
            </Text>
            <Text>
              <Text style={styles.labelBold}>Title:</Text> {properties?.title}
            </Text>
            <Text>
              <Text style={styles.labelBold}>Latitude:</Text>{" "}
              {coordinates?.latitude}
            </Text>
            <Text>
              <Text style={styles.labelBold}>Longitude:</Text>{" "}
              {coordinates?.longitude}
            </Text>
          </View>

          <View style={styles.modalFooter}>
            <Button onPress={closeModal} title="Close" />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  lineItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 8,
    width: 80,
    textAlign: "center",
  },
  content: {
    marginVertical: 10,
    gap: 10,
  },
  labelBold: { fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    padding: 20,
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
});

export default DetailModal;
