import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { IconSymbol } from '@/components/ui/IconSymbol';

interface AlertProps {
  type: 'warning' | 'error' | 'success' | 'info';
  title?: string;
  messages: string[];
}

export function Alert({ type, title, messages }: AlertProps) {
  const getAlertStyle = () => {
    switch (type) {
      case 'warning':
        return {
          backgroundColor: '#FFF3CD',
          borderColor: '#FFC107',
          iconColor: '#856404',
          textColor: '#856404',
          icon: 'exclamationmark.triangle.fill'
        };
      case 'error':
        return {
          backgroundColor: '#F8D7DA',
          borderColor: '#DC3545',
          iconColor: '#721C24',
          textColor: '#721C24',
          icon: 'xmark.circle.fill'
        };
      case 'success':
        return {
          backgroundColor: '#D1E7DD',
          borderColor: '#28A745',
          iconColor: '#155724',
          textColor: '#155724',
          icon: 'checkmark.circle.fill'
        };
      case 'info':
      default:
        return {
          backgroundColor: '#CCE5FF',
          borderColor: '#007BFF',
          iconColor: '#004085',
          textColor: '#004085',
          icon: 'info.circle.fill'
        };
    }
  };

  const alertStyle = getAlertStyle();

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: alertStyle.backgroundColor,
        borderColor: alertStyle.borderColor,
      }
    ]}>
      <View style={styles.header}>
        <IconSymbol 
          name={alertStyle.icon as any} 
          size={20} 
          color={alertStyle.iconColor} 
        />
        {title && (
          <Text style={[styles.title, { color: alertStyle.textColor }]}>
            {title}
          </Text>
        )}
      </View>
      
      <View style={styles.content}>
        {messages.map((message, index) => (
          <View key={index} style={styles.messageRow}>
            <Text style={styles.bulletPoint}>•</Text>
            <Text style={[styles.message, { color: alertStyle.textColor }]}>
              {message}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginBottom: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  content: {
    marginLeft: 30,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  bulletPoint: {
    fontSize: 14,
    marginRight: 8,
    marginTop: 2,
  },
  message: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
});
