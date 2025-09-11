import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
  icon?: string;
  onPress?: () => void;
}

export function StatsCard({ 
  title, 
  value, 
  subtitle, 
  trend, 
  color = '#3B82F6',
  icon,
  onPress 
}: StatsCardProps) {
  
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return '#10B981';
      case 'down': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {icon && <Text style={styles.icon}>{icon}</Text>}
      </View>
      
      <Text style={[styles.value, { color }]}>{value}</Text>
      
      {subtitle && (
        <View style={styles.subtitleContainer}>
          {trend && (
            <View style={styles.trendContainer}>
              <Text style={[styles.trendIcon, { color: getTrendColor() }]}>
                {getTrendIcon()}
              </Text>
            </View>
          )}
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

interface StatsGridProps {
  stats: StatsCardProps[];
  columns?: number;
}

export function StatsGrid({ stats, columns = 2 }: StatsGridProps) {
  return (
    <View style={[styles.grid, { flexDirection: columns === 1 ? 'column' : 'row' }]}>
      {stats.map((stat, index) => (
        <View 
          key={index} 
          style={[
            styles.gridItem,
            columns === 1 ? { width: '100%' } : { width: `${100 / columns - 2}%` }
          ]}
        >
          <StatsCard {...stat} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    flex: 1,
  },
  icon: {
    fontSize: 20,
  },
  value: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 36,
    marginBottom: 8,
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendContainer: {
    marginRight: 8,
  },
  trendIcon: {
    fontSize: 14,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  grid: {
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    marginBottom: 16,
  },
});
