import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface ModernTableProps {
  data: any[];
  columns: TableColumn[];
  onRowPress?: (item: any) => void;
  selectedItems?: string[];
  onItemSelect?: (itemId: string) => void;
  showCheckboxes?: boolean;
}

interface TableColumn {
  key: string;
  title: string;
  width?: number | string;
  render?: (value: any, item: any) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

export function ModernTable({ 
  data, 
  columns, 
  onRowPress,
  selectedItems = [],
  onItemSelect,
  showCheckboxes = false 
}: ModernTableProps) {
  
  const renderCell = (item: any, column: TableColumn) => {
    const value = item[column.key];
    
    if (column.render) {
      return column.render(value, item);
    }
    
    return (
      <Text style={[
        styles.cellText,
        column.align === 'center' && styles.centerText,
        column.align === 'right' && styles.rightText
      ]}>
        {value}
      </Text>
    );
  };

  return (
    <View style={styles.table}>
      {/* Header */}
      <View style={styles.headerRow}>
        {showCheckboxes && (
          <View style={styles.checkboxCell}>
            <View style={styles.checkbox} />
          </View>
        )}
        {columns.map((column) => (
          <View 
            key={column.key} 
            style={[
              styles.headerCell,
              typeof column.width === 'number' ? { width: column.width } : 
              typeof column.width === 'string' ? { flex: 1 } : { flex: 1 }
            ]}
          >
            <Text style={styles.headerText}>{column.title}</Text>
          </View>
        ))}
      </View>

      {/* Data Rows */}
      {data.map((item, index) => (
        <TouchableOpacity
          key={item.id || index}
          style={styles.dataRow}
          onPress={() => onRowPress?.(item)}
          activeOpacity={0.7}
        >
          {showCheckboxes && (
            <TouchableOpacity 
              style={styles.checkboxCell}
              onPress={() => onItemSelect?.(item.id)}
            >
              <View style={[
                styles.checkbox,
                selectedItems.includes(item.id) && styles.checkboxSelected
              ]} />
            </TouchableOpacity>
          )}
          {columns.map((column) => (
            <View 
              key={column.key}
              style={[
                styles.dataCell,
                typeof column.width === 'number' ? { width: column.width } : 
                typeof column.width === 'string' ? { flex: 1 } : { flex: 1 }
              ]}
            >
              {renderCell(item, column)}
            </View>
          ))}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  headerCell: {
    justifyContent: 'center',
    marginRight: 16,
  },
  headerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dataRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  dataCell: {
    justifyContent: 'center',
    marginRight: 16,
  },
  cellText: {
    fontSize: 14,
    color: '#1E293B',
    lineHeight: 20,
  },
  centerText: {
    textAlign: 'center',
  },
  rightText: {
    textAlign: 'right',
  },
  checkboxCell: {
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  checkboxSelected: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
});
