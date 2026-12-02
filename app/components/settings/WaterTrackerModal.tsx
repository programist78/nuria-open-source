import { StyleSheet, View, ActivityIndicator } from "react-native";
import { Pressable } from "react-native";
import { Modal } from "react-native";
import Text from "../Text";
import { t } from "@/const/translations";
import Colors from "@/constants/colors";
import Switch from "../Switch";
import { useEffect, useState } from "react";
import { TextInput } from "react-native-gesture-handler";
import WaterDropDown from "./WaterDropDown";
import { useSettingsStore } from "@/store/useSettingsStore";
import { WaterUnitEnum } from "@/api/getWaterTrackerSettings";
import { mlToFlOz, flOzToMl } from "@/utils/convertValues";

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function WaterTrackerModal({ visible, onClose }: Props) {
  const waterTrackerSettings = useSettingsStore(
    (state) => state.waterTrackerSettings
  );
  const waterTrackerRecord = useSettingsStore(
    (state) => state.waterTrackerRecord
  );

  const getwaterTrackerSettings = useSettingsStore(
    (state) => state.getwaterTrackerSettings
  );
  const getTodayWaterTrackerRecord = useSettingsStore(
    (state) => state.getTodayWaterTrackerRecord
  );
  const updateWaterTrackerSettings = useSettingsStore(
    (state) => state.updateWaterTrackerSettings
  );

  const [unitSystem, setUnitSystem] = useState<WaterUnitEnum>(
    WaterUnitEnum.MILLILITER
  );
  const [trackerEnabled, setTrackerEnabled] = useState<boolean | undefined>(
    waterTrackerSettings?.isWaterTrackerEnabled
  );
  const [text, setText] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previousUnitSystem, setPreviousUnitSystem] = useState<WaterUnitEnum>(
    WaterUnitEnum.MILLILITER
  );

  useEffect(() => {
    if (waterTrackerSettings) {
      setUnitSystem(waterTrackerSettings.unitType);
      setPreviousUnitSystem(waterTrackerSettings.unitType);
      setTrackerEnabled(waterTrackerSettings.isWaterTrackerEnabled);

      const stepMl = waterTrackerSettings.stepMl;

      if (waterTrackerSettings.unitType === WaterUnitEnum.FLUID_OUNCE) {
        setText(mlToFlOz(stepMl).toFixed(1));
      } else {
        setText(stepMl.toString());
      }
    }
  }, [waterTrackerSettings]);

  useEffect(() => {
    if (!text || text === "") return;

    const currentValue = Number(text);
    if (isNaN(currentValue)) return;

    if (
      previousUnitSystem === WaterUnitEnum.MILLILITER &&
      unitSystem === WaterUnitEnum.FLUID_OUNCE
    ) {
      setText(mlToFlOz(currentValue).toFixed(1));
    } else if (
      previousUnitSystem === WaterUnitEnum.FLUID_OUNCE &&
      unitSystem === WaterUnitEnum.MILLILITER
    ) {
      setText(Math.round(flOzToMl(currentValue)).toString());
    }

    setPreviousUnitSystem(unitSystem);
  }, [unitSystem]);

  useEffect(() => {
    if (!waterTrackerSettings) getwaterTrackerSettings();
    if (!waterTrackerRecord) getTodayWaterTrackerRecord();
  }, []);

  const handleSave = async () => {
    if (!waterTrackerSettings) return;

    setIsLoading(true);
    try {
      const updates: {
        isWaterTrackerEnabled?: boolean;
        stepMl?: number;
        unitType?: WaterUnitEnum;
      } = {};

      if (
        trackerEnabled !== undefined &&
        trackerEnabled !== waterTrackerSettings.isWaterTrackerEnabled
      ) {
        updates.isWaterTrackerEnabled = trackerEnabled;
      }

      let stepMlValue = Number(text);

      if (unitSystem === WaterUnitEnum.FLUID_OUNCE) {
        stepMlValue = flOzToMl(stepMlValue);
      }

      if (
        text &&
        !isNaN(stepMlValue) &&
        Math.round(stepMlValue) !== waterTrackerSettings.stepMl
      ) {
        updates.stepMl = Math.round(stepMlValue);
      }

      if (unitSystem !== waterTrackerSettings.unitType) {
        updates.unitType = unitSystem;
      }

      if (Object.keys(updates).length > 0) {
        await updateWaterTrackerSettings(updates);
      }

      onClose();
    } catch (error) {
      console.error("Error saving water tracker settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={styles.modalContent}
          onPress={(e) => {
            e.stopPropagation();
            if (isDropdownOpen) {
              setIsDropdownOpen(false);
            }
          }}
        >
          <Text style={styles.modalTitle}>{t("waterSettings")}</Text>

          <View style={{ marginHorizontal: 10 }}>
            <Switch
              label={t(
                trackerEnabled ? "waterTrackerEnabled" : "waterTrackerDisabled"
              )}
              value={trackerEnabled ?? true}
              onValueChange={setTrackerEnabled}
            />
          </View>

          <View style={styles.unitRow}>
            <Text style={styles.dropdownLabel}>{t("unit")}</Text>

            <WaterDropDown
              isOpen={isDropdownOpen}
              unitSystem={unitSystem}
              isDropdownOpen={isDropdownOpen}
              onSelect={(option) => {
                setUnitSystem(option.value);
                setIsDropdownOpen(false);
              }}
              onClose={() => {
                setIsDropdownOpen(!isDropdownOpen);
              }}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              keyboardType="numeric"
              autoFocus
            />
            <Text style={styles.inputUnit}>
              {unitSystem === WaterUnitEnum.MILLILITER ? t("ml") : t("fl")}
            </Text>
          </View>

          <View style={styles.inputModalButtons}>
            <Pressable
              style={[styles.inputModalButton, styles.resetButton]}
              onPress={onClose}
            >
              <Text style={styles.resetButtonText}>{t("cancel")}</Text>
            </Pressable>
            <Pressable
              style={[
                styles.inputModalButton,
                styles.saveButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.saveButtonText}>{t("save")}</Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
    padding: 24,
    borderRadius: 24,
    marginHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  inputUnit: {
    fontSize: 18,
    color: Colors.darkGray,
    marginLeft: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 16,
  },
  inputModalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  inputModalButton: {
    width: "48%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: Colors.lightGray,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.text,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
  unitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 50,
    marginTop: 10,
    marginHorizontal: 10,
  },
  inputContainer: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.lightGray + "40",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: "600",
    color: Colors.text,
    paddingVertical: 12,
  },
  dropdownLabel: {
    fontSize: 17,
    fontWeight: "500",
    color: Colors.text,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
