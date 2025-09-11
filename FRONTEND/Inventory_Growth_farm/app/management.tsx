import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  TextInput,
  Image,
  Dimensions,
  Modal,
  Alert
} from 'react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  reserved: number;
  grade: 'A' | 'B' | 'C';
  image?: string;
  expDate: string;
  vendor: string;
  cost: number;
  tags: string[];
}

// Sample Data
const sampleData: InventoryItem[] = [
  {
    id: '1',
    sku: '101-elz',
    name: 'Silky Creamy Donkey Steam Moisture...',
    category: 'Cosmetics',
    brand: 'Elizavecca',
    price: 10.00,
    stock: 23,
    reserved: 0,
    grade: 'A',
    image: '../assets/images/icon.png',
    expDate: '02/2022',
    vendor: 'Koreasouon.com',
    cost: 4.29,
    tags: ['egf', 'retinol', 'creams']
  },
  {
    id: '2',
    sku: '233-elz',
    name: 'Elizavecca Gold CF-Nest 97% B-Jo Serum',
    category: 'Cosmetics',
    brand: 'Elizavecca',
    price: 11.00,
    stock: 90,
    reserved: 0,
    grade: 'A',
    expDate: '02/2022',
    vendor: 'Koreasouon.com',
    cost: 4.29,
    tags: ['serum', 'gold']
  },
  {
    id: '3',
    sku: '399-elz',
    name: 'Elizavecca Milky Piggy EGF Retinol Cream',
    category: 'Cosmetics',
    brand: 'Elizavecca',
    price: 10.00,
    stock: 23,
    reserved: 20,
    grade: 'B',
    expDate: '20/23',
    vendor: 'Koreasouon.com',
    cost: 4.29,
    tags: ['egf', 'retinol', 'creams']
  },
  {
    id: '4',
    sku: '394-elz',
    name: 'Elizavecca Aqua Deep Power Ringer Mask',
    category: 'Cosmetics',
    brand: 'Elizavecca',
    price: 10.00,
    stock: 90,
    reserved: 0,
    grade: 'A',
    expDate: '20/23',
    vendor: 'Koreasouon.com',
    cost: 4.29,
    tags: ['mask', 'aqua']
  },
  {
    id: '5',
    sku: '222-elz',
    name: 'Elizavecca Milky Piggy Hell-pore Gold Hya...',
    category: 'Cosmetics',
    brand: 'Elizavecca',
    price: 11.00,
    stock: 90,
    reserved: 0,
    grade: 'C',
    expDate: '11/96',
    vendor: 'Koreasouon.com',
    cost: 4.29,
    tags: ['gold', 'hyaluronic']
  }
];

// Product Image Component
const ProductImage = ({ item, size = 48 }: { item: InventoryItem; size?: number }) => (
  <View style={[styles.productImageContainer, { width: size, height: size }]}>
    <View style={[styles.productImagePlaceholder, { width: size - 4, height: size - 4 }]}>
      <Text style={styles.productImageText}>📦</Text>
    </View>
  </View>
);

// Grade Badge
const GradeBadge = ({ grade, style }: { grade: 'A' | 'B' | 'C'; style?: any }) => {
  const getGradeColor = () => {
    switch (grade) {
      case 'A': return '#66bb6a'; // สีเขียวสำหรับ A
      case 'B': return '#ffb74d'; // สีส้มอ่อนสำหรับ B
      case 'C': return '#ef5350'; // สีแดงอ่อนสำหรับ C
      default: return '#9E9E9E';
    }
  };

  return (
    <View style={[styles.gradeBadge, { backgroundColor: getGradeColor() }, style]}>
      <Text style={styles.gradeBadgeText}>{grade}</Text>
    </View>
  );
};

// Category Chip
const CategoryChip = ({ category }: { category: string }) => (
  <View style={styles.categoryChip}>
    <Text style={styles.categoryChipText}>{category}</Text>
  </View>
);

// Tag Component
const Tag = ({ tag }: { tag: string }) => (
  <View style={styles.tag}>
    <Text style={styles.tagText}>{tag}</Text>
  </View>
);

export default function InventoryManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Cosmetics');
  const [selectedBrand, setSelectedBrand] = useState('Elizavecca');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const filteredItems = sampleData.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    item.category === selectedCategory &&
    item.brand === selectedBrand
  );

  // Calculate stats
  const totalSKU = sampleData.length;
  const totalProducts = sampleData.reduce((sum, item) => sum + item.stock, 0);
  const totalReserved = sampleData.reduce((sum, item) => sum + item.reserved, 0);
  const stockIssues = sampleData.filter(item => item.stock < 10).length;

  const handleItemPress = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  const handleLogout = () => {
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2e7d32" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📦 Inventory</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>+ Add product</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.overviewButton}>
            <Text style={styles.overviewButtonText}>OVERVIEW</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {/* Sidebar - ซ่อนในหน้าจอเล็ก */}
        {width > 768 && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.sidebarIcon}>📊</Text>
            </View>
            
            {/* Navigation Items */}
            <View style={styles.sidebarNav}>
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navIcon}>📊</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.navItem, styles.navItemActive]}>
              <Text style={styles.navIcon}>📦</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navIcon}>🏪</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navIcon}>👥</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navIcon}>📋</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navIcon}>🔔</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.sidebarFooter}>
            <TouchableOpacity style={styles.navItem}>
              <Text style={styles.navIcon}>☎️</Text>
            </TouchableOpacity>
          </View>
        </View>
        )}

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Filters */}
          <View style={styles.filtersContainer}>
            <View style={styles.filterRow}>
              <Text style={styles.inStockLabel}>IN STOCK</Text>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Category:</Text>
                <View style={styles.dropdown}>
                  <Text style={styles.dropdownText}>{selectedCategory}</Text>
                  <Text style={styles.dropdownArrow}>▼</Text>
                </View>
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Brand:</Text>
                <View style={styles.dropdown}>
                  <Text style={styles.dropdownText}>{selectedBrand}</Text>
                  <Text style={styles.dropdownArrow}>▼</Text>
                </View>
              </View>
              <View style={styles.searchContainer}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Quick Search"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
            </View>
          </View>

          {/* Stats Cards - ย้ายมาอยู่หลัง filters */}
          <View style={styles.statsContainerTop}>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>SKI Total</Text>
              <Text style={styles.statsValue}>{totalSKU.toLocaleString()}</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Products Reserved</Text>
              <Text style={styles.statsValue}>{totalReserved}</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Stock Issues</Text>
              <Text style={[styles.statsValue, { color: '#f44336' }]}>{stockIssues}</Text>
            </View>
          </View>

          {/* Inventory Table */}
          <ScrollView style={styles.tableContainer}>
            <View style={styles.table}>
              {/* Table Header */}
              <View style={styles.tableHeader}>
                <View style={styles.headerCell1}>
                  <Text style={styles.headerText}>#</Text>
                </View>
                <View style={styles.headerCell2}>
                  <Text style={styles.headerText}>SKU</Text>
                </View>
                <View style={styles.headerCell3}>
                  <Text style={styles.headerText}>Name</Text>
                </View>
                <View style={styles.headerCell4}>
                  <Text style={styles.headerText}>Group</Text>
                </View>
              </View>

              {/* Table Rows */}
              {filteredItems.map((item, index) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.tableRow}
                  onPress={() => handleItemPress(item)}
                >
                  <View style={styles.headerCell1}>
                    <ProductImage item={item} size={36} />
                  </View>
                  <View style={styles.headerCell2}>
                    <Text style={styles.skuText}>{item.sku}</Text>
                  </View>
                  <View style={styles.headerCell3}>
                    <Text style={styles.nameText} numberOfLines={2}>{item.name}</Text>
                    <CategoryChip category={item.category} />
                  </View>
                  <View style={styles.headerCell4}>
                    <GradeBadge grade={item.grade} />
                    <View style={styles.categoryContainer}>
                      <CategoryChip category={item.category} />
                      {item.tags.slice(0, 2).map((tag, idx) => (
                        <Tag key={idx} tag={tag} />
                      ))}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Item Detail Modal */}
      {selectedItem && (
        <Modal visible={showDetailModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Product Details</Text>
                <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalBody}>
                <ProductImage item={selectedItem} size={120} />
                <Text style={styles.modalItemName}>{selectedItem.name}</Text>
                <Text style={styles.modalItemSku}>SKU: {selectedItem.sku}</Text>
                
                <View style={styles.modalDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Brand:</Text>
                    <Text style={styles.detailValue}>{selectedItem.brand}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Price:</Text>
                    <Text style={styles.detailValue}>${selectedItem.price.toFixed(2)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Stock:</Text>
                    <Text style={styles.detailValue}>{selectedItem.stock}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Reserved:</Text>
                    <Text style={styles.detailValue}>{selectedItem.reserved}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Grade:</Text>
                    <GradeBadge grade={selectedItem.grade} />
                  </View>
                </View>
                
                <View style={styles.tagsContainer}>
                  {selectedItem.tags.map((tag, idx) => (
                    <Tag key={idx} tag={tag} />
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7f0', // เปลี่ยนเป็นสีเขียวอ่อน
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#2e7d32', // เปลี่ยนเป็นสีเขียวเข้ม
    borderBottomWidth: 1,
    borderBottomColor: '#66bb6a',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff', // เปลี่ยนเป็นสีขาว
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addButton: {
    backgroundColor: '#66bb6a', // สีเขียวสด
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  overviewButton: {
    backgroundColor: 'rgba(255,255,255,0.2)', // โปร่งใสสีขาว
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#a5d6a7',
  },
  overviewButtonText: {
    color: '#fff', // เปลี่ยนเป็นสีขาว
    fontWeight: '600',
    fontSize: 12,
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 80,
    backgroundColor: '#388e3c', // สีเขียวเข้ม
    borderRightWidth: 1,
    borderRightColor: '#66bb6a',
    minHeight: '100%',
  },
  sidebarHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  sidebarIcon: {
    fontSize: 24,
  },
  sidebarNav: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
  },
  navItem: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.1)', // โปร่งใสสีขาว
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  navItemActive: {
    backgroundColor: '#66bb6a', // สีเขียวสด
  },
  navIcon: {
    fontSize: 20,
  },
  sidebarFooter: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#fff',
  },
  filtersContainer: {
    backgroundColor: '#e8f5e8', // สีเขียวอ่อนมาก
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#c8e6c9',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  inStockLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  filterGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterLabel: {
    fontSize: 14,
    color: '#666',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    gap: 8,
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 10,
    color: '#666',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    flex: 1,
    maxWidth: 200,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },

  statsContainerTop: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#f0f7f0',
    marginBottom: 16,
    gap: 16, // ระยะห่างระหว่าง card
  },
  statsCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    minWidth: 140,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    borderTopWidth: 4,
    borderTopColor: '#66bb6a', // เส้นขอบบนสีเขียว
    borderLeftWidth: 0, // ลบขอบซ้าย
  },
  statsLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
  statsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32', // สีเขียวเข้ม
    textAlign: 'center',
  },
  tableContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  table: {
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  headerCell1: { width: 60, alignItems: 'center' },
  headerCell2: { width: 80, alignItems: 'center' },
  headerCell3: { flex: 1, paddingHorizontal: 12 },
  headerCell4: { width: 120, alignItems: 'center' },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
    alignItems: 'center',
  },
  skuText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  nameText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  productImageContainer: {
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    borderRadius: 4,
  },
  productImagePlaceholder: {
    backgroundColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  productImageText: {
    fontSize: 16,
  },
  gradeBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  gradeBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  categoryChip: {
    backgroundColor: '#e8f5e8', // สีเขียวอ่อน
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginBottom: 2,
  },
  categoryChipText: {
    fontSize: 10,
    color: '#2e7d32', // สีเขียวเข้ม
    fontWeight: '500',
  },
  categoryContainer: {
    alignItems: 'center',
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 2,
  },
  tagText: {
    fontSize: 9,
    color: '#666',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: width * 0.8,
    maxHeight: '80%',
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 20,
    color: '#666',
  },
  modalBody: {
    padding: 20,
  },
  modalItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  modalItemSku: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  modalDetails: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
