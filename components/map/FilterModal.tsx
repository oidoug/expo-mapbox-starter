import React from "react";
import { Button, Modal, StyleSheet, Text, View } from "react-native";

interface IProps {
  visible: boolean;
  closeModal: () => void;
  handleResetCacheAndReload: () => void;
}

const FilterModal = ({
  visible,
  closeModal,
  handleResetCacheAndReload,
}: IProps) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={() => {}}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Filtros & Ações</Text>

          <View style={styles.modalFooter}>
            <Button
              onPress={handleResetCacheAndReload}
              title="Limpar cache e reiniciar"
            />

            <Button onPress={closeModal} title="Fechar" />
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
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export default FilterModal;
