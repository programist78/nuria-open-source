import { Pressable, StyleSheet, View } from "react-native";
import Text from "../Text";
import Colors from "@/constants/colors";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { WaterUnitEnum } from "@/api/getWaterTrackerSettings";
import { t } from "@/const/translations";

type UnitOptionType = { value: WaterUnitEnum; label: string };

type Props = {
  isOpen: boolean;
  isDropdownOpen: boolean;
  unitSystem: WaterUnitEnum;
  onSelect: (value: UnitOptionType) => void;
  onClose: () => void;
};

export default function WaterDropDown({
  isOpen,
  unitSystem,
  isDropdownOpen,
  onSelect,
  onClose,
}: Props) {
  const unitOptions: UnitOptionType[] = [
    { value: WaterUnitEnum.MILLILITER, label: t('ml') },
    { value: WaterUnitEnum.FLUID_OUNCE, label: t('fl') },
  ];

  const label = unitOptions.find(option => option.value === unitSystem)?.label

  return (
    <View style={styles.dropdownContainer}>
      <Pressable
        style={styles.dropdownButton}
        onPress={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <View style={styles.dropdownValueContainer}>
          <Text style={styles.dropdownValue}>
            {label}
          </Text>
          {isDropdownOpen ? (
            <ChevronUp size={20} color={Colors.darkGray} />
          ) : (
            <ChevronDown size={20} color={Colors.darkGray} />
          )}
        </View>
      </Pressable>
      {isOpen && (
        <Pressable
          style={styles.dropdownList}
          onPress={(e) => e.stopPropagation()}
        >
          {unitOptions.map((option, index) => (
            <Pressable
              key={option.value}
              style={[
                styles.dropdownItem,
                unitSystem === option.value && styles.dropdownItemActive,
                index === unitOptions.length - 1 && styles.dropdownItemLast,
              ]}
              onPress={(e) => {
                e.stopPropagation();
                onSelect(option);
              }}
            >
              <Text
                style={[
                  styles.dropdownItemText,
                  unitSystem === option.value && styles.dropdownItemTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dropdownContainer: {
    flex: 1,
    position: "relative",
    zIndex: 1000,
  },
  dropdownButton: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.lightGray + "40",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  dropdownValueContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  dropdownValue: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
  },
  dropdownList: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1001,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray + "40",
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  dropdownItemActive: {
    backgroundColor: Colors.lightGray + "40",
  },
  dropdownItemText: {
    fontSize: 17,
    fontWeight: "500",
    color: Colors.text,
  },
  dropdownItemTextActive: {
    fontWeight: "600",
    color: Colors.text,
  },
});
