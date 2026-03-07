import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, ScrollView, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { login } from '../../src/api/auth';
import { useAuth } from '../../src/context/AuthContext';
import COLORS from '../../src/constants/colors';

export default function LoginScreen() {
  const { loginUser } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      return Alert.alert('Missing fields', 'Please fill in both fields.');
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
      loginUser(username.trim());
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.non_field_errors?.[0] ||
        err?.message ||
        'Cannot reach server. Check your network.';
      Alert.alert('Login failed', `${msg}\n\n(Status: ${err?.response?.status ?? 'No response'})`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your WriteHub account</Text>

        {/* Username */}
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your username"
          placeholderTextColor={COLORS.lightGray}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        {/* Password */}
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Enter your password"
            placeholderTextColor={COLORS.lightGray}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPass(!showPass)}>
            <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        </View>

        {/* Sign In button */}
        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
          {loading
            ? <ActivityIndicator color={COLORS.white} />
            : <Text style={styles.btnText}>Sign In</Text>}
        </TouchableOpacity>

        {/* Register link */}
        <View style={styles.row}>
          <Text style={styles.mutedText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.link}>Sign Up</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: COLORS.white },
  container:   { flexGrow: 1, paddingHorizontal: 24, paddingTop: 48, paddingBottom: 32 },
  logo:        { width: 90, height: 90, alignSelf: 'center', marginBottom: 20 },
  title:       { fontSize: 28, fontWeight: '700', color: COLORS.black, textAlign: 'center', marginBottom: 6, fontFamily: 'Montserrat-Bold' },
  subtitle:    { fontSize: 14, color: COLORS.gray, textAlign: 'center', marginBottom: 32, fontFamily: 'Inter-Regular' },
  label:       { fontSize: 13, fontWeight: '600', color: COLORS.black, marginBottom: 6, marginTop: 4, fontFamily: 'Inter-SemiBold' },
  input:       { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, height: 50, fontSize: 15, color: COLORS.black, backgroundColor: COLORS.surface, marginBottom: 16, fontFamily: 'Inter-Regular' },
  passwordRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: COLORS.surface, paddingRight: 12, marginBottom: 16, height: 50 },
  eyeBtn:      { padding: 6 },
  btn:         { backgroundColor: COLORS.primary, borderRadius: 12, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: 8, marginBottom: 24 },
  btnText:     { color: COLORS.white, fontWeight: '700', fontSize: 16, fontFamily: 'Inter-SemiBold' },
  row:         { flexDirection: 'row', justifyContent: 'center' },
  mutedText:   { color: COLORS.gray, fontSize: 14, fontFamily: 'Inter-Regular' },
  link:        { color: COLORS.primary, fontWeight: '700', fontSize: 14, fontFamily: 'Inter-SemiBold' },
});
