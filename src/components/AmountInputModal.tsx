import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { STATIC } from '../theme/themes';
import { useTheme } from '../theme/ThemeProvider';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  visible: boolean;
  title: string;
  /** Pre-filled display value (already in the active unit). Empty for blank. */
  initialValue?: string;
  unitLabel: string;
  confirmLabel?: string;
  minValue?: number;
  maxValue?: number;
  onConfirm: (value: number) => void;
  onCancel: () => void;
}

/**
 * Simple numeric-entry modal. Uses the platform fade transition (no spring).
 * Values are entered in the currently-selected unit; the caller converts.
 */
export function AmountInputModal({
  visible,
  title,
  initialValue = '',
  unitLabel,
  confirmLabel = 'Add',
  minValue = 1,
  maxValue = 100000,
  onConfirm,
  onCancel,
}: Props) {
  const { colors } = useTheme();
  const [text, setText] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setText(initialValue);
      setError(null);
    }
  }, [visible, initialValue]);

  const submit = () => {
    const normalized = text.replace(',', '.').trim();
    const value = Number(normalized);
    if (!normalized || !Number.isFinite(value) || value < minValue) {
      setError(`Enter a value of at least ${minValue} ${unitLabel}`);
      return;
    }
    if (value > maxValue) {
      setError(`That's too large — max ${maxValue} ${unitLabel}`);
      return;
    }
    onConfirm(value);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.center}
        >
          {/* Stop propagation so taps inside the card don't dismiss. */}
          <Pressable style={styles.card} onPress={() => {}}>
            <Text style={styles.title}>{title}</Text>
            <View
              style={[styles.inputRow, { borderColor: colors.primary }]}
            >
              <TextInput
                style={styles.input}
                value={text}
                onChangeText={(t) => {
                  setText(t);
                  if (error) setError(null);
                }}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={STATIC.textSecondary}
                autoFocus
                onSubmitEditing={submit}
                returnKeyType="done"
              />
              <Text style={styles.unit}>{unitLabel}</Text>
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.actions}>
              <Pressable
                onPress={onCancel}
                style={styles.cancelBtn}
                hitSlop={8}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <PrimaryButton
                label={confirmLabel}
                onPress={submit}
                style={styles.confirmBtn}
              />
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20,30,50,0.35)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: STATIC.card,
    borderRadius: 22,
    padding: 22,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: STATIC.textPrimary,
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 58,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: STATIC.textPrimary,
    padding: 0,
  },
  unit: {
    fontSize: 16,
    fontWeight: '600',
    color: STATIC.textSecondary,
    marginLeft: 8,
  },
  error: {
    color: STATIC.danger,
    marginTop: 10,
    fontSize: 13,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  cancelBtn: {
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: STATIC.textSecondary,
  },
  confirmBtn: {
    flex: 1,
    marginLeft: 8,
  },
});
