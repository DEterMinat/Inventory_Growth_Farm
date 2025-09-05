import React from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';

interface FormField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'dropdown';
  placeholder?: string;
  value: string;
  options?: string[];
}

interface AdminFormProps {
  title: string;
  fields: FormField[];
  onFieldChange: (key: string, value: string) => void;
  onSubmit: () => void;
  submitText: string;
  submitDisabled?: boolean;
}

export function AdminForm({
  title,
  fields,
  onFieldChange,
  onSubmit,
  submitText,
  submitDisabled = false
}: AdminFormProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.form}>
        {fields.map((field) => (
          <View key={field.key} style={styles.formRow}>
            <Text style={styles.formLabel}>{field.label}:</Text>
            <TextInput
              style={styles.formInput}
              value={field.value}
              onChangeText={(text) => onFieldChange(field.key, text)}
              placeholder={field.placeholder}
              keyboardType={field.type === 'number' ? 'numeric' : 'default'}
            />
          </View>
        ))}
        
        <TouchableOpacity 
          style={[styles.submitButton, submitDisabled && styles.submitButtonDisabled]} 
          onPress={onSubmit}
          disabled={submitDisabled}
        >
          <Text style={styles.submitButtonText}>{submitText}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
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
  submitButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 15,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
