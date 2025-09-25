import { createContext, useContext, useRef } from "react";
import { FlatList } from "react-native";
import {
  ScrollHandlerProcessed,
  SharedValue,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";

import {
  useScrollDetection,
  ScrollDirectionValue,
} from "@/core/hooks/use-scroll-detection";

interface AnimatedScrollListContextType {
  listRef: React.RefObject<FlatList<any> | null>;
  listOffsetY: SharedValue<number>;
  isDragging: SharedValue<boolean>;
  scrollDirection: ScrollDirectionValue;
  offsetYAnchorOnBeginDrag: SharedValue<number>;
  offsetYAnchorOnChangeDrag: SharedValue<number>;
  scrollHandler: ScrollHandlerProcessed<Record<string, unknown>>;
}

const AnimatedScrollListContext = createContext<AnimatedScrollListContextType>(
  {} as AnimatedScrollListContextType
);

export const AnimatedScrollListProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const listRef = useRef<FlatList>(null);

  const listOffsetY = useSharedValue(0); // Real time scroll position for interpolation
  const isDragging = useSharedValue(false); // Prevents auto-scroll during user interaction

  const {
    scrollDirection,
    offsetYAnchorOnBeginDrag,
    offsetYAnchorOnChangeDrag,
    onBeginDrag: scrollHandlerOnBeginDrag,
    onScroll: scrollHandlerOnScroll,
  } = useScrollDetection();

  // Unified scroll handler - coordinates all animation systems
  // Runs on UI thread for 60fps performance across all components
  const scrollHandler = useAnimatedScrollHandler({
    onBeginDrag: (e) => {
      isDragging.value = true; // Disable auto-scroll during user interaction
      scrollHandlerOnBeginDrag(e); // Capture the initial scroll position
    },
    onScroll: (e) => {
      listOffsetY.value = e.contentOffset.y; // Update the scroll position
      scrollHandlerOnScroll(e); // Handle the scroll event
    },
    onEndDrag: (e) => {
      isDragging.value = false; // Enable auto-scroll after user interaction
    },
  });

  return (
    <AnimatedScrollListContext.Provider
      value={{
        listRef,
        listOffsetY,
        isDragging,
        scrollDirection,
        offsetYAnchorOnBeginDrag,
        offsetYAnchorOnChangeDrag,
        scrollHandler,
      }}
    >
      {children}
    </AnimatedScrollListContext.Provider>
  );
};

export const useAnimatedScrollList = () => {
  const context = useContext(AnimatedScrollListContext);

  if (!context) {
    throw new Error(
      "useAnimatedScrollList must be used within an AnimatedScrollListProvider"
    );
  }

  return context;
};
