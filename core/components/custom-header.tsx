import { Image, Pressable, Text, TextInput, View } from "react-native";
import { Menu, ArrowRight } from "lucide-react-native";
import { useState } from "react";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useHeaderHeight } from "../hooks/use-header-height";
import { cn } from "../lib/classes";
import { useAnimatedScrollList } from "../providers/animated-scroll-list-provider";

const Icons = {
  ArrowRight: Animated.createAnimatedComponent(ArrowRight),
  Menu: Animated.createAnimatedComponent(Menu),
};

// Base threshold distance (150px) determines when header snapping behavior activates
// This creates a "dead zone" where small scrolls don't trigger header animations
// Prevents jittery behavior from accidental micro-scrolls or scroll momentum
const _thresholdBase = 150;

export const CustomHeader = () => {
  const { headerHeight, safeAreaHeight, searchBarHeight } = useHeaderHeight();
  const {
    listRef,
    listOffsetY,
    isDragging,
    scrollDirection,
    offsetYAnchorOnChangeDrag,
  } = useAnimatedScrollList();

  const opacity = useSharedValue(1); // Current search bar opacity (0-1)
  const opacityAnchor = useSharedValue(1); // Opacity at last direction change
  const translateY = useSharedValue(0); // Current vertical offset (negative = up)
  const translateYAnchor = useSharedValue(0); // TranslateY at last direction change
  const threshold = useSharedValue(0); // Dynamic threshold for snapping behavior

  useAnimatedReaction(
    () => scrollDirection.value,
    (current, previous) => {
      // Store current animation state as new baseline for next direction
      opacityAnchor.value = opacity.value;
      translateYAnchor.value = translateY.value;
      // Reset threshold when switching from up-scroll to down-scroll during drag
      // Allows immediate header hiding without waiting for threshold distance
      if (isDragging.value && previous === "up" && current === "down") {
        threshold.value = 0;
      }
    }
  );

  useAnimatedReaction(
    () => listOffsetY.value,
    (currentOffset) => {
      // Activate threshold when scrolled beyond base distance (not dragging)
      if (
        currentOffset > _thresholdBase &&
        threshold.value !== _thresholdBase &&
        !isDragging.value
      ) {
        threshold.value = _thresholdBase;
      }
      // Deactivate threshold when scrolled back to top (not dragging)
      else if (
        currentOffset <= _thresholdBase &&
        threshold.value !== 0 &&
        !isDragging.value
      ) {
        threshold.value = 0;
      }
    }
  );

  const scrollTo = (offset: number) => {
    listRef.current?.scrollToOffset({ offset, animated: true });
  };

  useAnimatedReaction(
    () => isDragging.value,
    (current, previous) => {
      // Trigger when drag ends (current=false, previous=true)
      if (!current && previous) {
        // Check if header is in intermediate state (partially visible)
        const isSearchbarVisible = opacity.value > 0 && opacity.value < 1;

        // Snap to fully visible when scrolling up with partial header
        if (scrollDirection.value === "up" && isSearchbarVisible) {
          scheduleOnRN(scrollTo, listOffsetY.value - searchBarHeight);
        }
        // Snap to fully hidden when scrolling down with partial header
        if (scrollDirection.value === "down" && isSearchbarVisible) {
          scheduleOnRN(scrollTo, listOffsetY.value + searchBarHeight);
        }
      }
    }
  );

  const [isSearchMode, setIsSearchMode] = useState(false);

  const animatedHeaderStyleWithSearchMode = useAnimatedStyle(() => {
    const targetHeight = isSearchMode ? headerHeight : searchBarHeight;
    const targetLeft = isSearchMode ? 0 : 20;
    const targetRight = isSearchMode ? 0 : 20;
    const targetBottom = isSearchMode ? 0 : "8%";
    const targetBottomBorderRadius = isSearchMode ? 0 : 100;
    const targetTopBorderRadius = isSearchMode ? 20 : 100;

    return {
      height: withSpring(targetHeight, { duration: 300 }),
      left: withSpring(targetLeft, { duration: 300 }),
      right: withSpring(targetRight, { duration: 300 }),
      bottom: withSpring(targetBottom, { duration: 300 }),
      borderBottomLeftRadius: withSpring(targetBottomBorderRadius, {
        duration: 300,
      }),
      borderBottomRightRadius: withSpring(targetBottomBorderRadius, {
        duration: 300,
      }),
      borderTopLeftRadius: withSpring(targetTopBorderRadius, {
        duration: 300,
      }),
      borderTopRightRadius: withSpring(targetTopBorderRadius, {
        duration: 300,
      }),
    };
  });

  const animatedRealHeaderStyle = useAnimatedStyle(() => {
    const targetJustifyContent = isSearchMode ? "flex-end" : "center";
    const paddingHorizontal = isSearchMode ? 14 : 0;

    return {
      justifyContent: withSpring(targetJustifyContent, { duration: 300 }),
      paddingHorizontal: withSpring(paddingHorizontal, { duration: 300 }),
    };
  });

  const animatedIconStyle = useAnimatedStyle(() => {
    const rotate = isSearchMode ? `${180}deg` : `${0}deg`;

    return {
      transform: [
        {
          rotate: withSpring(rotate, { duration: 500 }),
        },
      ],
    };
  });

  const Icon = isSearchMode ? Icons.ArrowRight : Icons.Menu;

  const animatedContainerStyle = useAnimatedStyle(() => {
    // DOWN-SCROLL ANIMATION: Hide header progressively
    if (scrollDirection.value === "down") {
      const inputRange = [
        offsetYAnchorOnChangeDrag.value,
        offsetYAnchorOnChangeDrag.value + 100,
      ];

      opacity.value = interpolate(
        listOffsetY.value,
        inputRange,
        [opacityAnchor.value, 0],
        Extrapolation.CLAMP
      );

      translateY.value = interpolate(
        listOffsetY.value,
        inputRange,
        [translateYAnchor.value, -searchBarHeight], // Slide up 48px
        Extrapolation.CLAMP
      );
    }

    // UP-SCROLL ANIMATION: Show header with three-point interpolation
    if (scrollDirection.value === "up") {
      const inputRange = [
        offsetYAnchorOnChangeDrag.value - threshold.value - searchBarHeight, // Start reveal
        offsetYAnchorOnChangeDrag.value - threshold.value, // Reach anchor state
        offsetYAnchorOnChangeDrag.value, // Direction change point
      ];

      // Opacity: Three-stage transition for smooth reveal
      // Stage 1: Fade to full opacity, Stage 2-3: Maintain anchor value
      opacity.value = interpolate(
        listOffsetY.value,
        inputRange,
        [1, opacityAnchor.value, opacityAnchor.value], // Full → anchor → anchor
        Extrapolation.CLAMP
      );

      // TranslateY: Three-stage position transition
      // Stage 1: Move to natural position, Stage 2-3: Maintain anchor position
      translateY.value = interpolate(
        listOffsetY.value,
        inputRange,
        [0, translateYAnchor.value, translateYAnchor.value], // Natural → anchor → anchor
        Extrapolation.CLAMP
      );
    }

    // Return combined animation style object
    // Opacity controls visibility fade, translateY controls vertical sliding
    return {
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <Animated.View
      className="absolute top-0 left-0 right-0 z-10 bg-[#271d1c] justify-center"
      style={[{ height: headerHeight }, animatedContainerStyle]}
    >
      <Animated.View
        style={[
          animatedHeaderStyleWithSearchMode,
          {
            transformOrigin: "bottom",
          },
        ]}
        className={cn(
          "bg-[#423735] font-medium text-[#d8c6c6] absolute flex-col justify-end"
        )}
      >
        <Animated.View
          style={[
            animatedRealHeaderStyle,
            {
              height: searchBarHeight,
            },
          ]}
          className="flex-row relative px-14"
        >
          <Pressable
            onPress={() => {
              if (isSearchMode) {
                setIsSearchMode(false);
              }
            }}
            className="absolute left-3.5 inset-y-0 justify-center"
          >
            <Icon style={[animatedIconStyle]} size={22} color="#c7b6b4" />
          </Pressable>

          {isSearchMode ? (
            <TextInput
              className="flex-1 bg-[#423735] rounded-full text-[#d8c6c6]"
              style={{ height: searchBarHeight }}
              placeholder="Search in emails"
              placeholderTextColor="#c7b6b4"
              autoFocus
            />
          ) : (
            <Pressable
              className="flex-1 inset-y-0 justify-center"
              onPress={() => {
                if (!isSearchMode) {
                  setIsSearchMode(true);
                }
              }}
              hitSlop={16}
            >
              <Text className="text-[#d8c6c6] text-base">Search in emails</Text>
            </Pressable>
          )}

          <View className="absolute right-3 inset-y-0 justify-center self-center">
            <Pressable className="w-9 h-9 rounded-full bg-[#e9967a]/25">
              <Image
                source={{ uri: "https://github.com/shadcn.png" }}
                className="w-full h-full rounded-full"
              />
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
};
