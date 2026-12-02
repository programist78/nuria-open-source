import { Modal, Pressable, View, StyleSheet } from "react-native";
import { useState, useEffect } from "react";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import WheelPicker from "@/components/WheelPicker";
import { t } from "@/const/translations";
import { UnitSystem } from "@/types/onboarding";

interface HeightPickerModalProps {
  visible: boolean;
  initialHeightCm: number;
  onClose: () => void;
  onHeightSelect: (heightCm: number) => void;
}

const generateRange = (start: number, end: number, suffix: string = "") => {
  const arr: string[] = [];
  for (let i = start; i <= end; i++) {
    arr.push(`${i}${suffix}`);
  }
  return arr;
};

const feetOptions = generateRange(2, 8, " ft");
const inchesOptions = generateRange(0, 11, " in");
const cmOptions = generateRange(100, 250, " cm");

export default function HeightPickerModal({
  visible,
  initialHeightCm,
  onClose,
  onHeightSelect,
}: HeightPickerModalProps) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");

  const totalInches = initialHeightCm / 2.54;
  const initialFt = Math.floor(totalInches / 12);
  const initialInches = Math.round(totalInches % 12);

  const initialCmIndex = Math.round(initialHeightCm - 100);
  const initialFtIndex = initialFt - 2;
  const initialInIndex = initialInches;

  const [currentHeightCm, setCurrentHeightCm] =
    useState<number>(initialHeightCm);
  const [heightCmIndex, setHeightCmIndex] = useState<number>(initialCmIndex);
  const [heightFtIndex, setHeightFtIndex] = useState<number>(initialFtIndex);
  const [heightInIndex, setHeightInIndex] = useState<number>(initialInIndex);

  const isMetric = unitSystem === "metric";

  const handleSystemChange = (system: UnitSystem) => {
    if (currentHeightCm === undefined) return;

    if (system === "metric") {
      if (unitSystem === "imperial") {
        const ft = 2 + heightFtIndex;
        const totalInches = ft * 12 + heightInIndex;
        const newHeightCm = totalInches * 2.54;
        setCurrentHeightCm(newHeightCm);
        const cmIndex = Math.round(newHeightCm - 100);
        setHeightCmIndex(cmIndex);
      } else {
        const cmIndex = Math.round(currentHeightCm - 100);
        setHeightCmIndex(cmIndex);
      }
    } else {
      const totalInches = currentHeightCm / 2.54;
      const ft = Math.floor(totalInches / 12);
      const inches = Math.round(totalInches % 12);

      setHeightFtIndex(ft - 2);
      setHeightInIndex(inches);
    }

    setUnitSystem(system);
  };

  useEffect(() => {
    if (visible && initialHeightCm !== undefined) {
      if (currentHeightCm === undefined) {
        setCurrentHeightCm(initialHeightCm);
        setHeightCmIndex(initialHeightCm - 100);

        const totalInches = initialHeightCm / 2.54;
        const ft = Math.floor(totalInches / 12);
        const inches = Math.round(totalInches % 12);

        setHeightFtIndex(ft - 2);
        setHeightInIndex(inches);

        setUnitSystem("metric"); 
      }
    }
  }, [visible, initialHeightCm]);

  const handleCmIndexChange = (index: number) => {
    setHeightCmIndex(index);
    const heightCm = 100 + index;
    setCurrentHeightCm(heightCm);
  };

  const handleFtIndexChange = (index: number) => {
    setHeightFtIndex(index);
    const ft = 2 + index;
    setCurrentHeightCm((ft * 12 + heightInIndex) * 2.54);
  };

  const handleInIndexChange = (index: number) => {
    setHeightInIndex(index);
    const ft = 2 + heightFtIndex;
    setCurrentHeightCm((ft * 12 + index) * 2.54);
  };

  const handleSave = () => {
    if (currentHeightCm !== undefined) {
      console.log("currentHeightCm in handleSave", currentHeightCm);
      onHeightSelect(Math.floor(currentHeightCm));
      onClose();
    }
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
          <Text style={styles.modalTitle}>{t("height")}</Text>

          <View style={styles.systemToggle}>
            <Pressable
              onPress={() => handleSystemChange("imperial")}
              style={[
                styles.systemButton,
                !isMetric && styles.systemButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.systemButtonText,
                  !isMetric && styles.systemButtonTextActive,
                ]}
              >
                {t("imperial")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => handleSystemChange("metric")}
              style={[
                styles.systemButton,
                isMetric && styles.systemButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.systemButtonText,
                  isMetric && styles.systemButtonTextActive,
                ]}
              >
                {t("metric")}
              </Text>
            </Pressable>
          </View>

          <View style={styles.pickerRow}>
            <View style={styles.pickerSection}>
              <View style={styles.pickerGroup}>
                {isMetric ? (
                  <WheelPicker
                    options={cmOptions}
                    selectedIndex={heightCmIndex}
                    onSelect={handleCmIndexChange}
                  />
                ) : (
                  <>
                    <WheelPicker
                      options={feetOptions}
                      selectedIndex={heightFtIndex}
                      onSelect={handleFtIndexChange}
                    />
                    <WheelPicker
                      options={inchesOptions}
                      selectedIndex={heightInIndex}
                      onSelect={handleInIndexChange}
                    />
                  </>
                )}
              </View>
            </View>
          </View>

          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>{t("save")}</Text>
          </Pressable>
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
    paddingBottom: 60,
    maxHeight: "85%",
    paddingHorizontal: 24,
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
  systemToggle: {
    flexDirection: "row",
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  systemButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  systemButtonActive: {
    backgroundColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  systemButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.darkGray,
  },
  systemButtonTextActive: {
    color: Colors.text,
  },
  pickerRow: {
    flexDirection: "row",
    gap: 16,
  },
  pickerSection: {
    flex: 1,
  },
  pickerGroup: {
    flexDirection: "row",
    gap: 8,
  },
  saveButton: {
    backgroundColor: Colors.text,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.white,
  },
});
