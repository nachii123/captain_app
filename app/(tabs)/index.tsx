import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { initAuth, saveSession } from '@/lib/auth';
import { decodeJwt, loginCaptain } from '@/lib/captainApi';

export default function LoginScreen() {
  const router = useRouter();

  const [booting, setBooting]       = useState(true);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [loading, setLoading]       = useState(false);

  // Check for a stored session on mount
  useEffect(() => {
    initAuth().then(loggedIn => {
      if (loggedIn) {
        router.navigate('/home');
      } else {
        setBooting(false);
      }
    });
  }, []);

  const handleLogin = async () => {
    if (!identifier.trim()) {
      Alert.alert('Required', 'Please enter your mobile number or email.');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Required', 'Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res    = await loginCaptain({
        loginIdentifier: identifier.trim(),
        password:        password.trim(),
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
      Alert.alert('Login Failed', err.message ?? 'Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Splash while checking stored token
  if (booting) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#2D5A27" />
      </View>
    );
  }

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
              <Text style={styles.title}>Captain Login</Text>
              <Text style={styles.subtitle}>Sign in to manage your restaurant floor</Text>

              <View style={styles.field}>
                <Text style={styles.label}>MOBILE / EMAIL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number or email"
                  placeholderTextColor="#7f7b8b"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={identifier}
                  onChangeText={setIdentifier}
                  editable={!loading}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>PASSWORD</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#7f7b8b"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                />
              </View>

              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color="#ffffff" size="small" />
                  : <Text style={styles.btnText}>Sign In</Text>
                }
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>New captain? </Text>
                <TouchableOpacity onPress={() => router.push('/register')}>
                  <Text style={styles.footerLink}>Create Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#0A1208',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
    marginBottom: 32,
    lineHeight: 20,
  },
  field: {
    marginBottom: 20,
  },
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
