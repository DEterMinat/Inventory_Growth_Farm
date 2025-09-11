import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

interface SidebarItem {
  id: string;
  title: string;
  icon: string;
  badge?: number;
  active?: boolean;
}

interface SidebarProps {
  visible: boolean;
  activeSection: string;
  onSectionChange: (section: string) => void;
  inventoryCount?: number;
  lowStockCount?: number;
}

export function Sidebar({ 
  visible, 
  activeSection, 
  onSectionChange, 
  inventoryCount = 0, 
  lowStockCount = 0 
}: SidebarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const sidebarItems: SidebarItem[] = [
    { 
      id: 'dashboard', 
      title: 'Dashboard', 
      icon: '📊',
      active: activeSection === 'dashboard'
    },
    { 
      id: 'inventory', 
      title: 'Inventory', 
      icon: '📦',
      badge: inventoryCount,
      active: activeSection === 'inventory'
    },
    { 
      id: 'low-stock', 
      title: 'Low Stock', 
      icon: '⚠️',
      badge: lowStockCount,
      active: activeSection === 'low-stock'
    },
    { 
      id: 'orders', 
      title: 'Purchase Orders', 
      icon: '🛒',
      active: activeSection === 'orders'
    },
    { 
      id: 'suppliers', 
      title: 'Suppliers', 
      icon: '🏢',
      active: activeSection === 'suppliers'
    },
    { 
      id: 'reports', 
      title: 'Reports', 
      icon: '📈',
      active: activeSection === 'reports'
    },
    { 
      id: 'settings', 
      title: 'Settings', 
      icon: '⚙️',
      active: activeSection === 'settings'
    },
  ];

  if (!visible) return null;

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.surface }]}>
      <View style={styles.sidebarHeader}>
        <Text style={[styles.sidebarTitle, { color: colors.text }]}>Growth Farm</Text>
        <Text style={[styles.sidebarSubtitle, { color: colors.muted }]}>Inventory System</Text>
      </View>
      
      <ScrollView style={styles.sidebarContent}>
        {sidebarItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.sidebarItem,
              item.active && { backgroundColor: colors.primary + '15' }
            ]}
            onPress={() => onSectionChange(item.id)}
          >
            <Text style={styles.sidebarIcon}>{item.icon}</Text>
            <View style={styles.sidebarItemContent}>
              <Text style={[
                styles.sidebarItemText,
                { color: item.active ? colors.primary : colors.text }
              ]}>
                {item.title}
              </Text>
              {item.badge !== undefined && item.badge > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.error }]}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 250,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  sidebarHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  sidebarSubtitle: {
    fontSize: 14,
  },
  sidebarContent: {
    flex: 1,
    padding: 10,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  sidebarIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  sidebarItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sidebarItemText: {
    fontSize: 14,
    fontWeight: '500',
  },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
