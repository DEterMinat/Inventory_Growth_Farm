import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import apiService from '@/services/apiService';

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

export default function InventoryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [stockAlerts, setStockAlerts] = useState<string[]>([]);
  const [orderForm, setOrderForm] = useState<OrderForm>({
    item: '',
    quantity: '',
    supplier: '',
    orderDate: '05/09/2568'
  });

  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      
      // Load inventory items
      const itemsResponse = await apiService.getInventoryItems({
        limit: 100,
        sortBy: 'name',
        sortOrder: 'ASC'
      });

      if (itemsResponse.success && itemsResponse.data && (itemsResponse.data as any).items) {
        const items = (itemsResponse.data as any).items.map((item: any) => ({
          id: item.id,
          name: item.name,
          quantity: parseFloat(item.quantity),
          unit: item.unit,
          status: getStatusInThai(item.status)
        }));
        setInventoryItems(items);

        // Generate stock alerts
        const alerts = items
          .filter((item: InventoryItem) => item.status === 'Low Stock')
          .map((item: InventoryItem) => `${item.name}เหลือ ${item.quantity} ${item.unit} กรุณาสั่งซื้อ`);
        setStockAlerts(alerts);
      }

      // Load inventory logs
      const logsResponse = await apiService.getInventoryLogs({
        limit: 10
      });

      if (logsResponse.success && logsResponse.data && (logsResponse.data as any).logs) {
        const logs = (logsResponse.data as any).logs.map((log: any) => ({
          id: log.id,
          date: formatThaiDate(log.transaction_date),
          item: log.item?.name || 'ไม่ระบุ',
          quantity: parseFloat(log.quantity),
          note: log.note || '-'
        }));
        setInventoryLogs(logs);
      }

    } catch (error) {
      console.error('Error loading inventory data:', error);
      Alert.alert('ข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInventoryData();
    setRefreshing(false);
  };

  const getStatusInThai = (status: string): 'In Stock' | 'Low Stock' | 'Out of Stock' => {
    switch (status) {
      case 'in_stock':
        return 'In Stock';
      case 'low_stock':
        return 'Low Stock';
      case 'out_of_stock':
        return 'Out of Stock';
      default:
        return 'In Stock';
    }
  };

  const formatThaiDate = (dateString: string): string => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = (date.getFullYear() + 543).toString(); // Convert to Buddhist Era
    return `${day}/${month}/${year}`;
  };

  const handleConfirmOrder = async () => {
    if (!orderForm.item || !orderForm.quantity || !orderForm.supplier) {
      Alert.alert('ข้อผิดพลาด', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const orderData = {
        supplier: orderForm.supplier,
        supplier_contact: '',
        note: `คำสั่งซื้อ ${orderForm.item}`,
        items: [
          {
            item_name: orderForm.item,
            quantity: parseFloat(orderForm.quantity),
            unit: 'หน่วย',
            unit_price: 0,
            note: ''
          }
        ]
      };

      const response = await apiService.createOrder(orderData);
      
      if (response.success) {
        Alert.alert('สำเร็จ', 'ยืนยันการสั่งซื้อเรียบร้อยแล้ว');
        setOrderForm({
          item: '',
          quantity: '',
          supplier: '',
          orderDate: '05/09/2568'
        });
        await loadInventoryData(); // Refresh data
      } else {
        Alert.alert('ข้อผิดพลาด', response.error || 'ไม่สามารถสั่งซื้อได้');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการสั่งซื้อ');
    }
  };

  const handleRefresh = async () => {
    await loadInventoryData();
    Alert.alert('อัพเดท', 'ข้อมูลสต็อกได้รับการอัพเดทแล้ว');
  };

  const handleDownloadReport = async (type: string) => {
    try {
      const period = type === 'รายสัปดาห์' ? 'week' : 'month';
      const response = await apiService.getTransactionReport({ period });
      
      if (response.success) {
        Alert.alert('สำเร็จ', `รายงาน${type}พร้อมใช้งาน`);
      } else {
        Alert.alert('ข้อผิดพลาด', 'ไม่สามารถสร้างรายงานได้');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      Alert.alert('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการสร้างรายงาน');
    }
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
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleSection}>
              <Text style={styles.title}>ข้อเสนอจัดการสินค้าคงคลัง</Text>
              <Text style={styles.subtitle}>สำหรับระบบ Growth Farm</Text>
            </View>
            <View style={styles.dateSection}>
              <Text style={styles.date}>วันที่ 5 กันยายน 2568</Text>
            </View>
          </View>
          
          {/* Search and Refresh */}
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

        <View style={styles.divider} />

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
          </View>
        ) : (
          <>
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
          {stockAlerts.map((alert, index) => (
            <View key={index} style={styles.alertItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.alertText}>{alert}</Text>
            </View>
          ))}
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
            </View>
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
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
  dateSection: {
    alignItems: 'flex-end',
  },
  date: {
    fontSize: 14,
    color: '#000000',
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: 200,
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
  divider: {
    height: 1,
    backgroundColor: '#000000',
    marginVertical: 15,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 10,
  },
  table: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
    paddingVertical: 10,
    paddingHorizontal: 5,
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
    paddingVertical: 8,
    paddingHorizontal: 5,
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
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  bulletPoint: {
    fontSize: 14,
    color: '#FF0000',
    marginRight: 8,
  },
  alertText: {
    fontSize: 14,
    color: '#FF0000',
    flex: 1,
  },
  form: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 8,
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
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    fontSize: 14,
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 10,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  reportButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  reportButton: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  reportButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#666666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666666',
  },
});
