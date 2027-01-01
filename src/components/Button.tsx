import { Pressable, StyleSheet, Text } from "react-native";
import { useColors } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  main?: boolean;
  small?: boolean;
  disabled?: boolean;
  label?: string;
};

export function Button({ title, onPress, main, small, disabled, label }: Props) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={small ? 4 : 0}
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        {
          backgroundColor: main ? c.accent : c.card,
          borderColor: main ? c.accent : c.line,
          opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text
        style={{
          color: main ? c.onAccent : c.fg,
          fontSize: small ? 14 : 16,
          fontWeight: main ? "600" : "400",
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  small: { minHeight: 40, paddingHorizontal: 12 },
});
