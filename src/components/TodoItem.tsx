import { Text, View, Pressable, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Todo } from '../core/domain/entities/Todo';

interface TodoItemProps {
  todo: Todo;
  currentUserId: string;
  isSelected: boolean;
  isEditingTitle: boolean;
  editingTitle: string;
  ownerEmailMap: Record<string, string>;
  onToggle: () => void;
  onShare: () => void;
  onLongPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onEditTitleChange: (title: string) => void;
  onEditSubmit: () => void;
  onEditCancel: () => void;
}

export function TodoItem({
  todo,
  currentUserId,
  isSelected,
  isEditingTitle,
  editingTitle,
  ownerEmailMap,
  onToggle,
  onShare,
  onLongPress,
  onEdit,
  onDelete,
  onEditTitleChange,
  onEditSubmit,
  onEditCancel,
}: TodoItemProps) {
  const isOwner = todo.ownerId === currentUserId;
  const isShared = todo.sharedWith.length > 0;
  const ownerEmail = ownerEmailMap[todo.ownerId];

  return (
    <View style={[styles.container, isShared && !isOwner && styles.sharedContainer]}>
      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        style={styles.checkbox}
      >
        <Text style={styles.checkboxIcon}>
          {todo.isCompleted ? '✓' : '○'}
        </Text>
      </Pressable>

      {isSelected && isEditingTitle ? (
        <TextInput
          style={styles.titleInput}
          value={editingTitle}
          onChangeText={onEditTitleChange}
          onSubmitEditing={onEditSubmit}
          autoFocus
          selectTextOnFocus
          returnKeyType="done"
        />
      ) : (
        <Pressable
          style={styles.titleArea}
          onLongPress={onLongPress}
        >
          <Text
            style={[styles.title, todo.isCompleted && styles.completedTitle]}
            numberOfLines={1}
          >
            {todo.title}
          </Text>
        </Pressable>
      )}

      {isSelected && isEditingTitle ? (
        <View style={styles.editActions}>
          <Pressable style={styles.cancelButton} onPress={onEditCancel}>
            <Ionicons name="close-outline" size={14} color="#007AFF" style={styles.icon14} />
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={[
              styles.submitButton,
              !editingTitle.trim() && styles.submitButtonDisabled,
            ]}
            onPress={onEditSubmit}
            disabled={!editingTitle.trim()}
          >
            <Ionicons name="checkmark-outline" size={14} color="#fff" style={styles.icon14} />
            <Text style={styles.submitButtonText}>Submit</Text>
          </Pressable>
        </View>
      ) : isSelected && isOwner ? (
        <View style={styles.editActions}>
          <Pressable style={styles.editButton} onPress={onEdit}>
            <Ionicons name="pencil-outline" size={14} color="#007AFF" style={styles.icon14} />
            <Text style={styles.editButtonText}>Edit</Text>
          </Pressable>
          <Pressable
            style={styles.deleteButton}
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Ionicons name="trash-outline" size={14} color="#fff" style={styles.icon14} />
            <Text style={styles.deleteButtonText}>Delete</Text>
          </Pressable>
        </View>
      ) : isOwner ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onShare();
            }}
            style={styles.shareButton}
          >
            <Ionicons name="people-outline" size={14} color="#007AFF" style={styles.icon14} />
            <Text style={styles.shareButtonText}>Share</Text>
          </Pressable>
      ) : isSelected ? (
        <Pressable
          style={styles.deleteButton}
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Ionicons name="trash-outline" size={14} color="#fff" style={styles.icon14} />
          <Text style={styles.deleteButtonText}>Delete</Text>
        </Pressable>
      ) : (
        <View style={styles.sharedByContainer}>
          <Text style={styles.sharedByText} numberOfLines={1}>
            by {ownerEmail}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
    minHeight: 50,
  },
  sharedContainer: {
    backgroundColor: '#f8f9ff',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxIcon: {
    fontSize: 16,
    color: '#007AFF',
  },
  titleArea: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    color: '#333',
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  titleInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
  },
  editActions: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 8,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  editButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#007AFF',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    marginLeft: 8,
  },
  shareButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  sharedByContainer: {
    marginLeft: 8,
    maxWidth: 140,
  },
  sharedByText: {
    fontSize: 12,
    color: '#666',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FF3B30',
  },
  deleteButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  icon14: {
    lineHeight: 14,
  },
});
