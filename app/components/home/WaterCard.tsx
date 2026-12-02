import { GlassWater, Minus, Plus, Settings } from "lucide-react-native";
import { StyleSheet, View, TouchableOpacity } from "react-native";
import Text from "../Text";
import Colors from "@/constants/colors";
import { useState } from "react";
import { WaterTrackerModal } from "../settings/WaterTrackerModal";
import { useSettingsStore } from "@/store/useSettingsStore";
import { t } from "@/const/translations";
import { ML_PER_CUP, ML_PER_FL_OZ } from "@/const";
import { shadowBoxStyle } from "@/utils/shadowStyle";

export default function WaterCard() {
  const [showWaterTrackerModal, setShowWaterTrackerModal] = useState(false);
  const waterTrackerSettings = useSettingsStore(
    (state) => state.waterTrackerSettings
  );
  const waterTrackerRecord = useSettingsStore(
    (state) => state.waterTrackerRecord
  );
  const recordedMl = useSettingsStore(
    (state) => state.waterTrackerRecord?.recordedMl
  );
  const updateWaterTrackerRecord = useSettingsStore(
    (state) => state.updateWaterTrackerRecord
  );

  const isMlUnitSustem = waterTrackerSettings?.unitType === "MILLILITER";

  const handleIncreaseWaterRecord = async () => {
    if (!waterTrackerRecord || !waterTrackerSettings) return;

    const stepMl = waterTrackerSettings.stepMl || 250;
    const newRecordedMl = (recordedMl || 0) + stepMl;

    try {
      await updateWaterTrackerRecord(newRecordedMl);
    } catch (error) {
      console.error("Error updating water record:", error);
    }
  };

  const handleDecreaseWaterRecord = async () => {
    if (!waterTrackerRecord || !waterTrackerSettings) return;

    const stepMl = waterTrackerSettings.stepMl || 250;
    const currentMl = recordedMl || 0;
    const newRecordedMl = currentMl - stepMl;

    if (newRecordedMl < 0) {
      return;
    }

    try {
      await updateWaterTrackerRecord(newRecordedMl);
    } catch (error) {
      console.error("Error updating water record:", error);
    }
  };

  const flValue = ((recordedMl || 0) / ML_PER_FL_OZ).toFixed();
  const cupsValue = ((recordedMl || 0) / ML_PER_CUP).toFixed();

  return (
    <>
      <View
        style={[
          styles.waterCard,
          shadowBoxStyle(0, 8, 22, 0.1, "20, 180, 127"),
        ]}
      >
        <View style={styles.waterLeft}>
          <View
            style={{
              alignSelf: "center",
            }}
          >
            <GlassWater size={25} color={"#3A5BBF"} />
          </View>
          <View style={{ flexDirection: "column" }}>
            <Text style={styles.waterText}>{t("water")}</Text>
            <View
              style={{ flexDirection: "row", gap: 8, alignItems: "center" }}
            >
              <Text style={styles.waterSmallText}>
                {isMlUnitSustem
                  ? `${recordedMl || 0} ml (${cupsValue} ${
                      Number(cupsValue) === 1 ? t("cap") : t("cups")
                    }) `
                  : `${flValue} fl oz (${cupsValue} ${
                      Number(cupsValue) === 1 ? t("cap") : t("cups")
                    })`}
              </Text>
              <Settings
                size={16}
                color={"grey"}
                style={{ alignSelf: "center" }}
                onPress={() => {
                  setShowWaterTrackerModal(true);
                }}
              />
            </View>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 5 }}>
          <TouchableOpacity
            onPress={handleDecreaseWaterRecord}
            style={{
              borderColor: Colors.text,
              borderWidth: 1,
              padding: 2,
              borderRadius: 999,
            }}
          >
            <Minus size={20} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleIncreaseWaterRecord}
            style={{
              borderColor: Colors.text,
              borderWidth: 1,
              padding: 2,
              borderRadius: 999,
              backgroundColor: Colors.text,
            }}
          >
            <Plus size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <WaterTrackerModal
        visible={showWaterTrackerModal}
        onClose={() => {
          setShowWaterTrackerModal(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  waterCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.white,
    marginHorizontal: 24,
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    shadowColor: "rgba(20, 180, 127, 1)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.125,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },
  waterLeft: {
    flexDirection: "row",
    gap: 15,
    flex: 1,
  },
  waterText: {
    fontSize: 20,
    fontWeight: "500",
    color: Colors.text,
  },
  waterSmallText: {
    fontSize: 18,
    fontWeight: "400",
    color: Colors.text,
  },
});
