import { useSharedValue, SharedValue } from "react-native-reanimated";
import { ReanimatedScrollEvent } from "react-native-reanimated/lib/typescript/hook/commonTypes";

export type ScrollDirection = "up" | "down" | "none";
export type ScrollDirectionValue = SharedValue<ScrollDirection>;

/**
 * Hook to track scroll direction changes
 */
export const useScrollDetection = () => {
  const scrollDirection = useSharedValue<ScrollDirection>("none");
  const previousOffsetY = useSharedValue<number>(0); // keep track of the previous offsetY, will help in deciding the direction of the scroll

  // For Distance measurement (How far did the user scroll?)
  // How far did the user scroll since the user began dragging
  const offsetYAnchorOnBeginDrag = useSharedValue<number>(0);
  // How far did the user scroll since the user changed drag (direction changed)
  const offsetYAnchorOnChangeDrag = useSharedValue<number>(0);

  // Direction detection algo runs on every scroll frame
  const onBeginDrag = (event: ReanimatedScrollEvent) => {
    "worklet"; // UI thread execution for 60fps performance
    offsetYAnchorOnBeginDrag.value = event.contentOffset.y;
  };

  // Handle negative
  const onScroll = (event: ReanimatedScrollEvent) => {
    "worklet";
    const offsetY = event.contentOffset.y;

    // Handle negative scroll values (bounce effect)
    const positiveOffsetY = Math.max(offsetY, 0);
    const positivePreviousOffsetY = Math.max(previousOffsetY.get(), 0);

    // Scroll down
    if (
      positiveOffsetY > positivePreviousOffsetY &&
      (scrollDirection.get() === "up" || scrollDirection.get() === "none")
    ) {
      // "I'm few step forward from where I was!"
      scrollDirection.set("down");
      offsetYAnchorOnChangeDrag.set(offsetY); // set the scroll position where direction changed
    }

    // Scroll up
    if (
      positiveOffsetY < positivePreviousOffsetY &&
      (scrollDirection.get() === "down" || scrollDirection.get() === "none")
    ) {
      // "I'm few step backward from where I was!"
      scrollDirection.set("up");
      offsetYAnchorOnChangeDrag.set(offsetY); // set the scroll position where direction changed
    }

    // Update the previous offsetY
    previousOffsetY.set(offsetY);
  };

  return {
    scrollDirection,
    offsetYAnchorOnBeginDrag,
    offsetYAnchorOnChangeDrag,
    onBeginDrag,
    onScroll,
  };
};
