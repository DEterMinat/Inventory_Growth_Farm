import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';

const { width } = Dimensions.get('window');

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

interface InventoryLog {
  id: string;
  date: string;
  item: string;
  quantity: number;
  note: string;
}

interface OrderForm {
  item: string;
  quantity: string;
  supplier: string;
  orderDate: string;
}

interface SidebarItem {
  id: string;
  title: string;
  icon: any; // Using any for now to avoid SF Symbols type conflicts
  active?: boolean;
}

export default function InventoryManagementScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenuItem, setActiveMenuItem] = useState('inventory');
  const [orderForm, setOrderForm] = useState<OrderForm>({
    item: '',
    quantity: '',
    supplier: '',
    orderDate: '05/09/2568'
  });

  // Sidebar navigation items
  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', title: 'Dashboard', icon: 'chart.bar.fill' },
    { id: 'inventory', title: 'Inventory Management', icon: 'cube.box.fill', active: true },
    { id: 'marketplace', title: 'Marketplace', icon: 'storefront.fill' },
    { id: 'operation', title: 'Operation Team', icon: 'person.3.fill' },
    { id: 'plan', title: 'Plan Management', icon: 'calendar.badge.clock' },
    { id: 'notifications', title: 'Notifications', icon: 'bell.fill' },
  ];

  // Sample inventory data
  const [inventoryItems] = useState<InventoryItem[]>([
    { id: '1', name: 'เมล็ดพันธุ์', quantity: 500, unit: 'กก.', status: 'In Stock' },
    { id: '2', name: 'ปุ๋ย', quantity: 20, unit: 'กระสอบ', status: 'Low Stock' },
    { id: '3', name: 'สมุนไพร', quantity: 50, unit: 'ลิตร', status: 'In Stock' },
    { id: '4', name: 'เครื่องมือ', quantity: 5, unit: 'ชิ้น', status: 'Low Stock' },
  ]);

  // Sample inventory logs
  const [inventoryLogs] = useState<InventoryLog[]>([
    { id: '1', date: '05/09/2568', item: 'ปุ๋ย', quantity: -10, note: 'ใช้ในฟาร์ม' },
    { id: '2', date: '04/09/2568', item: 'เมล็ดพันธุ์', quantity: 100, note: 'เติมสต็อก' },
    { id: '3', date: '03/09/2568', item: 'สมุนไพร', quantity: -5, note: 'ใช้ในการฉีดพ่น' },
    { id: '4', date: '02/09/2568', item: 'เครื่องมือ', quantity: -2, note: 'ซ่อมบำรุง' },
  ]);

  // Stock alerts
  const stockAlerts = inventoryItems
    .filter(item => item.status === 'Low Stock')
    .map(item => `${item.name}เหลือ ${item.quantity} ${item.unit} กรุณาสั่งซื้อ`);

  const handleSidebarItemPress = (itemId: string) => {
    setActiveMenuItem(itemId);
    if (itemId !== 'inventory') {
      Alert.alert('การนำทาง', `เปลี่ยนไปยังหน้า ${sidebarItems.find(item => item.id === itemId)?.title}`);
    }
  };

  const handleConfirmOrder = () => {
    if (!orderForm.item || !orderForm.quantity || !orderForm.supplier) {
      Alert.alert('ข้อผิดพลาด', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    
    Alert.alert('สำเร็จ', 'ยืนยันการสั่งซื้อเรียบร้อยแล้ว');
    setOrderForm({
      item: '',
      quantity: '',
      supplier: '',
      orderDate: '05/09/2568'
    });
  };

  const handleRefresh = () => {
    Alert.alert('อัพเดท', 'ข้อมูลสต็อกได้รับการอัพเดทแล้ว');
  };

  const handleDownloadReport = (type: string) => {
    Alert.alert('ดาวน์โหลด', `กำลังดาวน์โหลดรายงาน${type}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Low Stock':
        return '#FF0000';
      case 'Out of Stock':
        return '#FF0000';
      default:
        return '#000000';
    }
  };

  const filteredItems = inventoryItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.layout}>
        {/* Sidebar */}
        <View style={styles.sidebar}>
          <View style={styles.sidebarHeader}>
            <Text style={styles.sidebarTitle}>Growth Farm</Text>
            <Text style={styles.sidebarSubtitle}>Admin Panel</Text>
          </View>
          
          <ScrollView style={styles.sidebarContent}>
            {sidebarItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.sidebarItem,
                  activeMenuItem === item.id && styles.sidebarItemActive
                ]}
                onPress={() => handleSidebarItemPress(item.id)}
              >
                <IconSymbol 
                  name={item.icon} 
                  size={20} 
                  color={activeMenuItem === item.id ? '#FFFFFF' : '#666666'} 
                />
                <Text style={[
                  styles.sidebarItemText,
                  activeMenuItem === item.id && styles.sidebarItemTextActive
                ]}>
                  {item.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.titleSection}>
                <Text style={styles.title}>ข้อเสนอจัดการสินค้าคงคลัง</Text>
                <Text style={styles.subtitle}>สำหรับระบบ Growth Farm</Text>
              </View>
              <View style={styles.logoSection}>
                <View style={styles.logo}>
                  <Text style={styles.logoText}>🌳</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.dateSection}>
              <Text style={styles.date}>วันที่ 5 กันยายน 2568</Text>
            </View>
            
            {/* Search and Actions */}
            <View style={styles.actionBar}>
              <View style={styles.searchContainer}>
                <IconSymbol name="magnifyingglass" size={16} color="#666" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="ค้นหาสินค้า..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
              <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
                <Text style={styles.refreshButtonText}>รีเฟรช</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView style={styles.contentScrollView}>
            {/* Current Inventory Table */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>สินค้าคงคลังปัจจุบัน</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, styles.col1]}>ชื่อสินค้า</Text>
                  <Text style={[styles.tableHeaderText, styles.col2]}>จำนวน</Text>
                  <Text style={[styles.tableHeaderText, styles.col3]}>หน่วย</Text>
                  <Text style={[styles.tableHeaderText, styles.col4]}>สถานะ</Text>
                </View>
                {filteredItems.map((item) => (
                  <View key={item.id} style={styles.tableRow}>
                    <Text style={[styles.tableCellText, styles.col1]}>{item.name}</Text>
                    <Text style={[styles.tableCellText, styles.col2]}>{item.quantity}</Text>
                    <Text style={[styles.tableCellText, styles.col3]}>{item.unit}</Text>
                    <Text style={[
                      styles.tableCellText, 
                      styles.col4,
                      { color: getStatusColor(item.status) }
                    ]}>
                      {item.status}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            {/* Stock Alerts */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>การแจ้งเตือนสต็อก</Text>
              <View style={styles.alertsContainer}>
                {stockAlerts.map((alert, index) => (
                  <View key={index} style={styles.alertItem}>
                    <Text style={styles.bulletPoint}>•</Text>
                    <Text style={styles.alertText}>{alert}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            {/* Inventory Logs */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>บันทึกการเข้า-ออก</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, styles.logCol1]}>วันที่</Text>
                  <Text style={[styles.tableHeaderText, styles.logCol2]}>สินค้า</Text>
                  <Text style={[styles.tableHeaderText, styles.logCol3]}>จำนวน</Text>
                  <Text style={[styles.tableHeaderText, styles.logCol4]}>หมายเหตุ</Text>
                </View>
                {inventoryLogs.map((log) => (
                  <View key={log.id} style={styles.tableRow}>
                    <Text style={[styles.tableCellText, styles.logCol1]}>{log.date}</Text>
                    <Text style={[styles.tableCellText, styles.logCol2]}>{log.item}</Text>
                    <Text style={[
                      styles.tableCellText, 
                      styles.logCol3,
                      { color: log.quantity < 0 ? '#FF0000' : '#4CAF50' }
                    ]}>
                      {log.quantity > 0 ? '+' : ''}{log.quantity}
                    </Text>
                    <Text style={[styles.tableCellText, styles.logCol4]}>{log.note}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            {/* Order Management */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>การสั่งซื้อ</Text>
              <View style={styles.form}>
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>สินค้า:</Text>
                  <TextInput
                    style={styles.formInput}
                    value={orderForm.item}
                    onChangeText={(text) => setOrderForm({...orderForm, item: text})}
                    placeholder="เลือกสินค้า"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>จำนวน:</Text>
                  <TextInput
                    style={styles.formInput}
                    value={orderForm.quantity}
                    onChangeText={(text) => setOrderForm({...orderForm, quantity: text})}
                    placeholder="จำนวน"
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>ซัพพลายเออร์:</Text>
                  <TextInput
                    style={styles.formInput}
                    value={orderForm.supplier}
                    onChangeText={(text) => setOrderForm({...orderForm, supplier: text})}
                    placeholder="ชื่อซัพพลายเออร์"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>วันที่สั่ง:</Text>
                  <TextInput
                    style={styles.formInput}
                    value={orderForm.orderDate}
                    onChangeText={(text) => setOrderForm({...orderForm, orderDate: text})}
                    placeholder="วันที่"
                  />
                </View>
                
                <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmOrder}>
                  <Text style={styles.confirmButtonText}>ยืนยันการสั่งซื้อ</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Reports */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>รายงาน</Text>
              <View style={styles.reportButtons}>
                <TouchableOpacity 
                  style={styles.reportButton} 
                  onPress={() => handleDownloadReport('รายสัปดาห์')}
                >
                  <Text style={styles.reportButtonText}>ดาวน์โหลดรายงานรายสัปดาห์</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.reportButton} 
                  onPress={() => handleDownloadReport('รายเดือน')}
                >
                  <Text style={styles.reportButtonText}>ดาวน์โหลดรายงานรายเดือน</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>สนับสนุนโดย Anjaree Foundation</Text>
              <View style={styles.footerLogo}>
                <Text style={styles.footerLogoText}>🌳</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  layout: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 200,
    backgroundColor: '#F8F9FA',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
  },
  sidebarHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  sidebarSubtitle: {
    fontSize: 12,
    color: '#666666',
  },
  sidebarContent: {
    flex: 1,
    paddingTop: 10,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 10,
    marginVertical: 2,
    borderRadius: 8,
  },
  sidebarItemActive: {
    backgroundColor: '#4CAF50',
  },
  sidebarItemText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  sidebarItemTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#000000',
  },
  logoSection: {
    alignItems: 'center',
  },
  logo: {
    width: 60,
    height: 60,
    backgroundColor: '#4CAF50',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 24,
  },
  dateSection: {
    alignItems: 'flex-end',
    marginBottom: 15,
  },
  date: {
    fontSize: 14,
    color: '#666666',
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    width: 250,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },
  refreshButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  contentScrollView: {
    flex: 1,
    padding: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#000000',
    marginVertical: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
  },
  table: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableHeaderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tableCellText: {
    fontSize: 14,
    color: '#000000',
    textAlign: 'center',
  },
  col1: { flex: 2 },
  col2: { flex: 1 },
  col3: { flex: 1 },
  col4: { flex: 1.5 },
  logCol1: { flex: 1.5 },
  logCol2: { flex: 1.5 },
  logCol3: { flex: 1 },
  logCol4: { flex: 2 },
  alertsContainer: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF0000',
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  bulletPoint: {
    fontSize: 14,
    color: '#FF0000',
    marginRight: 8,
  },
  alertText: {
    fontSize: 14,
    color: '#856404',
    flex: 1,
  },
  form: {
    backgroundColor: '#F9F9F9',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  formLabel: {
    fontSize: 14,
    color: '#000000',
    width: 120,
    fontWeight: 'bold',
  },
  formInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    fontSize: 14,
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 15,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  reportButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  reportButton: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    minWidth: 200,
  },
  reportButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 12,
    color: '#666666',
  },
  footerLogo: {
    width: 40,
    height: 40,
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLogoText: {
    fontSize: 16,
  },
});
