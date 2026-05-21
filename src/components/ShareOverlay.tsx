import { Ionicons } from "@expo/vector-icons";
import type { BottomSheetBackdropProps } from "@gorhom/bottom-sheet";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Todo } from "../core/domain/entities/Todo";

interface ShareOverlayProps {
  visible: boolean;
  todo: Todo | null;
  currentUserId: string;
  userEmails: Record<string, string>;
  onClose: () => void;
  onAddShare: (email: string) => Promise<void>;
  onRemoveShare: (userId: string) => Promise<void>;
}

export function ShareOverlay({
  visible,
  todo,
  currentUserId,
  userEmails,
  onClose,
  onAddShare,
  onRemoveShare,
}: ShareOverlayProps) {
  const [email, setEmail] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const bottomSheetRef = useRef<BottomSheet>(null);
  const visibleRef = useRef(visible);
  visibleRef.current = visible;

  const isOwner = todo?.ownerId === currentUserId;
  const sharedUserIds = todo?.sharedWith ?? [];
  const isLoading = isAdding || removingUserId !== null;

  const snapPoints = useMemo(() => ["50%"], []);

  const handleAdd = async () => {
    if (!email.trim()) return;
    setIsAdding(true);
    setError(null);
    try {
      await onAddShare(email.trim());
      setEmail("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemove = async (userId: string) => {
    setRemovingUserId(userId);
    setError(null);
    try {
      await onRemoveShare(userId);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setRemovingUserId(null);
    }
  };

  const closeSheet = useCallback(() => {
    bottomSheetRef.current?.close();
  }, []);

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1 && visibleRef.current) {
        onClose();
      }
    },
    [onClose],
  );

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
      />
    ),
    [],
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={visible ? 0 : -1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onChange={handleSheetChange}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      handleIndicatorStyle={styles.handleIndicator}
    >
      <BottomSheetScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Manage Sharing</Text>

        {sharedUserIds.length > 0 && (
          <View style={styles.sharedList}>
            <Text style={styles.sectionLabel}>Shared with:</Text>
            {sharedUserIds.map((userId) => (
              <View key={userId} style={styles.sharedRow}>
                <Text style={styles.sharedEmail} numberOfLines={1}>
                  {userEmails[userId] ?? userId}
                </Text>
                {isOwner && (
                  <Pressable
                    style={[
                      styles.removeButton,
                      removingUserId === userId && styles.removeButtonDisabled,
                    ]}
                    onPress={() => handleRemove(userId)}
                    disabled={removingUserId === userId}
                  >
                    <Ionicons
                      name="close-outline"
                      size={14}
                      color="#FF3B30"
                      style={styles.icon14}
                    />
                    <Text style={styles.removeText}>
                      {removingUserId === userId ? "Removing..." : "Remove"}
                    </Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        )}

        {isOwner && (
          <BottomSheetTextInput
            style={styles.input}
            placeholder="Enter email to share with"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="done"
            editable={!isAdding}
            onSubmitEditing={handleAdd}
          />
        )}
        {error && <Text style={styles.error}>{error}</Text>}

        {isOwner ? (
          <View style={styles.actions}>
            <Pressable
              style={styles.cancelButton}
              onPress={closeSheet}
              disabled={isLoading}
            >
              <Ionicons
                name="close-outline"
                size={18}
                color="#333"
                style={styles.icon18}
              />
              <Text style={styles.cancelText}>Close</Text>
            </Pressable>
            <Pressable
              style={[
                styles.submitButton,
                (!email.trim() || isAdding) && styles.submitButtonDisabled,
              ]}
              onPress={handleAdd}
              disabled={!email.trim() || isAdding}
            >
              <Ionicons
                name="add"
                size={18}
                color="#fff"
                style={styles.icon18}
              />
              <Text style={styles.submitText}>
                {isAdding ? "Adding..." : "Add"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <Pressable style={styles.closeOnly} onPress={closeSheet}>
            <Ionicons
              name="close-outline"
              size={18}
              color="#fff"
              style={styles.icon18}
            />
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  handleIndicator: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#ddd",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
    marginTop: 8,
  },
  sharedList: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
    marginBottom: 10,
    textTransform: "uppercase",
  },
  sharedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sharedEmail: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#ffe0dd",
  },
  removeButtonDisabled: {
    opacity: 0.5,
  },
  removeText: {
    fontSize: 13,
    color: "#FF3B30",
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  error: {
    color: "#FF3B30",
    fontSize: 14,
    marginBottom: 16,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  cancelText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  submitButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#007AFF",
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  closeOnly: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#007AFF",
  },
  closeButtonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  icon14: {
    lineHeight: 14,
  },
  icon18: {
    lineHeight: 18,
  },
});
