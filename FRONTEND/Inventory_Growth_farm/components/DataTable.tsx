import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Column {
  key: string;
  title: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, record: any) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  onSort?: (key: string) => void;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function DataTable({ 
  columns, 
  data, 
  onSort, 
  sortBy, 
  sortOrder = 'asc' 
}: DataTableProps) {
  const handleSort = (key: string) => {
    if (onSort) {
      onSort(key);
    }
  };

  return (
    <View style={styles.table}>
      {/* Header */}
      <View style={styles.header}>
        {columns.map((column) => (
          <TouchableOpacity
            key={column.key}
            style={[
              styles.headerCell,
              column.width ? { width: column.width } : { flex: 1 }
            ]}
            onPress={() => handleSort(column.key)}
            disabled={!onSort}
          >
            <Text style={styles.headerText}>
              {column.title}
              {sortBy === column.key && (
                <Text style={styles.sortIndicator}>
                  {sortOrder === 'asc' ? ' ↑' : ' ↓'}
                </Text>
              )}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Rows */}
      {data.map((record, index) => (
        <View key={index} style={styles.row}>
          {columns.map((column) => (
            <View
              key={column.key}
              style={[
                styles.cell,
                column.width ? { width: column.width } : { flex: 1 },
                column.align === 'center' && styles.cellCenter,
                column.align === 'right' && styles.cellRight,
              ]}
            >
              {column.render ? (
                column.render(record[column.key], record)
              ) : (
                <Text style={styles.cellText}>{record[column.key]}</Text>
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  headerCell: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderRightColor: '#CCCCCC',
  },
  headerText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  sortIndicator: {
    color: '#4CAF50',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  cell: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderRightColor: '#EEEEEE',
    justifyContent: 'center',
  },
  cellCenter: {
    alignItems: 'center',
  },
  cellRight: {
    alignItems: 'flex-end',
  },
  cellText: {
    fontSize: 14,
    color: '#000000',
  },
});
