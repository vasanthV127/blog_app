import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, ScrollView, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { register } from '../../src/api/auth';
import { login } from '../../src/api/auth';
import { useAuth } from '../../src/context/AuthContext';
import COLORS from '../../src/constants/colors';

export default function RegisterScreen() {
  const { loginUser } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [bio,      setBio]      = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleRegister() {
    if (!username.trim() || !email.trim() || !password.trim()) {
      return Alert.alert('Missing fields', 'Username, email and password are required.');
    }
    if (password !== confirm) {
      return Alert.alert('Mismatch', 'Passwords do not match.');
    }
    if (password.length < 8) {
      return Alert.alert('Too short', 'Password must be at least 8 characters.');
    }

    setLoading(true);
    try {
      await register(username.trim(), email.trim(), password, bio.trim());
      // Auto-login after successful registration
      await login(username.trim(), password);
      loginUser(username.trim());
    } catch (err: any) {
      const d = err?.response?.data;
      const msg = d?.username?.[0] || d?.email?.[0] || d?.password?.[0] || d?.detail || 'Registration failed.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />

        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join the WriteHub community today</Text>

        <Text style={styles.label}>Username *</Text>
        <TextInput
          style={styles.input}
          placeholder="Choose a username"
          placeholderTextColor={COLORS.lightGray}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          placeholder="your@email.com"
          placeholderTextColor={COLORS.lightGray}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password *</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Min. 8 characters"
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

        <Text style={styles.label}>Confirm Password *</Text>
        <TextInput
          style={styles.input}
          placeholder="Repeat your password"
          placeholderTextColor={COLORS.lightGray}
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry={!showPass}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Bio (optional)</Text>
        <TextInput
          style={[styles.input, styles.bioInput]}
          placeholder="Tell us about yourself…"
          placeholderTextColor={COLORS.lightGray}
          value={bio}
          onChangeText={setBio}
          multiline
        />

        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
          {loading
            ? <ActivityIndicator color={COLORS.white} />
            : <Text style={styles.btnText}>Create Account</Text>}
        </TouchableOpacity>

        <View style={styles.row}>
          <Text style={styles.mutedText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.link}>Sign In</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: COLORS.white },
  container:   { flexGrow: 1, paddingHorizontal: 24, paddingTop: 40, paddingBottom: 32 },
  logo:        { width: 90, height: 90, alignSelf: 'center', marginBottom: 16 },
  title:       { fontSize: 28, fontWeight: '700', color: COLORS.black, textAlign: 'center', marginBottom: 6, fontFamily: 'Montserrat-Bold' },
  subtitle:    { fontSize: 14, color: COLORS.gray, textAlign: 'center', marginBottom: 28, fontFamily: 'Inter-Regular' },
  label:       { fontSize: 13, fontWeight: '600', color: COLORS.black, marginBottom: 6, marginTop: 2, fontFamily: 'Inter-SemiBold' },
  input:       { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, height: 50, fontSize: 15, color: COLORS.black, backgroundColor: COLORS.surface, marginBottom: 14, fontFamily: 'Inter-Regular' },
  bioInput:    { height: 80, textAlignVertical: 'top', paddingTop: 12 },
  passwordRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: COLORS.surface, paddingRight: 12, marginBottom: 14, height: 50 },
  eyeBtn:      { padding: 6 },
  btn:         { backgroundColor: COLORS.primary, borderRadius: 12, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: 8, marginBottom: 24 },
  btnText:     { color: COLORS.white, fontWeight: '700', fontSize: 16, fontFamily: 'Inter-SemiBold' },
  row:         { flexDirection: 'row', justifyContent: 'center' },
  mutedText:   { color: COLORS.gray, fontSize: 14, fontFamily: 'Inter-Regular' },
  link:        { color: COLORS.primary, fontWeight: '700', fontSize: 14, fontFamily: 'Inter-SemiBold' },
});
