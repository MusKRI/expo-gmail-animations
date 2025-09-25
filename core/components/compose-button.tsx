import { Pencil } from "lucide-react-native";
import { TouchableOpacity } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useBottomTabBarHeight } from "../hooks/use-bottom-tab-bar-height";
import { useAnimatedScrollList } from "../providers/animated-scroll-list-provider";

import { TAB_HIDE_DISTANCE, TAB_SHOW_DISTANCE } from "./custom-tab-bar";

// Animated.createAnimatedComponent enables native-driven animations on TouchableOpacity
// Provides smooth size and position transitions without JS bridge overhead
const AnimatedPressable = Animated.createAnimatedComponent(TouchableOpacity);

// Button dimensions for expanded and collapsed states
const _btnWidth = 125; // Full width shows "Compose" text
const _btnHeight = 50; // Height remains constant, width collapses to create icon button

export const ComposeButton = () => {
  const isTabBarHidden = useSharedValue(false);
  const scale = useSharedValue(1);

  const { netHeight, grossHeight } = useBottomTabBarHeight();

  const { listOffsetY, offsetYAnchorOnChangeDrag, scrollDirection } =
    useAnimatedScrollList();

  const animatedButtonStyle = useAnimatedStyle(() => {
    const targetBottom = isTabBarHidden.value
      ? grossHeight - netHeight + 20
      : grossHeight + 20;
    const targetWidth = isTabBarHidden.value ? _btnHeight : _btnWidth;

    return {
      bottom: withSpring(targetBottom, { duration: 300 }),
      width: withSpring(targetWidth, { duration: 300 }),
    };
  });

  const animatedButtonTextStyle = useAnimatedStyle(() => {
    const targetOpacity = isTabBarHidden.value ? 0 : 1;
    return {
      opacity: withSpring(targetOpacity, { duration: 300 }),
    };
  });

  // This is the same reaction logic of tab bar hiding and showing. We use the same logic for the compose button.
  useAnimatedReaction(
    () => ({
      dir: scrollDirection.value,
      y: listOffsetY.value,
      anchor: offsetYAnchorOnChangeDrag.value,
      hidden: isTabBarHidden.value,
    }),
    ({ dir, y, anchor, hidden }) => {
      // Always show at top of list
      if (y <= 0 && hidden) {
        isTabBarHidden.value = false;
        return;
      }

      if (dir === "down" && !hidden) {
        const deltaDown = y - anchor;
        if (deltaDown >= TAB_HIDE_DISTANCE) {
          isTabBarHidden.value = true;
        }
      } else if (dir === "up" && hidden) {
        const deltaUp = anchor - y;
        if (deltaUp >= TAB_SHOW_DISTANCE) {
          isTabBarHidden.value = false;
        }
      }
    }
  );

  return (
    <AnimatedPressable
      activeOpacity={0.98}
      className="absolute right-6 z-20 flex-row gap-3 bg-[#73342f] rounded-2xl overflow-hidden items-center px-4 shadow-md"
      style={[
        {
          bottom: grossHeight + 20, // initial position
          width: _btnWidth,
          height: _btnHeight,
        },
        animatedButtonStyle,
        {
          transform: [{ scale }],
        },
      ]}
      onPressIn={() => {
        scale.value = withSpring(0.9, { duration: 200 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { duration: 200 });
      }}
    >
      <Pencil size={20} color="#fdd9d5" />
      <Animated.Text
        maxFontSizeMultiplier={1}
        className="text-[#fdd9d5] text-nowrap"
        style={animatedButtonTextStyle}
      >
        Compose
      </Animated.Text>
    </AnimatedPressable>
  );
};
