import { Modal, Pressable, View, ScrollView, StyleSheet } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import Icon from "../Icon";
import { IconType } from "@/constants/icons";
import { ReactNode } from "react";

export interface PickerItem<T = string> {
  value: T;
  label: string;
  icon?: IconType;
  customIcon?: ReactNode;
}

interface InfoPickerModalProps<T = string> {
  visible: boolean;
  selectedItem: T | null | undefined;
  items: PickerItem<T>[];
  title: string;
  onClose: () => void;
  onSelectItem: (item: T) => void;
}

function InfoPickerModal<T = string>({
  visible,
  selectedItem,
  onClose,
  items,
  title,

  onSelectItem,
}: InfoPickerModalProps<T>) {
  const isSelected = (value: T) => {
    return selectedItem === value;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={styles.modalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>
          <ScrollView style={styles.itemsList}>
            {items.map((item) => {
              const selected = isSelected(item.value);
              return (
                <Pressable
                  key={String(item.value)}
                  onPress={() => {
                    onSelectItem(item.value);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.itemOption,
                    pressed && styles.itemOptionPressed,
                    selected && styles.itemOptionSelected,
                  ]}
                >
                  {item.customIcon
                    ? item.customIcon
                    : item.icon && (
                        <Icon
                          name={item.icon}
                          size={18}
                          color={Colors.text}
                          strokeWidth={2}
                        />
                      )}

                  <Text style={styles.itemOptionText}>{item.label}</Text>
                  {selected && (
                    <View style={styles.checkmark}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 40,
    maxHeight: "70%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.lightGray,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 16,
  },
  itemsList: {
    paddingHorizontal: 24,
  },
  itemOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    gap: 10,
  },
  itemOptionPressed: {
    backgroundColor: Colors.lightGray,
  },
  itemOptionSelected: {
    backgroundColor: Colors.lightGray,
  },
  itemOptionText: {
    flex: 1,
    fontSize: 17,
    fontWeight: "500",
    color: Colors.text,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.text,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.white,
  },
});

export default InfoPickerModal;
