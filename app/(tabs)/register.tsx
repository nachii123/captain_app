import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { saveSession } from '@/lib/auth';
import { decodeJwt, registerCaptain } from '@/lib/captainApi';

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName]                   = useState('');
  const [mobile, setMobile]               = useState('');
  const [email, setEmail]                 = useState('');
  const [password, setPassword]           = useState('');
  const [restaurantId, setRestaurantId]   = useState('');
  const [loading, setLoading]             = useState(false);

  const validate = (): boolean => {
    if (!name.trim())         { Alert.alert('Required', 'Please enter your name.');           return false; }
    if (!mobile.trim())       { Alert.alert('Required', 'Please enter your mobile number.');  return false; }
    if (!/^\d{10}$/.test(mobile.trim())) {
      Alert.alert('Invalid', 'Mobile number must be exactly 10 digits.');
      return false;
    }
    if (!email.trim())        { Alert.alert('Required', 'Please enter your email.');          return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid', 'Please enter a valid email address.');
      return false;
    }
    if (!password.trim())     { Alert.alert('Required', 'Please enter a password.');          return false; }
    if (password.length < 6)  { Alert.alert('Invalid', 'Password must be at least 6 characters.'); return false; }
    if (!restaurantId.trim()) { Alert.alert('Required', 'Please enter the Restaurant ID.');   return false; }
    return true;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const res    = await registerCaptain({
        name:         name.trim(),
        mobile:       mobile.trim(),
        email:        email.trim(),
        password:     password.trim(),
        restaurantId: restaurantId.trim(),
      });
      const claims = decodeJwt(res.data.token);
      await saveSession(res.data.token, {
        id:           res.data.captain.id,
        captainId:    claims.captain_id ?? res.data.captain.id,
        name:         res.data.captain.name,
        mobile:       res.data.captain.mobile,
        email:        res.data.captain.email,
        restaurantId: res.data.captain.restaurantId,
      });
      router.navigate('/home');
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message ?? 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?q=80&w=735&auto=format&fit=crop' }}
      style={styles.bg}
      blurRadius={4}
    >
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Register as a captain to manage your floor</Text>

              <Field label="FULL NAME">
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Rahul Sharma"
                  placeholderTextColor="#7f7b8b"
                  value={name}
                  onChangeText={setName}
                  editable={!loading}
                />
              </Field>

              <Field label="MOBILE NUMBER">
                <TextInput
                  style={styles.input}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#7f7b8b"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={mobile}
                  onChangeText={setMobile}
                  editable={!loading}
                />
              </Field>

              <Field label="EMAIL ADDRESS">
                <TextInput
                  style={styles.input}
                  placeholder="your@email.com"
                  placeholderTextColor="#7f7b8b"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                />
              </Field>

              <Field label="PASSWORD">
                <TextInput
                  style={styles.input}
                  placeholder="Min. 6 characters"
                  placeholderTextColor="#7f7b8b"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                />
              </Field>

              <Field label="RESTAURANT ID">
                <TextInput
                  style={styles.input}
                  placeholder="e.g. REST_52FD5439"
                  placeholderTextColor="#7f7b8b"
                  autoCapitalize="characters"
                  value={restaurantId}
                  onChangeText={setRestaurantId}
                  editable={!loading}
                />
              </Field>

              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color="#ffffff" size="small" />
                  : <Text style={styles.btnText}>Create Account</Text>
                }
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already registered? </Text>
                <TouchableOpacity onPress={() => router.replace('/')}>
                  <Text style={styles.footerLink}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bg:   { flex: 1 },
  safe: { flex: 1, backgroundColor: 'rgba(10,18,8,0.75)' },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: 'rgba(10,18,8,0.90)',
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.20)',
  },
  title: {
    color: '#F0F7EE',
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#A0B89A',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20,
  },
  field:   { marginBottom: 18 },
  label: {
    color: '#7CB342',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(124,179,66,0.20)',
    color: '#F0F7EE',
    fontSize: 15,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  btn: {
    backgroundColor: '#2D5A27',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  footerText: { color: '#A0B89A', fontSize: 14 },
  footerLink: { color: '#7CB342', fontSize: 14, fontWeight: '700' },
});
