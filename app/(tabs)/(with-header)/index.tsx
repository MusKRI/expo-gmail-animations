import { Text, View } from "react-native";
import Animated, { useSharedValue } from "react-native-reanimated";

import { useBottomTabBarHeight } from "@/core/hooks/use-bottom-tab-bar-height";
import { useHeaderHeight } from "@/core/hooks/use-header-height";
import { useAnimatedScrollList } from "@/core/providers/animated-scroll-list-provider";

export default function IndexScreen() {
  const { headerHeight, searchBarHeight } = useHeaderHeight();
  const { grossHeight } = useBottomTabBarHeight();

  // listRef: enables programmatic scrolling for header snapping behavior
  // scrollHandler: optimized worklet that updates all animation values on UI thread
  const { listRef, scrollHandler } = useAnimatedScrollList();

  return (
    <View className="flex-1">
      <Animated.FlatList
        ref={listRef}
        data={Array.from({ length: 100 })}
        scrollEventThrottle={1000 / 60}
        scrollIndicatorInsets={{ top: searchBarHeight }}
        indicatorStyle="white"
        contentContainerStyle={{
          paddingTop: headerHeight + 28,
          paddingBottom: grossHeight + 20,
        }}
        contentContainerClassName="px-5"
        onScroll={scrollHandler}
        ListHeaderComponent={() => (
          <View>
            <Text className="text-[#d2c1bf] text-base font-medium mb-4">
              All inboxes
            </Text>
            <View className="bg-[#1b1110] rounded-t-3xl -mx-5 px-5 pt-6">
              <View className="h-0" />
            </View>
          </View>
        )}
        renderItem={({ item, index }) => (
          <View className="bg-[#1b1110] -mx-5 px-5">
            {/* Email item mockup - represents Gmail inbox list item */}
            <View className="flex-row gap-6 py-4">
              <View className="w-12 h-12 rounded-full bg-[#3f2f2e]" />
              <View className="flex-1 gap-2">
                <View className="w-full h-3 rounded-md bg-[#3f2f2e]" />
                <View className="w-3/4 h-3 rounded-md bg-[#3f2f2e]" />
                <View className="w-4/5 h-3 rounded-md bg-[#3f2f2e]" />
              </View>
              <View className="justify-between items-end">
                <View className="w-10 h-3 rounded-md bg-[#3f2f2e]" />
                <View className="w-4 h-4 rounded-md bg-[#3f2f2e]" />
              </View>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => (
          <View className="bg-[#1b1110] -mx-5 h-0" />
        )}
        ListFooterComponent={() => (
          <View className="-mx-5 py-6">
            <Text className="text-white text-center">End of list</Text>
          </View>
        )}
      />
    </View>
  );
}
