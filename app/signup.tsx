import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { AuthInput } from '../components/AuthInput';
import { GradientButton } from '../components/GradientButton';
import { AppLogo } from '../components/AppLogo';
import { PASSWORD_HINT } from '../utils/passwordValidation';
import { colors, spacing, borderRadius } from '../constants/theme';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();

  async function handleSignup() {
    setLoading(true);
    const result = await signup(name, email, password);
    setLoading(false);
    if (result.success) {
      router.replace('/dashboard');
    } else {
      Alert.alert('Signup Failed', result.error || 'Something went wrong');
    }
  }

  return (
    <LinearGradient colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>

            <View style={styles.header}>
              <AppLogo size={72} />
              <Text style={styles.appTitle}>Gita Saar</Text>
              <Text style={styles.appSubtitle}>Create your account to start reading</Text>
            </View>

            <View style={styles.formCard}>
              <AuthInput
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                icon="person-outline"
              />
              <AuthInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                icon="mail-outline"
                keyboardType="email-address"
              />
              <AuthInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Letters, numbers & special char"
                icon="lock-closed-outline"
                secureTextEntry
              />
              <Text style={styles.passwordHint}>{PASSWORD_HINT}</Text>

              <GradientButton title="Sign Up" onPress={handleSignup} loading={loading} />

              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => router.back()}
              >
                <Text style={styles.linkText}>Already have an account? </Text>
                <Text style={styles.linkBold}>Login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: spacing.lg,
  },
  backButton: {
    marginBottom: spacing.md,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: spacing.xs,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  passwordHint: {
    color: colors.textMutedOnLight,
    fontSize: 12,
    lineHeight: 18,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  linkText: {
    color: colors.textSecondaryOnLight,
    fontSize: 14,
  },
  linkBold: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '700',
  },
});
