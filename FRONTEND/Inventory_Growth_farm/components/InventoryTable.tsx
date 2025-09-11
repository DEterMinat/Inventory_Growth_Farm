import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  price: number;
  supplier: string;
  lastUpdated: string;
}

const InventoryTable = ({ items }: { items: InventoryItem[] }) => (
  <View style={styles.table}>
    <View style={styles.tableHeader}>
      <Text style={[styles.tableHeaderText, styles.col1]}>Name</Text>
      <Text style={[styles.tableHeaderText, styles.col2]}>SKU</Text>
      <Text style={[styles.tableHeaderText, styles.col3]}>Qty</Text>
      <Text style={[styles.tableHeaderText, styles.col4]}>Price</Text>
    </View>
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <View style={[styles.tableRow, index % 2 === 0 && styles.tableRowEven]}>
          <Text style={[styles.tableRowText, styles.col1]}>{item.name}</Text>
          <Text style={[styles.tableRowText, styles.col2]}>{item.sku}</Text>
          <Text style={[styles.tableRowText, styles.col3]}>{item.quantity}</Text>
          <Text style={[styles.tableRowText, styles.col4]}>${item.price.toFixed(2)}</Text>
        </View>
      )}
    />
  </View>
);

const styles = StyleSheet.create({
  table: {
    backgroundColor: '#fff',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  tableHeaderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#495057',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  tableRowEven: {
    backgroundColor: '#f8f9fa',
  },
  tableRowText: {
    fontSize: 14,
    color: '#495057',
    textAlign: 'center',
  },
  col1: { flex: 3, textAlign: 'left' },
  col2: { flex: 2 },
  col3: { flex: 1 },
  col4: { flex: 2 },
});

export default InventoryTable;
