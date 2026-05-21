import { AntDesign, Ionicons } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_CLIENT_ID,
} from "../../google-config";
import { useDIContainer } from "../core/DIContext";
import { authReducer, initialAuthState } from "../state/authReducer";

WebBrowser.maybeCompleteAuthSession();

export default function AuthScreen() {
  const { authUseCase } = useDIContainer();
  const [state, dispatch] = useReducer(authReducer, initialAuthState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  const [googleRequest, googleResponse, googlePromptAsync] =
    Google.useIdTokenAuthRequest({
      clientId: GOOGLE_CLIENT_ID,
      androidClientId: GOOGLE_ANDROID_CLIENT_ID,
      redirectUri: Platform.select({
        web: window.location.origin,
        default: undefined,
      }),
    });

  useEffect(() => {
    const unsubscribe = authUseCase.onAuthStateChanged((user) => {
      dispatch({ type: "SET_USER", payload: user });
      if (user) {
        router.replace("/");
      }
    });
    return unsubscribe;
  }, [authUseCase]);

  useEffect(() => {
    if (googleResponse?.type !== "success") return;
    const { id_token } = googleResponse.params;
    dispatch({ type: "LOADING" });
    authUseCase.signInWithGoogle(id_token).catch((e: any) => {
      dispatch({ type: "SET_ERROR", payload: e.message });
    });
  }, [googleResponse, authUseCase]);

  const handleSubmit = useCallback(async () => {
    if (!email.trim() || !password.trim()) return;
    dispatch({ type: "LOADING" });
    try {
      if (isRegister) {
        await authUseCase.register(email.trim(), password);
      } else {
        await authUseCase.login(email.trim(), password);
      }
    } catch (e: any) {
      dispatch({ type: "SET_ERROR", payload: e.message });
    }
  }, [email, password, isRegister, authUseCase]);

  const handleGoogleSignIn = useCallback(async () => {
    await googlePromptAsync();
  }, [googlePromptAsync]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <View style={styles.inner}>
          <Text style={styles.title}>
            {isRegister ? "Create Account" : "Sign In"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="next"
            editable={!state.isLoading}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <TextInput
            ref={passwordRef}
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            returnKeyType="done"
            editable={!state.isLoading}
            onSubmitEditing={handleSubmit}
          />

          {state.error && <Text style={styles.error}>{state.error}</Text>}

          <Pressable
            style={[styles.submitButton, state.isLoading && styles.disabled]}
            onPress={handleSubmit}
            disabled={state.isLoading}
          >
            {state.isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons
                  name={isRegister ? "person-add-outline" : "log-in-outline"}
                  size={18}
                  color="#fff"
                  style={styles.icon18}
                />
                <Text style={styles.submitText}>
                  {isRegister ? "Register" : "Login"}
                </Text>
              </>
            )}
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            style={[styles.googleButton, state.isLoading && styles.disabled]}
            onPress={handleGoogleSignIn}
            disabled={!googleRequest || state.isLoading}
          >
            <AntDesign
              name="google"
              size={18}
              color="#333"
              style={styles.icon18}
            />
            <Text style={styles.googleButtonText}>Sign in with Google</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setIsRegister(!isRegister);
              dispatch({ type: "CLEAR_ERROR" });
            }}
          >
            <Text style={styles.toggleText}>
              {isRegister
                ? "Already have an account? Sign in"
                : "Don't have an account? Create one"}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  inner: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 32,
    textAlign: "center",
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: "#f9f9f9",
  },
  error: {
    color: "#FF3B30",
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#007AFF",
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  submitText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 14,
    color: "#999",
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 8,
  },
  googleButtonText: {
    color: "#333",
    fontSize: 17,
    fontWeight: "600",
  },
  toggleText: {
    color: "#007AFF",
    fontSize: 15,
    textAlign: "center",
    marginTop: 24,
  },
  icon18: {
    lineHeight: 18,
  },
});
