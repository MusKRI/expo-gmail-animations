import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Pressable, Text, View } from "react-native";
import { Mail, Video } from "lucide-react-native";
import Animated, {
  useAnimatedStyle,
  useAnimatedReaction,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useBottomTabBarHeight } from "../hooks/use-bottom-tab-bar-height";
import { cn } from "../lib/classes";
import { useAnimatedScrollList } from "../providers/animated-scroll-list-provider";

export enum Tab {
  Inbox = "(with-header)",
  Meet = "meet",
}

export const TAB_HIDE_DISTANCE = 300; // distance to hide after scrolling down
export const TAB_SHOW_DISTANCE = 270; // smaller distance to show after scrolling up (hysteresis)
const TAB_ANIMATION_DURATION = 300;

export const CustomTabBar = ({ navigation, state }: BottomTabBarProps) => {
  const { grossHeight } = useBottomTabBarHeight();

  const { scrollDirection, listOffsetY, offsetYAnchorOnChangeDrag } =
    useAnimatedScrollList();

  const isHidden = useSharedValue(false);

  // Hysteresis logic: hide only after HIDE_DISTANCE while scrolling down,
  // show only after SHOW_DISTANCE while scrolling up. Prevents flicker near the threshold.
  useAnimatedReaction(
    () => ({
      dir: scrollDirection.value,
      y: listOffsetY.value,
      anchor: offsetYAnchorOnChangeDrag.value,
      hidden: isHidden.value,
    }),
    ({ dir, y, anchor, hidden }) => {
      // Always show at top of list
      if (y <= 0 && hidden) {
        isHidden.value = false;
        return;
      }

      if (dir === "down" && !hidden) {
        const deltaDown = y - anchor;
        if (deltaDown >= TAB_HIDE_DISTANCE) {
          isHidden.value = true;
        }
      } else if (dir === "up" && hidden) {
        const deltaUp = anchor - y;
        if (deltaUp >= TAB_SHOW_DISTANCE) {
          isHidden.value = false;
        }
      }
    }
  );

  const animatedContainerStyle = useAnimatedStyle(() => {
    const targetBottom = isHidden.value ? -grossHeight : 0;
    return {
      bottom: withSpring(targetBottom, {
        duration: TAB_ANIMATION_DURATION,
      }),
    };
  });

  return (
    <Animated.View
      className="absolute bottom-0 left-0 right-0 flex-row bg-[#322827]"
      style={[
        animatedContainerStyle,
        {
          height: grossHeight,
        },
      ]}
    >
      <Pressable
        className="flex-1 items-center pt-4"
        android_ripple={{ color: "transparent" }}
        onPress={() => navigation.navigate(Tab.Inbox)}
      >
        <View
          className={cn("relative rounded-full")}
          style={{
            backgroundColor: state.index === 0 ? "#5d3f3d" : "transparent",
            paddingVertical: 4,
            paddingHorizontal: 20,
          }}
        >
          <Mail color="#d8c6c6" />
          <View className="absolute -right-2 -top-2 px-3 rounded-full bg-[#feb4ab]">
            <Text>4</Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        className="flex-1 items-center pt-4"
        android_ripple={{ color: "transparent" }}
        onPress={() => navigation.navigate(Tab.Meet)}
      >
        <View
          className={cn("relative rounded-full")}
          style={{
            backgroundColor: state.index === 1 ? "#5d3f3d" : "transparent",
            paddingVertical: 4,
            paddingHorizontal: 20,
          }}
        >
          <Video color="#d8c6c6" />
        </View>
      </Pressable>
    </Animated.View>
  );
};
