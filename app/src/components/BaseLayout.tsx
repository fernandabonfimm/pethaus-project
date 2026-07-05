import React from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { Fonts } from '../hooks/useAppFonts';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type TabRoute = 'Explorar' | 'Servicos' | 'Mensagens' | 'Profile';

// Mapeamento de tabs para as rotas reais de navegação
const TAB_ROUTE_MAP: Record<TabRoute, keyof RootStackParamList> = {
  Explorar: 'Home',
  Servicos: 'Servicos',
  Mensagens: 'Mensagens',
  Profile: 'Profile',
};

const TABS: {
  route: TabRoute;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  activeIcon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  { route: 'Explorar',  icon: 'search-outline',      activeIcon: 'search'         },
  { route: 'Servicos',  icon: 'paw-outline',         activeIcon: 'paw'            },
  { route: 'Mensagens', icon: 'chatbubble-outline',  activeIcon: 'chatbubble'     },
  { route: 'Profile',   icon: 'person-outline',      activeIcon: 'person'         },
];

interface BaseLayoutProps {
  children: React.ReactNode;
  scrollable?: boolean;
}

export default function BaseLayout({ children, scrollable = true }: Readonly<BaseLayoutProps>) {
  const navigation = useNavigation<Nav>();
  const route = useRoute();
  const currentRoute = route.name;
  const isHome = currentRoute === 'Home';

  const getActiveTab = (routeName: string): TabRoute | null => {
    // Retorna a tab ativa baseada na rota atual
    for (const [tab, targetRoute] of Object.entries(TAB_ROUTE_MAP)) {
      if (targetRoute === routeName) {
        return tab as TabRoute;
      }
    }
    return null;
  };

  const activeTab = getActiveTab(currentRoute);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerSide}>
          {!isHome && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="arrow-back" size={24} color="#2b2b2b" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Home')} activeOpacity={0.7}>
          <Image
            source={require('../assets/images/logocanine.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      {/* Separator */}
      <View style={styles.separator} />

      {/* Scrollable content */}
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.scrollView}>
          {children}
        </View>
      )}

      {/* Bottom tab bar */}
      <View style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.route;
          const targetRoute = TAB_ROUTE_MAP[tab.route];
          return (
            <TouchableOpacity
              key={tab.route}
              style={styles.tabItem}
              onPress={() => navigation.navigate(targetRoute as any)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={24}
                color={isActive ? '#2b2b2b' : '#FFFFFF'}
              />
            </TouchableOpacity>
          );
        })}
      </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
  },
  headerSide: {
    width: 32,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  logo: {
    width: 100,
    height: 46,
  },
  separator: {
    height: 1,
    backgroundColor: '#bdbdbd',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  tabBarContainer:{
    paddingHorizontal: 30,
    backgroundColor: 'transparent',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#f31938',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartWrapper: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: '#2b2b2b',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: {
    fontSize: 9,
    fontFamily: Fonts.bold,
    color: '#ffffff',
  },
});
