import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useReducer, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShareOverlay } from "../components/ShareOverlay";
import { TodoItem } from "../components/TodoItem";
import { useDIContainer } from "../core/DIContext";
import { Todo } from "../core/domain/entities/Todo";
import { authReducer, initialAuthState } from "../state/authReducer";
import { initialTodoState, todoReducer } from "../state/todoReducer";

export default function Index() {
  const { authUseCase, todoUseCase } = useDIContainer();
  const [authState, authDispatch] = useReducer(authReducer, initialAuthState);
  const [todoState, todoDispatch] = useReducer(todoReducer, initialTodoState);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [sharingTodo, setSharingTodo] = useState<Todo | null>(null);
  const [sharedUserEmails, setSharedUserEmails] = useState<
    Record<string, string>
  >({});
  const [ownerEmailMap, setOwnerEmailMap] = useState<Record<string, string>>(
    {},
  );
  const [editingTitle, setEditingTitle] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  useEffect(() => {
    const unsubscribe = authUseCase.onAuthStateChanged((user) => {
      authDispatch({ type: "SET_USER", payload: user });
      if (!user) {
        router.replace("/auth");
      }
    });
    return unsubscribe;
  }, [authUseCase]);

  useEffect(() => {
    const userId = authState.user?.id;
    if (!userId) return;
    const unsubscribe = todoUseCase.observeTodos(userId, (todos) => {
      todoDispatch({ type: "SET_TODOS", payload: todos });
    });
    return unsubscribe;
  }, [authState.user?.id, todoUseCase]);

  useEffect(() => {
    const ownerIds = [...new Set(todoState.todos.map((t) => t.ownerId))];
    if (ownerIds.length === 0) return;
    todoUseCase.getUserEmails(ownerIds).then(setOwnerEmailMap);
  }, [todoState.todos, todoUseCase]);

  const handleCreateTodo = useCallback(async () => {
    if (!newTodoTitle.trim() || !authState.user) return;
    const title = newTodoTitle.trim();
    setNewTodoTitle("");
    try {
      await todoUseCase.createTodo(title, authState.user.id);
    } catch (e: any) {
      todoDispatch({ type: "SET_ERROR", payload: e.message });
    }
  }, [newTodoTitle, authState.user, todoUseCase]);

  const handleToggleTodo = useCallback(
    async (todoId: string, isCompleted: boolean) => {
      try {
        await todoUseCase.toggleTodo(todoId, isCompleted);
      } catch (e: any) {
        todoDispatch({ type: "SET_ERROR", payload: e.message });
      }
    },
    [todoUseCase],
  );

  const handleUpdateTodo = useCallback(
    async (todoId: string, title: string) => {
      try {
        await todoUseCase.updateTodo(todoId, title);
      } catch (e: any) {
        todoDispatch({ type: "SET_ERROR", payload: e.message });
      }
    },
    [todoUseCase],
  );

  const handleDeleteTodo = useCallback(
    async (todo: Todo) => {
      const userId = authState.user?.id;
      if (!userId) return;

      try {
        if (todo.ownerId === userId) {
          await todoUseCase.deleteTodo(todo.id);
        } else {
          await todoUseCase.removeShare(todo.id, userId);
        }
        todoDispatch({ type: "CLEAR_SELECTED_TODO_ID" });
      } catch (e: any) {
        todoDispatch({ type: "SET_ERROR", payload: e.message });
      }
    },
    [authState.user?.id, todoUseCase],
  );

  const handleAddShare = useCallback(
    async (email: string) => {
      if (!sharingTodo) return;
      const targetUserId = await todoUseCase.shareTodo(sharingTodo.id, email);
      const emails = await todoUseCase.getUserEmails([targetUserId]);
      setSharedUserEmails((prev) => ({ ...prev, ...emails }));
      setSharingTodo((prev) =>
        prev
          ? { ...prev, sharedWith: [...prev.sharedWith, targetUserId] }
          : null,
      );
    },
    [sharingTodo, todoUseCase],
  );

  const handleRemoveShare = useCallback(
    async (userId: string) => {
      if (!sharingTodo) return;
      await todoUseCase.removeShare(sharingTodo.id, userId);
      setSharingTodo((prev) =>
        prev
          ? {
              ...prev,
              sharedWith: prev.sharedWith.filter((id) => id !== userId),
            }
          : null,
      );
      setSharedUserEmails((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    },
    [sharingTodo, todoUseCase],
  );

  const handleLogout = useCallback(async () => {
    await authUseCase.logout();
  }, [authUseCase]);

  const openShareOverlay = useCallback(
    async (todo: Todo) => {
      setSharingTodo(todo);
      if (todo.sharedWith.length > 0) {
        const emails = await todoUseCase.getUserEmails(todo.sharedWith);
        setSharedUserEmails(emails);
      } else {
        setSharedUserEmails({});
      }
    },
    [todoUseCase],
  );

  if (authState.isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!authState.user) return null;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Todos</Text>
          <Pressable onPress={handleLogout} style={styles.logoutButton}>
            <Ionicons
              name="log-out-outline"
              size={16}
              color="#FF3B30"
              style={styles.icon16}
            />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>

        <View
          style={styles.listWrapper}
          onStartShouldSetResponder={() => {
            if (todoState.selectedTodoId && !isEditingTitle) {
              todoDispatch({ type: "CLEAR_SELECTED_TODO_ID" });
            }
            return false;
          }}
        >
          <FlatList
            data={todoState.todos}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TodoItem
                todo={item}
                currentUserId={authState.user!.id}
                isSelected={item.id === todoState.selectedTodoId}
                isEditingTitle={isEditingTitle}
                editingTitle={editingTitle}
                ownerEmailMap={ownerEmailMap}
                onToggle={() => handleToggleTodo(item.id, !item.isCompleted)}
                onShare={() => openShareOverlay(item)}
                onLongPress={() => {
                  setEditingTitle(item.title);
                  setIsEditingTitle(false);
                  todoDispatch({
                    type: "SET_SELECTED_TODO_ID",
                    payload: item.id,
                  });
                }}
                onEdit={() => setIsEditingTitle(true)}
                onDelete={() => handleDeleteTodo(item)}
                onEditTitleChange={setEditingTitle}
                onEditSubmit={() => {
                  const id = todoState.selectedTodoId;
                  if (id && editingTitle.trim()) {
                    handleUpdateTodo(id, editingTitle.trim());
                  }
                  setIsEditingTitle(false);
                  todoDispatch({ type: "CLEAR_SELECTED_TODO_ID" });
                }}
                onEditCancel={() => {
                  setIsEditingTitle(false);
                  todoDispatch({ type: "CLEAR_SELECTED_TODO_ID" });
                }}
              />
            )}
            ListEmptyComponent={
              !todoState.isLoading ? (
                <View style={styles.emptyList}>
                  <Text style={styles.emptyText}>
                    No todos yet. Create one below!
                  </Text>
                </View>
              ) : null
            }
            contentContainerStyle={
              todoState.todos.length === 0
                ? styles.emptyListContainer
                : undefined
            }
          />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            value={newTodoTitle}
            onChangeText={setNewTodoTitle}
            onSubmitEditing={handleCreateTodo}
            returnKeyType="done"
          />
          <Pressable
            style={[
              styles.addButton,
              !newTodoTitle.trim() && styles.addButtonDisabled,
            ]}
            onPress={handleCreateTodo}
            disabled={!newTodoTitle.trim()}
          >
            <Ionicons name="add" size={20} color="#fff" style={styles.icon20} />
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>

        <ShareOverlay
          visible={sharingTodo !== null}
          todo={sharingTodo}
          currentUserId={authState.user?.id ?? ""}
          userEmails={sharedUserEmails}
          onClose={() => setSharingTodo(null)}
          onAddShare={handleAddShare}
          onRemoveShare={handleRemoveShare}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#f0f0f0",
  },
  logoutText: {
    fontSize: 15,
    color: "#FF3B30",
    fontWeight: "500",
  },
  listWrapper: {
    flex: 1,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  emptyList: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#007AFF",
    justifyContent: "center",
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  icon16: {
    lineHeight: 16,
  },
  icon20: {
    lineHeight: 20,
  },
});
