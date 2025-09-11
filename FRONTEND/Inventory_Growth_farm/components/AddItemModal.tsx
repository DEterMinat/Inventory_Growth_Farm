import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

interface AddItemModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (item: any) => void;
}

export function AddItemModal({ visible, onClose, onAdd }: AddItemModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    quantity: '',
    unit: 'pcs',
    price: '',
    category: '',
    supplier: '',
    location: '',
  });

  const categories = [
    'เมล็ดพันธุ์',
    'ปุ๋ย',
    'สารเคมี',
    'อุปกรณ์',
    'เครื่องมือ',
    'อื่นๆ'
  ];

  const units = [
    'กก.',
    'กระสอบ',
    'ลิตร',
    'เครื่อง',
    'เมตร',
    'ชิ้น',
    'กล่อง',
    'แผ่น'
  ];

  const handleSubmit = () => {
    if (!formData.name || !formData.quantity || !formData.category) {
      Alert.alert('ข้อผิดพลาด', 'กรุณากรอกข้อมูลที่จำเป็น');
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      name: formData.name,
      sku: formData.sku || `ITEM-${Date.now()}`,
      quantity: parseInt(formData.quantity),
      unit: formData.unit,
      price: parseFloat(formData.price) || 0,
      category: formData.category,
      brand: 'Farm Product',
      status: parseInt(formData.quantity) > 50 ? 'A' : parseInt(formData.quantity) > 20 ? 'B' : 'C',
      stockLevel: parseInt(formData.quantity) > 20 ? 'In Stock' : parseInt(formData.quantity) > 5 ? 'Low Stock' : 'Out of Stock',
      supplier: formData.supplier || 'Unknown Supplier',
      location: formData.location || 'คลังเก็บ A',
    };

    onAdd(newItem);
    setFormData({
      name: '',
      sku: '',
      quantity: '',
      unit: 'pcs',
      price: '',
      category: '',
      supplier: '',
      location: '',
    });
    onClose();
    Alert.alert('สำเร็จ', 'เพิ่มสินค้าเรียบร้อยแล้ว');
  };

  const InputField = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    keyboardType = 'default',
    required = false 
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    keyboardType?: any;
    required?: boolean;
  }) => (
    <View style={styles.inputContainer}>
      <Text style={[styles.label, { color: colors.text }]}>
        {label} {required && <Text style={{ color: colors.error }}>*</Text>}
      </Text>
      <TextInput
        style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
      />
    </View>
  );

  const PickerField = ({ 
    label, 
    value, 
    options, 
    onSelect,
    required = false 
  }: {
    label: string;
    value: string;
    options: string[];
    onSelect: (value: string) => void;
    required?: boolean;
  }) => (
    <View style={styles.inputContainer}>
      <Text style={[styles.label, { color: colors.text }]}>
        {label} {required && <Text style={{ color: colors.error }}>*</Text>}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.optionButton,
              { backgroundColor: value === option ? colors.primary : colors.surface }
            ]}
            onPress={() => onSelect(option)}
          >
            <Text style={[
              styles.optionText,
              { color: value === option ? '#FFFFFF' : colors.text }
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.cancelButton, { color: colors.muted }]}>ยกเลิก</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>เพิ่มสินค้าใหม่</Text>
          <TouchableOpacity onPress={handleSubmit} style={[styles.saveButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.saveButtonText}>บันทึก</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <InputField
            label="ชื่อสินค้า"
            value={formData.name}
            onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
            placeholder="กรอกชื่อสินค้า"
            required
          />

          <InputField
            label="รหัสสินค้า (SKU)"
            value={formData.sku}
            onChangeText={(text) => setFormData(prev => ({ ...prev, sku: text }))}
            placeholder="รหัสสินค้า (จะสร้างอัตโนมัติหากไม่กรอก)"
          />

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <InputField
                label="จำนวน"
                value={formData.quantity}
                onChangeText={(text) => setFormData(prev => ({ ...prev, quantity: text }))}
                placeholder="0"
                keyboardType="numeric"
                required
              />
            </View>
            <View style={styles.halfWidth}>
              <PickerField
                label="หน่วย"
                value={formData.unit}
                options={units}
                onSelect={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                required
              />
            </View>
          </View>

          <InputField
            label="ราคาต่อหน่วย"
            value={formData.price}
            onChangeText={(text) => setFormData(prev => ({ ...prev, price: text }))}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />

          <PickerField
            label="หมวดหมู่"
            value={formData.category}
            options={categories}
            onSelect={(value) => setFormData(prev => ({ ...prev, category: value }))}
            required
          />

          <InputField
            label="ผู้จัดจำหน่าย"
            value={formData.supplier}
            onChangeText={(text) => setFormData(prev => ({ ...prev, supplier: text }))}
            placeholder="ชื่อผู้จัดจำหน่าย"
          />

          <InputField
            label="สถานที่เก็บ"
            value={formData.location}
            onChangeText={(text) => setFormData(prev => ({ ...prev, location: text }))}
            placeholder="คลังเก็บ A"
          />

          <View style={styles.bottomPadding} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cancelButton: {
    fontSize: 16,
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
    fontSize: 16,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionsContainer: {
    marginTop: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  bottomPadding: {
    height: 40,
  },
});
