import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";

import {
  CalendarIcon,
  CalendarIconFilled,
  DumbbellIcon,
  HomeIcon,
  HomeIconFilled,
  ProfileIcon,
  ProfileIconFilled,
  WeightPlateIcon,
} from "@/components/icons/TabIcons";
import { useColors } from "@/hooks/useColors";

function TabIcon({
  focused,
  children,
  activeColor,
}: {
  focused: boolean;
  children: React.ReactNode;
  activeColor: string;
}) {
  return (
    <View
      style={[
        iconStyles.wrapper,
        focused && { backgroundColor: activeColor + "22" },
      ]}
    >
      {children}
    </View>
  );
}

const iconStyles = StyleSheet.create({
  wrapper: {
    width: 46,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: -2,
  },
});

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "house", selected: "house.fill" }} />
        <Label>Início</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="treinos">
        <Icon sf={{ default: "dumbbell", selected: "dumbbell.fill" }} />
        <Label>Treino</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="agenda">
        <Icon sf={{ default: "calendar", selected: "calendar.fill" }} />
        <Label>Agenda</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="perfil">
        <Icon sf={{ default: "person", selected: "person.fill" }} />
        <Label>Perfil</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          height: Platform.OS === "android" ? 68 : isWeb ? 84 : 80,
          paddingBottom: Platform.OS === "android" ? 10 : 0,
        },
        tabBarLabelStyle: {
          fontFamily: "Inter_500Medium",
          fontSize: 11,
          marginTop: 2,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={100}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.card }]}
            />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, focused }) =>
            isIOS ? (
              <SymbolView name={focused ? "house.fill" : "house"} tintColor={color} size={24} />
            ) : (
              <TabIcon focused={focused} activeColor={colors.primary}>
                {focused
                  ? <HomeIconFilled color={colors.primary} size={22} />
                  : <HomeIcon color={color} size={22} />
                }
              </TabIcon>
            ),
        }}
      />
      <Tabs.Screen
        name="treinos"
        options={{
          title: "Treino",
          tabBarIcon: ({ color, focused }) =>
            isIOS ? (
              <SymbolView name={focused ? "dumbbell.fill" : "dumbbell"} tintColor={color} size={24} />
            ) : (
              <TabIcon focused={focused} activeColor={colors.primary}>
                <DumbbellIcon color={focused ? colors.primary : color} size={28} />
              </TabIcon>
            ),
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: "Agenda",
          tabBarIcon: ({ color, focused }) =>
            isIOS ? (
              <SymbolView name={focused ? "calendar.fill" : "calendar"} tintColor={color} size={24} />
            ) : (
              <TabIcon focused={focused} activeColor={colors.primary}>
                {focused
                  ? <CalendarIconFilled color={colors.primary} size={22} />
                  : <CalendarIcon color={color} size={22} />
                }
              </TabIcon>
            ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, focused }) =>
            isIOS ? (
              <SymbolView name={focused ? "person.fill" : "person"} tintColor={color} size={24} />
            ) : (
              <TabIcon focused={focused} activeColor={colors.primary}>
                {focused
                  ? <ProfileIconFilled color={colors.primary} size={22} />
                  : <ProfileIcon color={color} size={22} />
                }
              </TabIcon>
            ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
