import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../src/shared/ui/Icon';
import { colors, type } from '../../src/shared/theme/tokens';
export default function TabLayout() {
  const insets=useSafeAreaInsets();
  return <Tabs screenOptions={{ headerShown:false,tabBarActiveTintColor:colors.primary,tabBarInactiveTintColor:colors.secondary,
    tabBarStyle:{ height:64+insets.bottom,paddingBottom:insets.bottom,paddingTop:0,borderTopColor:colors.border,backgroundColor:colors.surface },
    tabBarItemStyle:{ paddingVertical:8 },tabBarLabelStyle:type.caption }}>
    <Tabs.Screen name="index" options={{ title:'Library',tabBarIcon:({ focused }) => <Icon name="library" color={focused ? colors.primary : colors.text} /> }} />
    <Tabs.Screen name="subjects" options={{ title:'Subjects',tabBarIcon:({ focused }) => <Icon name="folder" color={focused ? colors.primary : colors.text} /> }} />
    <Tabs.Screen name="search" options={{ title:'Search',tabBarIcon:({ focused }) => <Icon name="search" color={focused ? colors.primary : colors.text} /> }} />
    <Tabs.Screen name="settings" options={{ title:'Settings',tabBarIcon:({ focused }) => <Icon name="settings" color={focused ? colors.primary : colors.text} /> }} />
  </Tabs>;
}
